# AGENTS.md — Headquarters 3D (RAI Agency)

Fuente única de reglas para Claude Code, Codex y cualquier otro agente. Plan vigente: `docs/sdd/PLAN-MAESTRO-SDD.md` (v1.1.1).

## Qué es
Headquarters 3D es un **sistema interno de RAI Agency** (no es un módulo comercial). Hoy es un prototipo visual DEMO sin backend ni agentes ejecutándose. La integración con el CRM será futura y solo mediante contratos.

## Fuente de verdad
- Código editable: `docs/03-wireframes/hq-dev/`. `hq-dev` == `prototipo-hq-v17.html` (v15 nunca se empaquetó).
- Los bundles `docs/03-wireframes/prototipo-hq-v*.html` son **versiones congeladas**: nunca se sobrescriben. Desde v6 quedan **fuera de Git** (intactos en disco, verificados por SHA-256 en `docs/MANIFIESTO-LINEA-BASE.md`).
- SHA-256 es la evidencia canónica. MD5 solo como referencia histórica.

## Reglas
1. **Un solo editor a la vez.** Crear `.hq-editor.lock` (herramienta, fecha, rama) al empezar; si existe con menos de 24 h, no editar y preguntar a Reiner. Retirarlo al cerrar.
2. **Al empezar:** leer el último bloque de continuidad de `ROADMAP-MAESTRO.html` (Obsidian), `docs/ESTADO-SESION.md`, `git status`, `git branch --show-current` y `git log -10`. Si el registro y el disco discrepan, prevalece el disco: registrar y detenerse.
3. **Ninguna acción externa sin aprobación de Reiner:** precios, descuentos, anuncios, compras, escritura en CRM/facturación, publicación, contacto externo, despliegues, creación de claves.
4. **Prohibido** sin autorización explícita: abrir la carpeta del CRM; leer `.env*`, secretos o credenciales; tocar `RECURSOS YOUTUBE/` (no abrir, mover, borrar, ejecutar ni versionar); ejecutar `scripts/bundle-hq.mjs` fuera de una tarea que lo pida; configurar Git de forma global; instalar software.
5. **Entornos:** DEMO → LOCAL → STAGING → PRODUCCIÓN. Producción está bloqueada.
6. **Ramas:** trabajo en ramas de fase (p. ej. `rai-hq-chore-gobernanza`); commits pequeños, uno por entregable; nunca commits con `main` activa; `main` solo avanza por merge aprobado por Reiner. Sin remoto ni push hasta decisión D-02.
7. **Reversión sin destruir historial:** `git restore`, `git revert`, nueva rama desde `baseline-v17`. `git reset --hard`, `git clean`, `git push --force` y el borrado de ramas, etiquetas o `.git` requieren autorización explícita.
8. **Finales de línea:** `core.autocrlf false` (local al repositorio).
9. **Continuidad obligatoria al cerrar:** bloque en `ROADMAP-MAESTRO.html` (fecha · herramienta · archivos leídos y modificados · decisiones · verificaciones con comando y resultado · bloqueos · riesgos · próximo paso · prompt de continuidad) y actualización de `docs/ESTADO-SESION.md`. Los cambios en Obsidian van solo dentro de bloques `<!-- RAI-HQ-... -->`.
10. Ninguna fase avanza sin aprobación escrita de Reiner.
