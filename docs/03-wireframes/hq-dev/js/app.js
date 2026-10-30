(() => {
'use strict';
const AVATAR_NAMES = ["Suit", "Casual_2", "Casual_Hoodie", "Worker"]; // modelos en models/*.glb (o window.HQ_EMBEDDED en el empaquetado)
document.documentElement.lang = 'es';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now = () => performance.now();
const fmt$ = v => '$' + v.toFixed(3);
const clock = d => new Date(d).toLocaleTimeString('es-VE',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16)}));
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let savedFx=null;
try{ const stored=localStorage.getItem('rai-hq-fx'); if(['full','reduced','off'].includes(stored)) savedFx=stored; }catch(e){}
let reduced = (savedFx || (motionQuery.matches?'reduced':'full'))!=='full';
const announce = (msg, urgent) => { const el = urgent ? $('#liveA') : $('#live'); el.textContent = ''; setTimeout(()=>{ el.textContent = msg; }, 30); };
const ICON = {
  mision:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  aprob:'<path d="M20 6 9 17l-5-5"/>',
  arts:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  agentes:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9.4 5 2.8 5 5.8"/>',
  costos:'<path d="M12 2v20"/><path d="M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  stack:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

/* ───────── Dominio ───────── */
const DEPTS = {
  MKT:{name:'Marketing',zone:'Noroeste',pos:[-1,-1],color:'#d65bf0'},
  DIR:{name:'Dirección',zone:'Norte',pos:[0,-1],color:'#f2bf5a'},
  DEV:{name:'Desarrollo',zone:'Noreste',pos:[1,-1],color:'#52a0ff'},
  VEN:{name:'Ventas',zone:'Oeste',pos:[-1,0],color:'#7a74ff'},
  CORE:{name:'Núcleo IA',zone:'Centro',pos:[0,0],color:'#8b4dff'},
  AUD:{name:'Auditoría',zone:'Este',pos:[1,0],color:'#3ccf8e'},
  SUP:{name:'Soporte',zone:'Suroeste',pos:[-1,1],color:'#f08a3a'},
  REC:{name:'Recepción',zone:'Sur, acceso',pos:[0,1],color:'#b4a9d0'},
  ANA:{name:'Analítica',zone:'Sureste',pos:[1,1],color:'#4fd6c4'},
};
const RAW = [
 ['MKT-01','Director de Marketing','Define la estrategia, reparte trabajo y valida coherencia','Plan de campaña y revisión','Brief y objetivos','Proponer, no publicar'],
 ['MKT-02','Estratega Digital','Diseña audiencias, embudos y calendario','Estrategia, calendario, hipótesis','Oferta, buyer persona y métricas','Lectura de datos autorizados'],
 ['MKT-03','Copywriter','Produce copys para anuncios, web y mensajes','Variantes de contenido editables','Brief y guía de marca','Borradores únicamente'],
 ['MKT-04','Especialista en Publicidad','Estructura campañas, creativos y experimentos','Configuración propuesta y checklist','Presupuesto aprobado y objetivo','Sin gasto ni publicación automática'],
 ['DIR-01','Director de Operaciones','Recibe misiones y coordina departamentos','Plan delegado y reporte','Objetivo, restricciones y contexto','Orquesta; no elude permisos'],
 ['DIR-02','Planificador Estratégico','Descompone objetivos y dependencias','Roadmap y riesgos','Objetivos y horizonte','Planes sujetos a revisión'],
 ['DIR-03','Coordinador de Proyectos','Ordena tareas por estado y responsable','Plan operativo actualizado','Proyecto y backlog','Escritura en el CRM según permisos'],
 ['DIR-04','Supervisor de Productividad','Monitorea cuellos de botella y alertas','Alertas y recomendaciones','Eventos, tiempos y capacidad','No altera prioridades críticas solo'],
 ['DEV-01','Arquitecto de Software','Diseña arquitectura e interfaces técnicas','ADR, diagramas y criterios','Requisitos, repo y restricciones','Lectura de repo autorizada'],
 ['DEV-02','Desarrollador Frontend','Prepara UI, componentes y pruebas','Código, tests y cambios propuestos','Diseño aprobado y contrato API','Ramas aisladas; no hace merge solo'],
 ['DEV-03','Desarrollador Backend','Implementa servicios e integraciones','Código, migraciones propuestas, tests','Contratos, modelos y reglas','Nunca producción sin autorización'],
 ['DEV-04','Especialista DevOps','Prepara CI, staging y observabilidad','Checks, scripts y reportes','Infra y flujos aprobados','Despliegues requieren aprobación'],
 ['VEN-01','Director Comercial','Prioriza oportunidades y revisa propuestas','Plan comercial y revisión','Pipeline y política comercial','Sin compromisos no aprobados'],
 ['VEN-02','Prospector de Clientes','Clasifica leads de origen permitido','Prospectos y razones de clasificación','Leads y criterios de elegibilidad','Sin scraping invasivo ni envío libre'],
 ['VEN-03','Especialista en Cotizaciones','Calcula presupuestos según reglas','Cotización editable y supuestos','Servicios, tarifas y alcance','No altera precios aprobados'],
 ['VEN-04','Agente de Seguimiento','Prepara mensajes y agenda seguimientos','Borradores y recordatorios','Historial del CRM y permisos','Envío solo tras autorización'],
 ['CORE-01','Orquestador Principal','Distribuye objetivos y administra dependencias','Grafo de tareas y delegaciones','Misión y catálogo de habilidades','Motor controlado; servicio'],
 ['CORE-02','Router de Modelos','Selecciona modelo según costo y capacidad','Elección de modelo registrada','Política, complejidad y presupuesto','Reglas deterministas; servicio'],
 ['CORE-03','Gestor de Memoria','Recupera conocimiento permitido y vigente','Fuentes citadas y contexto','Búsqueda contextual con ámbito','RLS y filtros de acceso'],
 ['CORE-04','Monitor de Ejecuciones','Gestiona estados, reintentos y gastos','Traza auditable y alarmas','Eventos de workers y métricas','Servicio, no agente autónomo'],
 ['AUD-01','Auditor de Calidad','Contrasta entregables con criterios','Resultado de validación','Artefacto y criterios de aceptación','No autoriza salidas externas'],
 ['AUD-02','Revisor de Código','Detecta errores de código y pruebas','Informe de revisión','Diff, tests y normas','Lectura controlada del repositorio'],
 ['AUD-03','Verificador de Documentos','Comprueba consistencia y referencias','Lista de observaciones','Cotización, brief y datos','No inventa fuentes'],
 ['AUD-04','Analista de Riesgos','Detecta riesgos de permisos, costos y marca','Riesgos, bloqueos y mitigaciones','Plan de ejecución y políticas','Bloquea y escala al humano'],
 ['SUP-01','Coordinador de Soporte','Clasifica y distribuye tickets','Plan de resolución','Solicitudes y SLA definido','No promete SLA inexistente'],
 ['SUP-02','Asistente Técnico','Propone soluciones sobre la documentación','Respuesta técnica y pasos','Ticket y base de conocimiento','Sin cambios en producción'],
 ['SUP-03','Gestor de Incidencias','Agrupa eventos e identifica prioridad','Incidencia, impacto y seguimiento','Logs no sensibles y reportes','Escalada humana por severidad'],
 ['SUP-04','Especialista de Onboarding','Prepara guías para nuevos clientes','Checklist y bienvenida','Servicio contratado y entregables','Borrador antes de envío'],
 ['REC-01','Recepcionista Virtual','Recibe solicitudes de canales autorizados','Ficha inicial y acuse borrador','Mensaje entrante consentido','Sin respuesta automática por defecto'],
 ['REC-02','Clasificador de Solicitudes','Detecta intención y departamento destino','Categoría, urgencia y ruta','Formulario, texto y metadatos','Clasificación revisable'],
 ['REC-03','Asistente de Agenda','Propone citas según calendarios conectados','Opciones y borrador de invitación','Disponibilidad autorizada','Invitación con aprobación'],
 ['REC-04','Gestor de Comunicaciones','Relaciona mensajes con expedientes','Hilo ordenado y tareas','Conversaciones y cliente coincidente','Mínima exposición de mensajes'],
 ['ANA-01','Director de Analítica','Define indicadores y calidad de medición','Plan de métricas y conclusiones','Objetivos y datasets permitidos','No afirma causalidad sin evidencia'],
 ['ANA-02','Analista de Datos','Calcula métricas y anomalías','Tablas y análisis reproducibles','Datos del CRM filtrados','Solo lecturas autorizadas'],
 ['ANA-03','Especialista en Rentabilidad','Estima costos y margen por proyecto','Estimación con supuestos','Costos, tiempo e ingresos válidos','No presenta estimaciones como hechos'],
 ['ANA-04','Generador de Reportes','Compone informes ejecutivos','Resumen y visualizaciones','Métricas y período definidos','Informe para revisión'],
];
const AGENTS = RAW.map(([id,name,resp,out,inp,limit]) => ({id,name,resp,out,inp,limit,dept:id.split('-')[0],kind:id.startsWith('CORE')?'service':(/-01$/.test(id)?'director':'agent')}));
const AG = Object.fromEntries(AGENTS.map(a=>[a.id,a]));
const STATES = {
  AVAILABLE:{label:'Disponible',c:'#b4a9d0'},
  QUEUED:{label:'En cola',c:'#b59cff'},
  RUNNING:{label:'Ejecutando',c:'#52a0ff'},
  WAITING_DEPENDENCY:{label:'Esperando dependencia',c:'#f08a3a'},
  WAITING_APPROVAL:{label:'Esperando aprobación',c:'#f2bf5a'},
  COMPLETED:{label:'Completado',c:'#3ccf8e'},
  FAILED:{label:'Falló',c:'#f47373'},
  OFF:{label:'Desactivado',c:'#9a8fbd'},
  PAUSED:{label:'Pausado',c:'#f47373'},
};
const sd = st => `<span class="sd" data-s="${st}" aria-hidden="true"></span>`;
const pill = st => `<span class="pill" data-s="${st}">${sd(st)}${STATES[st].label}</span>`;

/* ───────── Misión piloto: Instagram ───────── */
const TPL_IG = [
 {id:'T01',code:'DIR-01',title:'Recibir misión y delegar',deps:[],dur:2,cost:.0021,model:'Haiku'},
 {id:'T02',code:'CORE-01',title:'Construir grafo de tareas',deps:['T01'],dur:1.4,cost:0,model:'Servicio'},
 {id:'T03',code:'CORE-03',title:'Recuperar guía de marca y Calendario Maestro',deps:['T02'],dur:1.6,cost:.0008,model:'Servicio'},
 {id:'T04',code:'ANA-02',title:'Mejor horario según métricas de Instagram',deps:['T02'],dur:3,cost:0,model:'SQL determinista',art:'schedule'},
 {id:'T05',code:'MKT-02',title:'Ángulo, hook y hashtags',deps:['T03'],dur:3,cost:.0094,model:'Sonnet',art:'hashtags'},
 {id:'T06',code:'CORE-02',title:'Elegir modelo por costo y capacidad',deps:['T02'],dur:1,cost:0,model:'Servicio'},
 {id:'T07',code:'MKT-03',title:'Redactar copy y llamada a la acción',deps:['T05','T06'],dur:4,cost:.0182,model:'Sonnet',art:'copy'},
 {id:'T08',code:'MKT-04',title:'Componer creativo 1080×1350',deps:['T05'],dur:4.2,cost:.0400,model:'Generador de imagen',art:'image'},
 {id:'T09',code:'AUD-01',title:'Validar contra guía de marca y límites de Instagram',deps:['T07','T08'],dur:2.4,cost:.0031,model:'Haiku',art:'qa',failOnce:true},
 {id:'T10',code:'AUD-04',title:'Riesgos: promesas, derechos de imagen y datos',deps:['T09'],dur:2,cost:.0027,model:'Haiku',art:'risk'},
 {id:'T11',code:'MKT-01',title:'Revisión final de coherencia',deps:['T10','T04'],dur:2,cost:.0066,model:'Sonnet',art:'package'},
 {id:'T12',code:'DIR-01',title:'Aprobación de Reiner',deps:['T11'],dur:0,cost:0,model:'Humano',approval:true},
 {id:'T13',code:'MKT-01',title:'Programar en la cola de Meta (DEMO: no publica)',deps:['T12'],dur:2,cost:0,model:'Servicio'},
 {id:'T14',code:'ANA-04',title:'Reporte de misión',deps:['T13'],dur:2.4,cost:.0039,model:'Haiku',art:'report'},
];

/* ───────── Estado ───────── */
const S = {
  paused:false, armed:null, armLeft:0, seq:0, events:[], missions:[], activeId:null,
  spend:0, cap:5, disabled:new Set(), selected:null, selectedRoom:null, ownerSel:false,
  notifs:[], unread:0, artifacts:[], chats:{}, typing:null, chatWith:'MKT-03', speed:1, tab:'mision', view:'3d',
  flash:{}, approvals:[], lastEvent:null, deptSpend:{}, errors:{}, fxMode:savedFx || (motionQuery.matches?'reduced':'full'),
  history:[
    {id:'MIS-0010',title:'Post Instagram, día 10',cost:.0812,dur:'1 min 52 s',retries:0,when:'16 oct, 19:30'},
    {id:'MIS-0011',title:'Post Instagram, día 11',cost:.0934,dur:'2 min 31 s',retries:1,when:'17 oct, 19:30'},
  ],
};
const active = () => S.missions.find(m=>m.id===S.activeId) || null;
const taskById = (m,id) => m.tasks.find(t=>t.id===id);
const pendingApproval = () => { const m = active(); return m ? m.tasks.find(t=>t.approval && t.state==='WAITING_APPROVAL') || null : null; };

/* El motor emite datos; los efectos se registran aquí y pueden sustituirse por Realtime en F2. */
const fx = {
  handlers:new Map(),
  on(type, handler){ const list=this.handlers.get(type)||[]; list.push(handler); this.handlers.set(type,list); },
  dispatch(e){ if(S.fxMode==='off') return; for(const handler of this.handlers.get(e.type)||[]) handler(e); },
};
let requestedFxMode=savedFx;
function setFxMode(mode,manual=false){
  if(manual){ requestedFxMode=mode; try{ localStorage.setItem('rai-hq-fx',mode); }catch(e){} }
  S.fxMode = requestedFxMode || (motionQuery.matches ? 'reduced':'full');
  reduced = S.fxMode!=='full';
  document.documentElement.dataset.fx = S.fxMode;
  const select=$('#fxMode'); select.value=S.fxMode; select.disabled=false;
  $('#fsFxMode').value=S.fxMode;
  $('#tour').hidden=S.view!=='3d' || reduced;
  if(S.fxMode!=='full'){
    if(touring) setTour(false);
    camTween=null;
    for(const p of packets){ scene?.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); }
    packets.length=0;
    for(const d of trailPool) d.life=0;
    if(trailMesh) trailMesh.visible=false;
  }
  dirty();
}
$('#fxMode').addEventListener('change',e=>setFxMode(e.target.value,true));
motionQuery.addEventListener('change',()=>setFxMode(requestedFxMode));

const GROUP = t => t==='task.failed'||t.startsWith('system.') ? 'err' : (t.startsWith('approval.')||t.startsWith('notification.')) ? 'ap' : (t.startsWith('task.')||t.startsWith('artifact.')||t.startsWith('cost.')) ? 'task' : 'other';
function emit(type, o={}){
  const e = {event_id:uid(), mission_id:o.mission ?? S.activeId, task_id:o.task ?? null, sequence:++S.seq, type, agent_code:o.agent ?? null, public_state:o.state ?? null, message:o.msg ?? '', created_at:new Date().toISOString()};
  S.events.push(e); if(S.events.length>400) S.events.shift();
  S.lastEvent = e; logLine(e); fx.dispatch(e); dirty();
  return e;
}

/* ───────── Artefactos DEMO ───────── */
const COPY = {
 1:{chars:2380,text:'¿Cuántos clientes se te escapan cada noche porque nadie responde tu WhatsApp?\n\nTe cuento una historia. Hace unos meses, un cliente nuestro tenía una tienda… [versión larga: 2.380 caracteres]'},
 2:{text:'¿Cuántos clientes se te escapan cada noche porque nadie responde tu WhatsApp?\n\nMuchos clientes escriben de noche o el fin de semana. Si la respuesta llega al día siguiente, la venta suele irse con otro.\n\nEn RAI Agency construimos asistentes con IA que responden al instante, toman pedidos, agendan citas y pasan a tu equipo solo los casos que necesitan una persona.\n\n✅ Responde 24/7 con el tono de tu marca\n✅ Se conecta a tu catálogo y a tu CRM\n✅ Listo en días, no en meses\n\nEscríbenos "ASISTENTE" por DM y te mostramos una demo con tu propio negocio.'},
 3:{text:'Tu WhatsApp puede responder solo, 24/7.\n\nPedidos, citas y preguntas frecuentes, al instante y con el tono de tu marca. Tu equipo atiende solo lo que necesita una persona.\n\nEscríbenos "ASISTENTE" por DM y te mostramos una demo con tu negocio.'},
};
function makeImage(version){
  const c = document.createElement('canvas'); c.width=540; c.height=675;
  const g = c.getContext('2d');
  g.fillStyle='#0d0a1a'; g.fillRect(0,0,540,675);
  g.strokeStyle='rgba(82,160,255,.16)'; g.lineWidth=1;
  for(let x=0;x<=540;x+=36){g.beginPath();g.moveTo(x,0);g.lineTo(x,675);g.stroke()}
  for(let y=0;y<=675;y+=36){g.beginPath();g.moveTo(0,y);g.lineTo(540,y);g.stroke()}
  g.fillStyle='#8b4dff'; g.beginPath(); g.arc(470,150,170,0,Math.PI*2); g.fill();
  g.fillStyle='#52a0ff'; g.fillRect(330,300,190,30);
  g.strokeStyle='#f2bf5a'; g.lineWidth=3; g.strokeRect(28,28,484,619);
  g.fillStyle='#f2bf5a'; g.font='600 20px "Chakra Petch", sans-serif'; g.fillText('RAI AGENCY',56,84);
  g.fillStyle='#f5efe2'; g.font='700 58px "Chakra Petch", sans-serif';
  ['Tu WhatsApp','responde solo,','24/7.'].forEach((l,i)=>g.fillText(l,56,400+i*66));
  g.fillStyle='#b4a9d0'; g.font='500 22px "IBM Plex Sans", sans-serif'; g.fillText('Asistentes con IA para negocios',56,610);
  g.fillStyle='#9a8fbd'; g.font='500 14px "IBM Plex Mono", monospace'; g.fillText('DEMO v'+version,430,610);
  return c.toDataURL('image/png');
}
function artifactFor(t, m){
  const v = t.attempt;
  switch(t.art){
    case 'copy': { const c = COPY[Math.min(m.copyRev,3)]; const len = c.chars || c.text.length;
      return {kind:'Copy',title:`Copy del post, versión ${m.copyRev}`,body:c.text,meta:`${len.toLocaleString('es-VE')} caracteres${m.feedback && m.copyRev===3 ? '. Ajustado según tu nota: “'+m.feedback+'”':''}`}; }
    case 'hashtags': return {kind:'Hashtags',title:'Hook y hashtags',body:'Hook: “¿Cuántos clientes se te escapan cada noche?”\n\n#automatizacion #chatbot #whatsappbusiness #inteligenciaartificial #pymes #emprendedoresvenezuela #caracas #raiagency',meta:'8 hashtags, tono directo'};
    case 'image': return {kind:'Imagen',title:'Creativo 1080×1350',img:makeImage(v),meta:'Vertical 4:5, sin desenfoque'};
    case 'schedule': return {kind:'Horario',title:'Mejor horario de publicación',body:'Martes, 7:30 p. m. (hora de Venezuela)\nBase: últimos 30 posts de @raiagency__ (datos DEMO).\nAlcance medio en esa franja: +18 % frente al promedio de la cuenta.',meta:'Cálculo determinista, sin LLM'};
    case 'qa': return m.qaFailedOnce && v===1
      ? {kind:'Calidad',title:'Validación de calidad: rechazada',body:'✖ El copy tiene 2.380 caracteres y el límite de Instagram es 2.200.\n✔ Llamada a la acción presente.\n✔ Paleta y logo correctos.\nAcción: vuelve a MKT-03 para recortarlo.',meta:'Intento 1'}
      : {kind:'Calidad',title:'Validación de calidad: aprobada',body:`✔ Copy dentro del límite de Instagram (${(COPY[Math.min(m.copyRev,3)].text.length).toLocaleString('es-VE')} de 2.200 caracteres).\n✔ Llamada a la acción medible: "ASISTENTE" por DM.\n✔ Paleta grafito, violeta, cian y oro.\n✔ Creativo sin desenfoque.`,meta:`Intento ${v}`};
    case 'risk': return {kind:'Riesgos',title:'Análisis de riesgos',body:'✔ Sin promesas de resultados garantizados ni cifras sin fuente.\n✔ Imagen generada; no usa marcas ni fotos de terceros.\n✔ Sin datos personales de clientes.\nRiesgo residual: bajo.',meta:'Sin bloqueos'};
    case 'package': return {kind:'Paquete',title:'Paquete listo para tu aprobación',body:`Copy versión ${m.copyRev}, creativo 1080×1350, 8 hashtags y publicación el martes a las 7:30 p. m.`,meta:'Revisado por MKT-01'};
    case 'report': { const secs = Math.round((Date.now()-m.created)/1000); return {kind:'Reporte',title:'Reporte de misión',body:`Duración: ${Math.floor(secs/60)} min ${secs%60} s\nCosto de IA: ${fmt$(m.cost)}\nReintentos: ${m.retries}\nAprobación: ${m.approvedVia || '—'}${m.approvalWait?`, tras ${m.approvalWait} s de espera`:''}\nEstado final: programado en la cola (DEMO, no se publicó).`,meta:'ANA-04'}; }
  }
  return null;
}

/* ───────── Motor de misiones (mock del futuro Worker) ───────── */
function launch(day){
  if(active() && active().status==='RUNNING') return;
  if(active()) archive(active());
  const id = 'MIS-' + String(day).padStart(4,'0');
  const m = {id,day,title:`Post Instagram, día ${day}`,status:'RUNNING',created:Date.now(),cost:0,retries:0,copyRev:1,qaFailedOnce:false,feedback:null,approvedVia:null,
    tasks:TPL_IG.map(t=>({...t,deps:[...t.deps],state:'QUEUED',progress:0,attempt:1,wait:0}))};
  S.missions = S.missions.filter(x=>x.id!==id); S.missions.push(m); S.activeId = id; S.flash = {};
  emit('mission.created',{mission:id,msg:m.title,state:'RUNNING'});
  emit('task.queued',{mission:id,msg:`${m.tasks.length} tareas en el grafo`,state:'QUEUED'});
}
function archive(m){
  if(!S.history.find(h=>h.id===m.id)){
    const secs = Math.round((Date.now()-m.created)/1000);
    S.history.push({id:m.id,title:m.title,cost:m.cost,dur:`${Math.floor(secs/60)} min ${secs%60} s`,retries:m.retries,when:'hoy, '+clock(m.created).slice(0,5)});
  }
}
function reopen(m, ids, why){
  ids.forEach(id=>{ const t=taskById(m,id); t.state='QUEUED'; t.progress=0; t.wait=0; t.attempt++; });
  emit('task.retry',{task:ids[0],agent:taskById(m,ids[0]).code,msg:why,state:'QUEUED'});
}
const flash = (code, state, ms=2600) => { S.flash[code] = {state, until:now()+ms}; };

function tick(dt){
  const m = active(); if(!m || m.status!=='RUNNING' || S.paused) return;
  for(const t of m.tasks){
    if(t.state==='COMPLETED') continue;
    const deps = t.deps.map(d=>taskById(m,d));
    if(!deps.every(d=>d.state==='COMPLETED')){
      const want = deps.some(d=>d.state!=='QUEUED') ? 'WAITING_DEPENDENCY' : 'QUEUED';
      if(t.state!==want){ t.state=want; if(want==='WAITING_DEPENDENCY') emit('task.waiting_dependency',{task:t.id,agent:t.code,msg:t.title,state:want}); }
      continue;
    }
    if(t.approval){
      if(t.state!=='WAITING_APPROVAL'){ t.state='WAITING_APPROVAL'; t.askedAt=Date.now();
        emit('approval.requested',{task:t.id,agent:'DIR-01',msg:m.title,state:'WAITING_APPROVAL'});
        notify('approval', m);
      }
      continue;
    }
    if(S.disabled.has(t.code)){
      if(!t.blocked){ t.state='WAITING_DEPENDENCY'; t.blocked=true; emit('task.waiting_dependency',{task:t.id,agent:t.code,msg:`${t.code} está desactivado`,state:'WAITING_DEPENDENCY'}); }
      continue;
    }
    t.blocked=false;
    if(t.state==='QUEUED' || t.state==='WAITING_DEPENDENCY'){
      t.wait += dt;
      if(t.wait>0.6){ t.state='RUNNING'; t.progress=0;
        emit('task.started',{task:t.id,agent:t.code,msg:`${t.title}${t.attempt>1?', intento '+t.attempt:''}`,state:'RUNNING'});
      }
      continue;
    }
    if(t.state==='RUNNING'){ t.progress += dt / Math.max(t.dur,0.3); if(t.progress>=1) finish(m,t); }
  }
  if(m.tasks.every(t=>t.state==='COMPLETED')){
    m.status='COMPLETED'; emit('mission.completed',{msg:`${m.title}, ${fmt$(m.cost)}`,state:'COMPLETED'});
    notify('done', m); announce(`${m.title} completada.`);
  }
}
function finish(m,t){
  t.progress=1;
  if(t.cost){ m.cost += t.cost; S.spend += t.cost; const dk=t.code.split('-')[0]; S.deptSpend[dk]=(S.deptSpend[dk]||0)+t.cost; emit('cost.recorded',{task:t.id,agent:'CORE-04',msg:`${fmt$(t.cost)}, ${t.model}`}); }
  if(t.failOnce && !m.qaFailedOnce){
    m.qaFailedOnce = true; m.retries++;
    addArtifact(m,t); t.state='FAILED'; flash(t.code,'FAILED');
    emit('task.failed',{task:t.id,agent:t.code,msg:'El copy de 2.380 caracteres supera el límite de 2.200 de Instagram',state:'FAILED'});
    announce('AUD-01 rechazó el copy por largo. MKT-03 lo está recortando.');
    m.copyRev = 2;
    reopen(m,['T07','T09'],'AUD-01 devuelve el copy a MKT-03 para recortarlo');
    checkCap(); return;
  }
  t.state='COMPLETED';
  emit('task.completed',{task:t.id,agent:t.code,msg:t.title,state:'COMPLETED'});
  if(t.art) addArtifact(m,t);
  checkCap();
}
function addArtifact(m,t){
  const a = artifactFor(t,m); if(!a) return;
  const rec = {id:'ART-'+String(S.artifacts.length+1).padStart(3,'0'),mission:m.id,task:t.id,agent:t.code,at:Date.now(),...a};
  S.artifacts.unshift(rec);
  emit('artifact.created',{task:t.id,agent:t.code,msg:`${rec.id}: ${a.title}`});
}
function checkCap(){ if(S.spend>=S.cap && !S.paused) setPaused(true,'Tope diario de gasto alcanzado'); }
function approve(via){
  const m = active(); const t = pendingApproval(); if(!t) return false;
   t.state='COMPLETED'; t.progress=1; m.approvedVia = via; m.approvalWait = Math.round((Date.now()-(t.askedAt||Date.now()))/1000);
  S.approvals.unshift({mission:m.id,title:m.title,result:'Aprobado',via,at:Date.now()});
  emit('approval.granted',{task:t.id,agent:'DIR-01',msg:`Aprobado por Reiner vía ${via}`,state:'COMPLETED'});
  toast('ok','Aprobado','MKT-01 está programando el post en la cola de Meta.');
  announce('Aprobado. MKT-01 está programando el post.');
  return true;
}
function reject(reason){
  const m = active(); const t = pendingApproval(); if(!t) return false;
  m.feedback = reason; m.copyRev = 3; m.retries++;
  S.approvals.unshift({mission:m.id,title:m.title,result:'Cambios pedidos',via:'CRM',reason,at:Date.now()});
  emit('approval.rejected',{task:t.id,agent:'DIR-01',msg:`Cambios pedidos: ${reason}`,state:'QUEUED'});
  reopen(m,['T07','T09','T10','T11','T12'],`Reiner pide cambios: ${reason}`);
  toast('info','Cambios enviados','MKT-03 está reescribiendo el copy con tu nota. Volverá a pasar por Auditoría.');
  announce('Cambios enviados a MKT-03.');
  return true;
}
function setPaused(p, why){
  S.paused = p; if(S.armed){ clearInterval(S.armed); S.armed=null; }
  emit(p?'system.paused':'system.resumed',{agent:'CORE-04',msg:why || (p?'Kill switch activado por Reiner':'Reanudado por Reiner')});
  if(p){ toast('err','Todo en pausa', why==='Tope diario de gasto alcanzado' ? 'Se alcanzó el tope diario de gasto. Sube el tope en Costos o reanuda mañana.' : 'Ningún agente inicia tareas nuevas hasta que pulses Reanudar.'); announce('Todos los agentes están en pausa.', true); }
  else { toast('ok','Reanudado','Los agentes retoman la misión donde quedó.'); announce('Agentes reanudados.'); }
  dirty();
}
function notify(kind, m){
  const text = kind==='approval'
    ? `“${m.title}” espera tu aprobación. Copy versión ${m.copyRev}, creativo y horario listos. Responde APROBAR o ábrelo en el CRM.`
    : `“${m.title}” terminó. Costo ${fmt$(m.cost)}, ${m.retries} reintento(s). Quedó programado en la cola (DEMO).`;
  S.notifs.unshift({id:uid(),kind,text,at:Date.now(),mission:m.id}); S.unread++;
  emit('notification.sent',{agent:'DIR-01',msg:`WhatsApp y CRM: ${kind==='approval'?'aprobación pendiente':'misión completada'}`});
  toast('wa','WhatsApp de RAI HQ',text, kind==='approval');
  if(kind==='approval') announce(`${m.title} espera tu aprobación.`, true);
}
function agentState(id){
  if(id!=='OWNER' && S.disabled.has(id)) return 'OFF';
  const f = S.flash[id]; if(f && f.until>now()) return f.state;
  const m = active(); if(!m) return 'AVAILABLE';
  if(id==='OWNER') return pendingApproval() ? 'WAITING_APPROVAL' : 'AVAILABLE';
  if(id==='CORE-04') return m.status==='RUNNING' ? 'RUNNING' : 'COMPLETED';
  const ts = m.tasks.filter(t=>t.code===id); if(!ts.length) return 'AVAILABLE';
  for(const s of ['RUNNING','WAITING_APPROVAL','WAITING_DEPENDENCY','QUEUED']) if(ts.some(t=>t.state===s)) return s;
  return 'COMPLETED';
}
const viewState = id => S.paused ? 'PAUSED' : agentState(id);
function currentTask(id){ const m=active(); if(!m) return null; return m.tasks.find(t=>t.code===id && t.state==='RUNNING') || m.tasks.find(t=>t.code===id && t.state!=='COMPLETED') || null; }

/* ───────── 3D ───────── */
const vp = $('#vp'), canvas = $('#gl');
let R=null, scene, camera, controls, ray, mouse, glOK=true, firstFrame=false, tmpC=null, grey=null, tmpV=null;
let pixelRatio=Math.max(1,Math.min(devicePixelRatio,1.5)), fpsStart=0, fpsFrames=0, baselineCalls=1363;
const pick = [], avatars = {}, packets = [], trailPool = [], rooms = {}, labelEls = [];
let core = null, selMarker = null, downAt=[0,0], camTween=null, hoverId=null, trailIdx=0, touring=false, MAT=null, UI_TEX=null, HOLO_TEX=null, dust=null, trailMesh=null, trailDummy=null;
let zoomTargetDistance=null, zoomPoint=null, shiftPan=null;
function queueZoom(delta,clientX,clientY){
  if(!glOK || S.view!=='3d') return;
  camTween=null;
  const r=canvas.getBoundingClientRect(), p=new THREE.Vector2((clientX-r.left)/r.width*2-1,-(clientY-r.top)/r.height*2+1);
  const cursorRay=new THREE.Raycaster();cursorRay.setFromCamera(p,camera);
  const point=new THREE.Vector3();if(!cursorRay.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),point)) point.copy(controls.target);
  zoomPoint=point;
  const dist=zoomTargetDistance??camera.position.distanceTo(controls.target);
  zoomTargetDistance=Math.max(controls.minDistance,Math.min(controls.maxDistance,dist*Math.exp(Math.max(-300,Math.min(300,delta))*.0012)));
}
const staticGeometry = new Map(), staticBatches = new Map();
function staticBox(id, root, w,h,d, mat, x,y,z, rx=0, ry=0, shadow=true){
  const shape=`${w}/${h}/${d}`;
  if(!staticGeometry.has(shape)) staticGeometry.set(shape,new THREE.BoxGeometry(w,h,d));
  const key=shape+'/'+mat.uuid;
  if(!staticBatches.has(key)) staticBatches.set(key,{geometry:staticGeometry.get(shape),material:mat,shadow,items:[]});
  staticBatches.get(key).items.push({id,x:root.position.x+x,y,z:root.position.z+z,rx,ry});
}
function staticPrimitive(id,root,shape,geometry,mat,x,y,z,scale=[1,1,1],shadow=true,rx=0){
  if(!staticGeometry.has(shape)) staticGeometry.set(shape,geometry);
  const key=shape+'/'+mat.uuid;
  if(!staticBatches.has(key)) staticBatches.set(key,{geometry:staticGeometry.get(shape),material:mat,shadow,items:[]});
  staticBatches.get(key).items.push({id,x:root.position.x+x,y,z:root.position.z+z,rx,ry:0,scale});
}
function flushStaticFurniture(){
  const dummy=new THREE.Object3D();
  for(const batch of staticBatches.values()){
    const mesh=new THREE.InstancedMesh(batch.geometry,batch.material,batch.items.length);
    mesh.castShadow=batch.shadow; mesh.receiveShadow=true; mesh.frustumCulled=false;
    mesh.userData.agentByInstance=batch.items.map(item=>item.id);
    batch.items.forEach((item,i)=>{
      dummy.position.set(item.x,item.y,item.z); dummy.rotation.set(item.rx,item.ry,0); dummy.scale.set(...(item.scale||[1,1,1])); dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true; scene.add(mesh); if(batch.items.some(item=>item.id)) pick.push(mesh);
  }
  staticBatches.clear();
}
function tileTexture(){
  const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d');
  g.fillStyle='#252d3e';g.fillRect(0,0,128,128);g.strokeStyle='#3d465a';g.lineWidth=2;
  for(let n=0;n<=128;n+=32){g.beginPath();g.moveTo(n,0);g.lineTo(n,128);g.moveTo(0,n);g.lineTo(128,n);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2.5,2.5);t.encoding=THREE.sRGBEncoding;return t;
}
function wallScreen(code,c){
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const g=cv.getContext('2d');
  g.fillStyle='#101625';g.fillRect(0,0,256,128);g.fillStyle=DEPTS[code].color;g.fillRect(0,0,256,4);
  g.fillStyle='#f5efe2';g.font='600 21px "Chakra Petch"';g.fillText(DEPTS[code].name.toUpperCase(),16,37);
  g.font='500 13px "IBM Plex Mono"';g.fillStyle='#b4a9d0';g.fillText(code+' / OPERACIÓN',16,63);
  g.strokeStyle=DEPTS[code].color;g.lineWidth=2;g.beginPath();g.moveTo(16,96);g.lineTo(80,82);g.lineTo(125,89);g.lineTo(184,74);g.lineTo(240,80);g.stroke();
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));
  screen.position.set(c.x+2.7,1.65,c.z-4.91);scene.add(screen);
  const border=new THREE.Mesh(new THREE.BoxGeometry(2.3,1.2,.05),MAT.dark);border.position.set(c.x+2.7,1.65,c.z-4.96);scene.add(border);
}
const PITCH = 12;
const roomCenter = code => { const [c,r] = DEPTS[code].pos; return new THREE.Vector3(c*PITCH,0,r*PITCH); };
const SLOTS = [[-2.6,-2.2],[2.6,-2.2],[-2.6,2.0],[2.6,2.0]];
const SKIN = ['#c99a6e','#a87850','#e0b48a','#8a5c3c','#d6a37a','#6f4a30'];
const HAIR = ['#16120f','#2a1a10','#0d0d0d','#3b2414','#1c1c24','#4a3020'];
const HOME = { t:[0,0,0], p:[19,21,25] }, INTRO = { t:[0,2,0], p:[2,62,48] };
const BUSY = new Set(['RUNNING','QUEUED','WAITING_DEPENDENCY','WAITING_APPROVAL','FAILED']);
const lerp = (a,b,t) => a+(b-a)*t;
const lerpAng = (a,b,t) => { const d = ((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; return a+d*t; };
const rnd = (a,b) => a+Math.random()*(b-a);

function initGL(){
  if(typeof THREE==='undefined' || !THREE.OrbitControls){ glOK=false; return; }
  if(!THREE.Color.prototype.__srgb){ const ss = THREE.Color.prototype.setStyle, sh = THREE.Color.prototype.setHex;
    THREE.Color.prototype.setStyle = function(v){ ss.call(this,v); return this.convertSRGBToLinear(); };
    THREE.Color.prototype.setHex = function(v){ sh.call(this,v); return this.convertSRGBToLinear(); };
    THREE.Color.prototype.__srgb = true; }
  try{ R = new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); }catch(e){ glOK=false; return; }
  if(!R || !R.getContext()){ glOK=false; return; }
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
  tmpC = new THREE.Color(); grey = new THREE.Color('#352a63'); tmpV = new THREE.Vector3();
  R.setPixelRatio(pixelRatio);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog('#07050f',80,150);
  // Cielo con gradiente (shader, sin desenfoque)
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(170,32,16), new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color('#3d1b8a')},mid:{value:new THREE.Color('#150a33')},bot:{value:new THREE.Color('#04020a')}},
    vertexShader:'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
    fragmentShader:'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float h=normalize(vP).y; vec3 c = h>0. ? mix(mid,top,smoothstep(0.,.8,h)) : mix(mid,bot,smoothstep(0.,.35,-h)); gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'})));

  // Cielo estelar RAI (puntos, sin desenfoque)
  { const n=900, p=new Float32Array(n*3), col=new Float32Array(n*3), pal=[[1,.91,.66],[.72,.6,1],[.32,.63,1],[1,1,1]];
    for(let i=0;i<n;i++){ const u=Math.random()*Math.PI*2, v=Math.acos(Math.random()*.9+.08), r=150;
      p[i*3]=r*Math.sin(v)*Math.cos(u); p[i*3+1]=r*Math.cos(v); p[i*3+2]=r*Math.sin(v)*Math.sin(u);
      const c=pal[i%4]; col.set(c,i*3); }
    const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(p,3)); sg.setAttribute('color',new THREE.BufferAttribute(col,3));
    scene.add(new THREE.Points(sg,new THREE.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.9,depthWrite:false,fog:false}))); }
  if(THREE.RoomEnvironment){ const pm = new THREE.PMREMGenerator(R), env=new THREE.RoomEnvironment(); scene.environment = pm.fromScene(env, .04).texture;
    env.traverse(o=>{ o.geometry?.dispose(); if(o.material){ for(const mat of [].concat(o.material)) mat.dispose(); } }); pm.dispose(); }
  MAT = {
    metal:new THREE.MeshStandardMaterial({color:'#c9b8ff',metalness:.9,roughness:.28}),
    dark:new THREE.MeshStandardMaterial({color:'#0b0818',metalness:.4,roughness:.35}),
    deskTop:new THREE.MeshStandardMaterial({color:'#2a2150',metalness:.15,roughness:.38}),
    chair:new THREE.MeshStandardMaterial({color:'#0f0b20',roughness:.6,flatShading:true}),
    shoe:new THREE.MeshStandardMaterial({color:'#0a0c12',roughness:.35,metalness:.2}),
    headset:new THREE.MeshStandardMaterial({color:'#2f2557',roughness:.3,metalness:.6}),
    blob:new THREE.MeshBasicMaterial({map:gradTex(),transparent:true,depthWrite:false,toneMapped:false}),
  };
  UI_TEX = uiTex(); HOLO_TEX = holoTex();
  camera = new THREE.PerspectiveCamera(40,1,0.1,300); camera.position.set(...HOME.p);
  controls = new THREE.OrbitControls(camera,canvas);
  Object.assign(controls,{enableDamping:true,dampingFactor:.08,maxPolarAngle:1.22,minDistance:5,maxDistance:75,autoRotateSpeed:.55}); controls.target.set(...HOME.t);
  controls.addEventListener('start', ()=>{ camTween=null; if(touring) setTour(false); if(S.follow){ S.follow=null; dirty(); } });
  ray = new THREE.Raycaster(); mouse = new THREE.Vector2();

  scene.add(new THREE.HemisphereLight('#d3c4ff','#120a26',.45));
  const sun = new THREE.DirectionalLight('#fff4e6',1.05); sun.position.set(18,32,14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:90}); sun.shadow.bias=-0.0005;
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#8a6bff',.5); rim.position.set(-20,18,-24); scene.add(rim);
  const fill = new THREE.PointLight('#8b4dff',.9,18); fill.position.set(0,5,0); scene.add(fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220,220), new THREE.MeshStandardMaterial({color:'#06040d',roughness:1}));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.07; ground.receiveShadow = true; scene.add(ground);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(38,0.14,38), new THREE.MeshStandardMaterial({color:'#0f0a20',roughness:.9}));
  plate.position.y = -0.06; plate.receiveShadow = true; scene.add(plate);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(38.4,.05,38.4), new THREE.MeshBasicMaterial({color:'#f2bf5a'})); edge.position.y=-.12; scene.add(edge);
  const grid = new THREE.GridHelper(38,38,'#3a2a73','#1a1236'); grid.position.y = 0.005; scene.add(grid);
  // Pasillos: franjas guía hacia el núcleo
  const laneMat = new THREE.MeshBasicMaterial({color:'#f2bf5a',transparent:true,opacity:.1,depthWrite:false});
  for(const [w,d,x,z] of [[36,.5,0,-6],[36,.5,0,6],[.5,36,-6,0],[.5,36,6,0]]){ const l=new THREE.Mesh(new THREE.PlaneGeometry(w,d),laneMat); l.rotation.x=-Math.PI/2; l.position.set(x,.01,z); scene.add(l); }

  const M = {
    desk:new THREE.MeshStandardMaterial({color:'#2a1f4d',roughness:.7}),
    dark:new THREE.MeshStandardMaterial({color:'#0c0919',roughness:.6}),
    wall:new THREE.MeshStandardMaterial({color:'#241a45',roughness:.8}),
    chair:new THREE.MeshStandardMaterial({color:'#150f2b',roughness:.8,flatShading:true}),
    pot:new THREE.MeshStandardMaterial({color:'#2d2a35',roughness:.8,flatShading:true}),
    leaf:new THREE.MeshStandardMaterial({color:'#2f7d5a',roughness:.9,flatShading:true}),
  };
  const tiles=tileTexture();
  for(const code of Object.keys(DEPTS)){
    const d = DEPTS[code], c = roomCenter(code), col = new THREE.Color(d.color);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10,0.14,10), new THREE.MeshStandardMaterial({color:'#b3a6d8',map:tiles,roughness:.75,metalness:.1}));
    floor.position.set(c.x,0.02,c.z); floor.receiveShadow = true; floor.userData = {room:code}; scene.add(floor); pick.push(floor);
    const carpet=new THREE.Mesh(new THREE.PlaneGeometry(7.5,5.7),new THREE.MeshStandardMaterial({color:col.clone().lerp(new THREE.Color('#0d0a1a'),.82),roughness:1,side:THREE.DoubleSide}));
    carpet.rotation.x=-Math.PI/2;carpet.position.set(c.x,.105,c.z+.2);carpet.receiveShadow=true;scene.add(carpet);
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(9.3,9.3), new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.035,depthWrite:false}));
    pad.rotation.x = -Math.PI/2; pad.position.set(c.x,.095,c.z); scene.add(pad);
    let trim = null, beam = null, ceiling=null;
    if(code!=='CORE'){
      trim = buildWalls(c,col,M.wall,code);
      wallScreen(code,c);
      ceiling=new THREE.Group();ceiling.position.set(c.x,2.8,c.z);scene.add(ceiling);
      for(const x of [-1.9,1.9]){const light=new THREE.Mesh(new THREE.BoxGeometry(2.5,.06,.45),new THREE.MeshStandardMaterial({color:'#ffe7b0',emissive:'#f2bf5a',emissiveIntensity:.55}));light.position.x=x;ceiling.add(light);}
      const a = new THREE.Vector3(0,4.3,0), b = new THREE.Vector3(c.x,1.6,c.z), dir = b.clone().sub(a), L = dir.length();
      beam = new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,L,6,1,true), new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false}));
      beam.position.copy(a).add(b).multiplyScalar(.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize()); beam.visible=false; scene.add(beam);
      plant(c.x+4.15, c.z+4.15, M); plant(c.x-4.15, c.z+4.15, M);
      var propsFn = roomProps(code, c, col, M);
    }
    rooms[code] = {c,col,pad,trim,beam,ceiling,act:0,count:-1,props:(code!=='CORE'?propsFn:null)};
    if(code==='CORE') continue;
    AGENTS.filter(a=>a.dept===code).forEach((a,i)=>buildStation(a.id, code, c.x+SLOTS[i][0], c.z+SLOTS[i][1], col, M, i, c));
  }
  buildCore(M); buildOwner(M);
  const rc = roomCenter('REC');
  const mat = new THREE.Mesh(new THREE.BoxGeometry(3.2,0.03,1.2), new THREE.MeshBasicMaterial({color:'#f2bf5a'}));
  mat.position.set(rc.x,0.1,rc.z+5.6); scene.add(mat);
  selMarker = new THREE.Mesh(new THREE.ConeGeometry(.24,.5,4), new THREE.MeshBasicMaterial({color:'#f2bf5a'}));
  selMarker.rotation.x = Math.PI; selMarker.visible = false; scene.add(selMarker);
  // Estructura del edificio: columnas y vigas con filo de luz
  const origin={position:{x:0,z:0}};
  for(const [x,z] of [[-19.3,-19.3],[19.3,-19.3],[-19.3,19.3],[19.3,19.3]]){
    staticBox(null,origin,.5,6,.5,MAT.metal,x,3,z);
    for(const y of [.15,5.9]) staticBox(null,origin,.8,.12,.8,MAT.dark,x,y,z,0,0,false);
  }
  const beamM = new THREE.MeshBasicMaterial({color:'#f2bf5a'});
  for(const [w,d,x,z] of [[39.1,.12,0,-19.3],[39.1,.12,0,19.3],[.12,39.1,-19.3,0],[.12,39.1,19.3,0]]) staticBox(null,origin,w,.12,d,beamM,x,6,z,0,0,false);
  flushStaticFurniture();
  // Partículas de ambiente
  { const n=280, pos=new Float32Array(n*3); for(let i=0;i<n;i++){ pos[i*3]=rnd(-19,19); pos[i*3+1]=rnd(.3,7.5); pos[i*3+2]=rnd(-19,19); }
    const gq = new THREE.BufferGeometry(); gq.setAttribute('position',new THREE.BufferAttribute(pos,3));
    dust = new THREE.Points(gq,new THREE.PointsMaterial({color:'#ffe3a0',size:.07,transparent:true,opacity:.5,depthWrite:false})); scene.add(dust); }
  const tg = new THREE.IcosahedronGeometry(.07,0);
  trailMesh=new THREE.InstancedMesh(tg,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,depthWrite:false}),48);
  trailDummy=new THREE.Object3D();
  trailMesh.frustumCulled=false;trailMesh.visible=false;scene.add(trailMesh);
  for(let i=0;i<48;i++) trailPool.push({pos:new THREE.Vector3(),col:new THREE.Color('#52a0ff'),life:0});
  scene.traverse(o=>{ const m=o.material; if(m && m.isMeshStandardMaterial){ m.envMapIntensity = m.metalness>.5 ? 1 : .3; } });
  buildLabels();

  new ResizeObserver(resize).observe(vp); resize();
  vp.addEventListener('wheel',e=>{if(S.view!=='3d')return;e.preventDefault();if(e.target!==canvas && !e.target.closest('button,select,.card,.control-help')) queueZoom(e.deltaY,e.clientX,e.clientY);},{capture:true,passive:false});
  for(const event of ['gesturestart','gesturechange','gestureend']) vp.addEventListener(event,e=>{if(S.view==='3d')e.preventDefault();},{passive:false});
  vp.addEventListener('touchmove',e=>{if(S.view==='3d'&&(e.target===canvas||e.target.closest('#lbls')))e.preventDefault();},{passive:false});
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', ()=>{ $('#tip').hidden = true; hoverId=null; });
  canvas.addEventListener('pointerdown',e=>{
    if(e.shiftKey&&e.button===0){shiftPan={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);e.preventDefault();e.stopImmediatePropagation();}
  },{capture:true});
  canvas.addEventListener('pointermove',e=>{
    if(!shiftPan)return;
    const dx=e.clientX-shiftPan.x,dy=e.clientY-shiftPan.y;shiftPan.x=e.clientX;shiftPan.y=e.clientY;
    const dist=camera.position.distanceTo(controls.target),scale=2*dist*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/canvas.clientHeight;
    const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion).setY(0).normalize();
    const forward=camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    const delta=right.multiplyScalar(-dx*scale).addScaledVector(forward,dy*scale);
    controls.target.add(delta);camera.position.add(delta);controls.update();e.preventDefault();e.stopImmediatePropagation();
  },{capture:true,passive:false});
  for(const type of ['pointerup','pointercancel']) canvas.addEventListener(type,e=>{
    if(!shiftPan)return;shiftPan=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    e.preventDefault();e.stopImmediatePropagation();
  },{capture:true});
  canvas.addEventListener('pointerdown', e=>{ downAt = [e.clientX,e.clientY]; });
  canvas.addEventListener('pointerup',onClick);
  canvas.addEventListener('wheel', e=>{
    e.preventDefault();e.stopImmediatePropagation();
    queueZoom(e.deltaY,e.clientX,e.clientY);
  },{capture:true,passive:false});
  canvas.addEventListener('webglcontextlost', e=>{ e.preventDefault(); glOK=false; setView('2d'); toast('err','Vista 3D detenida','El navegador liberó la memoria gráfica. Seguimos en el Mapa 2D; recarga la página para volver al 3D.'); });
  if(!reduced){ camera.position.set(...INTRO.p); controls.target.set(...INTRO.t); camTween = {fromT:controls.target.clone(),toT:new THREE.Vector3(...HOME.t),fromP:camera.position.clone(),toP:new THREE.Vector3(...HOME.p),t:0,k:.42}; }
}
function gradTex(){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const r=g.createRadialGradient(32,32,2,32,32,31); r.addColorStop(0,'rgba(0,0,0,.6)'); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); }
function uiTex(){ const c=document.createElement('canvas'); c.width=256; c.height=140; const g=c.getContext('2d');
  g.fillStyle='#1a1a1a'; g.fillRect(0,0,256,140); g.fillStyle='#ffffff'; g.fillRect(0,0,256,14);
  g.fillStyle='#8a8a8a'; g.fillRect(8,22,60,110);
  g.fillStyle='#ffffff'; for(let i=0;i<5;i++) g.fillRect(14,30+i*18,46,6);
  g.fillStyle='#d0d0d0'; for(let i=0;i<4;i++) g.fillRect(80,24+i*12,90+(i*37%60),5);
  g.fillStyle='#ffffff'; [40,62,30,78,54,90,48].forEach((h,i)=>g.fillRect(84+i*22,132-h,14,h));
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; }
function holoTex(){ const c=document.createElement('canvas'); c.width=256; c.height=110; const g=c.getContext('2d');
  g.strokeStyle='#ffffff'; g.lineWidth=3; g.strokeRect(4,4,248,102); g.fillStyle='rgba(255,255,255,.9)';
  for(let i=0;i<4;i++) g.fillRect(16,18+i*20,60+(i*53%120),7); g.beginPath(); g.arc(210,55,30,0,Math.PI*1.4); g.stroke();
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; }
function plant(x,z,M){
  const origin={position:{x:0,z:0}}, kind=(Math.abs(Math.round(x+z))%3);
  staticPrimitive(null,origin,'pot',staticGeometry.get('pot')||new THREE.CylinderGeometry(.22,.17,.36,6),M.pot,x,.25,z);
  const shape=['fern','succulent','broadleaf'][kind];
  const geom=staticGeometry.get(shape)||(kind===0?new THREE.ConeGeometry(.38,.9,5):kind===1?new THREE.IcosahedronGeometry(.36,0):new THREE.DodecahedronGeometry(.33,0));
  staticPrimitive(null,origin,shape,geom,M.leaf,x,.68,z,kind===1?[1,1.25,1]:[1,1,1]);
}
function buildWalls(c,col,wallMat,code){
  const BH=.24, GH=1.25, T=.12, half=5, seg=3.8, off=3.1;
  const trim = new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(.45)});
  const glass = new THREE.MeshStandardMaterial({color:'#b9a6ff',transparent:true,opacity:.16,roughness:.12,metalness:.2,depthWrite:false,side:THREE.DoubleSide});
  const pieces={base:[],glass:[],trim:[]}, origin={position:{x:0,z:0}};
  const add=(key,w,h,d,x,y,z)=>{ const geo=new THREE.BoxGeometry(w,h,d); geo.translate(x,y,z); pieces[key].push(geo); };
  for(const [s,x,z] of [['n',0,-half],['s',0,half],['w',-half,0],['e',half,0]]){
    const along = (s==='n'||s==='s'); const gap = (code==='REC' && s==='s') ? 1.2 : 0;
    for(const sign of [-1,1]){
      const len = seg - gap, o = off + gap/2;
      const px = c.x + x + (along?sign*o:0), pz = c.z + z + (along?0:sign*o);
      add('base',along?len:T*1.6,BH,along?T*1.6:len,px,BH/2,pz);
      add('glass',along?len:.03,GH,along?.03:len,px,BH+GH/2,pz);
      add('trim',along?len:T,.055,along?T:len,px,BH+GH+.02,pz);
      for(const e of [-1,1]) staticPrimitive(null,origin,'wall-post',staticGeometry.get('wall-post')||new THREE.BoxGeometry(.09,BH+GH,.09),MAT.metal,px+(along?e*len/2:0),(BH+GH)/2,pz+(along?0:e*len/2));
    }
  }
  const merged={};
  for(const [key,geometries] of Object.entries(pieces)){
    const geo=THREE.BufferGeometryUtils.mergeBufferGeometries(geometries,false);
    geometries.forEach(g=>g.dispose());
    const mesh=new THREE.Mesh(geo,key==='base'?wallMat:key==='glass'?glass:trim);
    mesh.castShadow=key==='base'; mesh.receiveShadow=key==='base'; if(key==='glass') mesh.renderOrder=2;
    scene.add(mesh); merged[key]=mesh;
  }
  return merged.trim.material;
}
function box(w,h,d,mat){ const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.castShadow=true; m.receiveShadow=true; return m; }

/* Avatar low-poly premium: facetado, con ojos, solapa y corbata del color del departamento.
   Cadera, cuello, brazos y piernas tienen pivotes: puede sentarse, pararse, caminar y gesticular. */
function makeAvatar(shirtC, skinC, hairC, opts={}){
  const g = new THREE.Group(); const hip = new THREE.Group(); hip.position.y = .52; g.add(hip);
  const torsoMat = new THREE.MeshStandardMaterial({color:shirtC,roughness:.55,metalness:.05,flatShading:true});
  const skinMat = new THREE.MeshStandardMaterial({color:skinC,roughness:.6,flatShading:true});
  const hairMat = new THREE.MeshStandardMaterial({color:hairC,roughness:.7,flatShading:true});
  const pantsMat = new THREE.MeshStandardMaterial({color:opts.pants||'#150f2b',roughness:.7,flatShading:true});
  const accentMat = new THREE.MeshStandardMaterial({color:opts.accent||'#f2bf5a',roughness:.35,metalness:.3,flatShading:true});
  const add = (p,geo,mat,x,y,z) => { const m = new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow = true; p.add(m); return m; };
  // Torso con forma (torneado) y hombros
  const prof = [[0,0],[.25,0],[.29,.18],[.3,.42],[.32,.6],[.2,.7],[0,.72]].map(([x,y])=>new THREE.Vector2(x,y));
  add(hip,new THREE.LatheGeometry(prof,8),torsoMat,0,.04,0);
  add(hip,new THREE.IcosahedronGeometry(.1,0),torsoMat,-.3,.62,0); add(hip,new THREE.IcosahedronGeometry(.1,0),torsoMat,.3,.62,0);
  add(hip,new THREE.BoxGeometry(.06,.34,.02),accentMat,0,.48,-.318);                       // corbata / acento
  const lap = new THREE.Mesh(new THREE.ConeGeometry(.1,.2,3), new THREE.MeshStandardMaterial({color:'#f5efe2',roughness:.6,flatShading:true})); lap.position.set(0,.64,-.29); lap.rotation.x = Math.PI; hip.add(lap);
  add(hip,new THREE.CylinderGeometry(.075,.085,.12,6),skinMat,0,.78,0);                    // cuello
  const neck = new THREE.Group(); neck.position.y = .82; hip.add(neck);
  const head = add(neck,new THREE.IcosahedronGeometry(.23,1),skinMat,0,.2,0); head.scale.set(1,1.08,1);
  const eyeM = new THREE.MeshBasicMaterial({color:'#0b0d14'});
  add(neck,new THREE.SphereGeometry(.028,6,4),eyeM,-.08,.22,-.205); add(neck,new THREE.SphereGeometry(.028,6,4),eyeM,.08,.22,-.205);
  const hair = add(neck,new THREE.SphereGeometry(.245,8,5,0,Math.PI*2,0,Math.PI*.52),hairMat,0,.24,.02); hair.scale.set(1.02,.95,1.05);
  if(opts.style===1){ add(neck,new THREE.BoxGeometry(.42,.1,.2),hairMat,0,.36,-.12); }
  if(opts.style===2){ add(neck,new THREE.IcosahedronGeometry(.11,0),hairMat,0,.3,.22); }
  if(opts.headset){ const hs = add(neck,new THREE.TorusGeometry(.27,.022,4,14,Math.PI),opts.headset,0,.22,0); hs.castShadow=false; add(neck,new THREE.SphereGeometry(.06,6,4),opts.headset,-.26,.18,0); add(neck,new THREE.BoxGeometry(.03,.03,.16),opts.headset,-.25,.1,-.1); }
  const arms=[], legs=[];
  for(const sx of [-1,1]){
    const ap = new THREE.Group(); ap.position.set(sx*.33,.64,0); hip.add(ap);
    if(opts.ink){
      add(ap,new THREE.CylinderGeometry(.065,.06,.24,6),torsoMat,0,-.12,0);
      add(ap,new THREE.CylinderGeometry(.056,.05,.27,6),skinMat,0,-.37,0);
      for(const yy of [-.29,-.37,-.45]) add(ap,new THREE.CylinderGeometry(.058,.058,.025,6),opts.ink,0,yy,0);
      add(ap,new THREE.IcosahedronGeometry(.06,0),skinMat,0,-.55,0);
      add(ap,new THREE.BoxGeometry(.05,.05,.06),opts.ink,0,-.55,-.03);
    } else {
      add(ap,new THREE.CylinderGeometry(.065,.055,.48,6),torsoMat,0,-.24,0);
      add(ap,new THREE.IcosahedronGeometry(.06,0),skinMat,0,-.52,0);
    }
    arms.push(ap);
    const lp = new THREE.Group(); lp.position.set(sx*.12,0,0); hip.add(lp);
    add(lp,new THREE.CylinderGeometry(.085,.065,.72,6),pantsMat,0,-.36,0);
    const shoe = add(lp,new THREE.BoxGeometry(.14,.07,.26),MAT.shoe,0,-.76,-.05); shoe.scale.set(1,1,1);
    legs.push(lp);
  }
  // Sombra de contacto (gradiente, sin desenfoque de imagen)
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1,1), MAT.blob); blob.rotation.x=-Math.PI/2; blob.position.y=.1; blob.renderOrder=1; g.add(blob);
  return {g,hip,neck,head,arms,legs,torsoMat,shirt:new THREE.Color(shirtC)};
}
function buildStation(id,code,x,z,col,M,i,c){
  const root = new THREE.Group(); root.position.set(x,0,z); scene.add(root);
  // Escritorio: tablero con canto metálico y patas de panel
  staticBox(id,root,1.8,.06,.85,MAT.deskTop,0,.78,-.5);
  staticBox(id,root,1.82,.02,.87,MAT.metal,0,.75,-.5);
  for(const sx of [-.8,.8]) staticBox(id,root,.06,.74,.72,MAT.metal,sx,.38,-.5);
  staticBox(id,root,1.5,.36,.03,MAT.deskTop,0,.55,-.88);
  staticBox(id,root,1.65,.07,.09,MAT.dark,0,.22,-.91); // canaleta bajo el escritorio
  staticBox(id,root,1.8,.06,.06,MAT.metal,0,.12,-1.05); // zócalo
  staticPrimitive(null,root,'desk-contact',staticGeometry.get('desk-contact')||new THREE.PlaneGeometry(2.1,1.25),MAT.blob,0,.115,-.45,[1,1,1],false,-Math.PI/2);
  // Monitor con interfaz (la textura se tiñe con el color del estado)
  const frame = box(1.1,.64,.04,MAT.dark); frame.position.set(0,1.2,-.82); root.add(frame);
  const screenMat = new THREE.MeshStandardMaterial({color:'#05070c',emissive:'#b4a9d0',emissiveMap:UI_TEX,emissiveIntensity:.9,roughness:.25,metalness:.1});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.02,.56),screenMat); screen.position.set(0,1.2,-.797); root.add(screen);
  const neckS = box(.05,.3,.05,MAT.metal); neckS.position.set(0,.95,-.86); root.add(neckS);
  const foot = box(.32,.02,.18,MAT.metal); foot.position.set(0,.82,-.83); root.add(foot);
  staticBox(id,root,.56,.025,.18,MAT.dark,0,.825,-.13);
  staticPrimitive(id,root,'mouse',staticGeometry.get('mouse')||new THREE.SphereGeometry(.04,8,5),MAT.dark,.42,.82,-.13,[1,.5,1.4],false);
  const mugMat=(MAT.mugs ||= {})[code] ||= new THREE.MeshStandardMaterial({color:col,roughness:.4});
  if(i%2===0) staticPrimitive(id,root,'mug',staticGeometry.get('mug')||new THREE.CylinderGeometry(.05,.045,.11,10),mugMat,-.68,.865,-.62,[1,1,1],false);
  // Silla ergonómica
  staticPrimitive(id,root,'seat',staticGeometry.get('seat')||new THREE.CylinderGeometry(.3,.3,.08,12),MAT.chair,0,.48,.38);
  staticPrimitive(null,root,'chair-contact',staticGeometry.get('chair-contact')||new THREE.PlaneGeometry(.95,.95),MAT.blob,0,.115,.38,[1,1,1],false,-Math.PI/2);
  staticBox(id,root,.52,.62,.06,MAT.chair,0,.86,.7,-.12);
  const decor=(MAT.decor ||= {})[code] ||= new THREE.MeshBasicMaterial({color:col});
  staticBox(id,root,.4,.06,.04,decor,0,.68,.66,0,0,false);
  staticBox(id,root,.05,.4,.05,MAT.metal,0,.24,.38);
  for(let k=0;k<5;k++){ const a = k*Math.PI*2/5; staticBox(id,root,.3,.03,.05,MAT.metal,Math.cos(a)*.15,.05,.38+Math.sin(a)*.15,0,-a); }
  const holo = new THREE.Mesh(new THREE.PlaneGeometry(.8,.34), new THREE.MeshBasicMaterial({color:'#52a0ff',map:HOLO_TEX,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));
  holo.position.set(0,1.8,-.8); holo.visible=false; root.add(holo);
  root.traverse(o=>{ if(o.isMesh && o!==holo){ o.userData.agent=id; pick.push(o);} });
  const shirt = new THREE.Color('#232a40').lerp(col,.5);
  const k = id.charCodeAt(0)+i*3+id.charCodeAt(4);
  const headset = (code==='REC'||code==='SUP') ? MAT.headset : null;
  const av = makeAvatar(shirt, SKIN[k%SKIN.length], HAIR[(k*7)%HAIR.length], {headset, accent:col, style:k%3});
  av.legs.forEach(l=>l.rotation.x=1.5); av.arms.forEach(a=>a.rotation.x=1.05);
  const ringMat = new THREE.MeshBasicMaterial({color:'#b4a9d0',transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false});
  const ring = new THREE.Mesh(new THREE.RingGeometry(.5,.58,40),ringMat); ring.rotation.x=-Math.PI/2; ring.position.y=.11; ring.renderOrder=2; av.g.add(ring);
  av.g.traverse(o=>{ if(o.isMesh){ o.userData.agent=id; pick.push(o);} });
  scene.add(av.g);
  const seatP = {x, z:z+.38}, wp = {x: x + (c.x-x>0 ? 1.4 : -1.4), z:z+.38};
  const carry = new THREE.Mesh(new THREE.BoxGeometry(.24,.18,.18), new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6,roughness:.3})); carry.position.set(0,.5,-.42); carry.visible=false; av.hip.add(carry);
  avatars[id] = {id,kind:'agent',room:code,av,carry,screenMat,holo,ring,ringMat,seat:seatP,wp,pos:new THREE.Vector3(seatP.x,0,seatP.z),yaw:0,mode:'seated',sit:1,path:[],
    wanderAt:now()/1000+rnd(4,18),idleUntil:0,celebrateUntil:0,prev:null,walkPh:0,phase:Math.random()*6,hurry:false,faceYaw:null,world:new THREE.Vector3(x,1.4,z+.38)};
}
const LOGO3D={y:11.4,size:12}; // posición y tamaño del logo sobre el núcleo
function buildCore(M){
  const c = roomCenter('CORE');
  const g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.7,.3,8), new THREE.MeshStandardMaterial({color:'#1d1540',roughness:.6,flatShading:true}));
  base.position.y=.22; base.receiveShadow=true; base.castShadow=true; g.add(base);
  const baseRing = new THREE.Mesh(new THREE.RingGeometry(2.45,2.6,48), new THREE.MeshBasicMaterial({color:'#8b4dff',side:THREE.DoubleSide})); baseRing.rotation.x=-Math.PI/2; baseRing.position.y=.38; g.add(baseRing);
  const towerMat = new THREE.MeshStandardMaterial({color:'#150f2b',emissive:'#8b4dff',emissiveIntensity:.3,roughness:.5,flatShading:true});
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(.75,1.05,3.4,6), towerMat); tower.position.y=2.05; tower.castShadow=true; g.add(tower);
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.7,.05,6,48), new THREE.MeshBasicMaterial({color:'#52a0ff'})); r1.position.y=2.4; r1.rotation.x=Math.PI/2; g.add(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.1,.04,6,48), new THREE.MeshBasicMaterial({color:'#8b4dff'})); r2.position.y=3.1; r2.rotation.x=Math.PI/2.4; g.add(r2);
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.25,.03,6,40), new THREE.MeshBasicMaterial({color:'#f2bf5a'})); r3.position.y=3.7; r3.rotation.x=Math.PI/1.8; g.add(r3);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.62,0), new THREE.MeshStandardMaterial({color:'#9a5cff',emissive:'#7a3df0',emissiveIntensity:.75,metalness:.35,roughness:.18,flatShading:true}));
  gem.scale.set(.85,1.55,.85); gem.position.y=4.35; g.add(gem);
  const gemEdge = new THREE.LineSegments(new THREE.EdgesGeometry(gem.geometry), new THREE.LineBasicMaterial({color:'#ffe9a8'})); gem.add(gemEdge);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.9,.035,6,96), new THREE.MeshBasicMaterial({color:'#f2bf5a'})); halo.position.y=4.35; g.add(halo);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.15,.02,4,64), new THREE.MeshBasicMaterial({color:'#ffe9a8'})); orbit.position.y=4.5; orbit.rotation.x=Math.PI/2.15; orbit.rotation.z=-.2; g.add(orbit);
  // Logo real de RAI Agency como cartel 3D que siempre mira a la cámara (img/logo-rai-1024.png)
  const logo3d = new THREE.Group(); logo3d.position.y=LOGO3D.y; g.add(logo3d);
  const logoTex = new THREE.TextureLoader().load('img/logo-rai-1024.png', t=>{ if(R) t.anisotropy=R.capabilities.getMaxAnisotropy(); t.needsUpdate=true; });
  logoTex.encoding = THREE.sRGBEncoding; logoTex.minFilter = THREE.LinearMipmapLinearFilter; logoTex.generateMipmaps = true;
  const logoMat = new THREE.MeshBasicMaterial({map:logoTex,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
  const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(LOGO3D.size,LOGO3D.size), logoMat); logoMesh.renderOrder=5; logo3d.add(logoMesh);
  core = {r1,r2,r3,gem,halo,orbit,logo3d,towerMat,spin:0};
  const P = [[-3,-3],[3,-3],[-3,3],[3,3]];
  ['CORE-01','CORE-02','CORE-03','CORE-04'].forEach((id,i)=>{
    const root = new THREE.Group(); root.position.set(c.x+P[i][0],0,c.z+P[i][1]); root.lookAt(c.x,0,c.z); scene.add(root);
    const rack = box(1.0,1.8,.7,M.dark); rack.position.y=.95; root.add(rack);
    const screenMat = new THREE.MeshStandardMaterial({color:'#0b0f18',emissive:'#b4a9d0',emissiveIntensity:.6});
    const panel = new THREE.Mesh(new THREE.BoxGeometry(.8,1.3,.02),screenMat); panel.position.set(0,1.0,.36); root.add(panel);
    const scan = new THREE.Mesh(new THREE.PlaneGeometry(.78,.06), new THREE.MeshBasicMaterial({color:'#f5efe2',transparent:true,opacity:.7,depthWrite:false})); scan.position.set(0,1,.375); scan.visible=false; root.add(scan);
    const ringMat = new THREE.MeshBasicMaterial({color:'#b4a9d0',transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false});
    const ring = new THREE.Mesh(new THREE.RingGeometry(.72,.86,28),ringMat); ring.rotation.x=-Math.PI/2; ring.position.y=.11; root.add(ring);
    root.traverse(o=>{ if(o.isMesh && o!==scan){ o.userData.agent=id; pick.push(o);} });
    avatars[id] = {kind:'service',room:'CORE',screenMat,scan,ring,ringMat,phase:i,world:new THREE.Vector3(c.x+P[i][0],1.6,c.z+P[i][1])};
  });
}
function buildOwner(M){
  const c = roomCenter('DIR');
  const table = new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.08,10), M.desk); table.position.set(c.x,.78,c.z+.35); table.castShadow=true; table.receiveShadow=true; scene.add(table);
  const leg = box(.14,.74,.14,M.dark); leg.position.set(c.x,.39,c.z+.35); scene.add(leg);
  const holo = new THREE.Mesh(new THREE.OctahedronGeometry(.22,0), new THREE.MeshBasicMaterial({color:'#f2bf5a',wireframe:true})); holo.position.set(c.x,1.25,c.z+.35); scene.add(holo);
  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(.4,.015,4,32), new THREE.MeshBasicMaterial({color:'#f2bf5a',transparent:true,opacity:.7})); holoRing.position.copy(holo.position); holoRing.rotation.x=Math.PI/2; scene.add(holoRing);
  const ink = new THREE.MeshStandardMaterial({color:'#06070a',roughness:.9});
  const av = makeAvatar('#0d1018','#b98560','#16120f',{ink,pants:'#0d1018',accent:'#f2bf5a',style:1});
  const gold = new THREE.Mesh(new THREE.TorusGeometry(.16,.03,5,16), new THREE.MeshStandardMaterial({color:'#f2bf5a',metalness:.6,roughness:.35})); gold.rotation.x=Math.PI/2; gold.position.y=.74; av.hip.add(gold);
  av.hip.position.y = .8; av.legs.forEach(l=>l.rotation.x=0); av.arms.forEach(a=>a.rotation.x=.08);
  const ringMat = new THREE.MeshBasicMaterial({color:'#f2bf5a',transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false});
  const ring = new THREE.Mesh(new THREE.RingGeometry(.55,.7,28),ringMat); ring.rotation.x=-Math.PI/2; ring.position.y=.11; av.g.add(ring);
  av.g.traverse(o=>{ if(o.isMesh){ o.userData.agent='OWNER'; pick.push(o);} });
  scene.add(av.g);
  avatars.OWNER = {kind:'owner',av,ring,ringMat,holo,holoRing,c,pos:new THREE.Vector3(c.x,0,c.z-.95),yaw:Math.PI,mode:'pace',path:[],idleUntil:0,walkPh:0,side:1,world:new THREE.Vector3(c.x,1.8,c.z-.95)};
}

/* Cuatro fuentes CC0 embebidas; cada clon comparte el esqueleto y conserva su ID estable. */
const boneOf=(root,name)=>root.getObjectByName(name)||root.getObjectByName(name.replace(/\./g,''));
/* Pose sentada por apuntado de huesos: calcula direcciones en espacio del modelo, independiente de los ejes locales del rig. */
function poseClip(root,name,typing=false){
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
function tattooTexture(){
  const c=document.createElement('canvas'); c.width=128; c.height=256; const g=c.getContext('2d');
  g.fillStyle='#b98560';g.fillRect(0,0,128,256);g.strokeStyle='#101014'; g.fillStyle='#101014'; g.lineWidth=5;
  g.beginPath(); g.ellipse(64,42,30,14,0,0,Math.PI*2); g.stroke(); g.beginPath(); g.arc(64,42,8,0,Math.PI*2); g.fill();
  g.beginPath(); g.moveTo(35,90); g.bezierCurveTo(110,75,10,155,94,147); g.bezierCurveTo(117,143,101,178,55,180); g.stroke();
  g.beginPath(); g.moveTo(64,189); g.lineTo(87,213); g.lineTo(64,248); g.lineTo(41,213); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(43,211); g.lineTo(85,211); g.stroke();
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t;
}
const GLB_MODELS={}; let tattooMap=null;
const aggressiveAsset=/Pistol|Gun|Revolver|Rifle|Sword|Knife|Weapon|Shield/i;
function stripAggressive(root){
  const removed=[];root.traverse(node=>{if(aggressiveAsset.test(node.name||'')) removed.push(node);});
  for(const node of removed) node.parent?.remove(node);
  return removed.map(node=>node.name);
}
function createRig(a,id,source){
  const root=THREE.SkeletonUtils.clone(source.scene), meshes=[];
  stripAggressive(root); // red de seguridad si un archivo nuevo evita el filtro del embed
  root.traverse(o=>{ if(o.isSkinnedMesh){ meshes.push(o); o.castShadow=false; o.receiveShadow=true; o.userData.agent=id; pick.push(o); } });
  if(!meshes.length) throw new Error('GLB sin malla esquelética');
  const shirt=id==='OWNER' ? new THREE.Color('#0d1018') : new THREE.Color(DEPTS[a.room].color).lerp(new THREE.Color('#151b2a'),.63);
  const hair=new THREE.Color(HAIR[(id.charCodeAt(0)+id.charCodeAt(id.length-1)*3)%HAIR.length]);
  const skin=new THREE.Color(id==='OWNER'?'#b98560':SKIN[(id.charCodeAt(1)+id.charCodeAt(id.length-1))%SKIN.length]);
  for(const mesh of meshes){
    mesh.geometry=mesh.geometry.clone(); mesh.material=mesh.material.clone();
    const col=mesh.geometry.getAttribute('color'), uv=mesh.geometry.getAttribute('uv');
    if(col && uv){ const indices=mesh.geometry.getAttribute('skinIndex'), weights=mesh.geometry.getAttribute('skinWeight');
      const armBones=id==='OWNER'?new Set(mesh.skeleton.bones.map((b,i)=>/LowerArm[LR]/.test(b.name)?i:-1).filter(i=>i>=0)):null;
      for(let i=0;i<col.count;i++){
      const kind=Math.round(uv.getX(i)), c=kind===1?shirt:kind===2?skin:kind===3?hair:kind===4?new THREE.Color('#f2bf5a'):null;
      if(c){ const exposed=armBones&&kind===1&&indices&&weights&&[0,1,2,3].some(j=>armBones.has(indices.array[i*indices.itemSize+j])&&weights.array[i*weights.itemSize+j]>.45);
        const shade=kind===1?.7+Math.min(.35,(col.getX(i)+col.getY(i)+col.getZ(i))*.35):1;
        col.setXYZ(i,exposed?skin.r:c.r*shade,exposed?skin.g:c.g*shade,exposed?skin.b:c.b*shade); }
    } col.needsUpdate=true; }
  }
  const bounds=new THREE.Box3().setFromObject(root), height=bounds.max.y-bounds.min.y || 2;
  root.scale.setScalar(1.95/height); root.position.y=-bounds.min.y*root.scale.y;
  const facing=new THREE.Group();facing.rotation.y=Math.PI;facing.add(root);
  a.av.g.traverse(o=>{ const i=pick.indexOf(o); if(i!==-1) pick.splice(i,1); });
  a.av.hip.visible=false;
  const hand=boneOf(root,'Wrist.R')||boneOf(root,'LowerArm.R');
  if(a.carry && hand){ hand.add(a.carry); a.carry.position.set(0,.06,0); }
  const shadow=a.av.g.children.find(x=>x.material===MAT.blob); if(shadow) shadow.visible=false;
  a.av.g.add(facing);
  if(id==='OWNER'){
    tattooMap ||= tattooTexture();
    for(const side of ['L','R']){ const bone=boneOf(root,`LowerArm.${side}`); if(!bone) continue;
      const inkMat=new THREE.MeshStandardMaterial({map:tattooMap,roughness:.75,side:THREE.DoubleSide});
      const mark=new THREE.Mesh(new THREE.CylinderGeometry(.116,.102,.25,12,1,true),inkMat);
      mark.position.set(0,.13,0); bone.add(mark);
      const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.127,.127,.07,12,1,true),new THREE.MeshStandardMaterial({color:'#0d1018',roughness:.7}));
      cuff.position.set(0,.015,0);bone.add(cuff);
      const wrist=boneOf(root,`Wrist.${side}`);if(wrist){const ink=new THREE.Mesh(new THREE.CylinderGeometry(.084,.078,.13,10,1,true),inkMat);ink.position.set(0,.04,0);wrist.add(ink);}
    }
  }
  const mixer=new THREE.AnimationMixer(root), actions={};
  for(const clip of source.animations) actions[clip.name]=mixer.clipAction(clip);
  for(const type of ['SitPose','TypingPose']) actions[type]=mixer.clipAction(poseClip(root,type,type==='TypingPose'));
  actions.HitRecieve?.setEffectiveTimeScale(.6);
  a.rig={root,facing,mixer,actions,action:null,head:root.getObjectByName('Head')};
}
function updateRig(a,id,st,dt,T){
  if(!a.rig) return;
  const rig=a.rig, moving=/^(walk|toSeat|courier|return)$/.test(a.mode), fast=a.hurry || a.mode==='return';
  let next= moving?(fast?'Run':'Walk') : a.mode==='deliver'||(id==='OWNER'&&st==='WAITING_APPROVAL')?'Interact' : st==='RUNNING'?'TypingPose' : a.mode==='huddle'||a.mode==='visit'?(a.speaking?'Interact':'Idle') : st==='FAILED'?'HitRecieve' : st==='COMPLETED'&&T<(a.celebrateUntil||0)?'Wave' : a.mode==='seated'?'SitPose' : st==='WAITING_DEPENDENCY'||st==='PAUSED'?'Idle_Neutral':'Idle';
  if(reduced) next=st==='RUNNING'?'TypingPose':a.mode==='seated'?'SitPose':'Idle_Neutral';
  if(next!==rig.action){ const old=rig.actions[rig.action], action=rig.actions[next]||rig.actions.Idle; action.reset(); action.setLoop(['Wave','HitRecieve','SitPose'].includes(next)?THREE.LoopOnce:THREE.LoopRepeat); action.clampWhenFinished=true;
    action.setEffectiveTimeScale(next==='HitRecieve'?.6:1); action.play(); if(reduced && ['SitPose','TypingPose'].includes(next))action.time=next==='SitPose'?.4:.3;
    if(old) action.crossFadeFrom(old,reduced?0:.4,true); rig.action=next; }
  rig.mixer.update(reduced?0:dt);
  if(rig.head && st==='PAUSED') rig.head.rotation.x=.18;
}
async function loadAvatars(){
  if(!glOK || !THREE.GLTFLoader || !THREE.SkeletonUtils) return;
  const loader=new THREE.GLTFLoader();
  for(const name of AVATAR_NAMES){
    try{ const emb=window.HQ_EMBEDDED&&window.HQ_EMBEDDED[name];
      const buf=emb ? Uint8Array.from(atob(emb),ch=>ch.charCodeAt(0)).buffer : await (await fetch('models/'+name+'.glb')).arrayBuffer();
      GLB_MODELS[name]=await new Promise((resolve,reject)=>loader.parse(buf,'',resolve,reject));
      stripAggressive(GLB_MODELS[name].scene);
    }catch(err){ console.warn(`Modelo ${name}: respaldo procedural`,err); }
  }
  for(const [id,a] of Object.entries(avatars)){
    if(a.kind==='service') continue;
    const name=id==='OWNER'?'Suit':['Casual_2','Casual_Hoodie','Worker'][[...id].reduce((n,c)=>n+c.charCodeAt(0),0)%3];
    if(!GLB_MODELS[name]) continue;
    try{ createRig(a,id,GLB_MODELS[name]); }catch(err){ console.warn(`Avatar ${id}: respaldo procedural`,err); }
  }
}
const GLYPH = {
  MKT:'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
  DIR:'<path d="m3 8 4 4 5-7 5 7 4-4-2 11H5z"/>',
  DEV:'<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m14 5-4 14"/>',
  VEN:'<path d="M3 17 9 11l4 4 8-8"/><path d="M15 7h6v6"/>',
  CORE:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  AUD:'<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  SUP:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
  REC:'<path d="M5 18h14"/><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 9V7"/><path d="M10 7h4"/>',
  ANA:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  OWN:'<path d="M12 2 15 9h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/>',
};
const gsvg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[k]}</svg>`;
function buildLabels(){
  const L = $('#lbls');
  L.innerHTML = Object.keys(DEPTS).map(code=>{
    const n = AGENTS.filter(a=>a.dept===code).length;
    return `<button type="button" class="tag3d" data-room="${code}" style="--rc:${DEPTS[code].color}">
      <span class="plate"><span class="gl">${gsvg(code)}</span><span class="tx"><b>${DEPTS[code].name}</b><small>${code} · ${n} ${code==='CORE'?'servicios':'puestos'}</small></span><span class="occ">${'<i></i>'.repeat(n)}</span></span>
      <span class="stem" aria-hidden="true"></span><span class="pin" aria-hidden="true"></span></button>`;
  }).join('') + `<button type="button" class="tag3d own" data-owner="1" style="--rc:#f2bf5a"><span class="plate"><span class="gl">${gsvg('OWN')}</span><span class="tx"><b>Reiner</b><small>Dueño · aprobador</small></span></span><span class="stem" aria-hidden="true"></span><span class="pin" aria-hidden="true"></span></button>`;
  [...L.children].forEach(el=>{
    const code = el.dataset.room;
    let anchor = null;
    if(code){ const c = roomCenter(code); anchor = code==='CORE' ? new THREE.Vector3(0,5,0) : new THREE.Vector3(c.x,1.55,c.z+4.6); }
    labelEls.push({el,code,anchor,last:'',dots:[...el.querySelectorAll('.occ i')],small:el.querySelector('small'),ids:code?AGENTS.filter(a=>a.dept===code).map(a=>a.id):[]});
  });
}
function updateLabels(counts){
  const w = vp.clientWidth, h = vp.clientHeight;
  const dist = camera.position.distanceTo(controls.target);
  const compact = dist > 26 ? '1' : '0';
  const pend = !!pendingApproval();
  const items = [];
  for(const L of labelEls){
    const p = L.code ? L.anchor : tmpV.copy(avatars.OWNER.world).setY(avatars.OWNER.world.y+.55);
    const v = tmpV.copy(p).project(camera);
    if(v.z>1 || v.x<-1.2 || v.x>1.2 || v.y<-1.2 || v.y>1.3){ if(L.el.style.visibility!=='hidden') L.el.style.visibility='hidden'; continue; }
    if(L.el.style.visibility!=='visible') L.el.style.visibility='visible';
    if(L.el.dataset.compact!==compact){ L.el.dataset.compact = compact; L.dirty = true; }
    let sig, on;
    if(L.code){
      const n = counts[L.code]||0, sts = L.ids.map(id=>viewState(id));
      sig = sts.join(',')+n; on = n?'1':'0';
      if(L.last!==sig){ L.dots.forEach((d,i)=>{ d.dataset.s = sts[i]; d.title = `${L.ids[i]}: ${STATES[sts[i]].label}`; });
        L.small.textContent = n ? `${n} trabajando ahora` : `${L.code} · ${L.ids.length} ${L.code==='CORE'?'servicios':'puestos'}`;
        L.el.setAttribute('aria-label',`${DEPTS[L.code].name}, ${n} de ${L.ids.length} trabajando`); L.dirty = true; }
    } else { sig = pend?'p':'n'; on = pend?'1':'0'; if(L.last!==sig){ L.small.textContent = pend ? 'Aprobación pendiente' : 'Dueño · aprobador'; L.el.setAttribute('aria-label', pend ? 'Reiner, tienes una aprobación pendiente' : 'Reiner, dueño'); L.dirty = true; } }
    if(L.last!==sig){ L.last = sig; L.el.dataset.on = on; }
    // prioridad: aprobación pendiente > salas activas > resto (más cerca primero)
    const pr = (!L.code && pend) ? -2 : (on==='1' ? -1 : 0);
    items.push({L, x:(v.x+1)/2*w, y:(1-v.y)/2*h, z:v.z, pr});
  }
  // Anti-solapamiento: si dos placas chocan, la de menor prioridad se pliega a su pin
  items.sort((a,b)=> a.pr-b.pr || a.z-b.z);
  const placed = [];
  for(const it of items){
    const L = it.L;
    if(L.dirty || !L.w){ L.w = L.el.offsetWidth || 160; L.h = L.el.offsetHeight || 70; L.dirty = false; }
    const r = {l:it.x-L.w/2-4, r:it.x+L.w/2+4, t:it.y-L.h-2, b:it.y-24};
    const clash = (!L.code && !pend && !S.ownerSel && compact==='1') || placed.some(p=>!(r.r<p.l || r.l>p.r || r.b<p.t || r.t>p.b));
    const col = clash ? '1' : '0';
    if(L.el.dataset.collapsed!==col) L.el.dataset.collapsed = col;
    if(!clash) placed.push(r);
    L.el.style.transform = `translate(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px) translate(-50%,-100%)`;
    L.el.style.zIndex = String(clash ? 10 : 1000-Math.round(it.z*900)+(it.pr<0?50:0));
  }
  updateCallout();
}
/* Ficha flotante sobre la cabeza del agente señalado (hover o seleccionado) */
let calloutSig = '';
function updateCallout(){
  const el = $('#callout'), id = hoverId || (S.ownerSel ? 'OWNER' : S.selected);
  if(!id || !avatars[id] || S.view!=='3d'){ if(!el.hidden) el.hidden = true; return; }
  const w = vp.clientWidth, h = vp.clientHeight, a = avatars[id];
  const v = tmpV.copy(a.world).setY(a.world.y + (a.kind==='service'?.6:.55)).project(camera);
  if(v.z>1){ el.hidden = true; return; }
  el.hidden = false;
  el.style.transform = `translate(${((v.x+1)/2*w).toFixed(1)}px,${((1-v.y)/2*h).toFixed(1)}px) translate(-50%,-100%)`;
  const st = viewState(id), t = id==='OWNER' ? null : currentTask(id);
  const prog = t && t.state==='RUNNING' ? Math.round(Math.min(t.progress,1)*100) : null;
  const sig = id+st+(t?t.id:'')+prog;
  if(sig===calloutSig) return; calloutSig = sig;
  if(id==='OWNER'){ el.style.setProperty('--rc','#f2bf5a'); el.innerHTML = `<div class="av">R</div><div class="bd"><b>Reiner</b><small>Dueño · aprobador final</small>${pill(st)}</div>`; return; }
  const ag = AG[id], col = DEPTS[ag.dept].color, ini = ag.name.split(' ').filter(x=>x.length>2).slice(0,2).map(x=>x[0]).join('');
  el.style.setProperty('--rc',col);
  el.innerHTML = `<div class="av">${ini}</div><div class="bd"><b>${esc(ag.name)}</b><small>${id} · ${DEPTS[ag.dept].name}</small>${pill(st)}${t?`<span class="tk">${esc(t.title)}</span>`:''}${prog!=null?`<span class="pb"><i style="width:${prog}%"></i></span>`:''}</div>`;
}
function packet(from,to){
  if(!glOK || reduced || !avatars[from] || !avatars[to]) return;
  const col = from==='OWNER' ? '#f2bf5a' : (AG[from] ? DEPTS[AG[from].dept].color : '#52a0ff');
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.19,0), new THREE.MeshBasicMaterial({color:col}));
  scene.add(m);
  const a = avatars[from].world.clone(), b = avatars[to].world.clone();
  const mid = a.clone().lerp(b,.5); mid.y = 4 + a.distanceTo(b)*.14;
  packets.push({m,a,b,mid,t:0,col:new THREE.Color(col)});
}
function resize(){ if(!R) return; const w = vp.clientWidth, h = vp.clientHeight; if(!w||!h) return; R.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix(); }
function hit(e){
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX-r.left)/r.width)*2-1; mouse.y = -((e.clientY-r.top)/r.height)*2+1;
  ray.setFromCamera(mouse,camera);
  const h = ray.intersectObjects(pick,false)[0];
  return h ? h.object.userData.agentByInstance ? {agent:h.object.userData.agentByInstance[h.instanceId]} : h.object.userData : null;
}
let hoverQ = null;
function onMove(e){
  if(e.pointerType==='touch' || hoverQ) return;
  hoverQ = requestAnimationFrame(()=>{ hoverQ=null;
    const u = hit(e); const tip = $('#tip');
    hoverId = u && u.agent ? u.agent : null;
    if(u && u.agent){
      const r = vp.getBoundingClientRect(), st = viewState(u.agent);
      tip.innerHTML = u.agent==='OWNER' ? `${sd(st)}<b>Dueño</b>Reiner` : `${sd(st)}<b>${u.agent}</b>${esc(AG[u.agent].name)}<span class="muted">${STATES[st].label}</span>`;
      tip.hidden=true; canvas.style.cursor='pointer';
    } else { tip.hidden=true; canvas.style.cursor = (u && u.room) ? 'pointer' : 'grab'; }
  });
}
function onClick(e){
  if(Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>6) return;
  const u = hit(e); if(!u) return;
  if(u.agent==='OWNER') selectOwner(); else if(u.agent) selectAgent(u.agent,false); else if(u.room) selectRoom(u.room);
}
function focusTo(target, dist){
  if(!glOK) return;
  if(touring) setTour(false);
  const dir = camera.position.clone().sub(controls.target).normalize();
  const pos=target.clone().add(dir.multiplyScalar(dist));
  if(reduced){ camTween=null; controls.target.copy(target); camera.position.copy(pos); controls.update(); return; }
  camTween = {fromT:controls.target.clone(),toT:target.clone(),fromP:camera.position.clone(),toP:pos,t:0,k:1.6};
}
function setTour(on){
  touring = on && glOK && !reduced; if(controls) controls.autoRotate = touring;
  const b = $('#tour'); b.setAttribute('aria-pressed',String(touring)); b.querySelector('.tl').textContent = touring ? 'Detener recorrido' : 'Recorrido';
}

/* Utilería por sala: cada departamento tiene su objeto vivo que reacciona a la actividad */
function roomProps(code,c,col,M){
  const px = c.x-3.05, pz = c.z-4.45;
  if(code==='ANA'){
    const bars=[]; for(let i=0;i<6;i++){ const b = new THREE.Mesh(new THREE.BoxGeometry(.24,1,.24), new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.35,flatShading:true})); b.position.set(px-.9+i*.36,.5,pz); b.castShadow=true; scene.add(b); bars.push(b); }
    return (T,act)=>{ bars.forEach((b,i)=>{ const h = .35 + (reduced?.6:(.55+.45*Math.sin(T*(1.4+act*2.4)+i*.9)))*(.6+act*.9); b.scale.y = h; b.position.y = h/2+.08; }); };
  }
  if(code==='DEV'){
    const cv = document.createElement('canvas'); cv.width=256; cv.height=128; const g = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.minFilter = THREE.LinearFilter; tex.encoding = THREE.sRGBEncoding;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1), new THREE.MeshBasicMaterial({map:tex})); scr.position.set(px,1.45,pz-.2); scene.add(scr);
    const fr = box(2.32,1.22,.06,M.dark); fr.position.set(px,1.45,pz-.25); scene.add(fr);
    const leg = box(.08,.9,.08,M.dark); leg.position.set(px,.45,pz-.25); scene.add(leg);
    const lines=[]; const pal=['#52a0ff','#b79bff','#f2bf5a','#3ccf8e','#b4a9d0'];
    const newLine=()=>({ind:Math.floor(Math.random()*4),w:20+Math.random()*140,c:pal[Math.floor(Math.random()*pal.length)]});
    for(let i=0;i<11;i++) lines.push(newLine());
    let acc2=0;
    const draw=()=>{ g.fillStyle='#0b0f18'; g.fillRect(0,0,256,128); lines.forEach((l,i)=>{ g.fillStyle=l.c; g.fillRect(12+l.ind*14, 8+i*11, l.w, 5); }); tex.needsUpdate=true; };
    draw();
    return (T,act,dt)=>{ if(reduced) return; acc2 += dt*(.6+act*6); if(acc2>1){ acc2=0; lines.shift(); lines.push(newLine()); draw(); } };
  }
  if(code==='MKT'){
    const board = box(2.2,1.1,.06,new THREE.MeshStandardMaterial({color:'#251b47',roughness:.9})); board.position.set(px,1.35,pz-.25); scene.add(board);
    const leg = box(.08,.85,.08,M.dark); leg.position.set(px,.42,pz-.25); scene.add(leg);
    const notes=[]; const pal=['#d65bf0','#f2bf5a','#52a0ff','#3ccf8e','#f08a3a'];
    for(let i=0;i<10;i++){ const n = new THREE.Mesh(new THREE.PlaneGeometry(.3,.26), new THREE.MeshBasicMaterial({color:pal[i%pal.length]})); n.position.set(px-.85+(i%5)*.42, 1.6-Math.floor(i/5)*.42, pz-.21); scene.add(n); notes.push(n); }
    return (T,act)=>{ if(reduced) return; notes.forEach((n,i)=>{ n.rotation.z = Math.sin(T*(1+act*3)+i)*.06*(.3+act); }); };
  }
  if(code==='VEN'){
    const fun = new THREE.Mesh(new THREE.ConeGeometry(.6,1.1,8,1,true), new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.3,side:THREE.DoubleSide,flatShading:true,transparent:true,opacity:.85}));
    fun.rotation.x = Math.PI; fun.position.set(px,1.3,pz); scene.add(fun);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.04,10), new THREE.MeshStandardMaterial({color:'#f2bf5a',metalness:.6,roughness:.3})); scene.add(coin);
    return (T,act)=>{ if(reduced){ coin.position.set(px,.7,pz); return; } fun.rotation.y += .01+act*.04; const k=(T*(.5+act*1.2))%1; coin.position.set(px+Math.sin(k*12)*.25*(1-k), 1.75-k*1.4, pz+Math.cos(k*12)*.25*(1-k)); coin.rotation.x = k*20; };
  }
  if(code==='AUD'){
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.42,.06,6,24), new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.4,flatShading:true})); ring.position.set(px,1.35,pz); scene.add(ring);
    const handle = box(.1,.55,.1,M.dark); handle.position.set(px+.42,.95,pz); handle.rotation.z=.7; scene.add(handle);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.36,20), new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.18,side:THREE.DoubleSide})); lens.position.copy(ring.position); scene.add(lens);
    return (T,act)=>{ if(reduced) return; const y = Math.sin(T*(.8+act*2))*.5; ring.rotation.y = y; lens.rotation.y = y; ring.position.y = lens.position.y = 1.35+Math.sin(T*1.5)*.05; };
  }
  if(code==='REC'){
    const counter = box(3,.92,.55,new THREE.MeshStandardMaterial({color:'#2a1f4d',roughness:.6})); counter.position.set(c.x,.46,c.z+3.75); scene.add(counter);
    const topM = new THREE.Mesh(new THREE.BoxGeometry(3.05,.05,.6), new THREE.MeshBasicMaterial({color:'#f2bf5a'})); topM.position.set(c.x,.94,c.z+3.75); scene.add(topM);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(.12,8,6,0,Math.PI*2,0,Math.PI/2), new THREE.MeshStandardMaterial({color:'#f2bf5a',metalness:.7,roughness:.3})); bell.position.set(c.x+.9,.97,c.z+3.75); scene.add(bell);
    return (T,act)=>{ if(!reduced && act>.2) bell.position.y = .97+Math.abs(Math.sin(T*8))*.05*act; };
  }
  if(code==='SUP'){
    const q=[]; for(let i=0;i<4;i++){ const t = box(.5,.08,.36,new THREE.MeshStandardMaterial({color:i===0?'#f08a3a':'#4a3585',roughness:.7})); t.position.set(px-.6+i*.0,.12+i*.1,pz); scene.add(t); q.push(t); }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.3,8), new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.3})); lamp.position.set(px+.6,1.0,pz); scene.add(lamp);
    const pole = box(.06,.9,.06,M.dark); pole.position.set(px+.6,.45,pz); scene.add(pole);
    return (T,act)=>{ lamp.material.emissiveIntensity = reduced ? .5 : .25+act*(.5+.5*Math.sin(T*6)); };
  }
  if(code==='DIR'){
    const flag = box(.05,1.5,.05,M.dark); flag.position.set(px,.75,pz); scene.add(flag);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(.7,.42,6,1), new THREE.MeshStandardMaterial({color:'#f2bf5a',side:THREE.DoubleSide,flatShading:true})); cloth.position.set(px+.37,1.28,pz); scene.add(cloth);
    const pos = cloth.geometry.attributes.position, base = Float32Array.from(pos.array);
    return (T)=>{ if(reduced) return; for(let i=0;i<pos.count;i++){ const x = base[i*3]; pos.array[i*3+2] = Math.sin(T*3+x*6)*.06*(x+.35); } pos.needsUpdate=true; };
  }
  return null;
}

/* Mensajeros: cuando una tarea depende de otro agente, el que entrega camina por los pasillos y le lleva el resultado */
function buildRoute(a,b){
  const A = rooms[a.room].c, B = rooms[b.room].c;
  if(a.room===b.room) return [{...a.wp},{...b.wp}];
  const dx = B.x-A.x, dz = B.z-A.z, ax = Math.abs(dx)>=Math.abs(dz) ? 'x' : 'z';
  const s = ax==='x' ? Math.sign(dx) : Math.sign(dz);
  const pts = [{...a.wp}];
  if(ax==='x'){
    const Xa = A.x+s*6, Xb = B.x-s*6;
    pts.push({x:a.wp.x,z:A.z},{x:A.x+s*4.4,z:A.z},{x:Xa,z:A.z});
    if(A.z===B.z){ if(Xa!==Xb){ const Zh = A.z===0 ? 6 : A.z-6*Math.sign(A.z); pts.push({x:Xa,z:Zh},{x:Xb,z:Zh}); } }
    else { const Zh = B.z-6*Math.sign(B.z-A.z); pts.push({x:Xa,z:Zh},{x:Xb,z:Zh}); }
    pts.push({x:Xb,z:B.z},{x:B.x-s*4.4,z:B.z},{x:b.wp.x,z:B.z},{...b.wp});
  } else {
    const Za = A.z+s*6, Zb = B.z-s*6;
    pts.push({x:A.x,z:a.wp.z},{x:A.x,z:A.z+s*4.4},{x:A.x,z:Za});
    if(A.x===B.x){ if(Za!==Zb){ const Xv = A.x===0 ? 6 : A.x-6*Math.sign(A.x); pts.push({x:Xv,z:Za},{x:Xv,z:Zb}); } }
    else { const Xv = B.x-6*Math.sign(B.x-A.x); pts.push({x:Xv,z:Za},{x:Xv,z:Zb}); }
    pts.push({x:B.x,z:Zb},{x:B.x,z:B.z-s*4.4},{x:B.x,z:b.wp.z},{...b.wp});
  }
  return pts;
}
function courier(fromId,toId){
  if(!glOK || reduced || S.paused) return false;
  const a = avatars[fromId], b = avatars[toId];
  if(!a || !b || a.kind!=='agent' || b.kind!=='agent') return false;
  if(a.mode!=='seated' || BUSY.has(agentState(fromId)) || S.disabled.has(fromId)) return false;
  if(Object.values(avatars).filter(x=>x.kind==='agent' && /^courier|deliver|return/.test(x.mode)).length>=4) return false;
  a.route = buildRoute(a,b); a.visited = []; a.target = toId; a.mode = 'courierUp'; a.hurry=false;
  a.carry.material.color.set(DEPTS[a.room].color); a.carry.visible = true;
  emit('agent.courier',{agent:fromId,msg:`Lleva el entregable a ${toId}`});
  return true;
}
fx.on('task.started',e=>{
  if(reduced) return;
  const m=S.missions.find(x=>x.id===e.mission_id), task=m && taskById(m,e.task_id);
  if(!task) return;
  task.deps.forEach(id=>{ const dep=taskById(m,id); if(dep.code!==task.code && !courier(dep.code,task.code)) packet(dep.code,task.code); });
});
fx.on('approval.granted',()=>packet('OWNER','MKT-01'));
fx.on('approval.rejected',()=>packet('OWNER','MKT-03'));

/* Movimiento: caminar por la sala, volver al puesto cuando llega trabajo */
function stepWalk(a,dt,spd){
  const tg = a.path[0]; if(!tg) return true;
  const dx = tg.x-a.pos.x, dz = tg.z-a.pos.z, d = Math.hypot(dx,dz), step = spd*dt*Math.min(Math.max(S.speed,1),2);
  if(d>.001) a.yaw = lerpAng(a.yaw, Math.atan2(-dx,-dz), Math.min(1,dt*10));
  a.walkPh += dt*(spd>2?13:9);
  if(d<=step){ a.pos.x=tg.x; a.pos.z=tg.z; a.path.shift(); return a.path.length===0; }
  a.pos.x += dx/d*step; a.pos.z += dz/d*step; return false;
}
function wanderTarget(a){
  const c = rooms[a.room].c;
  if(a.room==='DIR') return {x:c.x+(Math.random()<.5?-1:1)*rnd(1.2,1.8), z:c.z+rnd(-.6,1.1)};
  return {x:c.x+rnd(-1.6,1.6), z:c.z+rnd(-.9,.9)};
}
function faceSomeone(a){
  let best=null, bd=3.2;
  for(const b of Object.values(avatars)){ if(b===a || b.kind!=='agent' || b.room!==a.room || (b.mode!=='idle' && b.mode!=='walk')) continue; const d = Math.hypot(b.pos.x-a.pos.x,b.pos.z-a.pos.z); if(d<bd){ bd=d; best=b; } }
  return best ? Math.atan2(-(best.pos.x-a.pos.x), -(best.pos.z-a.pos.z)) : a.yaw + rnd(-1.4,1.4);
}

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
const HARD = new Set(['RUNNING','WAITING_APPROVAL','FAILED']);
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
function updateAgent(a,st,T,dt){
  const av = a.av, busy = HARD.has(st) || st==='OFF';
  if(a.prev!==st){ if(a.prev==='RUNNING' && st==='COMPLETED' && !reduced) a.celebrateUntil = T+1.6; a.prev = st; }
  if(reduced){ a.mode='seated'; a.sit=1; a.path=[]; a.carry.visible=false; a.pos.set(a.seat.x,0,a.seat.z); a.yaw=0; }
  else {
    if(busy && (a.mode==='courier'||a.mode==='deliver')){ a.path = a.visited.slice().reverse().concat([{...a.seat}]); a.mode='return'; a.hurry=true; a.carry.visible=false; }
    else if(busy && a.mode==='courierUp'){ a.mode='sitting'; a.carry.visible=false; }
    else if(busy){
      if(a.mode==='standing') a.mode='sitting';
      else if(a.mode==='walk'||a.mode==='idle'||a.mode==='huddle'||a.mode==='visit'){ if(a.group){ const G=a.group; a.group=null; G.members=G.members.filter(m=>m!==a); a.speaking=false; } a.path=[{...a.wp},{...a.seat}]; a.mode='toSeat'; a.hurry=true; }
    } else if(false && a.mode==='seated' && T>a.wanderAt && T>a.celebrateUntil){ a.mode='standing'; a.path=[{...a.wp}, wanderTarget(a)]; a.hurry=false; }
    switch(a.mode){
      case 'standing': a.sit = Math.max(0,a.sit-dt*2.2); if(a.sit===0) a.mode='walk'; break;
      case 'walk': if(stepWalk(a,dt,a.after?1.5:1.3)){ if(a.after&&a.group){ a.mode=a.after; a.after=null; } else { a.after=null; a.mode='idle'; a.idleUntil=T+rnd(2.5,6); a.faceYaw=faceSomeone(a); } } break;
      case 'huddle': case 'visit': { const G=a.group; if(!G){ a.mode='toSeat'; a.path=[{...a.wp},{...a.seat}]; break; }
        let tx=G.spot?G.spot.x:0, tz=G.spot?G.spot.z:0; const sp=G.last&&G.last!==a&&G.last.speaking?G.last:null; if(G.other){ const o=G.other; tx=o.pos.x; tz=o.pos.z; } else if(sp){ tx=sp.pos.x; tz=sp.pos.z; }
        a.yaw=lerpAng(a.yaw,Math.atan2(-(tx-a.pos.x),-(tz-a.pos.z)),Math.min(1,dt*6)); break; }
      case 'idle': if(a.faceYaw!=null) a.yaw = lerpAng(a.yaw,a.faceYaw,Math.min(1,dt*4)); if(T>a.idleUntil){ a.path=[{...a.wp},{...a.seat}]; a.mode='toSeat'; a.hurry=false; } break;
      case 'toSeat': if(stepWalk(a,dt,a.hurry?2.6:1.3)) a.mode='sitting'; break;
      case 'sitting': a.yaw = lerpAng(a.yaw,0,Math.min(1,dt*8)); a.after=null; a.sit = Math.min(1,a.sit+dt*2.2); if(a.sit===1){ a.mode='seated'; a.yaw=0; a.wanderAt=T+rnd(8,26); } break;
      case 'courierUp': a.sit = Math.max(0,a.sit-dt*2.6); if(a.sit===0){ a.mode='courier'; a.path = a.route.slice(); } break;
      case 'courier': { const tg = a.path[0], n = a.path.length; const done = stepWalk(a,dt,1.9); if(a.path.length<n) a.visited.push(tg);
        if(done){ a.mode='deliver'; a.deliverUntil = T+1.3; a.carry.visible=false; packet(a.id, a.target); } break; }
      case 'deliver': { const b = avatars[a.target]; a.yaw = lerpAng(a.yaw, Math.atan2(-(b.pos.x-a.pos.x), -(b.pos.z-a.pos.z)), Math.min(1,dt*8));
        if(T>a.deliverUntil){ a.path = a.visited.slice(0,-1).reverse().concat([{...a.seat}]); a.mode='return'; } break; }
      case 'return': if(stepWalk(a,dt,a.hurry?2.6:1.6)){ a.mode='sitting'; a.hurry=false; } break;
    }
  }
  const s = a.sit, walking = /^(walk|toSeat|courier|return)$/.test(a.mode) && a.path.length>0;
  const sw = walking ? Math.sin(a.walkPh)*.6 : 0;
  av.hip.position.y = lerp(.8,.52,s) + (walking ? Math.abs(Math.sin(a.walkPh))*.045 : 0);
  av.legs[0].rotation.x = lerp(0,1.5,s)+sw; av.legs[1].rotation.x = lerp(0,1.5,s)-sw;
  let aL = lerp(.08,1.05,s)-sw*.8, aR = lerp(.08,1.05,s)+sw*.8, zL=0, zR=0, nx=0, ny=0;
  if(st==='RUNNING' && s>.9 && !reduced){ aL += Math.sin(T*16+a.phase)*.13; aR += Math.sin(T*16+a.phase+1.6)*.13; ny = Math.sin(T*.7+a.phase)*.14; nx = .1; }
  if(T<a.celebrateUntil){ const k = Math.sin(T*10)*.25; aL = 2.8+k; aR = 2.8-k; zL = -.3; zR = .3; }
  if(st==='WAITING_DEPENDENCY' && !reduced){ ny = Math.sin(T*.9+a.phase)*.55; nx = -.14; }
  if(st==='WAITING_APPROVAL'){ nx = -.22; }
  if(st==='FAILED' && !reduced){ ny = Math.sin(T*16)*.4; aL = aR = .35; nx = .25; }
  if(st==='OFF'){ nx = .5; aL = aR = .35; }
  if(a.mode==='idle' && !reduced){ ny = Math.sin(T*1.3+a.phase)*.3; aR = .08+Math.max(0,Math.sin(T*2.2+a.phase))*.6; }
  if((a.mode==='huddle'||a.mode==='visit') && !reduced){ if(a.speaking){ aR=.9+Math.sin(T*5+a.phase)*.45; aL=.5+Math.sin(T*4+a.phase)*.3; ny=Math.sin(T*2.4+a.phase)*.35; nx=-.05; } else { ny=Math.sin(T*1.1+a.phase)*.2; nx=.12+Math.max(0,Math.sin(T*2+a.phase))*.1; } }
  if(a.mode==='courier' || a.mode==='courierUp'){ aL = aR = 1.15+(walking?Math.sin(a.walkPh*2)*.05:0); }
  if(a.mode==='deliver'){ const k = Math.min(1,(a.deliverUntil-T)/1.3); aL = aR = .3+1.1*k; nx = .12; }
  av.arms[0].rotation.x = aL; av.arms[1].rotation.x = aR; av.arms[0].rotation.z = zL; av.arms[1].rotation.z = zR;
  const kk = reduced ? 1 : Math.min(1,dt*6); av.neck.rotation.x = lerp(av.neck.rotation.x,nx,kk); av.neck.rotation.y = lerp(av.neck.rotation.y,ny,kk);
  av.torsoMat.color.copy(st==='OFF' ? tmpC.copy(av.shirt).lerp(grey,.75) : av.shirt);
  av.g.position.set(a.pos.x,0,a.pos.z); av.g.rotation.y = a.yaw;
  a.world.set(a.pos.x, av.hip.position.y+.95, a.pos.z);
  updateRig(a,a.id,st,dt,T);
}
function updateOwner(a,T,dt){
  const pend = !!pendingApproval() && !S.paused, c = a.c, av = a.av;
  if(reduced){ a.path=[]; a.yaw=Math.PI; }
  else {
    if(pend && a.mode!=='present' && a.mode!=='toPresent'){ a.path=[{x:c.x,z:c.z-.55}]; a.mode='toPresent'; }
    if(!pend && (a.mode==='present'||a.mode==='toPresent')){ a.mode='pace'; a.path=[]; a.idleUntil=T+1; }
    if(a.mode==='toPresent'){ if(stepWalk(a,dt,1.9)) a.mode='present'; }
    else if(a.mode==='present'){ a.yaw = lerpAng(a.yaw,Math.PI,Math.min(1,dt*6)); }
    else if(a.path.length){ if(stepWalk(a,dt,.9)) a.idleUntil = T+rnd(2,4.5); }
    else { a.yaw = lerpAng(a.yaw,Math.PI,Math.min(1,dt*3)); if(T>a.idleUntil){ a.side = -a.side; a.path=[{x:c.x+a.side*1.15,z:c.z-1.0}]; } }
  }
  const walking = a.path.length>0 && !reduced, sw = walking ? Math.sin(a.walkPh)*.5 : 0;
  av.hip.position.y = .8 + (walking ? Math.abs(Math.sin(a.walkPh))*.04 : 0);
  av.legs[0].rotation.x = sw; av.legs[1].rotation.x = -sw;
  let aL = .08-sw*.7, aR = .08+sw*.7;
  if(a.mode==='present' && !reduced){ aR = 1.75+Math.sin(T*3)*.08; aL = .25; }
  av.arms[0].rotation.x = aL; av.arms[1].rotation.x = aR;
  av.neck.rotation.x = lerp(av.neck.rotation.x, a.mode==='present' ? .18 : 0, reduced?1:Math.min(1,dt*5));
  av.g.position.set(a.pos.x,0,a.pos.z); av.g.rotation.y = a.yaw;
  a.world.set(a.pos.x, 1.75, a.pos.z);
  a.ringMat.opacity = pend && !reduced ? .5+.5*Math.abs(Math.sin(T*4)) : .9;
  const hs = (S.ownerSel||hoverId==='OWNER') ? 1.25 : 1; a.ring.scale.setScalar(reduced?1:lerp(a.ring.scale.x,hs,Math.min(1,dt*10)));
  const target = pend ? 1.8 : 1; const sc = reduced?target:lerp(a.holo.scale.x,target,Math.min(1,dt*4)); a.holo.scale.setScalar(sc); a.holoRing.scale.setScalar(sc);
  if(!reduced){ a.holo.rotation.y += dt*(pend?3:1.2); a.holoRing.rotation.z += dt*(pend?2:.6); a.holo.position.y = 1.25+(pend?.25+Math.sin(T*3)*.08:0); a.holoRing.position.y = a.holo.position.y; }
  updateRig(a,'OWNER',S.paused?'PAUSED':pend?'WAITING_APPROVAL':'AVAILABLE',dt,T);
}

let last = now(), acc = 0, frameRequest=null;
function frame(){
  frameRequest=null;
  if(document.hidden) return;
  frameRequest=requestAnimationFrame(frame);
  const t = now(); const dt = Math.min((t-last)/1000, .1); last = t;
  acc += dt; while(acc>=.25){ tick(.25*S.speed); acc -= .25; }
  if(!glOK || S.view!=='3d') return;
  const T = t/1000, counts = {};
  socialTick(T,dt);
  for(const [id,a] of Object.entries(avatars)){
    if(a.kind==='owner'){ updateOwner(a,T,dt); continue; }
    const st = S.paused ? 'OFF' : agentState(id), col = STATES[st].c;
    if(st==='RUNNING') counts[a.room] = (counts[a.room]||0)+1;
    a.ringMat.color.set(col);
    a.ringMat.opacity = (st==='WAITING_APPROVAL' && !reduced) ? .5+.5*Math.abs(Math.sin(T*4)) : .9;
    const hs = (hoverId===id || S.selected===id) ? 1.3 : 1; a.ring.scale.setScalar(reduced?1:lerp(a.ring.scale.x,hs,Math.min(1,dt*10)));
    a.screenMat.emissive.set(col);
    a.screenMat.emissiveIntensity = reduced ? .6 : st==='RUNNING' ? .75+.3*Math.sin(T*6+a.phase) : st==='WAITING_APPROVAL' ? .4+.5*Math.abs(Math.sin(T*4)) : st==='OFF' ? .15 : .5;
    if(a.kind==='agent'){
      a.holo.visible = st==='RUNNING';
      if(a.holo.visible && !reduced){ a.holo.position.y = 1.85+Math.sin(T*2+a.phase)*.06; a.holo.material.opacity = .3+.2*Math.sin(T*5+a.phase); a.holo.rotation.y = Math.sin(T*.8+a.phase)*.25; }
      updateAgent(a,st,T,dt);
    } else {
      a.scan.visible = st==='RUNNING' && !reduced;
      if(a.scan.visible) a.scan.position.y = .4+((T*.7+a.phase*.25)%1)*1.2;
    }
  }
  let total = 0;
  for(const [code,r] of Object.entries(rooms)){
    const n = counts[code]||0; total += n;
    if(r.ceiling) r.ceiling.visible=camera.position.y<24 && camera.position.distanceTo(controls.target)>20;
    r.act = reduced ? (n>0?1:0) : lerp(r.act, n>0?1:0, Math.min(1,dt*2.5));
    const pulse = reduced ? 1 : .6+.4*Math.sin(T*3+r.c.x);
    r.pad.material.opacity = .035 + .12*r.act*pulse;
    if(r.trim) r.trim.color.copy(r.col).multiplyScalar(.45 + .55*r.act*(reduced?1:.75+.25*Math.sin(T*4+r.c.z)));
    if(r.beam){ r.beam.visible = r.act>.02; r.beam.material.opacity = .8*r.act*(reduced?1:.5+.5*Math.sin(T*7+r.c.z)); }
    if(r.props) r.props(T, r.act, dt);
  }
  if(dust && !reduced){ const p = dust.geometry.attributes.position; for(let i=0;i<p.count;i++){ let y = p.array[i*3+1]+dt*.12; if(y>7.5) y=.3; p.array[i*3+1]=y; p.array[i*3] += Math.sin(T*.3+i)*dt*.03; } p.needsUpdate=true; }
  if(core){
    const busy = !S.paused && active() && active().status==='RUNNING';
    core.spin = reduced ? 0 : lerp(core.spin, busy ? 1+total*.35 : .25, Math.min(1,dt*2));
    core.r1.rotation.z += dt*.7*core.spin; core.r2.rotation.z -= dt*.5*core.spin; core.r3.rotation.y += dt*.9*core.spin;
    core.gem.rotation.y += dt*.9*core.spin; core.halo.rotation.y += dt*.25; core.orbit.rotation.z += dt*.4; core.logo3d.lookAt(camera.position); if(!reduced) core.logo3d.position.y = LOGO3D.y+Math.sin(T*1.1)*.12; if(!reduced) core.gem.position.y = 4.35+Math.sin(T*1.5)*.12;
    core.towerMat.emissiveIntensity = .25 + .25*Math.min(total,4)/4*(reduced?1:.7+.3*Math.sin(T*5));
  }
  for(let i=packets.length-1;i>=0;i--){
    const p = packets[i]; p.t += dt*.7*Math.max(1,S.speed*.7);
    const u = Math.min(p.t,1), a=p.a, b=p.b, m=p.mid, k=1-u;
    p.m.position.set(k*k*a.x+2*k*u*m.x+u*u*b.x, k*k*a.y+2*k*u*m.y+u*u*b.y, k*k*a.z+2*k*u*m.z+u*u*b.z);
    if(!reduced){ const d = trailPool[trailIdx++ % trailPool.length]; d.pos.copy(p.m.position); d.col.copy(p.col); d.life=.45; }
    if(p.t>=1){ scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); packets.splice(i,1); }
  }
  if(trailMesh){ const dummy=trailDummy;let any=false;
    trailPool.forEach((d,i)=>{d.life=Math.max(0,d.life-dt);const f=d.life/.45;
      dummy.position.copy(d.pos);dummy.scale.setScalar(d.life > 0 ? .35+f*.85 : 0);dummy.updateMatrix();trailMesh.setMatrixAt(i,dummy.matrix);
      if(d.life>0){any=true;trailMesh.setColorAt(i,d.col);}
    });
    trailMesh.instanceMatrix.needsUpdate=true;if(trailMesh.instanceColor) trailMesh.instanceColor.needsUpdate=true;trailMesh.visible=any;
  }
  const selId = S.ownerSel ? 'OWNER' : S.selected;
  if(selId && avatars[selId]){ const w = avatars[selId].world; selMarker.visible = true; selMarker.position.set(w.x, w.y+1.1+(reduced?0:Math.sin(T*3)*.12), w.z); if(!reduced) selMarker.rotation.y += dt*1.5; }
  else selMarker.visible = false;
  if(camTween){ camTween.t = Math.min(camTween.t+dt*(camTween.k||1.6),1); const e = camTween.k<1 ? (camTween.t<.5 ? 4*camTween.t**3 : 1-Math.pow(-2*camTween.t+2,3)/2) : 1-Math.pow(1-camTween.t,3);
    controls.target.lerpVectors(camTween.fromT,camTween.toT,e); camera.position.lerpVectors(camTween.fromP,camTween.toP,e); if(camTween.t>=1) camTween=null; }
  if(S.follow && avatars[S.follow] && !camTween){ const w = avatars[S.follow].world; tmpV.set(w.x,0,w.z).sub(controls.target).multiplyScalar(Math.min(1,dt*3)); controls.target.add(tmpV); camera.position.add(tmpV); }
  if(zoomTargetDistance!=null){
    const current=camera.position.distanceTo(controls.target), next=lerp(current,zoomTargetDistance,Math.min(1,dt*11));
    const amount=1-next/current;camera.position.lerp(zoomPoint,amount);controls.target.lerp(zoomPoint,amount);
    if(Math.abs(current-zoomTargetDistance)<.015) zoomTargetDistance=null;
  }
  controls.update(); R.render(scene,camera);
  fpsFrames++;
  if(!fpsStart) fpsStart=t;
  if(t-fpsStart>=2000){
    const fps=Math.round(fpsFrames*1000/(t-fpsStart));
    $('#debug').textContent=`FPS ${fps} · draw calls v5 general ${baselineCalls} / HQ actual ${R.info.render.calls} · ${pixelRatio.toFixed(2)}×`;
    const limit=Math.max(1,Math.min(devicePixelRatio,1.5));
    const next=fps<45 ? Math.max(1,pixelRatio-.1) : fps>56 ? Math.min(limit,pixelRatio+.1) : pixelRatio;
    if(Math.abs(next-pixelRatio)>.01){ pixelRatio=next; R.setPixelRatio(pixelRatio); resize(); }
    fpsStart=t; fpsFrames=0;
  }
  updateLabels(counts);
  if(!firstFrame){ firstFrame = true; $('#loading').hidden = true; }
}

/* ───────── Selección y ficha ───────── */
let cardReturn = null;
function openCard(){ const c = $('#card'); const wasHidden = c.hidden; c.hidden = false; if(wasHidden){ cardReturn = document.activeElement; requestAnimationFrame(()=>c.querySelector('.close')?.focus({preventScroll:true})); } }
function closeCard(){ S.follow=null; S.selected=null; S.ownerSel=false; S.selectedRoom=null; $('#card').hidden = true; dirty(); if(cardReturn && document.contains(cardReturn) && cardReturn!==document.body) cardReturn.focus({preventScroll:true}); cardReturn=null; }
function selectAgent(id, focus=true){ S.selected = id; S.ownerSel = false; S.selectedRoom = null; if(focus && glOK && avatars[id]) focusTo(avatars[id].world.clone().setY(.7), 7); renderCard(); openCard(); dirty(); }
function selectOwner(){ S.ownerSel = true; S.selected = null; S.selectedRoom=null; if(glOK) focusTo(avatars.OWNER.world.clone().setY(.6),8); renderCard(); openCard(); dirty(); }
function selectRoom(code){ S.selectedRoom = code; S.selected=null; S.ownerSel=false; if(glOK) focusTo(roomCenter(code), 17); renderCard(); openCard(); dirty(); }
const CLOSE = `<button class="close" type="button" data-act="close" aria-label="Cerrar ficha"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
function renderCard(){
  const card = $('#card');
  const keep = document.activeElement && card.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  let html;
  if(S.ownerSel){
    const pend = !!pendingApproval();
    html = `${CLOSE}<div class="code">Dirección, avatar del dueño</div><h2 id="cardTitle">Reiner</h2>
      <div class="row">${pill(pend?'WAITING_APPROVAL':'AVAILABLE')}</div>
      <dl class="kv"><dt>Rol</dt><dd>Aprobador final. Nada sale de la sede sin su visto bueno.</dd><dt>Avisos</dt><dd>WhatsApp y CRM</dd><dt>Avatar</dt><dd>Low-poly con rasgos y tatuajes fijos: ojos, serpientes y daga en manos y antebrazos.</dd></dl>
      <div class="row"><button class="btn ${pend?'gold':''}" type="button" data-act="goapprovals" data-k="c-goap">${pend?'Revisar aprobación pendiente':'Ver decisiones anteriores'}</button></div>`;
  } else if(S.selectedRoom){
    const d = DEPTS[S.selectedRoom];
    html = `${CLOSE}<div class="code">${S.selectedRoom}, ${d.zone}</div><h2 id="cardTitle">${d.name}</h2>
      <div class="sec">${AGENTS.filter(a=>a.dept===S.selectedRoom).map(a=>{const st=viewState(a.id);return `<button class="chip" type="button" data-agent="${a.id}" data-k="c-${a.id}" aria-label="${esc(a.name)}, ${STATES[st].label}">${sd(st)}<span class="t">${esc(a.name)}</span><span class="c">${a.id}</span></button>`}).join('')}</div>`;
  } else if(S.selected){
    const a = AG[S.selected], st = viewState(a.id), t = currentTask(a.id), d = DEPTS[a.dept];
    const kind = a.kind==='service' ? 'servicio determinista' : a.kind==='director' ? 'agente director' : 'agente especialista';
    html = `${CLOSE}<div class="code">${a.id}, ${d.name}, ${kind}</div><h2 id="cardTitle">${esc(a.name)}</h2>
      <div class="row">${pill(st)}${t?`<span class="small muted">${esc(t.title)}${t.state==='RUNNING'?`, ${Math.round(t.progress*100)} %`:''}</span>`:''}</div>
      <dl class="kv"><dt>Se encarga de</dt><dd>${esc(a.resp)}</dd><dt>Necesita</dt><dd>${esc(a.inp)}</dd><dt>Entrega</dt><dd>${esc(a.out)}</dd><dt>Límite</dt><dd>${esc(a.limit)}</dd></dl>
      <div class="row">
        <button class="btn primary" type="button" data-act="chat" data-agent="${a.id}" data-k="c-chat">Chatear</button>
        <button class="btn" type="button" data-act="toggle" data-agent="${a.id}" data-k="c-tog">${S.disabled.has(a.id)?'Activar agente':'Desactivar agente'}</button>
        ${glOK && S.view==='3d' && a.kind!=='service'?`<button class="btn ghost" type="button" data-act="follow" data-agent="${a.id}" data-k="c-fol" aria-pressed="${S.follow===a.id}">${S.follow===a.id?'Dejar de seguir':'Seguir con la cámara'}</button>`:''}
      </div>
      ${(()=>{ const ev = S.events.filter(e=>e.agent_code===a.id).slice(-4).reverse(); return ev.length ? `<div class="sec"><h3 class="xs muted" style="margin:0;font-weight:600">Actividad reciente</h3><ul class="act">${ev.map(e=>`<li><span class="mono">${clock(e.created_at).slice(0,5)}</span><span>${esc(e.message||e.type)}</span></li>`).join('')}</ul></div>` : ''; })()}`;
  } else { card.hidden = true; return; }
  if(!patch(card, html)) return;
  if(keep) card.querySelector(`[data-k="${keep}"]`)?.focus({preventScroll:true});
}
$('#card').addEventListener('click', e=>{
  const b = e.target.closest('[data-act],[data-agent]'); if(!b) return;
  const act = b.dataset.act, id = b.dataset.agent;
  if(act==='close') return closeCard();
  if(act==='chat'){ S.chatWith=id; setTab('chat', true); return; }
  if(act==='toggle'){ toggleAgent(id); return; }
  if(act==='focus'){ selectAgent(id,true); return; }
  if(act==='follow'){ S.follow = S.follow===id ? null : id; if(S.follow && touring) setTour(false); renderCard(); return; }
  if(act==='goapprovals'){ setTab('aprob', true); return; }
  if(id) selectAgent(id,true);
});
function toggleAgent(id){
  if(S.disabled.has(id)){ S.disabled.delete(id); emit('agent.enabled',{agent:id,msg:'Activado por Reiner'}); toast('ok','Agente activado',`${id} vuelve a tomar tareas.`); }
  else { S.disabled.add(id); emit('agent.disabled',{agent:id,msg:'Desactivado por Reiner'}); toast('info','Agente desactivado',`${id} no tomará tareas nuevas. Sus tareas quedan en espera.`); }
  renderCard(); dirty();
}

/* ───────── Header, banner, bitácora y avisos ───────── */
function logLine(e){
  const ol = $('#log'); const li = document.createElement('li');
  li.dataset.g = GROUP(e.type);
  const symbol=e.type.startsWith('approval.')?'◇':e.type.startsWith('task.failed')?'×':e.type.startsWith('cost.')?'$':e.type.startsWith('notification.')?'↗':e.type.startsWith('artifact.')?'▣':e.type.startsWith('system.')?'■':'●';
  li.innerHTML = `<span class="seq">#${String(e.sequence).padStart(4,'0')}</span><span class="tm">${clock(e.created_at)}</span><span class="ty"><span aria-hidden="true">${symbol} </span>${esc(e.type)}</span><span class="ag">${esc(e.agent_code||'—')}</span><span class="ms">${esc(e.message)}</span>`;
  if(e.public_state) li.querySelector('.ty').style.color = STATES[e.public_state].c;
  const second=e.created_at.slice(0,19); let group=ol.firstElementChild;
  if(!group || group.dataset.second!==second){ group=document.createElement('li'); group.className='day-row'; group.dataset.second=second; group.dataset.at=e.created_at; ol.prepend(group); }
  group.after(li); while(ol.children.length>240) ol.lastChild.remove();
  renderLogRelative();
  $('#seqTxt').textContent = 'seq ' + e.sequence;
}
function renderLogRelative(){
  const today=new Date().toDateString();
  document.querySelectorAll('#log .day-row').forEach(row=>{
    const d=new Date(row.dataset.at), mins=Math.max(0,Math.floor((Date.now()-d.getTime())/60000));
    row.textContent=(d.toDateString()!==today?d.toLocaleDateString('es-VE'):mins<1?'Hoy · ahora':`Hoy · hace ${mins} min`)+` · ${clock(d)}`;
  });
}
document.querySelectorAll('[data-lf]').forEach(b=>b.addEventListener('click',()=>{
  $('#logBox').dataset.f = b.dataset.lf;
  document.querySelectorAll('[data-lf]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
}));
function toast(kind,head,text,approvalAction){
  const z = $('#toasts'); const d = document.createElement('div'); d.className = 'toast '+kind; d.setAttribute('role', kind==='err' ? 'alert' : 'status');
  d.innerHTML = `<div class="head">${esc(head)}</div><div>${esc(text)}</div>${approvalAction?`<div class="row"><button class="btn ok" type="button" data-wa="yes">Responder APROBAR</button><button class="btn" type="button" data-wa="open">Revisar en el CRM</button></div>`:''}`;
  d.addEventListener('click', e=>{ const b=e.target.closest('[data-wa]'); if(!b) return; if(b.dataset.wa==='yes') approve('WhatsApp'); else setTab('aprob', true); d.remove(); });
  z.prepend(d); while(z.children.length>3) z.lastChild.remove();
  let timer = setTimeout(()=>d.remove(), approvalAction ? 18000 : 6000);
  d.addEventListener('mouseenter',()=>clearTimeout(timer));
  d.addEventListener('focusin',()=>clearTimeout(timer));
  d.addEventListener('mouseleave',()=>{ timer = setTimeout(()=>d.remove(), 4000); });
}
function renderHeader(){
  const p = Math.min(S.spend/S.cap,1);
  const fill = $('#spendFill'); fill.style.width = (p*100)+'%'; fill.style.background = p>.8 ? 'var(--s-failed)' : p>.5 ? 'var(--s-dep)' : 'var(--cyan)';
  $('#spendTxt').textContent = `${fmt$(S.spend)} / $${S.cap.toFixed(2)}`;
  const mt = $('#meter'); mt.setAttribute('aria-valuemax',String(S.cap)); mt.setAttribute('aria-valuenow',S.spend.toFixed(3)); mt.setAttribute('aria-valuetext',`${fmt$(S.spend)} de ${S.cap.toFixed(2)} dólares`);
  const k = $('#kill'), lbl = S.paused ? 'Reanudar' : S.armed ? `Confirmar pausa (${S.armLeft})` : 'Pausar todo';
  $('#killLbl').textContent = lbl; $('#killSr').textContent = lbl;
  k.className = 'btn icon w ' + (S.paused ? 'ok' : S.armed ? 'danger armed' : 'danger');
  k.querySelector('svg').innerHTML = S.paused ? '<path d="M7 4v16l13-8z"/>' : '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
  $('#veil').hidden = !S.paused;
  const bc = $('#bellCount'); bc.hidden = !S.unread; bc.textContent = S.unread;
  $('#bellSr').textContent = S.unread ? `${S.unread} avisos nuevos` : 'sin avisos nuevos';
  const dd = $('#bellDrop');
  if(!dd.hidden) dd.innerHTML = '<h2>Avisos enviados</h2>' + (S.notifs.length ? S.notifs.map(n=>`<div class="notif"><div><span class="chan wa">WhatsApp</span><span class="chan crm">CRM</span><span class="muted xs mono">${clock(n.at)}</span></div><div class="small">${esc(n.text)}</div></div>`).join('') : '<div class="empty">Aún no hay avisos. Te escribo cuando una misión necesite tu aprobación o termine.</div>');
  const m = active(), chip = $('#missionChip');
  if(m){ const st = m.status==='RUNNING' ? (S.paused?'PAUSED':(pendingApproval()?'WAITING_APPROVAL':'RUNNING')) : 'COMPLETED'; chip.innerHTML = `${sd(st)}<b>${esc(m.title)}</b><span class="muted xs">${STATES[st].label}</span>`; chip.setAttribute('aria-label',`Misión activa: ${m.title}, ${STATES[st].label}. Abrir detalle.`); }
  else chip.innerHTML = '<span class="muted">Sin misión activa</span>';
  renderBanner();
}
function renderKpis(){
  const m=active(), done=m?m.tasks.filter(t=>t.state==='COMPLETED').length:0;
  const working=AGENTS.filter(a=>agentState(a.id)==='RUNNING').length;
  const elapsed=m?Math.floor((Date.now()-m.created)/1000):0, mm=Math.floor(elapsed/60), ss=String(elapsed%60).padStart(2,'0');
  const data=[
    ['Misión',m?m.title:'Sin misión',`<i class="ring-progress" style="--progress:${m?Math.round(done/m.tasks.length*100):0}%" aria-hidden="true"></i>`],
    ['Trabajando',`${working}/36`,'<i class="ki"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9.4 5 2.8 5 5.8"/></svg></i>','var(--cyan)',working>0],['Gasto hoy',fmt$(S.spend),'<i class="ki"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></i>','var(--violet-text)',false],
    ['Aprobaciones',String(pendingApproval()?1:0),'<i class="ki"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg></i>','var(--gold)',!!pendingApproval()],['Tiempo',m?`${mm}:${ss}`:'—','<i class="ki"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></i>','var(--muted)',false],
  ];
  data[0][3]='var(--cyan)'; data[0][4]=!!(m&&m.status==='RUNNING');
  patch($('#kpis'),data.map(([label,value,icon,acc,on])=>`<div class="kpi" style="--ka:${acc}" data-on="${on?1:0}">${icon}<div class="kv2"><span>${label}</span><b>${esc(value)}</b></div></div>`).join(''));
}
function renderBanner(){
  const t = pendingApproval(), b = $('#banner'), main = $('#main');
  if(!t){ if(!b.hidden){ b.hidden = true; main.classList.add('nob'); b.dataset.m=''; } return; }
  const m = active(), wait = Math.round((Date.now()-(t.askedAt||Date.now()))/1000);
  if(b.hidden || b.dataset.m !== m.id+t.attempt){
    b.dataset.m = m.id+t.attempt;
    b.innerHTML = `<div class="txt">${sd('WAITING_APPROVAL')}<div><b id="bannerTitle">${esc(m.title)} espera tu aprobación</b><span id="bannerWait"></span></div></div>
      <div class="acts"><button class="btn" type="button" data-bn="review">Revisar</button><button class="btn gold" type="button" data-bn="approve">Aprobar y programar</button></div>`;
    b.hidden = false; main.classList.remove('nob');
  }
  $('#bannerWait').textContent = `Copy versión ${m.copyRev}, creativo y horario listos. Esperando hace ${wait} s.`;
}
$('#banner').addEventListener('click', e=>{
  const b = e.target.closest('[data-bn]'); if(!b) return;
  if(b.dataset.bn==='review') setTab('aprob', true);
  else busyThen(b,'Aprobando…',()=>approve('CRM'));
});
function busyThen(btn, label, fn, ms=450){
  if(btn.classList.contains('busy')) return;
  const html = btn.innerHTML; btn.classList.add('busy'); btn.setAttribute('aria-busy','true'); btn.innerHTML = `<span class="spin" aria-hidden="true"></span>${label}`;
  setTimeout(()=>{ fn(); if(document.contains(btn)){ btn.classList.remove('busy'); btn.removeAttribute('aria-busy'); btn.innerHTML = html; } dirty(); }, reduced ? 0 : ms);
}
$('#kill').addEventListener('click', ()=>{
  if(S.paused){ setPaused(false); return; }
  if(!S.armed){
    S.armLeft = 4; announce('Pulsa de nuevo para pausar a todos los agentes.', true);
    S.armed = setInterval(()=>{ S.armLeft--; if(S.armLeft<=0){ clearInterval(S.armed); S.armed=null; } renderHeader(); },1000);
    renderHeader(); return;
  }
  setPaused(true);
});
$('#bellBtn').addEventListener('click', e=>{ const dd=$('#bellDrop'); dd.hidden=!dd.hidden; $('#bellBtn').setAttribute('aria-expanded',String(!dd.hidden)); if(!dd.hidden) S.unread=0; renderHeader(); e.stopPropagation(); });
document.addEventListener('click', e=>{
  if(!e.target.closest('.bell') && !$('#bellDrop').hidden){ $('#bellDrop').hidden=true; $('#bellBtn').setAttribute('aria-expanded','false'); }
  if(!e.target.closest('#controlHelp') && $('#controlHelp').open) $('#controlHelp').open=false;
  if(!e.target.closest('#legend,#legendBtn') && !$('#legend').hidden){ $('#legend').hidden=true; $('#legendBtn').setAttribute('aria-expanded','false'); }
});
document.addEventListener('keydown', e=>{
  if(e.key!=='Escape') return;
  if($('#controlHelp').open){ e.preventDefault(); e.stopImmediatePropagation(); $('#controlHelp').open=false; $('#controlHelp').querySelector('summary').focus(); return; }
  if(!$('#bellDrop').hidden){ $('#bellDrop').hidden=true; $('#bellBtn').setAttribute('aria-expanded','false'); $('#bellBtn').focus(); return; }
  if(!$('#legend').hidden){ $('#legend').hidden=true; $('#legendBtn').setAttribute('aria-expanded','false'); $('#legendBtn').focus(); return; }
  if(!$('#card').hidden) closeCard();
});
$('#missionChip').addEventListener('click', ()=>setTab('mision', true));
$('#mLive').addEventListener('click', ()=> toast('info','Modo LIVE aún no disponible','LIVE se activa cuando la sede se conecte a Supabase staging y al Mission Engine, en la fase 2. Sigues en DEMO con datos de prueba.'));
const isFull=()=>document.fullscreenElement===$('#vp') || $('#vp').classList.contains('expanded');
function renderFullscreenHud(){
  if(!isFull()) return;
  $('#fsKpis').innerHTML=$('#kpis').innerHTML;
  $('#fsFxMode').value=S.fxMode;
  const m=active(), b=$('#fsBanner');b.hidden=!pendingApproval();
  if(!b.hidden) patch(b,`<span><b>${esc(m.title)}</b> espera tu aprobación</span><span class="row"><button class="btn" type="button" data-fs="review">Revisar</button><button class="btn gold" type="button" data-fs="approve">Aprobar y programar</button></span>`);
}
function syncFullscreen(){
  const on=isFull(), v=$('#vp'), b=$('#fsButton');v.classList.toggle('is-full',on);$('#vpHud').hidden=!on;
  b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Salir de pantalla completa':'Pantalla completa');
  b.querySelector('.tl').textContent=on?'Salir de pantalla completa':'Pantalla completa';
  if(on) v.appendChild($('#toasts'));else document.body.appendChild($('#toasts'));
  renderFullscreenHud();requestAnimationFrame(resize);
}
async function leaveFullscreen(){
  if(document.fullscreenElement===$('#vp')) try{await document.exitFullscreen();}catch(e){}
  $('#vp').classList.remove('expanded');syncFullscreen();
}
async function toggleFullscreen(){
  if(isFull()) return leaveFullscreen();
  const v=$('#vp');
  try{if(!v.requestFullscreen) throw new Error('API no disponible');await v.requestFullscreen();}
  catch(e){v.classList.add('expanded');}
  syncFullscreen();
}
$('#fsButton').addEventListener('click',toggleFullscreen);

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

document.addEventListener('fullscreenchange',syncFullscreen);
$('#fsFxMode').addEventListener('change',e=>setFxMode(e.target.value,true));
$('#fsBanner').addEventListener('click',e=>{
  const b=e.target.closest('[data-fs]');if(!b)return;
  if(b.dataset.fs==='review'){leaveFullscreen().then(()=>setTab('aprob',true));return;}
  busyThen(b,'Aprobando…',()=>approve('CRM'));
});
$('#controlHelpClose').addEventListener('click',e=>{ e.preventDefault(); $('#controlHelp').open=false; });
const ROOM_KEYS=['MKT','DIR','DEV','VEN','CORE','AUD','SUP','REC','ANA'];
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable)return;
  if(e.key==='Escape'&&isFull()){e.preventDefault();e.stopImmediatePropagation();leaveFullscreen();return;}
  if(e.key.toLowerCase()==='f'&&S.view==='3d'&&glOK){e.preventDefault();toggleFullscreen();return;}
  if(e.key==='?'){e.preventDefault();$('#controlHelp').open=!$('#controlHelp').open;return;}
  if(S.view!=='3d'||!glOK)return;
  if(/^[1-9]$/.test(e.key)){e.preventDefault();selectRoom(ROOM_KEYS[Number(e.key)-1]);return;}
  if(e.key.toLowerCase()==='r'){e.preventDefault();$('#overview').click();return;}
  if(['+','=','-','_'].includes(e.key)){e.preventDefault();const r=canvas.getBoundingClientRect();queueZoom(['+','='].includes(e.key)?-115:115,r.left+r.width/2,r.top+r.height/2);return;}
  if(['q','e'].includes(e.key.toLowerCase())){e.preventDefault();const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),e.key.toLowerCase()==='q'?-.13:.13);camera.position.copy(controls.target).add(offset);controls.update();return;}
  const key=e.key.toLowerCase(), f=camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), right=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0)).normalize();
  const delta=new THREE.Vector3();if(key==='arrowup'||key==='w')delta.copy(f);else if(key==='arrowdown'||key==='s')delta.copy(f).negate();else if(key==='arrowright'||key==='d')delta.copy(right);else if(key==='arrowleft'||key==='a')delta.copy(right).negate();
  if(delta.lengthSq()){e.preventDefault();delta.multiplyScalar(1.2);camera.position.add(delta);controls.target.add(delta);controls.update();}
},true);
function setView(v){
  if(v==='3d' && !glOK) v='2d';
  if(v!=='3d'&&isFull()) leaveFullscreen();
  S.view=v; $('#v3d').setAttribute('aria-pressed',String(v==='3d')); $('#v2d').setAttribute('aria-pressed',String(v==='2d'));
  $('#vp').dataset.view=v;$('#fsButton').hidden=v!=='3d';
  $('#debug').hidden = v!=='3d' || !/debug/.test(location.hash); fpsStart=0; fpsFrames=0;
  $('#map2d').hidden = v!=='2d'; $('#overview').hidden = v!=='3d'; $('#legendBtn').hidden = v!=='3d'; $('#tour').hidden = v!=='3d' || reduced; $('#lbls').hidden = v!=='3d'; $('#tip').hidden = true;
  if(v!=='3d' && touring) setTour(false);
  if(v==='2d') $('#legend').hidden = true;
  dirty();
}
$('#v3d').addEventListener('click',()=>{ if(!glOK){ toast('err','Vista 3D no disponible','Este navegador no tiene WebGL activo. El Mapa 2D muestra la misma información.'); return; } setView('3d'); });
$('#v2d').addEventListener('click',()=>setView('2d'));
$('#tour').addEventListener('click',()=>setTour(!touring));
$('#lbls').addEventListener('click', e=>{ const b=e.target.closest('.tag3d'); if(!b) return; if(b.dataset.owner) selectOwner(); else selectRoom(b.dataset.room); });
function renderNow(){
  const el = $('#now'), m = active();
  const run = (m && !S.paused && S.view==='3d') ? m.tasks.filter(t=>t.state==='RUNNING').slice(0,3) : [];
  if(!run.length){ el.hidden = true; return; }
  el.hidden = false;
  patch(el, `<div class="head">Trabajando ahora</div>` + run.map(t=>`<div>${sd('RUNNING')}<b>${t.code}</b><span>${esc(t.title)}</span><span class="pc">${Math.round(Math.min(t.progress,1)*100)} %</span></div>`).join(''));
}
$('#overview').addEventListener('click',()=>{ closeCard(); if(touring) setTour(false); if(glOK){ if(reduced){ camTween=null; controls.target.set(...HOME.t); camera.position.set(...HOME.p); controls.update(); } else camTween={fromT:controls.target.clone(),toT:new THREE.Vector3(...HOME.t),fromP:camera.position.clone(),toP:new THREE.Vector3(...HOME.p),t:0,k:1.2}; } });
$('#legendBtn').addEventListener('click', e=>{ const l=$('#legend'); l.hidden=!l.hidden; $('#legendBtn').setAttribute('aria-expanded',String(!l.hidden)); e.stopPropagation(); });
$('#legend').innerHTML = ['AVAILABLE','QUEUED','RUNNING','WAITING_DEPENDENCY','WAITING_APPROVAL','COMPLETED','FAILED','OFF'].map(s=>`<span>${sd(s)}${STATES[s].label}</span>`).join('');

function renderMap2D(){
  if(S.view!=='2d') return;
  const M = $('#map2d');
  const keep = document.activeElement && M.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  const html = ['MKT','DIR','DEV','VEN','CORE','AUD','SUP','REC','ANA'].map(code=>{
    const d = DEPTS[code];
    const owner = code==='DIR' ? (()=>{ const st=S.paused?'PAUSED':agentState('OWNER'); return `<button class="chip" type="button" data-owner="1" data-k="m-OWNER" aria-pressed="${S.ownerSel}" aria-label="Reiner, dueño, ${STATES[st].label}" style="grid-column:1/-1">${sd(st)}<span class="t">Reiner, dueño</span><span class="c">aprobador</span></button>`; })() : '';
    return `<section class="room2d" style="--rc:${d.color}" aria-label="${d.name}"><h3>${d.name}<small>${d.zone}</small></h3><div class="agents">${owner}${AGENTS.filter(a=>a.dept===code).map(a=>{const st=viewState(a.id);return `<button class="chip" type="button" data-agent="${a.id}" data-k="m-${a.id}" aria-pressed="${S.selected===a.id}" aria-label="${a.id}, ${esc(a.name)}, ${STATES[st].label}">${sd(st)}<span class="t">${esc(a.name)}</span><span class="c">${a.id.split('-')[1]}</span></button>`}).join('')}</div></section>`;
  }).join('');
  if(!patch(M, html)) return;
  if(keep) M.querySelector(`[data-k="${keep}"]`)?.focus({preventScroll:true});
}
$('#map2d').addEventListener('click', e=>{ const b=e.target.closest('[data-agent],[data-owner]'); if(!b) return; if(b.dataset.owner) selectOwner(); else selectAgent(b.dataset.agent,false); });

/* ───────── Pestañas (patrón ARIA tabs: flechas, Inicio y Fin) ───────── */
const TABS = [['mision','Misión'],['aprob','Aprobaciones'],['arts','Artefactos'],['chat','Chat'],['agentes','Agentes'],['costos','Costos'],['stack','Stack']];
function setTab(t, moveFocus){
  S.tab = t; renderTabs(); renderPanel(true);
  if(moveFocus){ const P=$('#panel'); if(innerWidth<1024) P.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'}); P.focus({preventScroll:true}); }
}
function renderTabs(){
  const pend = pendingApproval() ? 1 : 0, T = $('#tabs');
  const sig = S.tab+pend+S.artifacts.length;
  if(T.dataset.sig === sig) return; T.dataset.sig = sig;
  const hadFocus = T.contains(document.activeElement);
  T.innerHTML = TABS.map(([k,l])=>`<button role="tab" type="button" id="tab-${k}" aria-controls="panel" aria-selected="${S.tab===k}" tabindex="${S.tab===k?0:-1}" data-tab="${k}" title="${l}">${svg(k)}<span class="tl">${l}</span>${k==='aprob'&&pend?`<span class="badge"><span class="sr-only">, </span>1<span class="sr-only"> pendiente</span></span>`:''}${k==='arts'&&S.artifacts.length?`<span class="badge c"><span class="sr-only">, </span>${S.artifacts.length}</span>`:''}</button>`).join('');
  $('#panel').setAttribute('aria-labelledby','tab-'+S.tab);
  if(hadFocus) $('#tab-'+S.tab)?.focus();
}
$('#tabs').addEventListener('click', e=>{ const b=e.target.closest('[data-tab]'); if(b) setTab(b.dataset.tab); });
$('#tabs').addEventListener('keydown', e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return; e.preventDefault();
  const i = TABS.findIndex(([k])=>k===S.tab), n = TABS.length;
  const j = e.key==='ArrowRight' ? (i+1)%n : e.key==='ArrowLeft' ? (i-1+n)%n : e.key==='Home' ? 0 : n-1;
  setTab(TABS[j][0]); const nb = $('#tab-'+TABS[j][0]); nb.focus(); nb.scrollIntoView({block:'nearest',inline:'nearest'});
});

/* Solo toca el DOM si cambió algo; si solo cambian anchos de progreso, los parchea en sitio (no rompe clics ni foco) */
const stripW = h => h.replace(/width:[\d.]+%/g,'');
function patch(el, html, force){
  if(!force && el._h===html) return false;
  if(!force && el._h && stripW(el._h)===stripW(html)){
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const nw = tmp.querySelectorAll('[style*="width:"]'), ol = el.querySelectorAll('[style*="width:"]');
    if(nw.length===ol.length){ nw.forEach((n,i)=>{ ol[i].style.width = n.style.width; }); el._h = html; return false; }
  }
  el.innerHTML = html; el._h = html; return true;
}
function renderPanel(force){
  const P = $('#panel'), ae = document.activeElement;
  const head=`<div class="panel-head">${svg(S.tab)}<h2>${TABS.find(([key])=>key===S.tab)[1]}</h2></div>`;
  if(S.tab==='chat'){ if(force || !P.querySelector('.chat')){ P.innerHTML = head+chatShell(); P._h = null; } renderMsgs(); return; }
  if(!force && ae && P.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
  const keep = ae && P.contains(ae) ? ae.dataset.k : null;
  const scroll = P.scrollTop;
  if(!patch(P, head+({mision:viewMission,aprob:viewApprovals,arts:viewArtifacts,agentes:viewAgents,costos:viewCosts,stack:viewStack})[S.tab](), force)) return;
  P.scrollTop = scroll;
  if(keep) P.querySelector(`[data-k="${keep}"]`)?.focus({preventScroll:true});
}

function dagSVG(m){
  const lv = {}; const L = t => lv[t.id] ?? (lv[t.id] = t.deps.length ? 1+Math.max(...t.deps.map(d=>L(taskById(m,d)))) : 0);
  m.tasks.forEach(L);
  const cols = {}; m.tasks.forEach(t=>{ (cols[lv[t.id]] ||= []).push(t); });
  const maxRow = Math.max(...Object.values(cols).map(c=>c.length));
  const DX = 88, DY = 66, PX = 30, PY = 26, W = PX*2 + DX*(Object.keys(cols).length-1), H = PY*2 + DY*(maxRow-1) + 18;
  const P = {}; Object.entries(cols).forEach(([l,arr])=>arr.forEach((t,i)=>{ P[t.id] = {x:PX+l*DX, y:PY + (i + (maxRow-arr.length)/2)*DY}; }));
  const edges = m.tasks.flatMap(t=>t.deps.map(d=>{ const a=P[d], b=P[t.id], dn = taskById(m,d).state==='COMPLETED'; const mx=(a.x+b.x)/2;
    return `<path d="M${a.x+11} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x-11} ${b.y}" fill="none" stroke="${dn?'var(--s-done)':'var(--line-2)'}" stroke-width="${dn?1.6:1.2}" ${dn?'':'stroke-dasharray="3 3"'}/>`; })).join('');
  const nodes = m.tasks.map(t=>{ const p=P[t.id], st=t.state, c=STATES[st].c, hollow = st==='QUEUED'||st==='AVAILABLE';
    return `<g class="dn${st==='RUNNING'?' run':''}${st==='WAITING_APPROVAL'?' ap':''}" data-agent="${t.code}" data-k="d-${t.id}" tabindex="0" role="button" aria-label="${t.id}, ${esc(t.title)}, ${t.code}, ${STATES[st].label}">
      ${st==='RUNNING'?`<circle cx="${p.x}" cy="${p.y}" r="15" fill="none" stroke="${c}" stroke-width="1.5" class="halo"/>`:''}
      ${st==='WAITING_APPROVAL'?`<rect x="${p.x-9}" y="${p.y-9}" width="18" height="18" transform="rotate(45 ${p.x} ${p.y})" fill="${c}"/>`:`<circle cx="${p.x}" cy="${p.y}" r="10" fill="${hollow?'var(--graphite)':c}" stroke="${c}" stroke-width="2"/>`}
      <text x="${p.x}" y="${p.y+24}" text-anchor="middle">${t.code}</text></g>`; }).join('');
  const zoom=S.dagZoom||1;
  return `<div class="dag-zoom" role="group" aria-label="Zoom del flujo"><button class="btn" type="button" data-dz="-1" aria-label="Alejar DAG">−</button><span class="mono xs">${Math.round(zoom*100)} %</span><button class="btn" type="button" data-dz="1" aria-label="Acercar DAG">+</button></div><div class="dag-scroll"><div style="width:${W*zoom}px;height:${H*zoom}px"><svg width="${W}" height="${H}" style="transform:scale(${zoom})" viewBox="0 0 ${W} ${H}" role="group" aria-label="Flujo de tareas de izquierda a derecha">${edges}${nodes}</svg></div></div>`;
}
function viewMission(){
  const m = active();
  const done = m ? m.tasks.filter(t=>t.state==='COMPLETED').length : 0;
  const nextDay = m ? Math.min(m.day+1,31) : 12;
  const running = m && m.status==='RUNNING';
  const st = m ? (m.status==='RUNNING' ? (S.paused?'PAUSED':(pendingApproval()?'WAITING_APPROVAL':'RUNNING')) : 'COMPLETED') : null;
  const head = m ? `<div class="box">
      <div class="row" style="justify-content:space-between;align-items:flex-start"><div style="min-width:0"><div class="mono xs muted">${m.id}, plantilla Instagram</div><h2>${esc(m.title)}</h2></div>${pill(st)}</div>
      <div class="prog" role="progressbar" aria-label="Avance de la misión" aria-valuemin="0" aria-valuemax="${m.tasks.length}" aria-valuenow="${done}"><i style="width:${done/m.tasks.length*100}%"></i></div>
      <div class="stats"><span><b>${done}</b> de ${m.tasks.length} tareas</span><span>Costo <b>${fmt$(m.cost)}</b></span><span><b>${m.retries}</b> reintento(s)</span></div>
      <div class="row"><span class="small muted" id="spdL">Velocidad de la simulación</span><div class="seg" role="group" aria-labelledby="spdL">${[1,2,4].map(v=>`<button type="button" data-speed="${v}" data-k="sp-${v}" aria-pressed="${S.speed===v}">${v}×</button>`).join('')}</div></div>
    </div>` : `<div class="empty"><b>No hay misión activa.</b>Lanza una desde el formulario de abajo.</div>`;
  const tasks = m ? `<section class="sec" aria-labelledby="fl"><h3 id="fl">Flujo de la misión</h3><div class="box dag">${dagSVG(m)}</div></section><section class="sec" aria-labelledby="gt"><h3 id="gt">Tareas</h3><div class="tasks">${m.tasks.map(t=>{
      const s = t.state;
      return `<button type="button" class="task ${s==='RUNNING'||s==='WAITING_APPROVAL'?'cur':''}" data-agent="${t.code}" data-k="t-${t.id}" data-s="${s}" aria-label="${t.id}, ${esc(t.title)}, ${t.code}, ${STATES[s].label}${t.attempt>1?', intento '+t.attempt:''}">
        ${sd(s)}<span class="ti"><span>${esc(t.title)}</span><span>${STATES[s].label}</span></span>
        <span class="meta"><span class="mono">${t.id}</span><span class="mono">${t.code}</span>${t.deps.length?`<span>depende de ${t.deps.join(', ')}</span>`:''}<span class="tag">${esc(t.model)}</span>${t.attempt>1?`<span class="tag att">intento ${t.attempt}</span>`:''}${t.blocked?`<span class="tag att">agente desactivado</span>`:''}</span>
        ${s==='RUNNING'?`<span class="prog" aria-hidden="true"><i style="width:${Math.min(t.progress,1)*100}%"></i></span>`:''}
      </button>`}).join('')}</div></section>` : '';
  return `${head}
  <form class="box" id="launchForm" novalidate aria-labelledby="nm">
    <h3 id="nm">Nueva misión</h3>
    <div class="form-row">
      <label class="field">Plantilla<select id="tplIn" data-k="f-tpl"><option value="instagram">Post de Instagram</option><option disabled>Propuesta comercial (fase 2)</option><option disabled>Clasificar leads (fase 2)</option></select></label>
      <label class="field">Día<input id="dayIn" data-k="f-day" type="number" inputmode="numeric" min="1" max="31" value="${nextDay}" aria-describedby="dayHelp${S.errors.day?' dayErr':''}" ${S.errors.day?'aria-invalid="true"':''}></label>
      <button class="btn primary" id="launchBtn" data-k="f-launch" type="submit" ${running?'aria-disabled="true"':''}>Lanzar misión</button>
    </div>
    ${S.errors.day?`<span class="err" id="dayErr">${esc(S.errors.day)}</span>`:''}
    <span class="small muted" id="dayHelp">${running?'Una misión activa a la vez en el MVP. Lanza la siguiente cuando esta termine.':'El día sale del Calendario Maestro de 31 días.'}</span>
  </form>
  ${tasks}
  <section class="sec" aria-labelledby="hi"><h3 id="hi">Historial</h3><div class="box list" style="padding-block:var(--sp-1)">${S.history.slice().reverse().map(h=>`<div class="h"><span>${esc(h.title)}</span><span class="r" data-s="COMPLETED">Completada</span><small class="mono">${h.id}, ${h.when}</small><small>${fmt$(h.cost)}, ${h.dur}, ${h.retries} reint.</small></div>`).join('')}</div></section>
  <details class="sec" id="jsonDet" ${S.jsonOpen?'open':''}><summary>Último evento (contrato de ai_task_events)</summary><pre class="json">${esc(JSON.stringify(S.lastEvent,null,2))}</pre></details>`;
}
function viewApprovals(){
  const m = active(), t = pendingApproval();
  let pend = `<div class="empty"><b>Nada pendiente.</b>Cuando una misión llegue a tu revisión te aviso por WhatsApp y aparece aquí.</div>`;
  if(t){
    const copy = S.artifacts.find(a=>a.mission===m.id && a.kind==='Copy');
    const img = S.artifacts.find(a=>a.mission===m.id && a.kind==='Imagen');
    const sch = S.artifacts.find(a=>a.mission===m.id && a.kind==='Horario');
    pend = `<div class="box hl">
      <div class="row" style="justify-content:space-between;align-items:flex-start"><div style="min-width:0"><div class="mono xs muted">${m.id}, ${t.id}</div><h2>${esc(m.title)}</h2></div>${pill('WAITING_APPROVAL')}</div>
      ${img?`<img class="creative" src="${img.img}" alt="Creativo del post: fondo grafito con el texto “Tu WhatsApp responde solo, 24/7” y la marca RAI Agency">`:''}
      ${copy?`<div class="art sec"><h3>${esc(copy.title)} <span class="muted small">(${esc(copy.meta)})</span></h3><div class="body">${esc(copy.body)}</div></div>`:''}
      ${sch?`<div class="small"><b>Horario:</b> ${esc(sch.body.split('\n')[0])}</div>`:''}
      <div class="small"><b>Auditoría:</b> calidad aprobada, riesgo bajo.</div>
      <div class="row"><button class="btn gold" type="button" data-ap="yes" data-k="ap-yes">Aprobar y programar</button></div>
      <form class="sec" id="rejForm" novalidate>
        <label class="field">Qué cambiar<textarea id="rejReason" data-k="ap-txt" placeholder="Ej.: más corto y directo" aria-describedby="rejHelp${S.errors.rej?' rejErr':''}" ${S.errors.rej?'aria-invalid="true"':''}></textarea></label>
        ${S.errors.rej?`<span class="err" id="rejErr">${esc(S.errors.rej)}</span>`:''}<span class="hint" id="rejHelp">MKT-03 reescribe con tu nota y vuelve a pasar por Auditoría antes de pedirte aprobación otra vez.</span>
        <div class="row"><button class="btn" type="submit" data-k="ap-no">Devolver con cambios</button></div>
      </form>
    </div>`;
  }
  return `<section class="sec" aria-labelledby="ap1"><h3 id="ap1">Pendiente</h3>${pend}</section>
  <section class="sec" aria-labelledby="ap2"><h3 id="ap2">Decisiones anteriores</h3>${S.approvals.length?`<div class="box list" style="padding-block:var(--sp-1)">${S.approvals.map(a=>`<div class="h"><span>${esc(a.title)}</span><span class="r" data-s="${a.result==='Aprobado'?'COMPLETED':'WAITING_DEPENDENCY'}">${a.result}</span><small class="mono">${clock(a.at)}, vía ${a.via}</small><small>${a.reason?esc(a.reason):''}</small></div>`).join('')}</div>`:'<div class="empty">Todavía no has tomado decisiones en esta sesión.</div>'}</section>
  <p class="note">Ningún agente publica, envía ni gasta sin tu aprobación.</p>`;
}
function viewArtifacts(){
  if(!S.artifacts.length) return '<div class="empty"><b>Sin artefactos todavía.</b>Aquí aparecen el copy, el creativo, los hashtags, el horario, la validación, los riesgos y el reporte a medida que los agentes entregan.</div>';
  return S.artifacts.map(a=>`<article class="box art" aria-labelledby="${a.id}">
    <header><h3 id="${a.id}">${esc(a.title)}</h3><span class="mono xs muted">${a.id}</span></header>
    <div class="row xs muted"><span class="tag">${esc(a.kind)}</span><span class="mono">${a.agent}</span><span>${esc(a.meta||'')}</span><span class="mono">${clock(a.at)}</span></div>
    ${a.img?`<img src="${a.img}" alt="Creativo 1080×1350 con el texto “Tu WhatsApp responde solo, 24/7”">`:`<div class="body">${esc(a.body)}</div>`}
  </article>`).join('');
}
function chatShell(){
  const opts = AGENTS.map(a=>`<option value="${a.id}" ${S.chatWith===a.id?'selected':''}>${a.id}, ${esc(a.name)}</option>`).join('');
  return `<div class="chat">
    <label class="field">Hablar con<select id="chatSel">${opts}</select></label>
    <div class="qs" role="group" aria-label="Preguntas rápidas"><button type="button" data-q="¿Qué estás haciendo ahora?">¿Qué estás haciendo?</button><button type="button" data-q="¿Qué entregas y con qué límites?">¿Qué entregas?</button><button type="button" data-q="Publica el post ya">Publica ya</button></div>
    <div class="msgs" id="msgs" role="log" aria-live="polite" aria-label="Conversación"></div>
    <form class="compose" id="chatForm"><label class="sr-only" for="chatIn">Mensaje para el agente</label><input id="chatIn" autocomplete="off" placeholder="Escribe al agente…"><button class="btn primary" id="chatSend" type="submit" disabled>Enviar</button></form>
  </div>`;
}
function renderMsgs(){
  const box = $('#msgs'); if(!box) return;
  const list = S.chats[S.chatWith] || [], a = AG[S.chatWith];
  box.innerHTML = (list.length ? list.map(m=>`<div class="msg ${m.from==='me'?'me':'ag'}">${esc(m.text)}${m.from!=='me'?'<span class="demo">Respuesta simulada (DEMO). En la fase 2 responde el modelo a través del Worker.</span>':''}</div>`).join('')
    : `<div class="empty"><b>${a.id}, ${esc(a.name)}</b>${a.kind==='service'?'Es un servicio determinista: responde con su estado y sus reglas, no genera contenido.':'Pregúntale por su tarea actual o por lo que entrega.'}</div>`)
    + (S.typing===S.chatWith ? `<div class="typing"><span class="sr-only">${a.id} está escribiendo</span><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></div>` : '');
  box.scrollTop = box.scrollHeight;
}
function reply(a, text){
  const st = agentState(a.id), t = currentTask(a.id), low = text.toLowerCase();
  if(a.kind==='service') return `Soy un servicio, no un agente generativo. ${a.resp}. Estado: ${STATES[st].label.toLowerCase()}.${t?` Tarea: ${t.title}.`:''}`;
  if(/publica|envía|envia|manda|gasta|paga/.test(low)) return `No puedo hacerlo por mi cuenta. Mi límite: ${a.limit.toLowerCase()}. Toda salida externa pasa por tu aprobación en el CRM o por WhatsApp.`;
  if(/haciendo|estado|avance|cómo vas|como vas/.test(low)) return t ? `Estoy en “${t.title}”${t.state==='RUNNING'?`, al ${Math.round(t.progress*100)} %`:` (${STATES[t.state].label.toLowerCase()})`}.` : `Ahora estoy ${STATES[st].label.toLowerCase()}. No tengo tareas en la misión activa.`;
  if(/entrega|límite|limite|haces/.test(low)) return `Me encargo de: ${a.resp.toLowerCase()}. Necesito: ${a.inp.toLowerCase()}. Entrego: ${a.out.toLowerCase()}. Límite: ${a.limit.toLowerCase()}.`;
  if(a.id==='MKT-03' && /corto|cambia|ajusta|tono/.test(low)) return 'Entendido. Para que el cambio quede registrado, devuélvelo desde Aprobaciones con tu nota: genero una versión nueva y vuelve a pasar por Auditoría.';
  return `${a.name} aquí. Recibido; lo anoto en la misión activa y te confirmo cuando haya cambios.`;
}
function sendChat(text){
  const id = S.chatWith; (S.chats[id] ||= []).push({from:'me',text,at:Date.now()}); S.typing = id; renderMsgs();
  emit('chat.message',{agent:id,msg:text.slice(0,60)});
  setTimeout(()=>{ S.chats[id].push({from:'ag',text:reply(AG[id],text),at:Date.now()}); if(S.typing===id) S.typing=null; if(S.tab==='chat' && S.chatWith===id) renderMsgs(); }, reduced ? 200 : 900);
}
function viewAgents(){
  const on = AGENTS.length - S.disabled.size;
  return `<p class="note"><b style="color:var(--fg)">${on} de 36</b> activos. Si desactivas un agente, sus tareas quedan en espera; el historial no se borra.</p>` +
  Object.keys(DEPTS).map(code=>{
    const d = DEPTS[code];
    return `<section class="sec" aria-labelledby="dh-${code}"><h3 class="dept-head" id="dh-${code}"><i style="background:${d.color}" aria-hidden="true"></i>${d.name} <span class="muted mono xs">${code}</span></h3>
      <div>${AGENTS.filter(a=>a.dept===code).map(a=>{const st=viewState(a.id);return `<div class="agent-row"><button class="n" type="button" data-agent="${a.id}" data-k="ag-${a.id}"><small>${a.id}</small>${esc(a.name)}<span class="sr-only">, ${STATES[st].label}</span></button>${sd(st)}<button class="sw" type="button" role="switch" aria-checked="${!S.disabled.has(a.id)}" aria-label="${esc(a.name)} activo" data-sw="${a.id}" data-k="sw-${a.id}"></button></div>`}).join('')}</div></section>`;
  }).join('') + `<p class="note">El editor de instrucciones, herramientas y permisos por agente llega en la fase 2.</p>`;
}
function viewCosts(){
  const byDept = S.deptSpend; let max = 0; Object.values(byDept).forEach(v=>max=Math.max(max,v));
  const p = Math.min(S.spend/S.cap,1);
  return `<div class="box"><h3>Gasto de hoy</h3>
    <div class="row" style="justify-content:space-between;align-items:baseline"><span class="big">${fmt$(S.spend)}</span><span class="muted small">de $${S.cap.toFixed(2)} diarios</span></div>
    <div class="prog" role="progressbar" aria-label="Gasto contra el tope" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><i style="width:${p*100}%;background:${p>.8?'var(--s-failed)':'var(--cyan)'}"></i></div>
    <form id="capForm" class="form-row" novalidate>
      <label class="field">Tope diario en dólares<input id="capIn" data-k="cap" type="number" inputmode="decimal" step="0.01" min="0.01" value="${S.cap}" aria-describedby="capHelp${S.errors.cap?' capErr':''}" ${S.errors.cap?'aria-invalid="true"':''}></label>
      <span></span><button class="btn" type="submit" data-k="capSave">Guardar tope</button>
    </form>
    ${S.errors.cap?`<span class="err" id="capErr">${esc(S.errors.cap)}</span>`:''}
    <span class="small muted" id="capHelp">Al llegar al tope, CORE-04 pausa a todos los agentes. Prueba con 0.05 para verlo.</span>
  </div>
  <section class="sec" aria-labelledby="cd"><h3 id="cd">Por departamento</h3><div class="box bars">${Object.keys(byDept).length?Object.entries(byDept).sort((a,b)=>b[1]-a[1]).map(([d,v])=>`<div class="b"><span>${DEPTS[d].name}</span><span class="t" aria-hidden="true"><i style="width:${max?v/max*100:0}%;background:${DEPTS[d].color}"></i></span><span>${fmt$(v)}</span></div>`).join(''):'<div class="small muted">Sin gasto todavía.</div>'}</div></section>
  <section class="sec" aria-labelledby="rm"><h3 id="rm">Qué modelo usa cada tarea (CORE-02)</h3><div class="box tbl" style="padding:var(--sp-2) var(--sp-3)"><table class="t"><thead><tr><th scope="col">Tipo de tarea</th><th scope="col">Modelo</th><th scope="col">Motivo</th></tr></thead><tbody>
    <tr><td>Clasificar, validar, reportar</td><td>Haiku</td><td>Barato y rápido</td></tr>
    <tr><td>Copy, estrategia, revisión</td><td>Sonnet</td><td>Calidad de escritura</td></tr>
    <tr><td>Arquitectura y casos difíciles</td><td>Opus</td><td>Solo con tu aprobación</td></tr>
    <tr><td>Métricas y horarios</td><td>SQL determinista</td><td>Sin costo de LLM</td></tr>
  </tbody></table></div></section>
  <p class="note">Montos simulados (DEMO).</p>`;
}
function viewStack(){
  const L = (c,t,d) => `<div class="layer" style="--lc:${c}"><b>${t}</b><span>${d}</span></div>`;
  return `<section class="sec" aria-labelledby="sa"><h3 id="sa">Arquitectura de producción</h3><div class="arch">
    ${L('#f38020','Cloudflare Pages: interfaz','Vite + React + TypeScript + React Three Fiber para este mundo 3D, con el Mapa 2D como respaldo. Deploy automático desde GitHub.')}
    <div class="arrow">Realtime para estados, REST para acciones</div>
    ${L('#3ecf8e','Supabase: esquema staging','Postgres con RLS: ai_departments, ai_agents, ai_missions, ai_tasks, ai_runs, ai_task_events, ai_approvals, ai_artifacts. Auth del CRM, Storage para creativos y Realtime para mover la escena.')}
    <div class="arrow">El motor escribe eventos y estados</div>
    ${L('#f38020','Cloudflare Workers: Mission Engine (fase 2)','Queues para las tareas, un Durable Object por misión para orden y reintentos, Cron para el Calendario Maestro y webhook de WhatsApp para responder APROBAR.')}
    <div class="arrow">Llamadas con tope de gasto</div>
    ${L('#8b4dff','Modelos','Claude API (Haiku, Sonnet, Opus) elegido por CORE-02 y un generador de imagen para creativos. Las claves viven solo en los secretos del Worker.')}
  </div></section>
  <section class="sec" aria-labelledby="sb"><h3 id="sb">Cómo se construye</h3><div class="arch">
    ${L('#f2bf5a','Claude Code, principal','Lee CLAUDE.md, que importa AGENTS.md. Trabaja por fases con ESTADO-SESION.md como fuente de verdad.')}
    ${L('#f2bf5a','OpenCode con Codex, respaldo','Entra cuando se acaban los límites de Claude. Lee el mismo AGENTS.md y el mismo ESTADO-SESION.md, en la misma rama, y sigue donde quedó el otro.')}
    ${L('#f2bf5a','Blender por script','build_greybox.py genera salas y puestos con nombres ws_DEPT-0N y exporta GLB más un manifiesto.')}
  </div></section>
  <p class="note">SQL, deploy, push a main y cualquier cambio en el CRM requieren tu aprobación explícita.</p>`;
}

/* Delegación de eventos del panel */
$('#panel').addEventListener('click', e=>{
  const dz=e.target.closest('[data-dz]'); if(dz){S.dagZoom=Math.max(.75,Math.min(1.75,(S.dagZoom||1)+Number(dz.dataset.dz)*.25));renderPanel(true);return;}
  const sp = e.target.closest('[data-speed]'); if(sp){ S.speed = +sp.dataset.speed; renderPanel(true); $(`[data-k="sp-${S.speed}"]`)?.focus(); return; }
  const ap = e.target.closest('[data-ap="yes"]'); if(ap){ busyThen(ap,'Aprobando…',()=>{ approve('CRM'); renderPanel(true); }); return; }
  const sw = e.target.closest('[data-sw]'); if(sw){ toggleAgent(sw.dataset.sw); renderPanel(true); $(`[data-k="sw-${sw.dataset.sw}"]`)?.focus(); return; }
  const q = e.target.closest('[data-q]'); if(q){ sendChat(q.dataset.q); return; }
  const ag = e.target.closest('[data-agent]'); if(ag){ selectAgent(ag.dataset.agent,true); return; }
});
let dagDrag=null;
$('#panel').addEventListener('pointerdown',e=>{
  const sc=e.target.closest('.dag-scroll');if(!sc || e.target.closest('g.dn')) return;
  dagDrag={sc,x:e.clientX,y:e.clientY,left:sc.scrollLeft,top:sc.scrollTop};sc.setPointerCapture(e.pointerId);
});
$('#panel').addEventListener('pointermove',e=>{if(dagDrag){dagDrag.sc.scrollLeft=dagDrag.left+dagDrag.x-e.clientX;dagDrag.sc.scrollTop=dagDrag.top+dagDrag.y-e.clientY;}});
$('#panel').addEventListener('pointerup',()=>{dagDrag=null;});
$('#panel').addEventListener('pointercancel',()=>{dagDrag=null;});
$('#panel').addEventListener('keydown', e=>{ if((e.key==='Enter'||e.key===' ') && e.target.matches('g.dn')){ e.preventDefault(); selectAgent(e.target.dataset.agent,true); } });
$('#panel').addEventListener('submit', e=>{
  e.preventDefault();
  const f = e.target;
  if(f.id==='launchForm'){
    if(active() && active().status==='RUNNING'){ toast('info','Ya hay una misión en curso','Espera a que termine antes de lanzar otra.'); return; }
    const d = parseInt($('#dayIn').value,10);
    if(!(d>=1 && d<=31)){ S.errors.day = 'Escribe un día entre 1 y 31 del Calendario Maestro.'; renderPanel(true); $('#dayIn').focus(); return; }
    S.errors.day = null;
    busyThen($('#launchBtn'),'Lanzando…',()=>{ launch(d); toast('ok','Misión lanzada',`Post Instagram, día ${d}: DIR-01 ya está repartiendo el trabajo.`); renderPanel(true); });
  }
  if(f.id==='rejForm'){
    const v = $('#rejReason').value.trim();
    if(v.length<4){ S.errors.rej = 'Escribe qué cambiar para que MKT-03 sepa qué ajustar.'; renderPanel(true); $('#rejReason').focus(); return; }
    S.errors.rej = null; reject(v); renderPanel(true);
  }
  if(f.id==='capForm'){
    const v = parseFloat($('#capIn').value);
    if(!(v>0)){ S.errors.cap = 'El tope debe ser mayor que 0. Ejemplo: 5.00'; renderPanel(true); $('#capIn').focus(); return; }
    S.errors.cap = null; S.cap = v; toast('ok','Tope guardado',`El gasto diario se detiene en $${v.toFixed(2)}.`); checkCap(); renderHeader(); renderPanel(true);
  }
  if(f.id==='chatForm'){
    const inp = $('#chatIn'), text = inp.value.trim(); if(!text) return;
    inp.value=''; $('#chatSend').disabled = true; sendChat(text); inp.focus();
  }
});
$('#panel').addEventListener('toggle', e=>{ if(e.target.id==='jsonDet') S.jsonOpen = e.target.open; }, true);
$('#panel').addEventListener('input', e=>{ if(e.target.id==='chatIn') $('#chatSend').disabled = !e.target.value.trim(); });
$('#panel').addEventListener('change', e=>{ if(e.target.id==='chatSel'){ S.chatWith = e.target.value; renderMsgs(); } });

/* ───────── Ciclo de UI ───────── */
let uiQ = null, pressing = false;
document.addEventListener('pointerdown', ()=>{ pressing = true; }, true);
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev, ()=>setTimeout(()=>{ pressing = false; dirty(); },0), true));
function dirty(){ if(uiQ) return; uiQ = requestAnimationFrame(()=>{ uiQ=null; renderHeader(); renderKpis(); renderFullscreenHud(); renderLogRelative(); renderTabs(); renderNow(); if(pressing) return; if(S.tab!=='chat') renderPanel(false); renderMap2D(); if(!$('#card').hidden) renderCard(); }); }
setInterval(()=>{ const m = active(); if((m && m.status==='RUNNING') || pendingApproval()) dirty(); }, 700);

/* ───────── Arranque ───────── */
const start = () => {
  initGL();
  loadAvatars();
  setFxMode(requestedFxMode);
  if(!glOK){ $('#loading').hidden = true; toast('info','Vista 2D','Este navegador no tiene WebGL activo. El Mapa 2D muestra la misma información.'); }
  setView(!glOK || innerWidth < 768 ? '2d' : '3d');
  if(S.view==='2d') $('#loading').hidden = true;
  setTab('mision');
  launch(12);
  frameRequest=requestAnimationFrame(frame);
};
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden && frameRequest===null){ last=now(); acc=0; fpsStart=0; fpsFrames=0; frameRequest=requestAnimationFrame(frame); }
});
(document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('600 64px "Chakra Petch"'),document.fonts.load('500 22px "IBM Plex Sans"')]).catch(()=>{}).finally(start) : start();
window.__HQ={get avatars(){return avatars},get camera(){return camera},get controls(){return controls},get scene(){return scene},rooms:()=>rooms,setTween:v=>{camTween=v},T:()=>now()/1000,SOC,startHuddle,startVisit,say,S};
})();
