// Empaqueta hq-dev en UN solo HTML (para compartir o archivar una versión).
// Uso: node scripts/bundle-hq.mjs v15   →  docs/03-wireframes/prototipo-hq-v15.html
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wire = resolve(here, '..', 'docs', '03-wireframes');
const dev = join(wire, 'hq-dev');
const tag = process.argv[2];
if (!tag || !/^v\d+/.test(tag)) { console.error('Indica la versión, por ejemplo: node scripts/bundle-hq.mjs v15'); process.exit(1); }
const outFile = join(wire, `prototipo-hq-${tag}.html`);
if (existsSync(outFile)) { console.error(`${outFile} ya existe; elige otra versión (nunca se sobrescriben).`); process.exit(1); }

const read = p => readFileSync(join(dev, p));
const dataUri = p => 'data:image/png;base64,' + read(p).toString('base64');
let html = read('index.html').toString('utf8');
let js = read('js/app.js').toString('utf8');
const css = read('css/app.css').toString('utf8');

const imgs = readdirSync(join(dev, 'img')).filter(f => f.endsWith('.png'));
for (const f of imgs) { const uri = dataUri('img/' + f); html = html.split(`img/${f}`).join(uri); js = js.split(`img/${f}`).join(uri); }

const models = {};
for (const f of readdirSync(join(dev, 'models')).filter(f => f.endsWith('.glb'))) models[f.replace(/\.glb$/, '')] = read('models/' + f).toString('base64');

html = html.replace('<link rel="stylesheet" href="css/app.css">', () => `<style>\n${css}\n</style>`);
html = html.replace('<script src="js/app.js"></script>', () => `<script>window.HQ_EMBEDDED=${JSON.stringify(models)};</script>\n<script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);
writeFileSync(outFile, html);
console.log(`Listo: ${outFile} (${(html.length / 1048576).toFixed(1)} MB)`);
