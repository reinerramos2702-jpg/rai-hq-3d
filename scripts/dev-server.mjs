// Servidor local del HQ 3D con recarga automática. Sin dependencias (solo Node).
// Uso:  node scripts/dev-server.mjs [--open] [--port 5173] [--dir docs/03-wireframes/hq-dev]
// Cambios en .css → se reemplaza el estilo sin recargar. Cualquier otro cambio → recarga la página.
import http from 'node:http';
import { readFile, stat, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, normalize, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (name, fallback) => { const i = process.argv.indexOf(name); return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : fallback; };
const ROOT = resolve(here, '..', arg('--dir', join('docs', '03-wireframes', 'hq-dev')));
const START_PORT = Number(arg('--port', process.env.PORT || 5173));
const OPEN = process.argv.includes('--open');

if (!existsSync(join(ROOT, 'index.html'))) { console.error(`No encuentro index.html en ${ROOT}`); process.exit(1); }

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};

const CLIENT = `<script>(function(){try{var es=new EventSource('/__reload');
es.addEventListener('css',function(){document.querySelectorAll('link[rel=stylesheet]').forEach(function(l){var h=l.getAttribute('href');if(!h||/^https?:/.test(h))return;l.href=h.split('?')[0]+'?t='+Date.now();});console.log('[dev] CSS actualizado');});
es.addEventListener('reload',function(){console.log('[dev] recargando…');location.reload();});
es.onerror=function(){console.warn('[dev] servidor desconectado');};}catch(e){}})();</script>`;

const clients = new Set();
let timer = null, pendingCss = true;
function broadcast(kind) { for (const res of clients) res.write(`event: ${kind}\ndata: ${Date.now()}\n\n`); }
function onChange(file) {
  if (!file || /(^|[\\/])(\.git|node_modules)([\\/]|$)/.test(file)) return;
  pendingCss = pendingCss && /\.css$/i.test(file);
  clearTimeout(timer);
  timer = setTimeout(() => { const kind = pendingCss ? 'css' : 'reload'; pendingCss = true; console.log(`[${new Date().toLocaleTimeString()}] ${file} → ${kind}`); broadcast(kind); }, 120);
}
// Vigilancia por sondeo (cada 400 ms): funciona igual en Windows, macOS y Linux, sin depender de fs.watch.
const snap = new Map();
async function walk(dir, out = new Map()) {
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) await walk(full, out);
    else { const st = await stat(full).catch(() => null); if (st) out.set(full, `${st.mtimeMs}:${st.size}`); }
  }
  return out;
}
async function poll(first) {
  const now = await walk(ROOT);
  if (!first) {
    for (const [f, sig] of now) if (snap.get(f) !== sig) onChange(f.slice(ROOT.length + 1));
    for (const f of snap.keys()) if (!now.has(f)) onChange(f.slice(ROOT.length + 1));
  }
  snap.clear(); for (const [f, sig] of now) snap.set(f, sig);
}
await poll(true);
setInterval(() => poll(false).catch(() => {}), 400);

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/__reload') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write('retry: 800\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    let rel = normalize(decodeURIComponent(url.pathname)).replace(/^([\\/])+/, '');
    if (rel === '' || rel.endsWith(sep)) rel = join(rel, 'index.html');
    const file = resolve(ROOT, rel);
    if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403); return res.end('Prohibido'); }
    const info = await stat(file).catch(() => null);
    if (!info || !info.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('No encontrado: ' + url.pathname); }
    let body = await readFile(file);
    const ext = extname(file).toLowerCase();
    if (ext === '.html') body = Buffer.from(body.toString('utf8').replace('</body>', CLIENT + '\n</body>'));
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Length': body.length });
    res.end(body);
  } catch (err) { res.writeHead(500); res.end(String(err)); }
});

function listen(port, tries = 0) {
  server.once('error', e => { if (e.code === 'EADDRINUSE' && tries < 20) listen(port + 1, tries + 1); else { console.error(e.message); process.exit(1); } });
  server.listen(port, '127.0.0.1', () => {
    const link = `http://localhost:${port}/`;
    console.log(`\n  RAI HQ 3D · servidor local con recarga automática\n  ${link}\n  Carpeta: ${ROOT}\n  Ctrl+C para detener\n`);
    if (OPEN) exec(process.platform === 'win32' ? `start "" "${link}"` : process.platform === 'darwin' ? `open "${link}"` : `xdg-open "${link}"`);
  });
}
listen(START_PORT);
