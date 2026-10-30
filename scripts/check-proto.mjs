import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const file = process.argv[2] || 'docs/03-wireframes/prototipo-hq-v5.html';
const html = readFileSync(file, 'utf8');
const inline = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1]).filter(Boolean);
if (!inline.length) throw new Error(`No se encontró un script inline en ${file}`);
const result = spawnSync(process.execPath, ['--check'], {
  input: inline.at(-1), encoding: 'utf8', stdio: ['pipe', 'inherit', 'inherit'],
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);
console.log(`Sintaxis válida: ${file}`);
