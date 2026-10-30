#!/usr/bin/env python3
"""Contexto reciente RAI Agency: resume lo nuevo de cada proyecto en .md + .json.
Uso: python contexto_reciente.py --root "C:/Users/PC/Documents/RAI Agency" [--dias 7] [--out <carpeta>] [--completo]
Lee solo archivos de estado (ESTADO-SESION, CHANGELOG, decisiones), git log y NOMBRES de archivos recientes. Nunca .env."""
import argparse, json, os, re, subprocess, datetime as dt
from pathlib import Path

EXCL_DIRS = {'node_modules','.git','dist','build','.next','.wrangler','.venv','venv','__pycache__','.cache','.turbo','coverage','.vercel','.idea','.vscode'}
MARK = ('.git','CLAUDE.md','AGENTS.md','package.json','README.md')
SECRET = re.compile(r'(sk-[A-Za-z0-9_\-]{10,}|eyJ[\w-]{10,}\.[\w-]+\.[\w-]+|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[bpa]-[\w-]{10,}|\b[A-Fa-f0-9]{32,}\b)')
red = lambda s: SECRET.sub('[oculto]', s or '')
iso = lambda t: dt.datetime.fromtimestamp(t).isoformat(timespec='minutes')

def is_project(p: Path):
    return any((p/m).exists() for m in MARK) or (p/'docs'/'ESTADO-SESION.md').exists() or (p/'ESTADO-SESION.md').exists()

def find_projects(root: Path):
    out = []
    for d in sorted(x for x in root.iterdir() if x.is_dir() and not x.name.startswith('.')):
        if is_project(d): out.append(d); continue
        subs = [s for s in sorted(d.iterdir()) if s.is_dir() and not s.name.startswith('.') and is_project(s)]
        out.extend(subs if subs else [d])
    return out

def read_head(f: Path, n=60, cap=4000):
    try: return red('\n'.join(f.read_text(encoding='utf-8', errors='ignore').splitlines()[:n]))[:cap]
    except Exception: return ''

def read_tail(f: Path, n=40, cap=3000):
    try: return red('\n'.join(f.read_text(encoding='utf-8', errors='ignore').splitlines()[-n:]))[:cap]
    except Exception: return ''

def section_items(text, keys=('pendiente','siguiente','next','próximo','proximo','tareas')):
    items, on = [], False
    for line in text.splitlines():
        if line.lstrip().startswith('#'):
            on = any(k in line.lower() for k in keys); continue
        if on and re.match(r'\s*([-*]|\d+[.)])\s+', line):
            items.append(red(re.sub(r'^\s*([-*]|\d+[.)])\s+', '', line).strip()))
    return items[:15]

def walk_recent(p: Path, since: float, limit=25, max_files=20000):
    found, seen = [], 0
    for dirpath, dirnames, files in os.walk(p):
        dirnames[:] = [d for d in dirnames if d not in EXCL_DIRS and not d.startswith('.')]
        for f in files:
            seen += 1
            if seen > max_files: break
            if f.startswith('.env') or f.endswith(('.lock','.log')): continue
            fp = Path(dirpath)/f
            try: m = fp.stat().st_mtime
            except OSError: continue
            if m >= since: found.append((m, str(fp.relative_to(p)).replace('\\','/')))
    found.sort(reverse=True)
    return [{'archivo': n, 'modificado': iso(m)} for m, n in found[:limit]], (iso(found[0][0]) if found else None)

def git_info(p: Path, since_iso: str):
    if not (p/'.git').exists(): return None
    def run(*a):
        try: return subprocess.run(['git','-C',str(p),*a], capture_output=True, text=True, timeout=20).stdout.strip()
        except Exception: return ''
    log = run('log', f'--since={since_iso}', '--pretty=format:%h|%ad|%s', '--date=short', '-n', '30')
    return {'rama': run('rev-parse','--abbrev-ref','HEAD'),
            'commits': [dict(zip(('hash','fecha','mensaje'), (l.split('|',2)+['',''])[:3])) for l in log.splitlines() if l][:30]}

def project_data(root: Path, p: Path, since: float):
    rel = str(p.relative_to(root)).replace('\\','/')
    d = {'id': re.sub(r'[^a-z0-9]+','-', rel.lower()).strip('-'), 'nombre': rel, 'ruta': str(p)}
    est = next((f for f in (p/'docs'/'ESTADO-SESION.md', p/'ESTADO-SESION.md') if f.exists()), None)
    if est:
        t = est.read_text(encoding='utf-8', errors='ignore')
        d['estado_actualizado'] = iso(est.stat().st_mtime)
        d['pendientes'] = section_items(t)
        if est.stat().st_mtime >= since: d['estado_extracto'] = read_head(est)
    chs = [f for f in p.glob('**/CHANGELOG*.md') if not set(f.parts) & EXCL_DIRS and f.stat().st_mtime >= since][:3]
    if chs: d['changelog'] = [{'archivo': str(f.relative_to(p)).replace('\\','/'), 'final': read_tail(f)} for f in chs]
    dec = p/'docs'/'decisiones'
    if dec.exists():
        d['decisiones'] = [{'archivo': f.name, 'titulo': red(next((l.strip('# ').strip() for l in f.read_text(encoding='utf-8',errors='ignore').splitlines() if l.startswith('#')), f.stem))}
                           for f in sorted(dec.glob('*.md')) if f.stat().st_mtime >= since]
    g = git_info(p, dt.datetime.fromtimestamp(since).isoformat())
    if g: d['git'] = g
    d['archivos_recientes'], d['ultima_actividad'] = walk_recent(p, since)
    d['hay_cambios'] = bool(d['archivos_recientes'] or (g and g['commits']))
    return d

def to_md(r):
    L = [f"# Contexto reciente · RAI Agency", f"Generado: {r['generado']} · Desde: {r['desde']} · Proyectos: {len(r['proyectos'])}", "",
         "| Proyecto | Última actividad | Cambios | Próximo paso |", "|---|---|---|---|"]
    for p in r['proyectos']:
        nxt = (p.get('pendientes') or ['—'])[0].replace('|','/')
        L.append(f"| {p['nombre']} | {p.get('ultima_actividad') or '—'} | {'Sí' if p['hay_cambios'] else 'No'} | {nxt[:90]} |")
    for p in r['proyectos']:
        if not p['hay_cambios']: continue
        L += ["", f"## {p['nombre']}", f"Última actividad: {p.get('ultima_actividad')}"]
        if p.get('git'): L.append(f"Rama: `{p['git']['rama']}` · Commits: {len(p['git']['commits'])}"); L += [f"- {c['fecha']} {c['mensaje']}" for c in p['git']['commits'][:10]]
        if p.get('decisiones'): L.append("**Decisiones nuevas:**"); L += [f"- {x['titulo']} ({x['archivo']})" for x in p['decisiones']]
        if p.get('pendientes'): L.append("**Pendientes:**"); L += [f"- {x}" for x in p['pendientes']]
        if p.get('changelog'): L.append("**Changelog (final):**"); L += [f"```\n{c['final']}\n```" for c in p['changelog'][:1]]
        L.append("**Archivos tocados:** " + ', '.join(f"`{a['archivo']}`" for a in p['archivos_recientes'][:12]))
    return '\n'.join(L) + '\n'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=r'C:\Users\PC\Documents\RAI Agency')
    ap.add_argument('--dias', type=int, default=7)
    ap.add_argument('--out', default=None)
    ap.add_argument('--completo', action='store_true', help='ignora la última corrida y usa --dias')
    a = ap.parse_args()
    root = Path(a.root); out = Path(a.out) if a.out else root/'Headquarters 3D'/'docs'/'contexto'
    out.mkdir(parents=True, exist_ok=True); state = out/'.ultimo-run.json'
    since = (dt.datetime.now() - dt.timedelta(days=a.dias)).timestamp()
    if not a.completo and state.exists():
        try: since = max(since, dt.datetime.fromisoformat(json.loads(state.read_text())['ultimo_run']).timestamp())
        except Exception: pass
    now = dt.datetime.now()
    r = {'generado': now.isoformat(timespec='minutes'), 'desde': iso(since), 'raiz': str(root),
         'proyectos': [project_data(root, p, since) for p in find_projects(root) if 'contexto' not in p.parts]}
    r['proyectos'].sort(key=lambda p: p.get('ultima_actividad') or '', reverse=True)
    stamp = now.strftime('%Y-%m-%d_%H%M')
    for name, content in ((f'contexto-reciente-{stamp}.json', json.dumps(r, ensure_ascii=False, indent=2)), (f'contexto-reciente-{stamp}.md', to_md(r))):
        (out/name).write_text(content, encoding='utf-8'); (out/name.replace(stamp,'ultimo')).write_text(content, encoding='utf-8')
    state.write_text(json.dumps({'ultimo_run': now.isoformat()}), encoding='utf-8')
    act = sum(p['hay_cambios'] for p in r['proyectos'])
    print(f"OK · {len(r['proyectos'])} proyectos · {act} con cambios · desde {r['desde']}\n{out/('contexto-reciente-ultimo.md')}")

if __name__ == '__main__': main()
