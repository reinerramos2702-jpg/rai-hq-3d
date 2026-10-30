import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Convierte los glTF autocontenidos de Quaternius en GLB con una sola malla
// esquelética por personaje. Descarta clips prohibidos y datos sin uso.
const root = process.cwd();
const names = ['Suit', 'Casual_2', 'Casual_Hoodie', 'Worker'];
const allowed = new Set(['Idle', 'Idle_Neutral', 'Walk', 'Run', 'Wave', 'Interact', 'HitRecieve']);
const forbidden = /Pistol|Gun|Revolver|Rifle|Sword|Knife|Weapon|Shield/i;
const sizes = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
const components = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const align = n => (n + 3) & ~3;

function makeGLB(name) {
  const source = JSON.parse(readFileSync(join(root, 'assets', 'avatars', `${name}.gltf`), 'utf8'));
  if (source.buffers.length !== 1 || !source.buffers[0].uri?.startsWith('data:')) throw new Error(`${name}: se esperaba un buffer embebido`);
  if (source.images?.some(image => image.uri && !image.uri.startsWith('data:'))) throw new Error(`${name}: imagen externa`);
  const oldBin = Buffer.from(source.buffers[0].uri.split(',')[1], 'base64');
  const removed=new Set(), removedNames=[];
  const banNode=i=>{ if(removed.has(i)) return; removed.add(i);removedNames.push(source.nodes[i].name||`node ${i}`);for(const child of source.nodes[i].children||[]) banNode(child); };
  source.nodes.forEach((node,i)=>{if(forbidden.test(node.name||'') || (node.mesh!==undefined && forbidden.test(source.meshes[node.mesh]?.name||''))) banNode(i);});
  const nodeMap=new Map(source.nodes.map((node,i)=>[i,i]).filter(([i])=>!removed.has(i)).map(([i],index)=>[i,index]));
  const safeMeshes=new Set(source.nodes.filter((node,i)=>!removed.has(i)&&node.mesh!==undefined).map(node=>node.mesh));
  if(!safeMeshes.size) throw new Error(`${name}: sin mallas tras filtrar accesorios`);
  const read = (idx, row, col = 0) => {
    const a = source.accessors[idx], v = source.bufferViews[a.bufferView];
    if (a.sparse) throw new Error(`${name}: accessor sparse sin soporte`);
    const offset = (v.byteOffset || 0) + (a.byteOffset || 0) + row * (v.byteStride || sizes[a.componentType] * components[a.type]) + col * sizes[a.componentType];
    const n = a.componentType === 5121 ? oldBin.readUInt8(offset) : a.componentType === 5123 ? oldBin.readUInt16LE(offset) : a.componentType === 5125 ? oldBin.readUInt32LE(offset) : oldBin.readFloatLE(offset);
    return a.normalized ? n / (a.componentType === 5121 ? 255 : 65535) : n;
  };
  const values = { POSITION: [], NORMAL: [], JOINTS_0: [], WEIGHTS_0: [], COLOR_0: [], TEXCOORD_0: [], indices: [] };
  let count = 0;
  const category = material => /^(Skin)/i.test(material) ? 2 : /Hair|Eyebrows|Moustache/i.test(material) ? 3 : /Tie/i.test(material) ? 4 : /^Eye$/i.test(material) ? 0 : 1;
  for (const [meshId,mesh] of source.meshes.entries()) {
    if(!safeMeshes.has(meshId) || forbidden.test(mesh.name||'')) continue;
    for (const primitive of mesh.primitives) {
    const a = primitive.attributes, length = source.accessors[a.POSITION].count;
    const mat = source.materials[primitive.material], color = mat.pbrMetallicRoughness?.baseColorFactor || [1, 1, 1, 1];
    for (let i = 0; i < length; i++) {
      for (let j = 0; j < 3; j++) { values.POSITION.push(read(a.POSITION, i, j)); values.NORMAL.push(read(a.NORMAL, i, j)); }
      for (let j = 0; j < 4; j++) { values.JOINTS_0.push(read(a.JOINTS_0, i, j)); values.WEIGHTS_0.push(read(a.WEIGHTS_0, i, j)); }
      for (let j = 0; j < 3; j++) values.COLOR_0.push(color[j] * (a.COLOR_0 === undefined ? 1 : read(a.COLOR_0, i, j)));
      values.TEXCOORD_0.push(category(mat.name), 0); // código de material para variantes en el navegador
    }
    const indices = source.accessors[primitive.indices];
    for (let i = 0; i < indices.count; i++) values.indices.push(count + read(primitive.indices, i));
    count += length;
    }
  }
  const keep = source.animations.filter(a => allowed.has(a.name));
  if (keep.length !== allowed.size) throw new Error(`${name}: faltan clips requeridos: ${[...allowed].filter(n => !keep.some(a => a.name === n))}`);
  const oldIds = new Set(source.skins.map(s => s.inverseBindMatrices));
  keep.forEach(animation => animation.samplers.forEach(s => { oldIds.add(s.input); oldIds.add(s.output); }));
  const chunks = [], views = [], accessors = [], oldMap = new Map();
  let total = 0;
  const add = (buffer, target) => {
    const padded = Buffer.alloc(align(buffer.length)); buffer.copy(padded);
    const index = views.length; views.push({ buffer: 0, byteOffset: total, byteLength: buffer.length, ...(target ? { target } : {}) });
    chunks.push(padded); total += padded.length; return index;
  };
  for (const oldId of [...oldIds].sort((a, b) => a - b)) {
    const accessor = source.accessors[oldId], view = source.bufferViews[accessor.bufferView];
    const begin = view.byteOffset || 0;
    const newView = add(oldBin.subarray(begin, begin + view.byteLength));
    oldMap.set(oldId, accessors.length);
    accessors.push({ ...accessor, bufferView: newView });
  }
  const typed = {
    POSITION: [Float32Array, 5126, 'VEC3'], NORMAL: [Float32Array, 5126, 'VEC3'],
    JOINTS_0: [Uint8Array, 5121, 'VEC4'], WEIGHTS_0: [Float32Array, 5126, 'VEC4'],
    COLOR_0: [Float32Array, 5126, 'VEC3'], TEXCOORD_0: [Float32Array, 5126, 'VEC2'],
    indices: [count > 65535 ? Uint32Array : Uint16Array, count > 65535 ? 5125 : 5123, 'SCALAR'],
  };
  const attrs = {};
  for (const [key, arr] of Object.entries(values)) {
    const [Type, componentType, type] = typed[key], data = new Type(arr);
    const view = add(Buffer.from(data.buffer), key === 'indices' ? 34963 : 34962);
    const acc = { bufferView: view, componentType, count: key === 'indices' ? arr.length : count, type };
    if (key === 'POSITION') {
      acc.min = [0, 1, 2].map(j => Math.min(...arr.filter((_, i) => i % 3 === j)));
      acc.max = [0, 1, 2].map(j => Math.max(...arr.filter((_, i) => i % 3 === j)));
    }
    const idx = accessors.push(acc) - 1;
    if (key === 'indices') attrs.indices = idx; else attrs[key] = idx;
  }
  const nodes = source.nodes.filter((_,i)=>!removed.has(i)).map(n => ({ ...n, ...(n.children?{children:n.children.filter(i=>nodeMap.has(i)).map(i=>nodeMap.get(i))}:{}) }));
  const meshNodes = nodes.filter(n => n.mesh !== undefined);
  meshNodes.forEach((n, i) => { if (i === 0) n.mesh = 0; else { delete n.mesh; delete n.skin; } });
  const gltf = {
    asset: { version: '2.0', generator: 'RAI embed-assets / Quaternius CC0' },
    scene: source.scene, scenes: source.scenes.map(s=>({...s,nodes:s.nodes.filter(i=>nodeMap.has(i)).map(i=>nodeMap.get(i))})), nodes,
    skins: source.skins.map(s => ({ ...s, joints:s.joints.map(i=>nodeMap.get(i)), ...(s.skeleton!==undefined?{skeleton:nodeMap.get(s.skeleton)}:{}), inverseBindMatrices: oldMap.get(s.inverseBindMatrices) })),
    meshes: [{ name: `${name}_unified`, primitives: [{ attributes: Object.fromEntries(Object.entries(attrs).filter(([k]) => k !== 'indices')), indices: attrs.indices, material: 0 }] }],
    materials: [{ name: 'VertexPalette', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: .83 }, doubleSided: false }],
    animations: keep.map(a => ({ ...a, channels:a.channels.filter(ch=>nodeMap.has(ch.target.node)).map(ch=>({...ch,target:{...ch.target,node:nodeMap.get(ch.target.node)}})), samplers: a.samplers.map(s => ({ ...s, input: oldMap.get(s.input), output: oldMap.get(s.output) })) })),
    buffers: [{ byteLength: total }], bufferViews: views, accessors,
  };
  const json = Buffer.from(JSON.stringify(gltf)), jsonPad = Buffer.alloc(align(json.length), 0x20); json.copy(jsonPad);
  const bin = Buffer.concat(chunks); const out = Buffer.alloc(12 + 8 + jsonPad.length + 8 + bin.length);
  out.write('glTF', 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(jsonPad.length, 12); out.write('JSON', 16); jsonPad.copy(out, 20);
  const off = 20 + jsonPad.length; out.writeUInt32LE(bin.length, off); out.write('BIN\0', off + 4); bin.copy(out, off + 8);
  console.log(`${name}: eliminados [${removedNames.join(', ')||'ninguno'}]; ${source.animations.length} → ${keep.length} clips; ${source.meshes.length} → 1 malla; ${(out.length / 1048576).toFixed(2)} MiB GLB`);
  return out.toString('base64');
}

const version=(process.argv[2]||'7').replace(/^v/i,'');
if(!/^\d+$/.test(version)) throw new Error('Versión numérica requerida');
const file = join(root, 'docs', '03-wireframes', `prototipo-hq-v${version}.html`);
const html = readFileSync(file, 'utf8');
const marker = /\/\* AVATAR_ASSETS_BEGIN \*\/[\s\S]*?\/\* AVATAR_ASSETS_END \*\//;
if (!marker.test(html)) throw new Error(`Faltan marcadores de assets en v${version}`);
const assets = Object.fromEntries(names.map(name => [name, makeGLB(name)]));
const output = html.replace(marker, `/* AVATAR_ASSETS_BEGIN */const EMBEDDED_AVATARS = ${JSON.stringify(assets)};/* AVATAR_ASSETS_END */`);
const bytes = Buffer.byteLength(output);
if (bytes >= 15_000_000) throw new Error(`v${version} supera 15 MB: ${bytes} bytes; no se escribió`);
writeFileSync(file, output);
console.log(`v${version}: ${(bytes / 1_000_000).toFixed(2)} MB (${bytes} bytes)`);
