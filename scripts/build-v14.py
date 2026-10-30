#!/usr/bin/env python3
"""v13 -> v14: sentado medido (ajuste automático), vida social, sidebars ocultables, layout redimensionable.
Uso: python3 scripts/build-v14.py [ruta_v13] [ruta_salida]"""
import re, sys
from pathlib import Path
src = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent/'docs'/'03-wireframes'/'prototipo-hq-v13.html'
dst = Path(sys.argv[2]) if len(sys.argv)>2 else src.with_name('prototipo-hq-v14.html')
s = src.read_text(encoding='utf-8')
def rep(old,new,count=1):
    global s
    assert old in s, 'ancla no encontrada: '+old[:70]
    s = s.replace(old,new,count)

# 0) scripts inexistentes en r128 (FontLoader/TextGeometry ya vienen en el núcleo)
s = re.sub(r'<script src="[^"]*(FontLoader|TextGeometry)\.js"></script>\n?','',s)

# 1) poseClip: sentado con ajuste medido (nalgas sobre el asiento, pies al suelo)
i0 = s.index('function poseClip('); i1 = s.index('function tattooTexture(')
POSE = r'''function poseClip(root,name,typing=false){
  /* Sentado calculado sobre la malla deformada. El rig es de tipo IK: las piernas cuelgan de "Body"
     (hermano de "Hips") y los pies (FootL/FootR) son huesos sueltos bajo "Root". Por eso se mueve Body
     entero, se orientan muslos y espinillas por FK y se colocan los pies a mano sobre el suelo.
     Garantías medidas: nalgas sobre el asiento, suelas en el suelo, espalda recta, manos al teclado. */
  const SEAT_TOP=.52, FLOOR=.095, BACK=.1, THIGH=6;
  const g=(root.parent&&root.parent.parent)||root; g.updateWorldMatrix(true,true);
  const rq=new THREE.Quaternion(); root.getWorldQuaternion(rq);
  const saved=new Map(), savedP=new Map(); root.traverse(o=>{ if(o.isBone){ saved.set(o,o.quaternion.clone()); savedP.set(o,o.position.clone()); } });
  const hips=boneOf(root,'Hips'), body=boneOf(root,'Body')||hips;
  const legB=['L','R'].map(sd=>({ul:boneOf(root,'UpperLeg.'+sd),ll:boneOf(root,'LowerLeg.'+sd),ft:boneOf(root,'Foot.'+sd)}));
  const ok=!!(hips&&body&&legB.every(l=>l.ul&&l.ll&&l.ft));
  const restore=()=>{ saved.forEach((q,b)=>b.quaternion.copy(q)); savedP.forEach((p,b)=>b.position.copy(p)); root.updateWorldMatrix(true,true); };
  const childOf=b=>b.children.find(c=>c.isBone);
  const setDir=(b,cur,want)=>{ const delta=new THREE.Quaternion().setFromUnitVectors(cur.normalize(),want.normalize());
    const bw=new THREE.Quaternion(); b.getWorldQuaternion(bw); const pw=new THREE.Quaternion(); b.parent.getWorldQuaternion(pw);
    b.quaternion.copy(pw.invert().multiply(delta.multiply(bw))); b.updateWorldMatrix(false,true); };
  const aim=(bn,dir)=>{ const b=boneOf(root,bn), c=b&&childOf(b); if(!b||!c||!b.parent) return;
    b.updateWorldMatrix(true,true);
    const bp=new THREE.Vector3().setFromMatrixPosition(b.matrixWorld), cp=new THREE.Vector3().setFromMatrixPosition(c.matrixWorld);
    const cur=cp.sub(bp); if(cur.lengthSq()<1e-10) return;
    setDir(b,cur,new THREE.Vector3(...dir).normalize().applyQuaternion(rq)); };
  const meshes=[]; root.traverse(o=>{ if(o.isSkinnedMesh) meshes.push(o); });
  const subsets=meshes.map(m=>{ const bi=m.skeleton.bones, si=m.geometry.attributes.skinIndex, sw=m.geometry.attributes.skinWeight, pelvis=[], foot=[];
    for(let i=0;i<si.count;i++){ let best=0,bw=-1; for(let j=0;j<4;j++){ const w=sw.array[i*sw.itemSize+j]; if(w>bw){ bw=w; best=si.array[i*si.itemSize+j]; } }
      const n=bi[best]&&bi[best].name||''; if(/^(Hips|UpperLeg)/.test(n)) pelvis.push(i); else if(/^Foot|^Toe/.test(n)) foot.push(i); }
    return {m,pelvis,foot}; });
  const v3=new THREE.Vector3(), gInv=()=>g.matrixWorld.clone().invert();
  const measure=(key,zLo,zHi)=>{ root.updateWorldMatrix(true,true); const inv=gInv(); let minY=1e9;
    for(const s of subsets){ s.m.skeleton.update(); for(const i of s[key]){ s.m.boneTransform(i,v3); v3.applyMatrix4(s.m.matrixWorld).applyMatrix4(inv);
      if(v3.z<zLo||v3.z>zHi) continue; if(v3.y<minY) minY=v3.y; } } return minY; };
  const wp=b=>new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
  let hy=0, footOff=0, hipsRest=null, bodyRest=null;
  if(ok){ restore(); const inv=gInv(); hipsRest=wp(hips).applyMatrix4(inv); bodyRest=wp(body).applyMatrix4(inv);
    legB.forEach(l=>{ const fw=wp(l.ft); l.o=l.ll.worldToLocal(fw.clone()); l.L=fw.distanceTo(wp(l.ll)); });
    footOff=measure('foot',-9,9)-wp(legB[0].ft).applyMatrix4(inv).y; }
  const putBody=(y)=>{ const t=new THREE.Vector3(bodyRest.x,bodyRest.y+(y-hipsRest.y),bodyRest.z+(BACK-hipsRest.z)).applyMatrix4(g.matrixWorld);
    body.position.copy(body.parent.worldToLocal(t)); body.updateWorldMatrix(false,true); };
  const placeLegs=()=>{ const t=Math.tan(THIGH*Math.PI/180); aim('UpperLeg.L',[.07,-t,1]); aim('UpperLeg.R',[-.07,-t,1]);
    const inv=gInv(); for(const l of legB){ l.ll.updateWorldMatrix(true,true); const kw=wp(l.ll), kg=kw.clone().applyMatrix4(inv);
      const fy=FLOOR-footOff, drop=kg.y-fy, back=Math.sqrt(Math.max(0,l.L*l.L-drop*drop));
      const fW=new THREE.Vector3(kg.x,fy,kg.z+back).applyMatrix4(g.matrixWorld);
      setDir(l.ll,l.o.clone().transformDirection(l.ll.matrixWorld),fW.clone().sub(kw));
      l.ft.position.copy(l.ft.parent.worldToLocal(fW)); l.ft.updateWorldMatrix(false,true); } };
  const fit=()=>{ restore(); hy=hipsRest.y-.28; putBody(hy); placeLegs();
    for(let k=0;k<3;k++){ const bot=measure('pelvis',BACK-.2,BACK+.22); if(bot>1e8) break; hy+=SEAT_TOP-bot; putBody(hy); placeLegs(); } };
  if(ok) fit();
  const keepQ=new Map(), keepP=new Map(); if(ok){ saved.forEach((q,b)=>{ if(!b.quaternion.equals(q)) keepQ.set(b,b.quaternion.clone()); }); [body,legB[0].ft,legB[1].ft].forEach(b=>keepP.set(b,b.position.clone())); }
  const snap=()=>{ const m=new Map(); saved.forEach((q,b)=>{ if(!b.quaternion.equals(q)) m.set(b,b.quaternion.clone()); }); return m; };
  const build=(armY)=>{ restore(); if(ok){ keepQ.forEach((q,b)=>b.quaternion.copy(q)); keepP.forEach((p,b)=>b.position.copy(p)); root.updateWorldMatrix(true,true); }
    if(typing){ aim('UpperArm.L',[.2,-.8,.58]); aim('UpperArm.R',[-.2,-.8,.58]); aim('LowerArm.L',[-.2,armY,1]); aim('LowerArm.R',[.2,armY,1]); }
    else { aim('UpperArm.L',[.14,-.92,.3]); aim('UpperArm.R',[-.14,-.92,.3]); aim('LowerArm.L',[-.12,-.35,1]); aim('LowerArm.R',[.12,-.35,1]); }
    return {q:snap()}; };
  const A=build(-.08), B=typing?build(.06):null; restore();
  const tracks=[];
  A.q.forEach((qa,b)=>{ const r=saved.get(b), qb=B&&B.q.get(b)||qa;
    tracks.push(typing ? new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`,[0,.18,.36],[...qa.toArray(),...qb.toArray(),...qa.toArray()])
                       : new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`,[0,.4],[...r.toArray(),...qa.toArray()])); });
  keepP.forEach((p1v,b)=>{ const p0=savedP.get(b).toArray(), p1=p1v.toArray();
    tracks.push(new THREE.VectorKeyframeTrack(`${b.name}.position`,typing?[0,.36]:[0,.4],typing?[...p1,...p1]:[...p0,...p1])); });
  const clip=new THREE.AnimationClip(name,typing?.36:.4,tracks); clip.userData={fit:{hipY:hy}}; return clip;
}
'''
s = s[:i0]+POSE+s[i1:]

# 2) rig: gesto al hablar y sin crossfade raro
rep("st==='RUNNING'?'TypingPose' : st==='FAILED'?'HitRecieve'","st==='RUNNING'?'TypingPose' : a.mode==='huddle'||a.mode==='visit'?(a.speaking?'Interact':'Idle') : st==='FAILED'?'HitRecieve'")

# 3) Vida social
SOCIAL = r'''
/* ══ Vida social: se levantan, caminan, se reúnen y hacen brainstorm sobre el trabajo ══ */
const CHAT = {
  MKT:['¿Y si el gancho del día 13 abre con una pregunta?','Probemos un carrusel de 3 láminas con prueba social','Subamos el contraste del CTA, se pierde en móvil','Un reel corto con antes y después del cliente','Hashtags por nicho, no genéricos','Usemos la paleta dorada en la portada'],
  DIR:['Priorizo la misión del día: Instagram primero','¿Qué bloquea la aprobación de Reiner?','Recorto alcance: menos piezas, mejor calidad','Cerremos hoy el lote y lo reportamos'],
  DEV:['Puedo automatizar la publicación con una cola','Cacheamos la imagen para que cargue al instante','¿Y un webhook que avise por WhatsApp?','Propongo una prueba de humo antes de publicar','Reutilicemos el componente del tablero'],
  VEN:['El cliente pregunta por precio, preparemos una oferta','Seguimiento a los leads de esta semana','Un caso de éxito cierra más rápido que un catálogo','Propongo demo gratis antes del anticipo'],
  AUD:['Reviso ortografía y marca antes de salir','Falta alt-text en la segunda pieza','Validemos horario y zona America/Caracas','Checklist de calidad: cero errores'],
  SUP:['Los clientes piden respuestas más rápidas','Armemos preguntas frecuentes con esto','Un guion de bienvenida por WhatsApp','Etiquetemos tickets por urgencia'],
  REC:['Entró un lead nuevo, lo derivo a Ventas','Confirmo citas de mañana','Respuesta automática fuera de horario','Registro cada contacto en el CRM'],
  ANA:['El alcance subió con los reels, repliquemos','Comparo costo por lead de esta semana','Un tablero con lo que más convierte','Medimos la hora de mayor interacción'],
  CORE:['Orquesto las tareas en paralelo','Cola de trabajo balanceada','Reintento automático ante fallos']
};
const REPLY = ['Buena idea, la probamos','Me gusta, la sumo al plan','Cuidado con el costo, pero va','Lo valido y lo reporto','Apúntalo, lo llevo a Dirección','Eso sube la conversión, adelante','Hagámoslo en la próxima misión','Yo me encargo de eso','Excelente, aceleramos con eso'];
const SOC = {next:6, groups:[], bub:[], el:null};
const shuf = a => { for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const stateOf = a => S.paused ? 'OFF' : agentState(a.id);
function freeAgent(a,T){ return a.kind==='agent' && !a.group && a.mode==='seated' && a.sit>.99 && T>a.celebrateUntil && !(HARD.has(stateOf(a)) || stateOf(a)==='OFF'); }
function say(a,text,T,dur=3.8){
  if(!SOC.el) return; const el=document.createElement('div'); el.className='bubble'; el.style.setProperty('--rc',DEPTS[a.room].color);
  el.innerHTML=`<b>${a.id}</b><span></span>`; el.lastChild.textContent=text; SOC.el.appendChild(el);
  const old=SOC.bub.filter(b=>b.a===a); old.forEach(b=>b.until=0);
  SOC.bub.push({a,el,until:T+dur,t0:T}); a.speaking=true; a.speakUntil=T+dur;
}
function startHuddle(code,members,T,topicOwner){
  const c=rooms[code].c, spot={x:c.x,z:c.z+.25}, n=members.length;
  const G={type:'huddle',code,members,spot,phase:'gather',t0:T,until:0,turn:0,nextTurn:0,ideas:0,last:null,done:false};
  const L = n===2 ? [[-.6,0],[.6,0]] : n===3 ? [[-.85,.3],[.85,.3],[0,-.7]] : [[-.9,-.5],[.9,-.5],[-.9,.6],[.9,.6]];
  const bySide=[...members].sort((p,q)=>p.seat.x-q.seat.x), slots=L.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
  bySide.forEach((a,i)=>{ const slot={x:spot.x+slots[i][0],z:spot.z+slots[i][1]};
    a.group=G; a.slot=slot; a.after='huddle'; a.mode='standing'; a.path=[{...a.wp},slot]; a.hurry=false; a.speaking=false; });
  SOC.groups.push(G);
}
function startVisit(visitor,target,T){
  const G={type:'visit',code:visitor.room,members:[visitor],other:target,phase:'gather',t0:T,until:0,turn:0,nextTurn:0,ideas:0,last:null,done:false};
  const spot={x:target.wp.x+(target.seat.x<rooms[visitor.room].c.x?-.15:.15),z:target.wp.z};
  visitor.group=G; target.group=G; visitor.slot=spot; visitor.after='visit'; visitor.mode='standing'; visitor.path=[{...visitor.wp},{x:visitor.wp.x,z:spot.z+(visitor.seat.z<target.seat.z?-.9:.9)},spot]; visitor.hurry=false; visitor.speaking=false;
  SOC.groups.push(G);
}
function endGroup(G,T){
  G.done=true;
  G.members.forEach(a=>{ if(a.group!==G) return; a.group=null; a.speaking=false;
    if(a.mode==='huddle'||a.mode==='visit'||a.mode==='standing'||a.mode==='walk'){ a.path=[{x:a.wp.x,z:a.slot?a.slot.z:a.wp.z},{...a.wp},{...a.seat}]; a.mode='toSeat'; a.hurry=false; a.wanderAt=T+rnd(5,14); } });
  if(G.other){ G.other.group=null; G.other.speaking=false; }
}
function socialTick(T,dt){
  if(!SOC.el) SOC.el=$('#bubbles');
  if(reduced||S.paused){ SOC.groups.forEach(g=>endGroup(g,T)); SOC.groups=[]; }
  const agents=Object.values(avatars).filter(a=>a.kind==='agent');
  // reuniones nuevas
  if(!reduced && T>SOC.next && SOC.groups.length<6){
    SOC.next=T+rnd(2,5)/Math.max(1,Math.min(S.speed,2));
    const codes=shuf(Object.keys(DEPTS));
    for(const code of codes){ const cand=agents.filter(a=>a.room===code&&freeAgent(a,T)); if(cand.length<2) continue;
      if(Math.random()<.62){ startHuddle(code,shuf(cand).slice(0,Math.min(cand.length,2+(Math.random()<.5?1:0)+(Math.random()<.2?1:0))),T); }
      else { const target=shuf(agents.filter(a=>a.room===code&&a.mode==='seated'&&!a.group))[0]; const v=cand.find(a=>a!==target); if(target&&v) startVisit(v,target,T); else startHuddle(code,shuf(cand).slice(0,2),T); }
      break; }
  }
  // avance de cada grupo
  for(const G of SOC.groups){ if(G.done) continue;
    G.members=G.members.filter(a=>a.group===G||(a.group=null,false));
    const alive=G.members; if(alive.length<(G.type==='visit'?1:2)){ endGroup(G,T); continue; }
    const ready=alive.every(a=>a.mode==='huddle'||a.mode==='visit');
    if(G.phase==='gather'){ if(ready||T-G.t0>22){ G.phase='talk'; G.until=T+rnd(16,26); G.nextTurn=T+.4; } continue; }
    if(G.phase==='talk'){
      if(T>G.until){ endGroup(G,T); continue; }
      if(T>G.nextTurn){
        const people=G.other?[alive[0],G.other]:alive.filter(a=>a.mode==='huddle'); if(!people.length){ endGroup(G,T); continue; }
        let sp=people[(G.turn)%people.length]; if(sp===G.last&&people.length>1) sp=people[(G.turn+1)%people.length];
        const idea=G.turn===0||Math.random()<.38; const pool=CHAT[G.code]||CHAT.CORE;
        const text=idea?pool[Math.floor(Math.random()*pool.length)]:REPLY[Math.floor(Math.random()*REPLY.length)];
        say(sp,text,T,Math.min(4.6,2.6+text.length*.04)); G.last=sp; G.turn++; G.nextTurn=T+rnd(3.4,4.9);
        if(idea&&G.ideas<2&&G.turn>1){ G.ideas++; emit('agent.idea',{agent:sp.id,msg:'Idea: '+text}); }
        else if(idea&&G.turn===1) emit('agent.huddle',{agent:sp.id,msg:G.type==='visit'?`Consulta a ${G.other.id}`:`Reunión rápida en ${DEPTS[G.code].name}`});
      } }
  }
  // burbujas: expirar y posicionar
  const vpEl=$('#vp'), W=vpEl.clientWidth, Hh=vpEl.clientHeight; const show=S.view==='3d'&&glOK;
  SOC.el.hidden=!show;
  for(let i=SOC.bub.length-1;i>=0;i--){ const b=SOC.bub[i]; if(T>b.until){ b.el.remove(); SOC.bub.splice(i,1); if(!SOC.bub.some(x=>x.a===b.a)) { b.a.speaking=false; } continue; }
    if(!show) continue; tmpV.set(b.a.pos.x,b.a.av.hip.position.y+(b.a.mode==='seated'?1.35:1.35),b.a.pos.z).project(camera);
    const vis=tmpV.z<1&&Math.abs(tmpV.x)<1.1&&Math.abs(tmpV.y)<1.1; b.el.style.opacity=vis?String(Math.min(1,(T-b.t0)*5,(b.until-T)*4)):'0';
    b.el.style.transform=`translate(${((tmpV.x*.5+.5)*W).toFixed(1)}px,${((-tmpV.y*.5+.5)*Hh).toFixed(1)}px) translate(-50%,-100%)`; }
}
'''
rep("function updateAgent(a,st,T,dt){", SOCIAL+"function updateAgent(a,st,T,dt){")

rep("} else if(a.mode==='seated' && T>a.wanderAt && T>a.celebrateUntil){","} else if(false && a.mode==='seated' && T>a.wanderAt && T>a.celebrateUntil){")
rep("const av = a.av, busy = BUSY.has(st) || st==='OFF';","const av = a.av, busy = HARD.has(st) || st==='OFF';")
rep("const SOC = {next:6, groups:[], bub:[], el:null};","const HARD = new Set(['RUNNING','WAITING_APPROVAL','FAILED']);\nconst SOC = {next:6, groups:[], bub:[], el:null};")
# 3b) estados del agente: huddle / visit, salida por trabajo urgente
rep("else if(a.mode==='walk'||a.mode==='idle'){ a.path=[{...a.wp},{...a.seat}]; a.mode='toSeat'; a.hurry=true; }",
    "else if(a.mode==='walk'||a.mode==='idle'||a.mode==='huddle'||a.mode==='visit'){ if(a.group){ const G=a.group; a.group=null; G.members=G.members.filter(m=>m!==a); a.speaking=false; } a.path=[{...a.wp},{...a.seat}]; a.mode='toSeat'; a.hurry=true; }")
rep("case 'walk': if(stepWalk(a,dt,1.3)){ a.mode='idle'; a.idleUntil=T+rnd(2.5,6); a.faceYaw=faceSomeone(a); } break;",
    "case 'walk': if(stepWalk(a,dt,a.after?1.5:1.3)){ if(a.after&&a.group){ a.mode=a.after; a.after=null; } else { a.after=null; a.mode='idle'; a.idleUntil=T+rnd(2.5,6); a.faceYaw=faceSomeone(a); } } break;\n"
    "      case 'huddle': case 'visit': { const G=a.group; if(!G){ a.mode='toSeat'; a.path=[{...a.wp},{...a.seat}]; break; }\n"
    "        let tx=G.spot?G.spot.x:0, tz=G.spot?G.spot.z:0; const sp=G.last&&G.last!==a&&G.last.speaking?G.last:null; if(G.other){ const o=G.other; tx=o.pos.x; tz=o.pos.z; } else if(sp){ tx=sp.pos.x; tz=sp.pos.z; }\n"
    "        a.yaw=lerpAng(a.yaw,Math.atan2(-(tx-a.pos.x),-(tz-a.pos.z)),Math.min(1,dt*6)); break; }")
# el otro participante de una visita (sentado) mira al visitante al hablar
rep("case 'sitting': a.yaw = lerpAng(a.yaw,0,Math.min(1,dt*8));","case 'sitting': a.yaw = lerpAng(a.yaw,0,Math.min(1,dt*8)); a.after=null;")
# movimiento corporal al hablar / escuchar (modelo procedural)
rep("  if(a.mode==='courier' || a.mode==='courierUp'){ aL = aR = 1.15",
    "  if((a.mode==='huddle'||a.mode==='visit') && !reduced){ if(a.speaking){ aR=.9+Math.sin(T*5+a.phase)*.45; aL=.5+Math.sin(T*4+a.phase)*.3; ny=Math.sin(T*2.4+a.phase)*.35; nx=-.05; } else { ny=Math.sin(T*1.1+a.phase)*.2; nx=.12+Math.max(0,Math.sin(T*2+a.phase))*.1; } }\n"
    "  if(a.mode==='courier' || a.mode==='courierUp'){ aL = aR = 1.15")
# la última fila del bucle: tick social
rep("  const T = t/1000, counts = {};\n","  const T = t/1000, counts = {};\n  socialTick(T,dt);\n")
# contenedor de burbujas
rep('<div class="callout" id="callout" aria-hidden="true" hidden></div>','<div class="callout" id="callout" aria-hidden="true" hidden></div>\n      <div class="bubbles" id="bubbles" aria-hidden="true"></div>')

# 4) Layout, sidebars ocultables y tiradores de tamaño
rep('<button class="btn ghost" id="overview" type="button">Vista general</button>',
    '<button class="btn ghost" id="overview" type="button">Vista general</button>\n        <span class="tg" role="group" aria-label="Paneles"><button class="btn ghost" id="tgSide" type="button" aria-pressed="true" title="Mostrar/ocultar panel lateral (P)">Panel</button><button class="btn ghost" id="tgLog" type="button" aria-pressed="true" title="Mostrar/ocultar bitácora (L)">Bitácora</button><button class="btn ghost" id="tgKpi" type="button" aria-pressed="true" title="Mostrar/ocultar indicadores (K)">Indicadores</button></span>')
rep('<details class="control-help" id="controlHelp">','<button class="edge-tab" id="tabSide" type="button" hidden>Panel ◂</button><button class="edge-tab" id="tabLog" type="button" hidden>▴ Bitácora</button>\n      <div class="rz rz-v" id="rzV" role="separator" aria-orientation="vertical" aria-label="Ancho del panel lateral (arrastrar)" title="Arrastra para cambiar el ancho · doble clic restablece"><i></i></div><div class="rz rz-h" id="rzH" role="separator" aria-orientation="horizontal" aria-label="Alto de la bitácora (arrastrar)" title="Arrastra para cambiar el alto · doble clic restablece"><i></i></div>\n      <details class="control-help" id="controlHelp">')
CSS14 = r'''
/* ══ v14 · layout redimensionable, sidebars ocultables, burbujas ══ */
.bubbles{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden}
.bubble{position:absolute;left:0;top:0;max-width:230px;padding:6px 10px;border-radius:12px;background:linear-gradient(180deg,#1a1334f2,#0d0a1af2);border:1px solid color-mix(in srgb,var(--rc) 65%,#2e2257);box-shadow:0 8px 20px rgba(3,1,10,.55);font-size:12px;line-height:1.3;color:var(--fg);margin-top:-8px;will-change:transform,opacity;transition:opacity .2s}
.bubble b{display:block;font:600 10px var(--f-mono);letter-spacing:.06em;color:var(--rc);margin-bottom:1px}
.bubble::after{content:"";position:absolute;left:50%;bottom:-5px;width:8px;height:8px;background:#0d0a1a;border-right:1px solid color-mix(in srgb,var(--rc) 65%,#2e2257);border-bottom:1px solid color-mix(in srgb,var(--rc) 65%,#2e2257);transform:translateX(-50%) rotate(45deg)}
.tg{display:inline-flex;gap:var(--sp-1)}
.tg .btn[aria-pressed="false"]{color:var(--faint);border-style:dashed}
.tg .btn[aria-pressed="true"]{border-color:rgba(242,191,90,.5);color:var(--gold-hi)}
.rz{position:absolute;z-index:8;display:grid;place-items:center;touch-action:none}
.rz i{display:block;border-radius:3px;background:linear-gradient(135deg,#ffe9a8,#f2bf5a);opacity:.35;transition:opacity .2s,transform .2s}
.rz:hover i,.rz.on i{opacity:1}
.rz-v{top:0;bottom:0;right:0;width:14px;cursor:ew-resize}.rz-v i{width:4px;height:56px}
.rz-h{left:0;right:0;bottom:0;height:14px;cursor:ns-resize}.rz-h i{height:4px;width:56px}
.control-help{transition:opacity .2s}
.viewport[data-view="2d"] .control-help{display:none}
.viewport:has(#card:not([hidden])) .control-help:not([open]){opacity:0;pointer-events:none}
.map2d{grid-auto-rows:minmax(150px,1fr);align-content:stretch}
.kpis{max-height:240px;transition:max-height .5s cubic-bezier(.2,.8,.2,1),opacity .35s,margin .5s,padding .5s}
.main.hide-kpi .kpis{max-height:0;opacity:0;overflow:hidden;margin:0;padding-top:0;padding-bottom:0;border-width:0;pointer-events:none}
@media (min-width:1024px){
  html,body{height:auto}
  body{overflow:auto}
  .app{height:max(100svh,900px);grid-template-rows:auto minmax(0,1fr)}
  .main{grid-template-columns:minmax(0,1fr) var(--side-w,400px);grid-template-rows:auto auto minmax(440px,1fr) var(--log-h,120px);column-gap:var(--sp-3);
        transition:grid-template-columns .55s cubic-bezier(.2,.8,.2,1),grid-template-rows .55s cubic-bezier(.2,.8,.2,1),column-gap .55s}
  .main.nob{grid-template-rows:auto minmax(440px,1fr) var(--log-h,120px)}
  .main.hide-side{grid-template-columns:minmax(0,1fr) 0px;column-gap:0}
  .main.hide-log{grid-template-rows:auto auto minmax(440px,1fr) 0px;row-gap:0}
  .main.nob.hide-log{grid-template-rows:auto minmax(440px,1fr) 0px}
  .side,.log{transition:opacity .4s ease,transform .55s cubic-bezier(.2,.8,.2,1)}
  .main.hide-side .side{opacity:0;transform:translateX(48px) scale(.985);pointer-events:none;overflow:hidden;border-width:0}
  .main.hide-log .log{opacity:0;transform:translateY(36px);pointer-events:none;overflow:hidden;border-width:0}
}
@media (max-width:1023px){ .rz,.tg{display:none} }
/* Pestañas de borde para reabrir paneles */
.edge-tab{position:absolute;z-index:9;border:1px solid rgba(242,191,90,.6);background:linear-gradient(180deg,#1a1334,#0d0a1a);color:var(--gold-hi);font:600 12px var(--f-body);letter-spacing:.08em;text-transform:uppercase;cursor:pointer;box-shadow:0 8px 22px rgba(3,1,10,.6),0 0 18px rgba(242,191,90,.18);animation:tabIn .5s cubic-bezier(.2,.8,.2,1) both}
.edge-tab:hover{filter:brightness(1.2)}
.edge-tab[hidden]{display:none}
#tabSide{right:0;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;padding:16px 7px;border-right:0;border-radius:12px 0 0 12px}
#tabLog{left:50%;bottom:0;transform:translateX(-50%);padding:6px 18px;border-bottom:0;border-radius:12px 12px 0 0}
@keyframes tabIn{from{opacity:0;translate:14px 0}to{opacity:1;translate:0 0}}
@media (prefers-reduced-motion:reduce){.edge-tab{animation:none}.main,.side,.log,.kpis{transition:none!important}}
.viewport.is-full{--sw:min(var(--side-w,400px),46vw)}
.viewport.is-full:not(.fs-hide-side) .vp-hud{left:calc((100% - var(--sw) - 10px)/2);width:min(820px,calc(100% - var(--sw) - 40px))}
/* Pantalla completa: paneles como cajones que se deslizan */
.viewport.is-full .rz,.viewport:fullscreen .rz{display:none}
.viewport.is-full>.side,.viewport:fullscreen>.side{position:absolute;grid-area:auto;right:10px;top:70px;bottom:10px;width:min(var(--side-w,400px),46vw);z-index:12;transform:none;opacity:1;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s;box-shadow:0 24px 60px rgba(3,1,10,.7)}
.viewport.is-full.fs-hide-side>.side,.viewport:fullscreen.fs-hide-side>.side{transform:translateX(calc(100% + 24px));opacity:0;pointer-events:none}
.viewport.is-full>.log,.viewport:fullscreen>.log{position:absolute;grid-area:auto;left:10px;bottom:10px;width:min(760px,calc(100% - 20px - min(var(--side-w,400px),46vw)));height:var(--log-h,170px);z-index:11;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s}
.viewport.is-full.fs-hide-log>.log,.viewport:fullscreen.fs-hide-log>.log{transform:translateY(calc(100% + 24px));opacity:0;pointer-events:none}
.viewport.is-full.fs-hide-side>.log,.viewport:fullscreen.fs-hide-side>.log{width:min(760px,calc(100% - 20px))}
'''
rep('</style>', CSS14+'\n</style>',1)

LAYOUT_JS = r'''
/* Paneles ocultables y tiradores de tamaño (se recuerdan entre sesiones) */
(function(){
  const main=document.querySelector('.main'), vpEl=$('#vp'), root=document.documentElement;
  const LS={get(k,d){ try{ const v=localStorage.getItem('hq.'+k); return v===null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem('hq.'+k,JSON.stringify(v)); }catch(e){} }};
  const st={side:LS.get('side',true), log:LS.get('log',true), kpi:LS.get('kpi',innerHeight>=1000), fsSide:false, fsLog:false};
  const sideEl=document.querySelector('.side'), logEl=document.querySelector('.log');
  const apply=()=>{ const fs=isFull();
    main.classList.toggle('hide-side',!st.side); main.classList.toggle('hide-log',!st.log); main.classList.toggle('hide-kpi',!st.kpi);
    vpEl.classList.toggle('fs-hide-side',!st.fsSide); vpEl.classList.toggle('fs-hide-log',!st.fsLog);
    $('#tgSide').setAttribute('aria-pressed',String(fs?st.fsSide:st.side)); $('#tgLog').setAttribute('aria-pressed',String(fs?st.fsLog:st.log)); $('#tgKpi').setAttribute('aria-pressed',String(st.kpi));
    sideEl.inert=fs?!st.fsSide:!st.side; logEl.inert=fs?!st.fsLog:!st.log;
    $('#tabSide').hidden=fs?st.fsSide:st.side; $('#tabLog').hidden=fs?st.fsLog:st.log; };
  const toggle=k=>{ const fs=isFull(); if(k==='side'){ if(fs) st.fsSide=!st.fsSide; else { st.side=!st.side; LS.set('side',st.side); } }
    if(k==='log'){ if(fs) st.fsLog=!st.fsLog; else { st.log=!st.log; LS.set('log',st.log); } }
    if(k==='kpi'){ st.kpi=!st.kpi; LS.set('kpi',st.kpi); } apply(); const t=Date.now(); const tick=()=>{ resize(); if(Date.now()-t<700) requestAnimationFrame(tick); }; tick(); };
  $('#tgSide').addEventListener('click',()=>toggle('side')); $('#tgLog').addEventListener('click',()=>toggle('log')); $('#tgKpi').addEventListener('click',()=>toggle('kpi')); $('#tabSide').addEventListener('click',()=>toggle('side')); $('#tabLog').addEventListener('click',()=>toggle('log'));
  document.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''))) return;
    const k=e.key.toLowerCase(); if(k==='p') toggle('side'); else if(k==='l') toggle('log'); else if(k==='k') toggle('kpi'); });
  // mover los paneles dentro del visor al entrar en pantalla completa (cajones) y devolverlos al salir
  const home={side:[sideEl.parentNode,sideEl.nextSibling], log:[logEl.parentNode,logEl.nextSibling]};
  const place=()=>{ const fs=isFull(); if(fs){ vpEl.appendChild(sideEl); vpEl.appendChild(logEl); } else { home.side[0].insertBefore(sideEl,home.side[1]&&home.side[1].parentNode===home.side[0]?home.side[1]:null); home.log[0].insertBefore(logEl,home.log[1]&&home.log[1].parentNode===home.log[0]?home.log[1]:null); } apply(); resize(); };
  const orig=window.syncFullscreen; document.addEventListener('fullscreenchange',()=>setTimeout(place,0)); new MutationObserver(()=>place()).observe(vpEl,{attributes:true,attributeFilter:['class']}); 
  // tiradores
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const sideW=LS.get('sideW',null), logH=LS.get('logH',null);
  if(sideW) root.style.setProperty('--side-w',sideW+'px'); if(logH) root.style.setProperty('--log-h',logH+'px');
  const drag=(el,onMove,reset)=>{ el.addEventListener('pointerdown',e=>{ e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('on'); const x0=e.clientX,y0=e.clientY;
      const cs=getComputedStyle(main), w0=sideEl.getBoundingClientRect().width, h0=logEl.getBoundingClientRect().height; main.style.transition='none';
      const mv=ev=>{ onMove(ev.clientX-x0,ev.clientY-y0,w0,h0); resize(); };
      const up=()=>{ el.classList.remove('on'); main.style.transition=''; el.removeEventListener('pointermove',mv); el.removeEventListener('pointerup',up); el.removeEventListener('pointercancel',up); resize(); };
      el.addEventListener('pointermove',mv); el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up); });
    el.addEventListener('dblclick',reset); };
  drag($('#rzV'),(dx,dy,w0)=>{ const w=Math.round(clamp(w0-dx,260,Math.min(820,innerWidth*.6))); root.style.setProperty('--side-w',w+'px'); LS.set('sideW',w); },()=>{ root.style.removeProperty('--side-w'); LS.set('sideW',null); resize(); });
  drag($('#rzH'),(dx,dy,w0,h0)=>{ const h=Math.round(clamp(h0-dy,70,innerHeight*.6)); root.style.setProperty('--log-h',h+'px'); LS.set('logH',h); },()=>{ root.style.removeProperty('--log-h'); LS.set('logH',null); resize(); });
  apply();
})();
'''
rep("$('#fsButton').addEventListener('click',toggleFullscreen);", "$('#fsButton').addEventListener('click',toggleFullscreen);\n"+LAYOUT_JS)
# depuración: acceso para pruebas
i=s.rfind('})();'); s=s[:i]+"window.__HQ={get avatars(){return avatars},get camera(){return camera},get controls(){return controls},get scene(){return scene},rooms:()=>rooms,setTween:v=>{camTween=v},T:()=>now()/1000,SOC,startHuddle,startVisit,say,S};\n"+s[i:]
dst.write_text(s,encoding='utf-8'); print('ok',dst,len(s))
