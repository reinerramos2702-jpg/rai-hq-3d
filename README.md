# AI Headquarters 3D — CRM RAI Agency

Sede virtual 3D multiagente (9 salas, 36 puestos) integrada al CRM RAI Agency.

## Estructura
| Carpeta | Contenido |
|---|---|
| `docs/00-handoff` | Handoff v1 original (solo lectura) y versiones siguientes |
| `docs/01-features` | Documento de features (M1–M10), alcance MVP |
| `docs/02-flujos` | Flujos de usuario |
| `docs/03-wireframes` | Lista de pantallas y wireframes |
| `docs/04-design-system` | Tokens, paleta, tipografía, componentes |
| `docs/05-estilo-3d` | Estilo de edificio, salas y avatares |
| `docs/06-modelo-datos` | Entidades, estados, eventos |
| `docs/sql` | SQL propuesto (solo `staging`, nunca ejecutado sin GATE) |
| `docs/decisiones` | Registro de decisiones (ADR) |
| `docs/evidencia` | Capturas, tests, pruebas |
| `docs/sesiones` | Cierres de sesión |
| `blender/scripts` | `build_greybox.py` y scripts bpy idempotentes |
| `blender/source` | Archivos `.blend` fuente |
| `blender/refs` | Referencias visuales |
| `blender/exports` | Exportaciones temporales |
| `assets/glb` | Modelos GLB finales para web |
| `assets/textures` · `avatars` · `icons` | Assets de marca y escena |
| `web` | Front (Vite + React + TS + R3F) — se crea en fase de código |
| `workers/mission-engine` | Cloudflare Worker (F2) |
| `supabase/migrations` · `seed` | Migraciones y datos demo (staging) |
| `scripts` | Utilidades del proyecto |

## Reglas
- Secretos nunca en repo, chat ni logs. `.env*` ignorado.
- Sin deploy, push ni SQL en producción sin aprobación explícita.
- Repo del CRM: solo lectura.
- Paleta: grafito `#141a29` · violeta `#8058df` · cian `#20c4ea` · oro `#d3aa58`. Sin blur.
