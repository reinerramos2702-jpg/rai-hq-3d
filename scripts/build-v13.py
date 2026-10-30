#!/usr/bin/env python3
"""v12 -> v13: paleta RAI (negro cósmico, violeta galaxia, azul nébula, oro) + logo 3D + cielo estelar.
Uso: python3 scripts/build-v13.py   (no modifica v12)"""
import re, sys
from pathlib import Path
W = Path(__file__).resolve().parent.parent / 'docs' / '03-wireframes'
s = (W/'prototipo-hq-v12.html').read_text(encoding='utf-8')

# 1) Paleta global (CSS + JS): navy -> negro cósmico violáceo; marca -> logo
MAP = {
 '#0f1422':'#07050f','#141a29':'#0d0a1a','#192034':'#130e26','#1f2740':'#1a1334','#2a3350':'#2e2257','#3a4570':'#4a3585',
 '#1c2338':'#17102c','#1f2742':'#1a1334','#e7eaf3':'#f5efe2','#9aa3bd':'#b4a9d0','#808aa8':'#9a8fbd','#9aa6c8':'#c9b8ff',
 '#d3aa58':'#f2bf5a','#20c4ea':'#52a0ff','#8058df':'#8b4dff','#a58bf0':'#b79bff','#9a86e8':'#b59cff','#6b45d1':'#7634e8',
 '#e0b968':'#ffd57a','#1a1405':'#1a1002',
 # escena 3D
 '#0d1120':'#07050f','#0c111e':'#06040d','#161d30':'#0f0a20','#2b3454':'#2a1f4d','#232b44':'#241a45','#1a2033':'#150f2b',
 '#262e48':'#251b47','#20283f':'#1d1540','#1a1f33':'#150f2b','#2c344f':'#2a2150','#0e121c':'#0b0818','#11151f':'#0c0919',
 '#151a29':'#0f0b20','#2c3350':'#2f2557','#26304d':'#3a2a73','#1c2440':'#1a1236','#8e99b1':'#b3a6d8','#3a4260':'#352a63',
 '#231a52':'#3d1b8a','#121833':'#150a33','#090c16':'#04020a','#c3cdff':'#d3c4ff','#141a2b':'#120a26','#7f9bff':'#8a6bff',
 '#b9c6ff':'#ffe3a0','#a9bcff':'#b9a6ff','#b6cfff':'#ffe7b0','#8aa9f5':'#f2bf5a','#d23f3f':'#d23f3f',
}
for a,b in MAP.items(): s = s.replace(a,b).replace(a.upper(),b)
s = s.replace('rgba(32,196,234','rgba(82,160,255').replace('rgba(128,88,223','rgba(139,77,255').replace('rgba(211,170,88','rgba(242,191,90')
# Departamentos armonizados con el logo
for a,b in {'#c35bd8':'#d65bf0','#4f8df5':'#7a74ff','#5ad1c0':'#4fd6c4','#e8893a':'#f08a3a'}.items(): s = s.replace(a,b)

# 2) Marca: logo vectorial (diamante + órbita + aro dorado) y wordmark dorado
LOGO = ('<svg width="26" height="26" viewBox="0 0 26 26"><defs>'
 '<linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#f2bf5a"/><stop offset="1" stop-color="#9a5f10"/></linearGradient>'
 '<linearGradient id="cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9a8ff"/><stop offset=".55" stop-color="#7a3df0"/><stop offset="1" stop-color="#f2bf5a"/></linearGradient></defs>'
 '<circle cx="13" cy="14" r="10.5" fill="none" stroke="url(#lg)" stroke-width="1"/>'
 '<ellipse cx="13" cy="8.6" rx="8.4" ry="2.4" fill="none" stroke="url(#lg)" stroke-width=".8" transform="rotate(-12 13 8.6)"/>'
 '<path d="M13 1.6 17.4 8.6 13 15.6 8.6 8.6z" fill="url(#cr)" stroke="#ffe9a8" stroke-width=".6"/>'
 '<path d="M5 22V15.5h3.4a2 2 0 0 1 0 4H5m3.2 0 2 2.5M12 22l2.5-6.5L17 22m-4.5-2h4M20.5 15.5V22" fill="none" stroke="url(#lg)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>')
s = re.sub(r'<svg width="18" height="18" viewBox="0 0 18 18">.*?</svg>', LOGO, s, count=1, flags=re.S)
s = s.replace('<h1>RAI <span>HQ</span></h1>','<h1>RAI <span>HQ</span><i class="spark" aria-hidden="true"></i></h1>')

# 3) CSS de refinamiento (sin desenfoques)
CSS = r'''
/* ══ v13 · Ecosistema RAI: negro cósmico, violeta galaxia, azul nébula, oro ══ */
:root{
  --gold-hi:#ffe9a8; --gold-lo:#9a5f10;
  --gold-grad:linear-gradient(135deg,#ffe9a8 0%,#f2bf5a 45%,#b87a1a 100%);
  --gold-line:linear-gradient(90deg,transparent,rgba(242,191,90,.65),rgba(139,77,255,.55),transparent);
  --galaxy:radial-gradient(120% 90% at 20% 0%,rgba(139,77,255,.22),transparent 55%),radial-gradient(90% 80% at 100% 10%,rgba(82,160,255,.14),transparent 60%),radial-gradient(80% 70% at 50% 110%,rgba(242,191,90,.08),transparent 60%);
  --sh-1:0 1px 0 rgba(255,233,168,.06) inset,0 8px 22px rgba(3,1,10,.55);
}
html{background:#05030b}
body{background:
  radial-gradient(1.2px 1.2px at 12% 18%,rgba(255,233,168,.9),transparent 60%),radial-gradient(1px 1px at 78% 8%,#fff,transparent 60%),
  radial-gradient(1.4px 1.4px at 44% 36%,rgba(183,155,255,.9),transparent 60%),radial-gradient(1px 1px at 90% 52%,rgba(255,233,168,.8),transparent 60%),
  radial-gradient(1px 1px at 22% 74%,#fff,transparent 60%),radial-gradient(1.2px 1.2px at 63% 88%,rgba(82,160,255,.9),transparent 60%),
  radial-gradient(1px 1px at 6% 48%,rgba(255,255,255,.8),transparent 60%),radial-gradient(1px 1px at 55% 12%,rgba(255,233,168,.7),transparent 60%),
  var(--galaxy),#05030b;background-attachment:fixed}
::selection{background:rgba(242,191,90,.35);color:#fff}
:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
*{scrollbar-width:thin;scrollbar-color:#4a3585 transparent}
.mark{width:40px;height:40px;background:radial-gradient(circle at 50% 30%,#2a1560,#0a0618 70%);border:1px solid rgba(242,191,90,.55);border-radius:12px;box-shadow:0 0 0 1px rgba(139,77,255,.25),0 6px 18px rgba(139,77,255,.28),inset 0 1px 0 rgba(255,233,168,.25)}
.brand h1{font-size:var(--fs-xl);letter-spacing:.16em;font-weight:700;display:flex;align-items:center;gap:.35em}
.brand h1 span{background:var(--gold-grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.brand h1 .spark{width:6px;height:6px;margin-left:2px;transform:rotate(45deg);background:var(--gold-grad);display:inline-block}
.brand p{letter-spacing:.14em;text-transform:uppercase;font-size:10.5px;color:var(--faint)}
.btn{border-color:var(--line-2);background:linear-gradient(180deg,#1a1334,#110b24);letter-spacing:.01em}
.btn:hover{border-color:rgba(242,191,90,.6);color:var(--gold-hi)}
.btn.primary{background:linear-gradient(135deg,#9a5cff,#6a2fe0);border-color:#b79bff;color:#fff;box-shadow:0 6px 16px rgba(139,77,255,.35)}
.btn.gold{background:var(--gold-grad);border-color:var(--gold-hi);color:var(--on-gold);box-shadow:0 6px 18px rgba(242,191,90,.28)}
.btn.gold:hover{filter:brightness(1.08);color:var(--on-gold)}
.kpi{background:linear-gradient(180deg,#17102c,#0d0a1a);box-shadow:inset 0 1px 0 rgba(255,233,168,.12),0 10px 24px rgba(3,1,10,.5)}
.side,.log,.card{position:relative;background:linear-gradient(180deg,rgba(26,19,52,.96),rgba(10,7,22,.98));border-color:#2e2257;box-shadow:inset 0 1px 0 rgba(255,233,168,.08),var(--sh-2)}
.card{position:absolute}
.side::before,.log::before,.card::before{content:"";position:absolute;left:12px;right:12px;top:0;height:1px;background:var(--gold-line);pointer-events:none}
.tabs{border-bottom-color:#2e2257;background:linear-gradient(180deg,rgba(139,77,255,.08),transparent)}
.tabs button[aria-selected="true"]{background:linear-gradient(180deg,rgba(139,77,255,.22),rgba(139,77,255,.06));color:var(--gold-hi);box-shadow:inset 0 -2px 0 var(--gold)}
.tabs .badge{background:var(--gold-grad);color:var(--on-gold)}
.chip:hover{border-color:rgba(242,191,90,.45);background:#1a1334}
.vp{border-color:#3a2a73;box-shadow:0 0 0 1px rgba(242,191,90,.18),0 24px 60px rgba(3,1,10,.7),0 0 40px rgba(139,77,255,.14)}
.card h2,.panel h2,.panel h3{letter-spacing:.02em}
'''
s = s.replace('</style>', CSS+'\n</style>', 1)

# 4) Escena 3D: cielo estelar, bordes y vigas doradas, pasillos dorados
s = s.replace("const laneMat = new THREE.MeshBasicMaterial({color:'#52a0ff',transparent:true,opacity:.07",
              "const laneMat = new THREE.MeshBasicMaterial({color:'#f2bf5a',transparent:true,opacity:.1")
s = s.replace("const beamM = new THREE.MeshBasicMaterial({color:'#8b4dff'});","const beamM = new THREE.MeshBasicMaterial({color:'#f2bf5a'});")
s = s.replace("new THREE.BoxGeometry(38.4,.05,38.4), new THREE.MeshBasicMaterial({color:'#2e2257'})","new THREE.BoxGeometry(38.4,.05,38.4), new THREE.MeshBasicMaterial({color:'#f2bf5a'})")
STARS = '''
  // Cielo estelar RAI (puntos, sin desenfoque)
  { const n=900, p=new Float32Array(n*3), col=new Float32Array(n*3), pal=[[1,.91,.66],[.72,.6,1],[.32,.63,1],[1,1,1]];
    for(let i=0;i<n;i++){ const u=Math.random()*Math.PI*2, v=Math.acos(Math.random()*.9+.08), r=150;
      p[i*3]=r*Math.sin(v)*Math.cos(u); p[i*3+1]=r*Math.cos(v); p[i*3+2]=r*Math.sin(v)*Math.sin(u);
      const c=pal[i%4]; col.set(c,i*3); }
    const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(p,3)); sg.setAttribute('color',new THREE.BufferAttribute(col,3));
    scene.add(new THREE.Points(sg,new THREE.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.9,depthWrite:false,fog:false}))); }
'''
s = s.replace("  if(THREE.RoomEnvironment){", STARS+"  if(THREE.RoomEnvironment){",1)

# 5) Núcleo: cristal del logo (diamante alargado violeta-oro) + aro dorado + RAI 3D dorado
OLD = "const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(.55,0), new THREE.MeshStandardMaterial({color:'#52a0ff',emissive:'#52a0ff',emissiveIntensity:.6,flatShading:true}));\n  gem.position.y=4.35; g.add(gem);"
assert OLD in s, 'gem no encontrado'
NEW = '''const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.62,0), new THREE.MeshStandardMaterial({color:'#9a5cff',emissive:'#7a3df0',emissiveIntensity:.75,metalness:.35,roughness:.18,flatShading:true}));
  gem.scale.set(.85,1.55,.85); gem.position.y=4.35; g.add(gem);
  const gemEdge = new THREE.LineSegments(new THREE.EdgesGeometry(gem.geometry), new THREE.LineBasicMaterial({color:'#ffe9a8'})); gem.add(gemEdge);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.9,.035,6,96), new THREE.MeshBasicMaterial({color:'#f2bf5a'})); halo.position.y=4.35; g.add(halo);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.15,.02,4,64), new THREE.MeshBasicMaterial({color:'#ffe9a8'})); orbit.position.y=4.5; orbit.rotation.x=Math.PI/2.15; orbit.rotation.z=-.2; g.add(orbit);
  const logo3d = new THREE.Group(); logo3d.position.y=7.1; g.add(logo3d);
  try{ if(THREE.FontLoader && THREE.TextGeometry){ new THREE.FontLoader().load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/fonts/helvetiker_bold.typeface.json', font=>{
      const tg = new THREE.TextGeometry('RAI',{font,size:1.15,height:.28,curveSegments:6,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2}); tg.center();
      const gold = new THREE.MeshStandardMaterial({color:'#f2bf5a',emissive:'#5a3300',emissiveIntensity:.5,metalness:.92,roughness:.22});
      const txt = new THREE.Mesh(tg,gold); txt.castShadow=true; logo3d.add(txt);
      const sub = new THREE.Mesh(new THREE.TextGeometry('Agency',{font,size:.3,height:.06,curveSegments:4}).center(), new THREE.MeshStandardMaterial({color:'#ffe9a8',metalness:.8,roughness:.3})); sub.position.y=-.95; logo3d.add(sub); }); } }catch(e){}'''
s = s.replace(OLD, NEW)
s = s.replace("core = {r1,r2,r3,gem,towerMat,spin:0};","core = {r1,r2,r3,gem,halo,orbit,logo3d,towerMat,spin:0};")
s = s.replace("core.gem.rotation.y += dt*.9*core.spin;","core.gem.rotation.y += dt*.9*core.spin; core.halo.rotation.y += dt*.25; core.orbit.rotation.z += dt*.4; core.logo3d.rotation.y = Math.sin(T*.5)*.32;")
# scripts extra para texto 3D
s = s.replace('<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>',
 '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FontLoader.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/geometries/TextGeometry.js"></script>',1)
assert 'FontLoader.js' in s
(W/'prototipo-hq-v13.html').write_text(s,encoding='utf-8'); print('ok', len(s))

# 6) Changelog
cl = W/'CHANGELOG-prototipo.md'
cl.write_text(cl.read_text(encoding='utf-8').rstrip()+'''

## v13 — 2026-10-18 · Ecosistema RAI: paleta del logo + núcleo 3D (Claude)
- Base: copia de v12 (generada con `scripts/build-v13.py`; v12 intacta).
- Paleta: negro cósmico `#07050f`, violeta galaxia `#8b4dff`, azul nébula `#52a0ff`, oro `#f2bf5a` (degradado `#ffe9a8→#f2bf5a→#b87a1a`), texto cálido `#f5efe2`. Estados semánticos (éxito/fallo/aprobación) se conservan.
- Interfaz: fondo estelar + nebulosa, filete dorado-violeta en paneles, pestañas activas doradas, botones con degradado (primario violeta, dorado), logo vectorial (diamante + órbita + aro) y wordmark dorado. Sin desenfoques.
- 3D: cielo estrellado (900 puntos), bordes y vigas doradas, pasillos dorados, suelo y mobiliario violeta-negro, núcleo con cristal diamante violeta-oro + aro dorado + órbita, y letras `RAI` / `Agency` doradas 3D flotando sobre el núcleo (requiere cargar `FontLoader` y fuente desde jsDelivr; si falla, el resto sigue).
''',encoding='utf-8')
