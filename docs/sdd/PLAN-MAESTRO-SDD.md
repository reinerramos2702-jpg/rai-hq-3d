# Plan Maestro SDD — RAI Agency OS / Headquarters 3D

**Versión:** 1.1.1 · **Fecha:** 2026-10-30 · **Autor:** Claude Opus 5.5 (auditoría de solo lectura) · **Estado:** F1 AUTORIZADA (D-15, D-16, D-18 resueltas el 2026-10-30)

> **Cambios v1.1 → v1.1.1:** §25 usa "reconstrucción SHA-256 idéntica" (MD5 solo histórico); rama de trabajo renombrada a `rai-hq-chore-gobernanza` en todo el plan y el prompt; D-15, D-16 y D-18 resueltas; §32 con identidad y ruta del plan.
>
> **Cambios v1.0 → v1.1:** decisiones D-01, D-02, D-03, D-04, D-05, D-07, D-09, D-10, D-13 y D-14 resueltas; precios del piloto y regla de conversión ARS incorporados; término transcrito por error eliminado (D-14); flujo Git de F1 sin commits sobre `main`; SHA-256 como evidencia canónica; reversión sin borrar `.git`; lista de Project knowledge permanente. Secciones corregidas: §6, §13–§15 (precios), §23, §27, §28, §29, §32, §33, §34; ajustes menores en §1, §4, §7, §11, §22, §24 y §30.

> Leyenda de certeza usada en todo el documento:
> **[V]** verificado con evidencia en disco · **[H]** histórico (dicho en notas, no comprobado hoy) · **[I]** inferido del código o de los documentos · **[P]** propuesto en este plan · **`<CONFIRMAR>`** falta decisión o dato.
>
> Rutas abreviadas: **OBS** = `C:\Users\PC\Documents\Obsidian Vault\Headquarters 3D` · **HQ** = `C:\Users\PC\Documents\RAI Agency\Headquarters 3D` · **DEV** = `HQ\docs\03-wireframes\hq-dev`.

---

## 1. Resumen ejecutivo

1. **Acceso real confirmado [V].** Ambas rutas oficiales se abrieron mediante el puente local de Claude (desktop app → carpetas concedidas por Reiner el 2026-10-30 00:37). Se leyeron sin modificar nada. El conocimiento del Project de Claude está **vacío** (0 documentos); no hizo falta porque el acceso local funciona.
2. **Qué existe hoy [V].** Headquarters 3D es un **prototipo visual DEMO**: una página HTML + CSS + JS (`DEV/index.html`, `css/app.css` 630 líneas, `js/app.js` 1.992 líneas / 172 KB) con three.js r128 por CDN, 4 avatares GLB Quaternius, 9 salas, 36 puestos y **una sola misión simulada** (Instagram, 14 tareas DAG). No hay backend, ni base de datos, ni agentes ejecutándose, ni integraciones activas.
3. **Los 36 agentes son fichas de interfaz, no agentes [V].** Existen como 36 filas `RAW` en `js/app.js` (id, nombre, responsabilidad, salida, entrada, límite). No tienen prompts, herramientas, memoria, credenciales ni proceso de ejecución. El **agente 37 (revisor ortográfico) no existe en el código** [V].
4. **Fuente de verdad del prototipo [V].** `hq-dev` reconstruido con la lógica de `scripts/bundle-hq.mjs` produce un archivo **idéntico byte a byte** a `prototipo-hq-v17.html` (MD5 `b579c35149a1f1f73410c2981733d726`). No hay deriva entre `hq-dev` y v17.
5. **No hay control de versiones [V].** La carpeta HQ no tiene `.git`. Tampoco existen `AGENTS.md` ni `CLAUDE.md`, aunque ADR-001 los exige.
6. **Brecha principal.** Las decisiones del 2026-10-30 (4 captadores regionales aislados, precios por mercado, piloto US$250, bandeja de aprobaciones, revisor obligatorio, Gemini/Ollama) **no están reflejadas en nada del código**. El prototipo sigue modelando la arquitectura del 18-oct (piloto Instagram, modelos Haiku/Sonnet, gasto en US$ fijo de $5).
7. **Recomendación de ruta [P].** No reescribir. Conservar el prototipo como **cascarón visual**, separar el dominio (agentes, mercados, políticas, misiones) en **registros declarativos JSON versionados**, construir un **runtime local en modo borrador** con proveedor de modelo simulado primero y Ollama local después, y llegar a staging solo con aprobación explícita. Producción queda bloqueada.
8. **Primera fase aprobada conceptualmente:** *F1 — Línea base y gobernanza local*: `.gitignore` endurecido, Git **local sin remoto** iniciado en la rama `rai-hq-chore-gobernanza` (nunca commits con `main` activa), etiqueta `baseline-v17`, manifiesto SHA-256, `AGENTS.md`/`CLAUDE.md`, copia del plan, sincronización de estado y registro de continuidad. Pequeña, reversible, sin efectos externos.
9. **Estatus del producto (D-13):** Headquarters 3D es hoy un **sistema interno de RAI Agency**. La integración con el CRM será futura y solo mediante contratos. No se presenta como módulo comercial Premium de US$49.

---

## 2. Alcance y límites

**Dentro del alcance:** Headquarters 3D (interfaz 2D/3D, dominio de agentes, runtime local, contratos de integración, documentación en OBS y en `HQ/docs`).

**Fuera del alcance (no se tocó ni se tocará en esta tarea):**
- Carpeta y repositorio del CRM (`C:\Users\PC\Documents\RAI Agency\CRM RAI Agency` y su copia), su Supabase, facturación y producción. Solo se diseñan **contratos/adaptadores**.
- Archivos `.env`, secretos, tokens, credenciales y datos bancarios. Ninguno se leyó [V].
- Despliegues, publicaciones, contacto con clientes o prospectos, campañas, compras, creación de claves, cambios de precio en vivo, servicios remotos, `main` remoto.

**Acciones permanentemente bloqueadas sin aprobación humana explícita:** precios nuevos, descuentos, anuncios pagados, compras, escritura en CRM/facturación, publicación, contacto externo, despliegue, creación de claves, activación de facturación de proveedores.

---

## 3. Fuentes revisadas

### 3.1 Obsidian (OBS) — leídas completas [V]
| # | Archivo | Fecha mod. | Uso |
|---|---|---|---|
| 1 | `ROADMAP-MAESTRO.html` | 2026-10-30 | Portada vigente |
| 2 | `00 Índice.md` | 2026-10-30 | MOC + bloques 30-oct |
| 3 | `03 Documentacion Tecnica/Contexto vigente 2026-10-30.md` | 2026-10-30 | **Prevalece** ante contradicciones |
| 4 | `03 Documentacion Tecnica/Handoff Claude - Headquarters 3D 2026-10-30.md` | 2026-10-30 | Instrucciones de handoff |
| 5 | `01 Estado y Pendientes/Estado de Sesión.md` | 2026-10-30 | Estado + cierre 23-oct |
| 6 | `01 Estado y Pendientes/Pendientes Abiertos.md` | 2026-10-30 | Pendientes |
| 7 | `06 Roadmap/Plan de Fases.md` | 2026-10-30 | Dos tablas de fases (antigua y vigente) |
| 8 | `08 Operacion/Operación y Prompt de Cierre.md` | 2026-10-30 | Operación, comandos, reglas |
| 9 | `09 Finanzas/Cobros y Costos.md` | 2026-10-30 | Costes |
| 10 | `01 Estado y Pendientes/Cierre de Sesión 2026-10-30.md` | 2026-10-30 | Cierre más reciente |
| 11 | `03 Documentacion Tecnica/Contexto Maestro del Proyecto.md` | 2026-10-30 | Histórico (reglas de agentes antiguas) |
| 12 | `03 Documentacion Tecnica/hq-dev y Servidor Local.md` | 2026-10-19 | Flujo `hq-dev` |
| 13 | `03 Documentacion Tecnica/Historial de Versiones del Prototipo.md` | 2026-10-19 | Versiones v0–v15 |

No leídos (solo historia, no necesarios hoy): `Cierre de Sesión 2026-10-19.md`, `Cierre de Sesión 2026-10-23.md`, `Cierre de Sesión 2026-10-23 (2).md`.

### 3.2 Código HQ — leídos [V]
`README.md`, `.gitignore`, `iniciar-hq.bat`, `docs/ESTADO-SESION.md`, `docs/decisiones/ADR-001-decisiones-base.md`, `docs/04-design-system/tokens-v1.md`, `docs/03-wireframes/CHANGELOG-prototipo.md`, `DEV/LEEME.md`, `DEV/index.html`, `DEV/js/app.js` (secciones de dominio, estado, misión, kill switch, LIVE, chat, eventos, debug), `DEV/css/app.css` (layout y breakpoints), `scripts/bundle-hq.mjs`, `scripts/dev-server.mjs` (servidor), `docs/RAI-Agency-Headquarters-3D-Estrategia-Ampliada.pdf` (texto extraído, títulos y tablas).

Listados pero **no abiertos**: `docs/00-handoff/RAI_AI_Headquarters_Handoff_v1.html` (730 KB), `RAI_AI_Headquarters_Atlas.html`, prototipos v0–v16, `scripts/build-v13.py`, `build-v14.py`, `embed-assets.mjs`, `check-proto.mjs`, `contexto_reciente.py`, `docs/sesiones/prompt-opencode-mejora-visual.md`, `.playwright-mcp/*`, `RECURSOS YOUTUBE/*` (material de terceros; no se abrieron JSON de n8n porque pueden contener webhooks).

### 3.3 Fuentes no accesibles o no aplicables
- Project knowledge de Claude: vacío [V].
- Interfaz en ejecución: **no se pudo abrir** (sin navegador en el entorno de auditoría; three.js depende de CDN). Toda evaluación visual es **por código** o **hipótesis pendiente de captura**.
- Supabase, Cloudflare, Gemini, Ollama, Hermes, OpenClaw: no consultados (fuera de esta etapa).

---

## 4. Hechos verificados

| ID | Hecho | Evidencia |
|---|---|---|
| V-01 | Ambas carpetas oficiales existen y son legibles en esta sesión | Concesión de acceso 2026-10-30; listados completos |
| V-02 | HQ **no es repositorio Git** | `ls -la HQ` sin `.git` |
| V-03 | No existen `AGENTS.md` ni `CLAUDE.md` en HQ | Listado recursivo |
| V-04 | `hq-dev` == `prototipo-hq-v17.html` (byte a byte) | Reconstrucción en `/tmp` + MD5 idéntico |
| V-05 | v16 y v17 difieren en una sola línea: etiqueta del medidor `#debug` | `cmp` → línea 2153 |
| V-06 | **No existe** `prototipo-hq-v15.html` (v15 nunca se empaquetó) | Listado de `docs/03-wireframes` |
| V-07 | 9 departamentos en `DEPTS`: MKT, DIR, DEV, VEN, CORE, AUD, SUP, REC, ANA | `app.js` L33–43 |
| V-08 | 36 entradas de agente en `RAW` (4 por depto); CORE-01..04 marcados `kind:'service'`; los `-01` como `director` | `app.js` L44–82 |
| V-09 | Cada agente solo tiene 6 campos descriptivos; sin prompt, herramientas, memoria, canales ni runtime | `app.js` L44–83 |
| V-10 | Agente 37 (revisor ortográfico) **no está** en el código | Búsqueda en `RAW` |
| V-11 | Una única plantilla de misión `TPL_IG` (14 tareas, aprobación humana en T12, fallo simulado en T09) | `app.js` L95–108 |
| V-12 | Modelos rotulados: Haiku, Sonnet, "Generador de imagen", "SQL determinista", "Servicio" | `TPL_IG` |
| V-13 | Tope de gasto fijo `cap:5` en formato `$` (US$) | `app.js` L114, `index.html` L28 |
| V-14 | Bitácora de eventos limitada a **400** (meta E20: 5.000 + snapshots) | `app.js` L157 |
| V-15 | LIVE deshabilitado con aviso "fase 2" | `app.js` L1581, `index.html` L26 |
| V-16 | Chat con respuestas simuladas (DEMO) | `app.js` L1852–1866 |
| V-17 | Kill switch de dos clics, solo en cliente; texto fijo "Detiene a los 36 agentes" | `app.js` L1510–1562, `index.html` L47 |
| V-18 | Historial de misiones codificado a mano (`MIS-0010`, `MIS-0011`) y datos DEMO de `@raiagency__` | `app.js` L116–119, L192 |
| V-19 | Dependencias externas en tiempo de carga: 6 scripts three.js r128 desde jsDelivr **sin SRI** y Google Fonts | `index.html` L4–6, L108–113 |
| V-20 | `localStorage` con claves `rai-hq-fx` y `hq.*` | `app.js` L13, L1613 |
| V-21 | Servidor de desarrollo escucha solo en `127.0.0.1`, puerto 5173 (+20 reintentos) | `scripts/dev-server.mjs` L82–90 |
| V-22 | `web/`, `workers/mission-engine/`, `supabase/migrations`, `supabase/seed`, `assets/glb|icons|textures`, `blender/*`, `docs/01,02,05,06,sql,evidencia` contienen solo `.gitkeep` | Listado recursivo |
| V-23 | Avatares duplicados: `assets/avatars/*.gltf` (≈3 MB c/u) y `DEV/models/*.glb` (≈1 MB c/u) | Listado |
| V-24 | 12 prototipos congelados de 6–9,5 MB (v6–v17) ≈ 80 MB, con modelos embebidos en base64 | Listado |
| V-25 | `RECURSOS YOUTUBE/` (añadido ≈ 2026-10-29) contiene kits de terceros, incluido un ZIP de **1,41 GB** y JSON de n8n | Listado |
| V-26 | `.playwright-mcp/` contiene ≈100 logs, snapshots YAML y PNG del 18–19 oct; no está en `.gitignore` | Listado + `.gitignore` |
| V-27 | Rendimiento registrado: v5 ≈1.366 draw calls / ≈17 FPS; v17 375–376 draw calls / 32–36 FPS **en el entorno de prueba de OpenCode**, no en el PC de Reiner | `CHANGELOG-prototipo.md` |
| V-28 | Layout: viewport `clamp(380px,62svh,720px)` en móvil/tableta, bitácora de altura fija `240px`, panel lateral 400–440 px desde 1024/1280 px | `app.css` L164, L305, L450–464 |
| V-29 | `lang="es"` y reloj `es-VE` fijos; sin internacionalización | `app.js` L4, L9 |
| V-31 | ESTADO-SESION del repo se actualizó por última vez el 2026-10-19 | `docs/ESTADO-SESION.md` |

---

## 5. Información histórica [H]

- ADR-001 (18-oct): piloto Instagram, avatares low-poly, avatar del dueño con tatuajes fijos, chat M6 en MVP, notificación WhatsApp + CRM, alcance M1–M12 (incluye M11 kill switch y M12 DEMO/LIVE), stack Cloudflare Pages/Workers/Queues/DO/Cron + Supabase staging; Claude Code principal y OpenCode/Codex de respaldo.
- HQ 3D como **plan Premium US$49** del CRM (el índice del 30-oct lo declara histórico).
- Cierre 23-oct: CRM localizado en rama `fix-carga-estilos-modulos` (HEAD `19a9025`), 8 agentes de pipeline y 4 perfiles Markdown en el CRM; Agente META VPS con cambios locales. **No re-verificado hoy y fuera de alcance.**
- Contexto Maestro: "Los agentes pueden enviar mensajes a clientes", "El Director puede actuar en cuentas de Reiner", "Hermes ya instalado; bot de Telegram activo". **Superado** por los controles del 30-oct.
- PDF "Estrategia Ampliada" (23-oct): propone piloto de propuestas web, expediente aislado por cliente, cuatro niveles de conocimiento, dos ciclos de revisión, autonomía gradual, implantación orientativa de 12 semanas y espacios como "Taller web" y "Archivo". El propio PDF declara que son sugerencias no aprobadas.

---

## 6. Supuestos e información por confirmar

### 6.1 Resuelto por Reiner el 2026-10-30 (v1.1)
| ID | Tema | Resolución |
|---|---|---|
| C-02 | Moneda en Argentina | Precio base **€899** con condiciones de España. **No** se guarda precio permanente en ARS. Si se pide ARS, se calcula al emitir la cotización indicando **fuente, fecha y vigencia** del tipo de cambio. |
| C-03 | Moneda del piloto | Precio base **US$250** en US, VE, ES y AR. Equivalencia en moneda local solo informativa, calculada al emitir la propuesta. |
| C-07 | Estatus de HQ | **Sistema interno de RAI Agency** (D-13). Integración con CRM futura vía contratos. Premium US$49 = histórico. |
| C-08 | Framework | **Three.js vanilla modularizado**; sin React/R3F/Vite por ahora (D-04). |

### 6.2 Pendiente — no bloquea F1
| ID | Tema | Estado |
|---|---|---|
| C-04 | Alcance final del producto piloto (§15) | Pendiente de aprobación final de Reiner |
| C-05 | Catálogo venezolano restante | Pendiente de aportar |
| C-06 | Fuente y política del tipo de cambio US$↔€ para la fórmula de recalibración | Pendiente (con D-08) |
| C-09 | Estado real de Hermes, OpenClaw, Ollama (existe `~/.ollama` en el PC [V]) y Gemini | Se verifica en F7 |
| C-10 | Canales permitidos (allowlist) por mercado | Antes de F8 |
| C-11 | Horarios y zonas horarias por mercado | Antes de F5 |
| C-12 | Destino a largo plazo de `RECURSOS YOUTUBE/` | Ignorado en F1 (D-07); decidir después |
| C-13 | URL de producción y preview | No existen [I]; no aplica hasta F9 |

### 6.3 Pendiente — bloquea F1
Ver §29.1: D-15 (ejecutor), D-16 (identidad local de commits) y D-18 (autorización de F1). Precondición técnica: Git instalado en el PC (se verifica al inicio de F1).

### 6.4 Supuestos
| ID | Supuesto | Tipo |
|---|---|---|
| S-01 | El piloto Instagram de ADR-001 queda como **misión de demostración**, no como prioridad comercial | [I] |
| S-02 | Los captadores no contactan a nadie hasta staging aprobado | [P] |
| S-03 | El acceso local concedido a esta sesión **no** se garantiza en sesiones futuras; la continuidad depende del Project knowledge (§33.1) y de `ROADMAP-MAESTRO.html` | [V] por diseño de permisos |

---

## 7. Matriz de contradicciones

| ID | Fuente A | Fuente B | Referencia provisional |
|---|---|---|---|
| X-01 | Notas: "36 agentes + revisor 37" | Código: 36 fichas UI, sin 37, sin runtime | 36 fichas visuales [V]; 0 agentes ejecutables [V] |
| X-02 | Índice/Finanzas: HQ = Premium US$49 | Índice 30-oct: mención histórica | Resuelto (D-13): sistema interno; sin precio comercial |
| X-03 | ADR-001 #7 y README: Vite + React + TS + R3F, Cloudflare Workers | Realidad: HTML/JS vanilla, three r128 CDN, `web/` y `workers/` vacíos | Vanilla vigente; migración = decisión D-05 |
| X-04 | ADR-001 #8: fuente común `AGENTS.md` + `ESTADO-SESION.md` | `AGENTS.md`/`CLAUDE.md` inexistentes | Crear en F1 |
| X-05 | Contexto Maestro: agentes pueden escribir a clientes; Director actúa en cuentas de Reiner | Contexto vigente 30-oct: no contactar, no publicar | 30-oct prevalece |
| X-06 | Notas: `hq-dev` "desde v15"; Historial termina en v15 | v15 no empaquetada; vigente v17 | v17 = `hq-dev` [V] |
| X-07 | ESTADO-SESION repo: varias líneas declaran v12, v13, v14 "vigente" | CHANGELOG: v17 vigente | v17 |
| X-08 | Pendientes: "verificar en hq-dev (v15)" | v17 actual | Verificar v17 |
| X-09 | `Plan de Fases.md`: tabla antigua 00–06 (prototipo, rendimiento, features, Supabase, agentes, replay) | Tabla 30-oct 00–06 (decisiones, v17, inventario, MVP local, staging, producción) | Tabla 30-oct; este plan la detalla |
| X-10 | Código: modelos Haiku/Sonnet | Decisión: Gemini y Ollama preferidos | Router de modelos configurable (F5/F7) |
| X-11 | Código: gasto solo en US$ | Mercados ES/AR en € | Multimoneda (F5) |
| X-12 | ADR-001 #1: piloto Instagram | 30-oct: piloto comercial web US$250 por captador; PDF: piloto de propuestas web | Piloto comercial web = prioridad; Instagram = misión DEMO |
| X-13 | Contexto Maestro: "Hermes ya instalado; bot Telegram activo" | Pendientes: "Instalar OpenClaw y Hermes" | `<CONFIRMAR>` (C-09) |
| X-14 | Índice: "el HQ se conecta a su Supabase y a su API" (CRM) | Contexto vigente: CRM fuera de alcance | Solo contratos y adaptadores |
| X-15 | Chat y LIVE prometen "fase 2" | Numeración de fases nueva | Actualizar textos en F6 |
| X-16 | Cierre 23-oct: inventario de 164 archivos | Hoy: + `RECURSOS YOUTUBE/` (29-oct) y más | Nuevo manifiesto en F1 |
| X-17 | Kill switch: "Detiene a los 36 agentes" | Roster cambiará | Texto dinámico (F6) |

---

## 8. Diagnóstico del estado actual

**Madurez por capa**

| Capa | Estado | Nota |
|---|---|---|
| Visual 3D | Alta para prototipo | Salas, avatares animados, vida social, DAG, efectos, accesibilidad cuidada [V] |
| UX operativa | Media | Una misión, una aprobación a la vez, sin bandeja, sin mercados, sin búsqueda [V] |
| Dominio | Bajo | Datos fijos en `app.js`; mezclado con render [V] |
| Runtime de agentes | Inexistente | Todo simulado [V] |
| Datos/persistencia | Inexistente | Solo `localStorage` [V] |
| Integraciones | Inexistentes | LIVE deshabilitado [V] |
| Gobernanza de código | Baja | Sin Git, sin tests automatizados versionados, sin instrucciones de agente [V] |
| Documentación | Media, dispersa | Dos fuentes (OBS + repo) desincronizadas desde 19-oct [V] |
| Rendimiento | No verificado | Meta ≥50 FPS / ≤400 draw calls pendiente en PC [V] |

**Deuda técnica crítica:** monolito `app.js`; dependencia de CDN sin SRI; 80 MB de bundles + 1,41 GB de terceros dentro del árbol (riesgo para Git); ausencia de Git; documentación desfasada.

---

## 9. Inventario

### 9.1 Código e interfaz [V]
| Ruta | Tamaño | Rol |
|---|---|---|
| `DEV/index.html` | 9,7 KB | Estructura: header, KPIs, viewport, panel, bitácora |
| `DEV/css/app.css` | 56,8 KB / 630 líneas | Tokens, layout, breakpoints 560/768/1024/1280 |
| `DEV/js/app.js` | 172 KB / 1.992 líneas | Dominio + estado + misión + 3D + UI + chat |
| `DEV/models/*.glb` | 4 × ≈1 MB | Avatares Quaternius CC0 |
| `DEV/img/logo-rai-{64,256,1024}.png` | 1,3 MB total | Logo |
| `scripts/dev-server.mjs` | 5,6 KB | Servidor local con recarga (SSE `/__reload`) |
| `scripts/bundle-hq.mjs` | 1,9 KB | Congela versión (nunca sobrescribe) |
| `scripts/check-proto.mjs` | 0,7 KB | Validación de sintaxis |
| `scripts/embed-assets.mjs`, `build-v13.py`, `build-v14.py` | — | Históricos (pre-`hq-dev`) |
| `scripts/contexto_reciente.py` | 7,9 KB | Base de la skill `contexto-organizacion-departamental` |
| `iniciar-hq.bat` | 254 B | Arranque en Windows |

### 9.2 Agentes representados [V]
| Depto | Agentes |
|---|---|
| DIR Dirección | DIR-01 Director de Operaciones · DIR-02 Planificador Estratégico · DIR-03 Coordinador de Proyectos · DIR-04 Supervisor de Productividad |
| MKT Marketing | MKT-01 Director de Marketing · MKT-02 Estratega Digital · MKT-03 Copywriter · MKT-04 Especialista en Publicidad |
| VEN Ventas | VEN-01 Director Comercial · VEN-02 Prospector · VEN-03 Cotizaciones · VEN-04 Seguimiento |
| DEV Desarrollo | DEV-01 Arquitecto · DEV-02 Frontend · DEV-03 Backend · DEV-04 DevOps |
| CORE Núcleo IA (servicios) | CORE-01 Orquestador Principal · CORE-02 Router de Modelos · CORE-03 Gestor de Memoria · CORE-04 Monitor de Ejecuciones |
| AUD Auditoría | AUD-01 Calidad · AUD-02 Revisor de Código · AUD-03 Verificador de Documentos · AUD-04 Riesgos |
| SUP Soporte | SUP-01 Coordinador · SUP-02 Asistente Técnico · SUP-03 Incidencias · SUP-04 Onboarding |
| REC Recepción | REC-01 Recepcionista · REC-02 Clasificador · REC-03 Agenda · REC-04 Comunicaciones |
| ANA Analítica | ANA-01 Director · ANA-02 Analista · ANA-03 Rentabilidad · ANA-04 Reportes |

Más: avatar del dueño (Reiner) en Dirección [H/I]. Prompts, herramientas, memoria, permisos técnicos y canales: **inexistentes** [V]. Los campos `limit` son políticas textuales útiles como semilla.

### 9.3 Documentación
OBS (13 notas activas + 3 cierres antiguos); `HQ/docs` (ESTADO-SESION, CHANGELOG, ADR-001, tokens-v1, handoff v1 HTML/PDF, Atlas, Estrategia Ampliada PDF, prompt OpenCode). Carpetas de features, flujos, estilo 3D, modelo de datos, SQL y evidencia: **vacías** [V].

### 9.4 Recursos
- 3D: solo 4 avatares (duplicados en dos formatos). Sin `.blend`, sin GLB de arquitectura (la sede se genera por código) [V/I].
- Terceros: `RECURSOS YOUTUBE/` (kits, skills, JSON de n8n, ZIP de 1,41 GB) [V] — sin auditar, no deben entrar en Git ni ejecutarse.
- Evidencia: `.playwright-mcp/` (capturas y logs del 18–19 oct) [V].

---

## 10. Arquitectura objetivo [P]

### 10.1 Principios
1. **Registro declarativo**: agentes, mercados, políticas, catálogos y misiones viven en JSON con esquema; el código solo los interpreta.
2. **DEMO → LOCAL → STAGING → PRODUCCIÓN**, con bandera de entorno visible siempre.
3. **Todo efecto externo pasa por un único "Gateway de Acciones"** con allowlist, aprobación, idempotencia, presupuesto y registro.
4. **Aislamiento por mercado** en datos, memoria, prompts, métricas y credenciales.
5. **Nada se reconstruye sin auditar**: los 36 roles actuales se reutilizan como semilla.

### 10.2 Componentes
```
┌───────────────────────── HQ UI (hq-dev → módulos ES) ─────────────────────────┐
│ 3D / Mapa 2D · Bandeja de aprobaciones · Mercados · Agentes · Costes · Eventos │
└───────────────▲───────────────────────────────────────────────▲──────────────┘
                │ eventos (SSE local)                           │ comandos
┌───────────────┴────────── HQ Runtime local (Node, 127.0.0.1) ─┴──────────────┐
│ Orquestador central ─► Orquestadores por función/canal ─► Agentes            │
│ Policy Engine (permisos, presupuesto, horarios, allowlist)                    │
│ Approval Inbox · Event Store (append-only, idempotency keys) · Snapshots     │
│ Model Router (mock → Ollama local → Gemini en staging)                        │
│ Memory Gateway (Obsidian solo lectura, allowlist de notas, por mercado)       │
│ Action Gateway (DRY-RUN por defecto; adaptadores: CRM, facturación, canales)  │
│ Global Pause / Kill switch (servidor)                                         │
└───────────────────────────────────────────────────────────────────────────────┘
```
- **Fase local:** almacenamiento en archivos JSONL/SQLite dentro de `HQ/runtime-data/` (ignorado por Git).
- **Staging:** Supabase Free (proyecto separado del CRM) o D1 de Cloudflare; decisión en F8.
- **Decisión de framework (C-08):** recomendación **mantener vanilla JS modularizado (ES modules) hasta F6** y reevaluar React/R3F solo si la complejidad de UI lo exige. Motivo: el prototipo funciona y está verificado; reescribir ahora no aporta valor de negocio.

---

## 11. Departamentos, orquestadores y agentes [P]

### 11.1 Jerarquía
- **Director (Reiner)** — única autoridad de aprobación.
- **CORE-01 Orquestador central** — reparte misiones; no ejecuta acciones externas; único que ve resúmenes mínimos de todos los mercados (contrato §13.3).
- **Orquestadores por función:** Comercial (VEN-01), Marketing/Contenido/Vídeo (MKT-01 ampliado), Operaciones (DIR-01), Calidad (AUD-01), Analítica (ANA-01), Soporte (SUP-01).
- **Orquestadores por canal [P nuevos]:** `CH-WA` (WhatsApp), `CH-EMAIL`, `CH-IG`, `CH-WEB` (formularios). En MVP local solo generan borradores.

### 11.2 Nuevos agentes propuestos (mínimos)
| ID | Rol | Depto | Motivo |
|---|---|---|---|
| CAP-US | Captador Estados Unidos (inglés) | Captación | Decisión 30-oct |
| CAP-VE | Captador Venezuela | Captación | Decisión 30-oct |
| CAP-ES | Captador España | Captación | Decisión 30-oct |
| CAP-AR | Captador Argentina | Captación | Decisión 30-oct |
| QA-LNG | Revisor ortográfico y gramatical (ES/EN) — el "agente 37" | Auditoría | Obligatorio antes de entregar/publicar |
| MKT-VID | Productor de vídeo (guiones y briefs; no edición manual) | Marketing | Orquestador de vídeo |
| CH-* | Orquestadores de canal (4) | Recepción/Comercial | Por función y canal |

**Nuevo departamento "Captación Regional"** (aceptado para la SDD, D-05). La **sala física 10 y su diseño visual se confirman después de F2**, según el rendimiento medido; hasta entonces los captadores pueden representarse en el mapa 2D y en paneles. VEN-02 Prospector pasa a ser **metodología compartida** (plantillas, criterios), sin datos.

### 11.3 Ficha mínima obligatoria por agente (esquema `agent.schema.json`)
`id, nombre, departamento, mercado (o GLOBAL), idioma, rol, entradas, salidas, herramientas permitidas, nivel de permiso (0–4), canales permitidos, ámbito de memoria, modelo preferido y alternativo, presupuesto diario, horario, requiere revisión QA-LNG (bool), estado (DEMO/LOCAL/STAGING/LIVE), evidencia de prueba (ruta), versión del prompt, responsable`.

**Regla:** ningún agente pasa de DEMO a LOCAL sin `evidencia de prueba` enlazada.

---

## 12. Modelo de permisos y aprobaciones [P]

| Nivel | Puede | Ejemplos |
|---|---|---|
| 0 Observar | Leer datos permitidos de su ámbito | Analítica |
| 1 Proponer | Crear borradores internos | Copy, cotización borrador |
| 2 Preparar | Encolar una acción externa en la bandeja (no ejecuta) | Mensaje a prospecto |
| 3 Ejecutar con aprobación | Ejecuta tras aprobación de Reiner, una vez, con clave de idempotencia | Enviar mensaje aprobado |
| 4 Ejecutar con regla | Ejecuta sin aprobación individual dentro de una regla aprobada y con tope | Publicación orgánica en canal allowlisted (solo tras F8) |

**Siempre nivel ≤3 (aprobación individual):** precios y descuentos, anuncios pagados, compras, escrituras en CRM/facturación, despliegues, primer contacto con un prospecto nuevo.

**Bandeja de aprobaciones — objeto `approval`:** `id, mercado, agente, tipo de acción, payload (versión exacta), coste estimado, riesgo, evidencia (QA-LNG + AUD-04), idempotency_key, caduca_en, estado (pendiente/aprobada/rechazada/caducada/ejecutada/fallida), decidido_por, decidido_en, motivo`. Aprobar una versión **no** aprueba versiones posteriores.

---

## 13. Aislamiento regional y de datos [P]

### 13.1 Separación
| Dimensión | Regla |
|---|---|
| Contactos | Espacio por mercado (`market_id` obligatorio; consultas sin él fallan) |
| Memoria | Carpeta/índice por mercado; el Memory Gateway filtra por `market_id` |
| Idioma | US = `en-US`; VE = `es-VE`; ES = `es-ES`; AR = `es-AR` |
| Catálogo y moneda | Archivo por mercado; moneda explícita en cada precio |
| Reglas y horarios | `markets/<id>.json` con zona horaria y ventanas |
| Métricas | Agregadas por mercado; la vista global solo suma |
| Permisos y credenciales | Futuras credenciales por mercado; nunca compartidas |
| Campañas | Prefijo y presupuesto por mercado |

### 13.2 Pruebas de aislamiento (obligatorias en F5)
- Un captador no puede leer ni citar un contacto de otro mercado (test negativo).
- Un prompt de CAP-US nunca contiene texto en español del catálogo VE.
- La bitácora muestra `market_id` en cada evento.

### 13.3 Contrato mínimo con el orquestador central
Solo: `market_id, conteo de leads por etapa, ventas cerradas, ingresos brutos, gasto, alertas`. Sin datos personales.

---

## 14. Flujo comercial por mercado [P]

`Fuente permitida → Captura → Calificación → Borrador de primer contacto → QA-LNG → AUD-04 riesgos → Bandeja (aprobación) → Envío vía canal allowlisted → Seguimiento (borradores) → Propuesta/Cotización (VEN-03 con catálogo del mercado) → Aprobación → Cierre → Traspaso a producción (CRM, contrato futuro) → Métrica`

| Mercado | Idioma | Web estándar | Particularidades |
|---|---|---|---|
| US | Inglés | US$999 promo / US$1,499 habitual | Cumplimiento CAN-SPAM/TCPA para mensajes `<CONFIRMAR asesoría>` |
| VE | Español | US$300; resto del catálogo sin cambios | Catálogo VE pendiente de aportar (C-05) |
| ES | Español | €899 | RGPD/LSSI: consentimiento y base legal `<CONFIRMAR asesoría>` |
| AR | Español | €899 (condiciones de España) | Sin precio fijo en ARS; conversión opcional al cotizar con fuente, fecha y vigencia |

**No es asesoría legal**: los requisitos normativos se listan como puntos de verificación, no como interpretación.

---

## 15. Flujo del piloto de US$250 [P]

**Meta por captador:** 2 webs/semana = US$500 brutos objetivo (×4 = US$2,000 teóricos). **Objetivo, no garantía.** No reemplaza precios estándar.

**Precio (resuelto):** base **US$250** en los cuatro mercados. Cualquier equivalencia en moneda local (€, Bs., ARS) es **informativa**, se calcula al emitir la propuesta y registra fuente, fecha y vigencia del tipo de cambio. Ningún precio en moneda local se almacena como permanente.

**Propuesta de alcance — pendiente de aprobación final de Reiner (C-04; no bloquea F1):**
| Elemento | Propuesta |
|---|---|
| Producto | Landing de una página, plantilla prediseñada adaptada |
| Contenido | Hasta 5 secciones, textos del cliente o generados y revisados por QA-LNG |
| Revisiones | 1 ronda incluida |
| Plazo | 5 días hábiles desde recibir materiales |
| Excluye | Dominio, hosting pagado, e-commerce, integraciones, mantenimiento |
| Soporte | 7 días de corrección de defectos |
| Pago | 100 % anticipado `<CONFIRMAR>` |
| Elegibilidad | Primer cliente por mercado / cupo semanal (2 por captador) |

**Flujo:** captador identifica candidato → oferta piloto con condiciones visibles → aprobación de Reiner → producción (DEV, fuera del captador) → QA-LNG + AUD-01 → entrega → métrica (`pilot.sale`, `pilot.delivered`).
**Indicadores:** ventas/semana por mercado, horas por web, margen, incidencias post-entrega.

**Fórmula transparente para recalibrar el catálogo (pendiente de aprobación):**
`P(mercado, servicio) = redondeo_comercial( P_VE(servicio) × F_mercado ) ≥ coste_estimado × (1 + margen_mínimo)`
con `F_US_promo = 999/300 = 3,33`, `F_US = 1.499/300 = 5,00`, `F_ES = 899 € / (300 US$ × tipo_cambio)` (C-06), `F_AR = F_ES` (resuelto: AR usa precios en € de España). Cada precio resultante queda en estado `pendiente_aprobacion` y no se ofrece hasta aprobarse.

---

## 16. Memoria en Obsidian y gobernanza del conocimiento [P]

- **Cuatro niveles** (alineado con el PDF): Empresa (marca, servicios) · Mercado · Cliente/expediente · Proyecto.
- **Lectura solo vía Memory Gateway** con allowlist de rutas (`OBS/Knowledge/<nivel>/...`); nunca `.env`, finanzas personales ni CRM.
- **Escritura de agentes:** solo en `OBS/HQ-Inbox/` como propuestas; Reiner promueve a conocimiento oficial.
- **Metadatos obligatorios por nota de conocimiento:** `fuente, fecha, mercado, vigencia, responsable`.
- **Nunca:** credenciales, datos bancarios, datos personales de prospectos fuera de su expediente.
- La carpeta `HQ/` que Pendientes proponía (Agentes, Bitácora, Ideas, Decisiones) se crea solo con aprobación (D-12).

---

## 17. Integración futura con CRM y facturación [P]

- Responsabilidad del CRM: Claude Cowork / Claude Code del flujo CRM. HQ **no** abre su código.
- HQ define **contratos versionados** (`contracts/crm.v1.schema.json`, `contracts/billing.v1.schema.json`): `upsertLead`, `createOpportunity`, `attachQuote`, `requestInvoiceDraft`, `getLeadStatus`.
- Adaptadores: `crm.mock` (local, en memoria) → `crm.staging` (cuando el equipo CRM publique endpoint de staging) → producción (bloqueado).
- Todo `write` pasa por la bandeja y lleva `idempotency_key`.
- Entrega al equipo CRM: un único documento de contrato para que decidan implementación.

---

## 18. Estrategia de modelos [P]

| Uso | Local (preferido) | Staging | Alternativa |
|---|---|---|---|
| Clasificación, extracción, rutas | Ollama (modelo pequeño, a verificar) | Gemini Flash `<CONFIRMAR costes>` | Reglas deterministas |
| Redacción comercial ES/EN | Ollama (modelo medio) | Gemini | Plantillas |
| Revisión ortográfica | Ollama + diccionario determinista (LanguageTool local `<CONFIRMAR>`) | Gemini | Revisión humana |
| Razonamiento de orquestación | Reglas + modelo medio | Gemini | — |

- **Router CORE-02** elige por `coste estimado`, `capacidad`, `privacidad` (documentos privados → solo local).
- **Proveedor `mock` por defecto** en DEMO y en tests (respuestas fijas), para que todo el flujo sea reproducible sin modelo.
- No se crean claves ni se activa facturación hasta F8 con aprobación.
- Verificación de Ollama (F7): `ollama list` y llamada a `127.0.0.1:11434` — **solo lectura**.

---

## 19. Entornos [P]

| Entorno | Datos | Modelos | Efectos externos | Indicador UI |
|---|---|---|---|---|
| DEMO | Ficticios en código | Simulados | Ninguno | Franja gris "DEMO" |
| LOCAL | `runtime-data/` local | mock / Ollama | Ninguno (DRY-RUN) | Franja violeta "LOCAL — borradores" |
| STAGING | Proyecto aislado gratuito | Ollama / Gemini con tope | Solo destinatarios de prueba allowlisted | Franja ámbar "STAGING" |
| PRODUCCIÓN | Real | Según router | Con aprobación y reglas | Franja roja "LIVE" + doble confirmación |

`main` protegido: en local, trabajo en ramas `fase-N-*`; merge a `main` solo tras checklist y aprobación. Sin remoto hasta D-02.

---

## 20. Seguridad, privacidad y cumplimiento [P]

1. Secretos solo en variables de entorno fuera del repo; `.env*` ya ignorado [V]; añadir escaneo de secretos antes de cada commit (hook local).
2. Fijar three.js y fuentes **localmente** (vendoring) o añadir SRI; eliminar dependencia de CDN en LOCAL.
3. Servidor solo en `127.0.0.1` [V]; mantenerlo; añadir CSP estricta en `index.html`.
4. `RECURSOS YOUTUBE/` fuera del repositorio (mover requiere aprobación D-07) y nunca ejecutado sin revisión.
5. Datos personales de prospectos: mínimo necesario, por mercado, con fuente y base legal registradas.
6. Cumplimiento de términos de cada plataforma: sin scraping invasivo (ya está en `VEN-02.limit` [V]), sin automatizar acciones prohibidas por la plataforma.
7. Registro de auditoría inmutable (append-only) de toda acción preparada/aprobada/ejecutada.

---

## 21. Observabilidad, costes y límites [P]

- **Eventos tipados** (`task.*`, `approval.*`, `action.*`, `cost.*`, `market.*`, `agent.*`) con `seq`, `ts`, `market_id`, `agent_id`, `idempotency_key`.
- **Event store**: 5.000 eventos en DEMO, snapshots cada 25 (E20) [H], replay.
- **Costes:** tope global diario, tope por mercado, tope por agente; auto-pausa al 100 % y aviso al 80 %. Moneda de reporte US$ con conversión registrada.
- **Reintentos:** máximo 2 con backoff; tras eso `FAILED` + escalado.
- **Idempotencia:** clave = hash(agente, acción, destinatario, versión de payload); el Action Gateway rechaza duplicados.
- **Escalamiento al Director:** bandeja + aviso (en LOCAL solo en UI; en STAGING por canal aprobado).
- **Métricas de UI:** FPS, draw calls, memoria, tiempo de carga (modo `#debug`).

---

## 22. Catálogo de mejoras de interfaz (56) [P]

Prioridad: P0 bloqueante · P1 alta · P2 media · P3 baja. Esfuerzo: S (<2 h) · M (2–6 h) · L (>6 h). Evidencia "código" = verificado leyendo archivos; "hipótesis" = requiere captura en F2.

| ID | Área | Problema observado | Evidencia | Solución | Prio | Esf | Depende | Riesgo | Criterio de aceptación | Fase |
|---|---|---|---|---|---|---|---|---|---|---|
| UI-01 | Rendimiento | ≥50 FPS no verificado en PC de Reiner | CHANGELOG v17 (32–36 FPS en entorno de prueba) | Medir con `#debug` en 3 vistas y registrar | P0 | S | F1 | Bajo | Tabla FPS/draw calls en `docs/evidencia/` | F2 |
| UI-02 | Rendimiento | Avatares y arquitectura sin fusionar | CHANGELOG v5 | Fusionar geometría estática por sala; LOD de avatares lejanos | P1 | L | UI-01 | Medio | ≤400 draw calls y ≥50 FPS en vista general | F6 |
| UI-03 | Dependencias | three.js y fuentes por CDN sin SRI; offline falla | `index.html` L4–6, L108–113 | Vendorizar en `DEV/vendor/` | P0 | S | F1 | Bajo | Carga sin red en LOCAL | F4 |
| UI-04 | Arquitectura UI | `app.js` monolítico (1.992 líneas) | `app.js` | Dividir en módulos ES (domain, engine, render3d, ui, chat) | P0 | L | F1, tests | Medio | Bundle idéntico visualmente; tests verdes | F4 |
| UI-05 | Entorno | DEMO/LIVE como botón pequeño; LIVE "fase 2" | `index.html` L24–27 | Franja de entorno fija de color (DEMO/LOCAL/STAGING/LIVE) | P0 | S | — | Bajo | Entorno visible en toda vista, incluida pantalla completa | F6 |
| UI-06 | Aprobaciones | Solo una aprobación pendiente a la vez (banner) | `pendingApproval()` L123 | Bandeja de aprobaciones con lista, filtros y detalle | P0 | L | F5 | Medio | N aprobaciones simultáneas, aprobar/rechazar con motivo | F5 |
| UI-07 | Aprobaciones | Sin versión ni evidencia adjunta | Código | Mostrar payload versionado + resultado QA-LNG/AUD-04 | P0 | M | UI-06 | Bajo | Aprobación muestra versión, coste, riesgo y revisiones | F5 |
| UI-08 | Mercados | No existe noción de mercado | `DEPTS` | Selector global de mercado (Todos/US/VE/ES/AR) | P0 | M | F5 | Medio | Toda vista filtra por mercado | F5 |
| UI-09 | Mercados | Sin sala de captación regional | `DEPTS` | Sala 10 con 4 cubículos aislados (diseño físico se confirma tras F2, D-05) | P1 | L | UI-08, F2 | Medio | 4 captadores visibles y separados | F6 |
| UI-10 | Costes | Moneda fija `$` | `fmt$` L7 | Formato por mercado (US$, €) y total consolidado | P1 | S | UI-08 | Bajo | ES/AR muestran €; global en US$ con nota | F5 |
| UI-11 | Costes | Tope de gasto fijo `$5` | L114 | Topes editables por global/mercado/agente (solo en LOCAL) | P1 | M | F5 | Medio | Cambio de tope queda en bitácora | F5 |
| UI-12 | Costes | Sin aviso al 80 % | Código | Aviso ámbar al 80 % y pausa al 100 % | P1 | S | UI-11 | Bajo | Test simula 80 % y 100 % | F5 |
| UI-13 | Pausa | Kill switch solo en cliente | L1558 | Pausa global en runtime (servidor) + UI | P0 | M | F7 | Medio | Pausa detiene cola en servidor | F7 |
| UI-14 | Pausa | Texto fijo "36 agentes" | `index.html` L47 | Texto dinámico según roster | P2 | S | F5 | Bajo | Conteo correcto | F6 |
| UI-15 | Pausa | Sin pausa por mercado | Código | Pausa por mercado y por agente | P1 | M | UI-08 | Bajo | Pausar ES no afecta US | F5 |
| UI-16 | Eventos | Bitácora limitada a 400 | L157 | 5.000 + snapshots + replay (E20) | P1 | M | F5 | Bajo | Replay reproduce estado | F5 |
| UI-17 | Eventos | Bitácora altura fija 240 px | `app.css` L305 | Altura adaptable y expandible | P2 | S | — | Bajo | Se expande sin solapar | F6 |
| UI-18 | Eventos | Filtros solo Todo/Tareas/Aprobaciones/Fallos | `index.html` L95–100 | Filtros por mercado, agente, tipo y texto | P1 | M | UI-08 | Bajo | Filtrado combinado funciona | F6 |
| UI-19 | Búsqueda | No hay búsqueda de agentes | Código | Paleta de comandos (Ctrl+K) y buscador | P1 | M | F4 | Bajo | Buscar "CAP-ES" enfoca agente | F6 |
| UI-20 | Agentes | Ficha sin herramientas, permisos ni evidencia | `RAW` | Ficha con nivel de permiso, canales, modelo, estado de madurez | P0 | M | F3 | Bajo | Ficha refleja `agent.schema` | F5 |
| UI-21 | Agentes | Estados sin madurez (DEMO/LOCAL/STAGING/LIVE) | `STATES` | Insignia de madurez separada del estado de tarea | P0 | S | UI-20 | Bajo | Ningún agente aparece LIVE sin evidencia | F5 |
| UI-22 | Agentes | Roster fijo en código | `RAW` | Cargar desde `registry/agents.json` | P0 | M | F3, F4 | Medio | Cambiar JSON cambia UI | F4 |
| UI-23 | Misiones | Una sola plantilla (Instagram) | `TPL_IG` | Plantillas: captación, piloto web, contenido | P1 | L | F3 | Medio | 3 plantillas ejecutables en DEMO | F5 |
| UI-24 | Misiones | Fallo de T09 programado | `failOnce` | Escenarios de prueba configurables | P2 | S | UI-23 | Bajo | Escenario elegible en `#debug` | F5 |
| UI-25 | Calidad | Revisor ortográfico ausente | V-10 | Paso QA-LNG obligatorio antes de aprobar | P0 | M | F5 | Bajo | Aprobación bloqueada sin QA-LNG OK | F5 |
| UI-26 | Chat | Respuestas simuladas sin indicar mercado/idioma | L1852 | Chat por agente con idioma de su mercado; etiqueta DEMO/mock | P1 | M | F5 | Bajo | CAP-US responde en inglés en mock | F5 |
| UI-27 | Chat | Promesas de "fase 2" obsoletas | L1581, L1852 | Textos alineados a fases vigentes | P2 | S | — | Bajo | Sin menciones a "fase 2" | F6 |
| UI-28 | i18n | `lang="es"` y `es-VE` fijos | V-29 | Capa i18n mínima (es/en) para UI y formatos | P2 | M | F4 | Bajo | UI cambia a inglés sin romper layout | F6 |
| UI-29 | Datos DEMO | Historial e `@raiagency__` codificados | V-18 | Mover a `fixtures/demo.json` | P2 | S | F4 | Bajo | Datos DEMO fuera de la lógica | F4 |
| UI-30 | Layout | Espacio vertical: viewport `clamp(380px,62svh,720px)` deja huecos o recorta | `app.css` L164 | Layout tipo "app shell" a altura completa en escritorio | P1 | M | UI-01 | Medio | Sin scroll de página en ≥1280×720 (hipótesis, confirmar con captura) | F6 |
| UI-31 | Layout | Panel lateral fijo 400–440 px | `app.css` L450–464 | Panel redimensionable ya existe; añadir modo "foco 3D" | P2 | S | — | Bajo | Alternar foco en 1 tecla | F6 |
| UI-32 | Layout | Header con logo de 74 px consume altura | CHANGELOG v15 | Header compacto 48–56 px en escritorio | P2 | S | — | Bajo | Gana ≥18 px de visor | F6 |
| UI-33 | Jerarquía | KPIs, banner y viewport compiten (hipótesis) | Estructura `index.html` | Reordenar: entorno → alertas → visor → panel | P1 | M | UI-05 | Bajo | Validación con captura antes/después | F6 |
| UI-34 | Orientación | 9 salas sin mini-mapa en 3D | Código | Mini-mapa 2D superpuesto con posición de cámara | P2 | M | F4 | Bajo | Clic en mini-mapa centra sala | F6 |
| UI-35 | Navegación | Tour de cámara confundible con onboarding | `#tour` | Renombrar "Recorrido de cámara"; onboarding aparte | P3 | S | — | Bajo | Etiquetas claras | F6 |
| UI-36 | Onboarding | Sin guía inicial | Pendientes | Tour guiado de 5 pasos, desactivable | P2 | M | UI-05 | Bajo | Aparece la primera vez; se recuerda | F6 |
| UI-37 | Estados vacíos | Sin estado vacío para bandeja/mercado sin datos (hipótesis) | Código | Mensajes vacíos con acción sugerida | P2 | S | UI-06 | Bajo | Cada lista vacía tiene mensaje | F6 |
| UI-38 | Carga | Pantalla de carga sin progreso real por modelo (hipótesis) | `#loading` | Progreso por recurso y tiempo | P3 | S | UI-03 | Bajo | Barra refleja bytes | F6 |
| UI-39 | Error | Sin estado de desconexión de runtime | Código | Indicador "runtime desconectado" + reintento | P0 | S | F7 | Bajo | Matar runtime muestra aviso | F7 |
| UI-40 | Error | Fallo de WebGL usa fallback; verificar mensaje | CHANGELOG v5 | Mensaje claro + cambio automático a 2D | P2 | S | — | Bajo | Sin WebGL → mapa 2D usable | F6 |
| UI-41 | 2D | Mapa 2D como respaldo; sin mercados ni aprobaciones | Código | 2D como vista operativa completa | P1 | M | UI-08 | Bajo | Todo lo esencial operable en 2D | F6 |
| UI-42 | Móvil | 390 px verificado en v17; aprobaciones nuevas no | CHANGELOG v17 | Diseñar bandeja móvil-primero | P1 | M | UI-06 | Bajo | Aprobar desde 390 px sin scroll horizontal | F6 |
| UI-43 | Accesibilidad | Burbujas y etiquetas 3D `aria-hidden` (correcto) pero sin alternativa textual de actividad | `index.html` L64 | Feed accesible "Actividad" equivalente | P2 | S | — | Bajo | Lector de pantalla anuncia actividad clave | F6 |
| UI-44 | Accesibilidad | Contraste de paleta v13 no recalculado (tokens-v1 es de v1) | `tokens-v1.md` | Auditoría de contraste de la paleta actual | P1 | S | UI-01 | Bajo | Todos los textos ≥4,5:1 | F6 |
| UI-45 | Consistencia | Dos paletas documentadas (README vs v13) | README / CHANGELOG v13 | `tokens-v2.md` como única fuente | P1 | S | — | Bajo | Un solo documento de tokens | F3 |
| UI-46 | Consistencia | Iconos SVG en línea en `app.js` | `ICON` L16 | Sprite de iconos único | P3 | S | UI-04 | Bajo | Iconos desde un archivo | F4 |
| UI-47 | Métricas | KPIs no muestran embudo comercial | Código | KPIs por mercado: leads, propuestas, ventas piloto, gasto | P1 | M | F5 | Bajo | KPIs cambian con filtro de mercado | F5 |
| UI-48 | Métricas | Meta piloto no visible | — | Barra de progreso semanal (2 webs/captador) marcada "objetivo" | P1 | S | UI-47 | Bajo | Rótulo "objetivo, no garantía" visible | F5 |
| UI-49 | Alertas | Avisos (campana) simulan WhatsApp + CRM | `bellDrop` | Centro de alertas con severidad y origen real | P1 | M | F5 | Bajo | Alertas filtrables por severidad | F5 |
| UI-50 | Alertas | Sin escalamiento temporal | Código | Aprobación caducada → alerta | P2 | S | UI-06 | Bajo | Test de caducidad | F5 |
| UI-51 | Persistencia | Preferencias en `localStorage` sin versión | V-20 | Clave versionada y migración | P3 | S | F4 | Bajo | Cambio de versión no rompe UI | F4 |
| UI-52 | Debug | `#debug` solo FPS/draw calls | L1406 | Panel de diagnóstico: memoria, eventos/s, latencia runtime | P2 | M | F7 | Bajo | Datos visibles con `#debug` | F7 |
| UI-53 | Vida social | Charlas simuladas podrían confundirse con trabajo real | CHANGELOG v14 | Marcar charlas como ambientación (atenuar en LOCAL) | P2 | S | UI-05 | Bajo | En LOCAL, ambientación no aparece en bitácora operativa | F6 |
| UI-54 | Avatar dueño | Tatuajes y sentado pendientes de verificación visual | Pendientes | Checklist visual con capturas | P1 | S | F2 | Bajo | Capturas aprobadas por Reiner | F2 |
| UI-55 | Rendimiento | Pestaña oculta pausa render (bien); falta modo "bajo consumo" manual | CHANGELOG v5 | Modo bajo consumo (30 FPS, sin sombras) | P2 | S | UI-01 | Bajo | Reduce GPU visiblemente | F6 |
| UI-56 | Seguridad UI | Sin CSP | `index.html` | CSP estricta tras vendorizar | P1 | S | UI-03 | Medio | Consola sin violaciones CSP | F4 |

---

## 23. Plan por fases

> Estimación relativa: S < M < L < XL. Ninguna fase avanza sin aprobación escrita de Reiner.

### F0 — Aprobación del plan y decisiones (Reiner)
- **Objetivo:** aprobar v1.1 y cerrar las decisiones que bloquean F1 (§29.1).
- **Valor:** evita retrabajo y ejecución con supuestos.
- **Salida:** decisiones registradas en `ROADMAP-MAESTRO.html`.
- **Bloqueado:** todo lo demás.

### F1 — Línea base y gobernanza local
- **Objetivo:** congelar el estado actual con evidencia SHA-256 y habilitar trabajo reversible con Git **local sin remoto**, sin commits con `main` activa.
- **Valor:** cualquier cambio futuro se puede revertir; la documentación y las herramientas (Claude/Codex) comparten una sola fuente de reglas.
- **Precondiciones:** v1.1 aprobada; D-15, D-16 y D-18 resueltas (§29.1); Git disponible en el PC (verificación de solo lectura al inicio: `git --version`; si falta, F1 se detiene — instalar Git requiere autorización aparte).
- **Ejecutor:** Claude Code en Windows abierto en la raíz `HQ` (D-15). **No** desde la VM de Cowork: allí el borrado está desactivado y Git deja archivos `.lock` que rompen el repositorio.
- **Alcance cerrado (nada más):** `.gitignore` · Git local · manifiesto SHA-256 · `AGENTS.md` · `CLAUDE.md` · copia aprobada del Plan SDD · sincronización de estado · evidencia de reconstrucción de v17 · registro de continuidad.
- **Prohibido en F1:** modificar `DEV/**` (`hq-dev`), prototipos congelados, `RECURSOS YOUTUBE/` (no abrir, mover, borrar, ejecutar ni versionar), `.playwright-mcp/` (solo conteo), CRM, `.env*`, servicios externos, cuentas, remoto, push, merge a `main`, borrar archivos o `.git`.
- **Lee:** listado y bytes de todo `HQ` para calcular hashes, **sin abrir ni decodificar** el contenido base64 de los bundles (el hash se calcula sobre bytes). Lee en texto: documentación, `scripts/bundle-hq.mjs`, `DEV/**` solo para la reconstrucción en carpeta temporal.
- **Crea/modifica (HQ):** `.gitignore` (mod) · `AGENTS.md` · `CLAUDE.md` · `docs/MANIFIESTO-LINEA-BASE.md` · `docs/sdd/PLAN-MAESTRO-SDD.md` (copia v1.1 aprobada) · `docs/evidencia/F1.md` · `docs/ESTADO-SESION.md` (mod) · `docs/03-wireframes/CHANGELOG-prototipo.md` (mod: nota de v15 no empaquetada).
- **Crea/modifica (OBS, solo bloques delimitados `<!-- RAI-HQ-F1-AAAA-MM-DD -->`):** `ROADMAP-MAESTRO.html` · `01 Estado y Pendientes/Estado de Sesión.md` · `01 Estado y Pendientes/Pendientes Abiertos.md`.
- **Reglas de `.gitignore` (añadir):**
  ```
  .playwright-mcp/
  RECURSOS YOUTUBE/
  runtime-data/
  *.zip
  .hq-editor.lock
  docs/03-wireframes/prototipo-hq-v*.html
  !docs/03-wireframes/prototipo-hq-v[0-5].html
  ```
  Efecto: v6–v17 (≈80 MB) y cualquier bundle futuro ≥ v6 quedan fuera de Git e intactos en disco; v0–v5 (≤ 172 KB cada uno) se versionan.
- **Manifiesto (`docs/MANIFIESTO-LINEA-BASE.md`):** SHA-256 = evidencia **canónica**. Por archivo versionable: ruta relativa, tamaño en bytes, SHA-256. Por bundle congelado v0–v17: ruta, tamaño, fecha de modificación, SHA-256. `RECURSOS YOUTUBE/` y `.playwright-mcp/`: **solo** ubicación, conteo de archivos y tamaño total. MD5 `b579c35149a1f1f73410c2981733d726` aparece únicamente como referencia histórica de la comparación con v17.
- **Flujo Git exacto:**
  1. Endurecer `.gitignore` (antes de que exista `.git`).
  2. `git init -b rai-hq-chore-gobernanza` → la rama activa nace como `rai-hq-chore-gobernanza`; `main` no existe todavía.
  3. Configuración local del repositorio (no global): identidad de D-16 y `core.autocrlf false` (los bytes versionados = bytes en disco).
  4. `git add -A`, luego **revisión antes del primer commit**: `git status --short`, conteo de archivos preparados, tamaño total, y comprobación de que no aparecen `.env*`, `RECURSOS YOUTUBE/`, `.playwright-mcp/`, `*.zip` ni `prototipo-hq-v6..v17`. Si algo sobra: `git rm --cached <ruta>` (no toca el disco) y corregir `.gitignore`.
  5. Primer commit (línea base) en `rai-hq-chore-gobernanza`.
  6. `git tag -a baseline-v17 -m "Línea base v17"`.
  7. `git branch main` → crea el puntero `main` en ese mismo commit **sin cambiarse** a él.
  8. Continuar F1 en `rai-hq-chore-gobernanza` con commits pequeños (uno por entregable).
  9. **No** fusionar en `main` sin aprobación de Reiner.
- **Tareas en orden:** (1) comprobar que no hay otro editor activo (lock + último bloque de continuidad); (2) verificar que no existe `.git` y que Git está instalado; (3) generar manifiesto SHA-256; (4) endurecer `.gitignore`; (5) flujo Git pasos 2–7; (6) `AGENTS.md` + `CLAUDE.md`; (7) copia del plan; (8) sincronizar `docs/ESTADO-SESION.md` y CHANGELOG; (9) verificaciones y `docs/evidencia/F1.md`; (10) bloques de continuidad en OBS.
- **Dependencias:** D-15, D-16, D-18.
- **Riesgos:** archivos grandes o de terceros preparados por error (R-01, R-02); fallo de Git por entorno (R-15); conversión de finales de línea (R-16). Mitigados por `.gitignore` previo, revisión del índice antes del primer commit y `core.autocrlf false`.
- **Criterios de aceptación verificables:**
  - Rama activa `rai-hq-chore-gobernanza`; `main` y `baseline-v17` apuntan al commit de línea base (`git rev-parse main baseline-v17^{commit}` iguales).
  - `git log main..rai-hq-chore-gobernanza` muestra solo los commits de gobernanza; `main` no tiene commits propios.
  - `git ls-files` no contiene `.env`, `RECURSOS YOUTUBE`, `.playwright-mcp`, `.zip` ni `prototipo-hq-v6`…`v17`.
  - `git count-objects -vH` → tamaño del repositorio < 30 MB.
  - `git remote -v` vacío.
  - SHA-256 de los 12 bundles v6–v17 idénticos antes y después de F1.
  - `node --check docs/03-wireframes/hq-dev/js/app.js` y `node scripts/check-proto.mjs docs/03-wireframes/prototipo-hq-v17.html` válidos.
  - Reconstrucción de `hq-dev` en carpeta temporal **fuera de HQ** → SHA-256 igual al de `prototipo-hq-v17.html`.
  - `DEV/**` sin cambios (`git diff baseline-v17 -- docs/03-wireframes/hq-dev` vacío).
- **Evidencia:** `docs/evidencia/F1.md` con la salida literal de cada verificación.
- **Reversión:** ver §27 (ramas, etiqueta, `git revert`; nunca borrar `.git`).
- **Estimación:** S.
- **Bloqueado:** remoto (D-02 se presenta tras F1, antes de F3), push, merge a `main`, cambios en `hq-dev`.
- **Aprobación para avanzar:** Reiner revisa `docs/evidencia/F1.md` y autoriza F2 y la presentación de D-02.

### F2 — Verificación visual y rendimiento en el PC de Reiner
- **Objetivo:** evidencia real de v17.
- **Valor:** decide si optimizar antes de crecer.
- **Precondiciones:** F1.
- **Lee:** `hq-dev`. **Crea:** `docs/evidencia/F2-capturas/*.png`, `docs/evidencia/F2-rendimiento.md`.
- **Tareas:** arrancar `iniciar-hq.bat`; medir `#debug` en vista general, sala, pantalla completa, 2D; capturas a 1920×1080, 1366×768, 390 px; checklist de tatuajes, sentado, zoom, pellizco.
- **Criterios:** tabla completa; decisión registrada (optimizar ahora o no).
- **Reversión:** no aplica (solo evidencia).
- **Estimación:** S. **Bloqueado:** cambios de código.

### F3 — Especificación SDD (solo documentos y esquemas)
- **Objetivo:** cerrar qué se construye.
- **Valor:** Claude Code/Codex ejecutan sin improvisar.
- **Crea:** `docs/01-features/features-mvp.md`, `docs/02-flujos/{captacion,piloto-web,aprobacion,pausa}.md`, `docs/06-modelo-datos/entidades.md`, `docs/04-design-system/tokens-v2.md`, `registry/schemas/{agent,market,policy,mission,approval,event}.schema.json`, `registry/agents.json` (36 actuales + nuevos, todos `DEMO`), `registry/markets/{us,ve,es,ar}.json`, `registry/policies.json`, `contracts/{crm,billing}.v1.schema.json`, `docs/decisiones/ADR-002-arquitectura-runtime.md`.
- **Criterios:** todos los JSON validan contra su esquema (`ajv` local); cada agente del registro corresponde a uno del código o está marcado `nuevo`; precios con estado `pendiente_aprobacion`.
- **Reversión:** `git revert` de la rama.
- **Estimación:** M. **Bloqueado:** código de runtime.

### F4 — Refactor de `hq-dev` sin cambio visual
- **Objetivo:** módulos ES, dependencias locales, datos desde registro.
- **Valor:** habilita crecer sin romper.
- **Modifica:** `DEV/index.html`, `DEV/js/*` (nuevo: `main.js`, `domain/*.js`, `engine/mission.js`, `render/scene.js`, `ui/*.js`, `fixtures/demo.json`), `DEV/vendor/three/*`, `scripts/bundle-hq.mjs` (soportar módulos), `scripts/dev-server.mjs` (servir `registry/`).
- **Pruebas:** Playwright local (ya usado antes [V]): capturas comparativas v17 vs refactor (diferencia de píxeles ≤ umbral), checklist de regresión v17 completo, `node --check`.
- **Criterios:** checklist v17 verde; carga offline; draw calls ±5 %.
- **Reversión:** volver a la rama anterior; v17 congelado intacto.
- **Estimación:** L.

### F5 — Dominio multiagente en DEMO
- **Objetivo:** mercados aislados, bandeja, QA-LNG, pausas, costes, eventos 5.000, plantillas de misión (captación, piloto web, contenido).
- **Valor:** demuestra el modelo operativo sin riesgo.
- **Modifica:** `DEV/js/domain/*`, `engine/*`, `ui/approvals.js`, `ui/markets.js`, `registry/*`.
- **Pruebas:** unitarias del motor (Node test runner), aislamiento (§13.2), idempotencia (doble aprobación → una ejecución simulada), topes 80/100 %, replay.
- **Criterios:** todas las pruebas verdes; UI-05…UI-26 P0/P1 asignadas a F5 cumplidas.
- **Estimación:** XL.

### F6 — Pulido de interfaz
- **Objetivo:** mejoras UI de F6 del catálogo.
- **Criterios:** cada mejora con su criterio; capturas antes/después; FPS ≥ medición F2.
- **Estimación:** L.

### F7 — Runtime local (borradores)
- **Objetivo:** servicio Node en `127.0.0.1` con orquestador, policy engine, event store JSONL/SQLite, router con `mock` y **Ollama local** (si D-09), Memory Gateway Obsidian solo lectura con allowlist, Action Gateway **DRY-RUN**.
- **Crea:** `runtime/` (`server.mjs`, `orchestrator/`, `policy/`, `store/`, `models/{mock,ollama}.mjs`, `memory/obsidian.mjs`, `actions/{dryrun,crm.mock}.mjs`), `runtime/tests/`.
- **Pruebas:** e2e local: misión de captación produce borradores, pasa QA-LNG, llega a bandeja, aprobación genera acción DRY-RUN única.
- **Criterios:** cero llamadas de red salvo `127.0.0.1`; pausa global detiene cola; reinicio recupera estado.
- **Bloqueado:** Gemini, cualquier envío real.
- **Estimación:** XL.

### F8 — Staging (requiere aprobación explícita de gasto cero o tope)
- **Objetivo:** proyecto de staging aislado (Supabase Free u otra opción), destinatarios de prueba allowlisted, Gemini con tope si D-10, contrato CRM contra staging del equipo CRM.
- **Bloqueado:** producción, clientes reales.
- **Estimación:** L.

### F9 — Producción
- **Estado:** ⛔ bloqueada hasta F8 verde, cumplimiento revisado y aprobación explícita.

---

## 24. Dependencias y ruta crítica

`F0 → F1 → F2 → F3 → F4 → F5 → F7 → F8 → F9`
`F6` en paralelo a F5/F7 tras F4 (mismo editor, ramas distintas, nunca simultáneo).
Ruta crítica comercial: **C-04 (alcance piloto) + C-05 (catálogo VE) + D-08 (fórmula)** → necesarios para plantillas de F5; ninguno bloquea F1. D-02 (remoto) se presenta entre F1 y F3.

---

## 25. Criterios de aceptación por fase (resumen)

| Fase | Criterio principal |
|---|---|
| F1 | Repo local con línea base, sin terceros ni secretos, reconstrucción SHA-256 idéntica (MD5 solo como referencia histórica) |
| F2 | Evidencia de FPS y capturas en el PC de Reiner |
| F3 | Esquemas y registros validados; decisiones ADR-002 |
| F4 | Paridad visual con v17 y carga offline |
| F5 | Aislamiento, bandeja, idempotencia y topes probados en DEMO |
| F6 | Mejoras con capturas antes/después |
| F7 | Runtime local DRY-RUN sin red externa |
| F8 | Staging aislado con topes y destinatarios de prueba |

---

## 26. Estrategia de pruebas

1. **Estática:** `node --check`, `check-proto.mjs`, validación JSON Schema.
2. **Unitarias:** motor de misiones, policy engine, idempotencia, topes, aislamiento (Node `node:test`, sin dependencias externas si es posible).
3. **Regresión visual:** Playwright local con capturas de referencia v17.
4. **E2E local:** escenarios de misión (éxito, fallo QA, reintento, rechazo, caducidad, pausa).
5. **Negativas de seguridad:** acceso cruzado entre mercados, acción sin aprobación, doble ejecución, superación de tope.
6. **Manual:** checklist de Reiner (gestos físicos, tatuajes, sensación de uso).

---

## 27. Plan de reversión y recuperación

**Principio:** se revierte con historial, nunca destruyéndolo. **Borrar `.git` no es un mecanismo de reversión** y no forma parte de ninguna fase; requeriría una autorización destructiva separada.

| Situación | Mecanismo |
|---|---|
| Cambio aún sin commit en la rama de trabajo | `git restore <ruta>` (o `git restore --staged <ruta>` para sacarlo del índice) |
| Archivo preparado por error antes del primer commit | `git rm --cached <ruta>` + regla en `.gitignore` (el archivo sigue intacto en disco) |
| Cambio ya registrado | `git revert <commit>` (commit inverso; el historial se conserva) |
| Fase completa descartada | Abandonar la rama de la fase y crear una nueva desde `baseline-v17` o desde `main`; la rama vieja se conserva como referencia hasta que Reiner autorice borrarla |
| Volver al estado de partida | Nueva rama desde la etiqueta `baseline-v17` (`git switch -c recuperacion-AAAAMMDD baseline-v17`) |
| Archivo de producto dañado fuera de Git | Restaurar desde el archivo intacto equivalente: `prototipo-hq-v17.html` es la copia congelada de `hq-dev`; los bundles v0–v17 se verifican contra el SHA-256 del manifiesto |
| Datos de runtime (F7+) | Snapshots + event store append-only; restauración desde el snapshot más cercano |
| Incidente operativo (F5+) | Pausa global primero; diagnóstico después |
| Notas de Obsidian | Cambios del HQ solo dentro de bloques delimitados `<!-- RAI-HQ-... -->` (patrón ya usado [V]); revertir = retirar el bloque, sin tocar texto de Reiner |

**Reglas:** commits pequeños (uno por entregable); `main` solo avanza por merge aprobado; `git reset --hard`, `git push --force`, `git clean -fdx` y el borrado de ramas o etiquetas requieren autorización explícita.

---

## 28. Riesgos

| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R-01 | Git incluye 1,41 GB de terceros o ≈80 MB de bundles | Alta sin control | Alto | `.gitignore` antes de `git init`; revisión del índice antes del primer commit; límite < 30 MB |
| R-02 | Secretos en JSON de n8n de terceros terminan versionados | Media | Alto | `RECURSOS YOUTUBE/` ignorado y nunca abierto (D-07); escaneo de patrones de secretos sobre `git ls-files` |
| R-03 | Declarar agentes "activos" sin ejecución real | Media | Alto | Insignia de madurez + evidencia obligatoria |
| R-04 | Filtración de datos entre mercados | Media | Alto | `market_id` obligatorio + tests negativos |
| R-05 | Acciones duplicadas (mensajes dobles) | Media | Alto | Idempotency key + Action Gateway |
| R-06 | Gasto no controlado en proveedores | Baja (bloqueado) | Alto | Sin claves hasta staging (D-10); topes y auto-pausa |
| R-07 | Rendimiento insuficiente al añadir sala 10 y agentes | Media | Medio | Sala 10 confirmada solo tras F2 (D-05); LOD y fusión |
| R-08 | Edición simultánea Claude/Codex | Media | Medio | Protocolo §33 + `.hq-editor.lock` |
| R-09 | Refactor rompe comportamiento verificado | Media | Medio | Regresión visual vs v17 |
| R-10 | Incumplimiento normativo en captación (CAN-SPAM, RGPD) | Media | Alto | Sin contacto hasta F8; revisión de cumplimiento `<CONFIRMAR asesoría>` |
| R-11 | Documentación OBS, repo y Project knowledge divergen | Alta | Medio | Registro obligatorio al cerrar; resubir a Project knowledge los archivos de §33.1 cuando cambien |
| R-12 | Meta piloto interpretada como ingreso | Media | Medio | Rotulado "objetivo, no garantía" en UI e informes |
| R-13 | Dependencia de CDN caída | Baja | Medio | Vendoring (F4) |
| R-14 | Equivalencias en moneda local guardadas como precio permanente | Media | Medio | Precio base fijo (US$/€); conversión solo al emitir, con fuente, fecha y vigencia |
| R-15 | Git ejecutado en un entorno sin permiso de borrado (VM de Cowork) deja `.lock` y corrompe operaciones | Media | Medio | F1 se ejecuta en Claude Code en Windows (D-15); si aparece un `.lock`, detenerse y reportar |
| R-16 | Finales de línea convertidos por Git alteran hashes o archivos | Baja | Medio | `core.autocrlf false` en la configuración local del repositorio |
| R-17 | Acceso local de sesión no disponible en una sesión futura | Alta | Medio | Project knowledge permanente (§33.1) + `ROADMAP-MAESTRO.html` como registro |
| R-18 | Commit accidental sobre `main` | Baja | Alto | `git init -b rai-hq-chore-gobernanza`; `main` se crea con `git branch main` sin cambiarse; verificación `git log main..` |

---

## 29. Decisiones

### 29.1 Bloqueaban F1 (resueltas el 2026-10-30)
| ID | Decisión | Recomendación |
|---|---|---|
| D-15 | Ejecutor de F1: Claude Code en Windows, abierto en `C:\Users\PC\Documents\RAI Agency\Headquarters 3D` | **Confirmado** |
| D-16 | Identidad de commits **local al repositorio** y `core.autocrlf false` | **Resuelta:** `user.name "Reiner RAI Agency"`, `user.email "reiner@rai-agency.local"`, sin `--global` |
| D-18 | Autorización explícita para ejecutar F1 según §23 y §32 | **Autorizada** el 2026-10-30, solo F1, en Claude Code para Windows |

Precondición técnica (no es decisión): Git instalado en el PC. Claude Code lo verifica en modo lectura; si falta, se detiene.

### 29.2 Resueltas el 2026-10-30
| ID | Decisión | Resolución |
|---|---|---|
| D-01 | Git local sin remoto | Aprobada con el flujo de ramas de §23 (sin commits con `main` activa) |
| D-02 | Repositorio remoto privado | Pospuesta; se presenta tras F1 verificada y antes de F3 |
| D-03 | Bundles congelados | `prototipo-hq-v6.html`…`v17.html` fuera de Git, intactos en disco, registrados con ruta, tamaño, fecha y SHA-256 |
| D-04 | Framework | Three.js vanilla modularizado; sin React/R3F/Vite |
| D-05 | Arquitectura de agentes | Aceptada para la SDD; sala física 10 y su diseño se confirman tras F2 |
| D-07 | `RECURSOS YOUTUBE/` | Ignorada en F1; no mover, borrar, abrir, ejecutar ni versionar; registrar solo ubicación, conteo y tamaño |
| D-09 | Ollama | Solo en F7, en `127.0.0.1`, tras verificar estado, con DRY-RUN |
| D-10 | Gemini | Pospuesto hasta staging; sin claves ni facturación |
| D-13 | Estatus del HQ | Sistema interno de RAI Agency; CRM futuro vía contratos; sin Premium US$49 |
| D-14 | Término transcrito por error | Eliminado de requisitos, riesgos y decisiones |
| — | Argentina | €899 con condiciones de España; ARS solo calculado al cotizar, con fuente, fecha y vigencia |
| — | Piloto | US$250 base en los cuatro mercados; moneda local solo informativa al emitir |

### 29.3 No bloquean F1 (se resuelven más adelante)
| ID | Decisión | Cuándo |
|---|---|---|
| D-02 | Repositorio remoto privado | Entre F1 y F3 |
| D-06 | Alcance final del producto piloto (§15) | Antes de F5 |
| D-08 | Fórmula final de recalibración y fuente del tipo de cambio | Antes de F5 |
| C-05 | Catálogo venezolano restante | Antes de F3 (registro de catálogos) |
| D-11 | Staging: Supabase Free separado vs Cloudflare D1 | En F8 |
| D-12 | Crear en OBS `Knowledge/` y `HQ-Inbox/` | En F3 |
| D-05b | Diseño físico de la sala 10 | Tras F2 |
| C-10 / C-11 | Allowlist de canales; horarios y zonas por mercado | Antes de F5 / F8 |
| C-12 | Destino a largo plazo de `RECURSOS YOUTUBE/` | Sin fecha |

---

## 30. Archivos que Claude Code propondría crear o modificar

**F1 (HQ):** `.gitignore` (mod) · `AGENTS.md` (nuevo) · `CLAUDE.md` (nuevo) · `docs/MANIFIESTO-LINEA-BASE.md` (nuevo) · `docs/sdd/PLAN-MAESTRO-SDD.md` (nuevo, copia v1.1 aprobada) · `docs/evidencia/F1.md` (nuevo) · `docs/ESTADO-SESION.md` (mod) · `docs/03-wireframes/CHANGELOG-prototipo.md` (mod, nota v15). **No toca** `DEV/**`, bundles, `RECURSOS YOUTUBE/`, `.playwright-mcp/`.
**F1 (OBS, solo bloques delimitados):** `ROADMAP-MAESTRO.html` · `01 Estado y Pendientes/Estado de Sesión.md` · `01 Estado y Pendientes/Pendientes Abiertos.md`.
**F2:** `docs/evidencia/F2-rendimiento.md`, `docs/evidencia/F2-capturas/*`.
**F3:** `docs/01-features/features-mvp.md`, `docs/02-flujos/*.md`, `docs/06-modelo-datos/entidades.md`, `docs/04-design-system/tokens-v2.md`, `docs/decisiones/ADR-002-arquitectura-runtime.md`, `registry/schemas/*.schema.json`, `registry/agents.json`, `registry/markets/{us,ve,es,ar}.json`, `registry/policies.json`, `contracts/{crm,billing}.v1.schema.json`.
**F4:** `DEV/index.html`, `DEV/js/main.js`, `DEV/js/domain/*`, `DEV/js/engine/*`, `DEV/js/render/*`, `DEV/js/ui/*`, `DEV/fixtures/demo.json`, `DEV/vendor/three/*`, `DEV/vendor/fonts/*`, `scripts/bundle-hq.mjs`, `scripts/dev-server.mjs`, `tests/visual/*`.
**F5–F7:** `DEV/js/ui/{approvals,markets,costs,search}.js`, `runtime/**`, `runtime/tests/**`, `.gitignore` (`runtime-data/`).
**Nunca:** carpeta CRM, `.env*`, `RECURSOS YOUTUBE/` (contenido), prototipos congelados existentes.

---

## 31. Orden recomendado de implementación

1. F0 decisiones → 2. F1 línea base → 3. F2 evidencia en PC → 4. F3 especificación → 5. F4 refactor con paridad → 6. F5 dominio DEMO → 7. F6 pulido (intercalado) → 8. F7 runtime local → 9. F8 staging → 10. F9 producción (bloqueada).

---

## 32. Prompt operativo — ejecutar solo F1 (D-15, D-16 y D-18 resueltas)

```
Rol: implementador de Headquarters 3D. Ejecuta EXCLUSIVAMENTE la Fase F1 "Línea base y gobernanza local" del Plan Maestro SDD v1.1. Nada más.

Rutas:
- HQ  = C:\Users\PC\Documents\RAI Agency\Headquarters 3D   (directorio de trabajo; abre Claude Code aquí)
- OBS = C:\Users\PC\Documents\Obsidian Vault\Headquarters 3D
- Plan aprobado: C:\Users\PC\Documents\Obsidian Vault\Headquarters 3D\06 Roadmap\PLAN-MAESTRO-SDD-HQ3D-v1.1.1.md
- Identidad local de commits (D-16): nombre "Reiner RAI Agency", correo "reiner@rai-agency.local"

PROHIBIDO en F1:
- Abrir la carpeta del CRM. Leer .env*, secretos, tokens o credenciales.
- Modificar docs/03-wireframes/hq-dev/** o cualquier prototipo-hq-v*.html.
- Abrir, mover, borrar, ejecutar o versionar cualquier cosa dentro de "RECURSOS YOUTUBE/". De esa carpeta y de .playwright-mcp/ solo puedes contar archivos y sumar tamaños.
- Abrir o decodificar el contenido base64 de los bundles. Solo calcular su SHA-256 sobre bytes.
- Ejecutar scripts/bundle-hq.mjs en HQ (escribe en docs/03-wireframes).
- Crear remoto, push, merge a main, git reset --hard, git clean, borrar archivos, ramas, etiquetas o .git.
- Configurar Git de forma global. Instalar software.
- Cualquier acción externa, deploy o cambio en cuentas.

PASO 0 — Comprobaciones (solo lectura; si alguna falla, DETENTE e informa):
0.1 Lee el último bloque de continuidad de OBS\ROADMAP-MAESTRO.html. Si hay otro editor activo o existe HQ\.hq-editor.lock con menos de 24 h, detente.
0.2 git --version. Si Git no está instalado, detente.
0.3 Comprueba que HQ\.git NO existe. Si existe, detente y reporta git status y git log -5.
0.4 Crea HQ\.hq-editor.lock con: herramienta, fecha y rama prevista (rai-hq-chore-gobernanza).

PASO 1 — Manifiesto SHA-256 (docs\MANIFIESTO-LINEA-BASE.md):
- SHA-256 es la evidencia canónica. Calcúlalo en streaming sobre bytes (Node crypto o Get-FileHash -Algorithm SHA256).
- Tabla A, archivos de HQ excepto "RECURSOS YOUTUBE/" y ".playwright-mcp/": ruta relativa, tamaño en bytes, SHA-256.
- Tabla B, bundles docs/03-wireframes/prototipo-hq-v0.html … v17.html: ruta, tamaño, fecha de modificación, SHA-256.
- Tabla C, "RECURSOS YOUTUBE/" y ".playwright-mcp/": solo ubicación, número de archivos y tamaño total.
- Nota histórica: el MD5 b579c35149a1f1f73410c2981733d726 confirmó en la auditoría que hq-dev == v17; solo como referencia.

PASO 2 — Endurecer .gitignore ANTES de iniciar Git. Añade exactamente:
.playwright-mcp/
RECURSOS YOUTUBE/
runtime-data/
*.zip
.hq-editor.lock
docs/03-wireframes/prototipo-hq-v*.html
!docs/03-wireframes/prototipo-hq-v[0-5].html

PASO 3 — Iniciar Git directamente en la rama de trabajo (nunca con main activa):
3.1 git init -b rai-hq-chore-gobernanza
3.2 git config user.name "Reiner RAI Agency"        (local, sin --global)
    git config user.email "reiner@rai-agency.local"       (local, sin --global)
    git config core.autocrlf false
3.3 git add -A
3.4 REVISIÓN ANTES DEL PRIMER COMMIT. Muestra:
    - git status --short | número de líneas
    - lista de archivos preparados y tamaño total
    - git ls-files --cached | findstr /I /R "\.env RECURSOS playwright \.zip prototipo-hq-v[6-9]\.html prototipo-hq-v1[0-7]\.html"  → debe salir vacío
    Si aparece algo indebido: git rm --cached "<ruta>", ajusta .gitignore y repite 3.4. No continúes hasta que salga vacío.
3.5 git commit -m "chore: línea base v17 (sin bundles v6-v17 ni recursos de terceros)"
3.6 git tag -a baseline-v17 -m "Línea base v17 — Headquarters 3D"
3.7 git branch main          (crea el puntero main en este commit; NO te cambies a main)
3.8 Verifica: git branch --show-current = rai-hq-chore-gobernanza; git rev-parse main y git rev-parse "baseline-v17^{commit}" iguales; git remote -v vacío; git count-objects -vH < 30 MB.

PASO 4 — Gobernanza (en rai-hq-chore-gobernanza; un commit por entregable):
4.1 AGENTS.md: fuente de verdad hq-dev; bundles congelados nunca se sobrescriben y quedan fuera de Git; un solo editor a la vez con .hq-editor.lock; prohibiciones de este prompt; entornos DEMO/LOCAL/STAGING/LIVE; ninguna acción externa sin aprobación de Reiner; flujo de ramas (main solo por merge aprobado); reversión sin borrar .git; registro de continuidad obligatorio. Commit: "docs: AGENTS.md".
4.2 CLAUDE.md que importe AGENTS.md (@AGENTS.md) sin duplicar reglas. Commit: "docs: CLAUDE.md".
4.3 Copia el Plan aprobado a docs\sdd\PLAN-MAESTRO-SDD.md sin alterarlo. Commit: "docs: plan maestro SDD v1.1.1".
4.4 docs\ESTADO-SESION.md: versión vigente v17; hq-dev idéntico a v17; v15 nunca se empaquetó; HQ es sistema interno de RAI Agency; F1 en curso. Añade en docs\03-wireframes\CHANGELOG-prototipo.md la nota "v15 no se empaquetó; hq-dev = v17". Commit: "docs: sincronizar estado".

PASO 5 — Verificación y evidencia (docs\evidencia\F1.md, salida literal):
5.1 node --check docs/03-wireframes/hq-dev/js/app.js
5.2 node scripts/check-proto.mjs docs/03-wireframes/prototipo-hq-v17.html
5.3 Reconstrucción de v17 SIN escribir en HQ: copia la lógica de scripts/bundle-hq.mjs a un script temporal en %TEMP%\hq-f1 que lea docs/03-wireframes/hq-dev y escriba en %TEMP%\hq-f1\rebuilt.html. Compara el SHA-256 de rebuilt.html con el de prototipo-hq-v17.html: deben ser iguales.
5.4 SHA-256 de los bundles v6–v17 idénticos a la Tabla B del manifiesto.
5.5 git diff baseline-v17 -- docs/03-wireframes/hq-dev → vacío.
5.6 git log --oneline main..rai-hq-chore-gobernanza → solo commits de gobernanza; git log --oneline -1 main → commit de línea base.
5.7 git ls-files no contiene .env, RECURSOS YOUTUBE, .playwright-mcp, .zip ni prototipo-hq-v6…v17.
Commit: "docs: evidencia F1".

PASO 6 — Continuidad en OBS (solo bloques <!-- RAI-HQ-F1-AAAA-MM-DD:START/END -->):
- ROADMAP-MAESTRO.html: fecha, herramienta, archivos leídos, archivos modificados, decisiones, verificaciones (comando + resultado), bloqueos, riesgos pendientes, próximo paso exacto (F2 + presentar D-02) y prompt de continuidad.
- Estado de Sesión.md y Pendientes Abiertos.md: resumen de F1.
- Elimina HQ\.hq-editor.lock al terminar. Si no tienes permiso para borrar, déjalo e indícalo.

ENTREGA FINAL (máximo 15 líneas): rama activa, hash corto de baseline-v17, número de archivos versionados, tamaño del repositorio, resultado de cada verificación del Paso 5, archivos tocados y cualquier desviación. NO fusiones a main. Detente y espera aprobación para F2.
```

---

## 33. Protocolo de continuidad Claude ↔ Codex

1. **Un solo editor.** Al empezar, crear `HQ/.hq-editor.lock` con herramienta, fecha y rama. Si existe y tiene menos de 24 h, no editar; preguntar a Reiner.
2. **Al empezar:** leer el último bloque de continuidad en `ROADMAP-MAESTRO.html`, `docs/ESTADO-SESION.md`, `git status`, `git branch --show-current` y `git log -10`. No asumir trabajo no documentado y verificado.
3. **Durante:** commits pequeños por entregable en la rama de la fase. Nunca commits con `main` activa.
4. **Al cerrar (obligatorio):** bloque en `ROADMAP-MAESTRO.html` con fecha · herramienta · archivos leídos · archivos modificados · decisiones · verificaciones (comando + resultado) · bloqueos · riesgos pendientes · próximo paso exacto · prompt de continuidad. Actualizar `docs/ESTADO-SESION.md`. Retirar el lock.
5. **Discrepancia** entre registro y disco: prevalece el disco; registrar la discrepancia y detenerse.
6. **Acceso local no garantizado.** Cada sesión nueva comprueba el acceso a las rutas antes de afirmar nada; si no lo hay, trabaja con el Project knowledge y pide acceso.

### 33.1 Project knowledge permanente (añadir manualmente)
El Project "HEADQUARTERS 3D" tiene hoy **0 documentos** [V]. El acceso local de esta sesión no se garantiza en sesiones futuras, así que Reiner debe añadir con **Add context** estos archivos:

| # | Archivo | Ubicación |
|---|---|---|
| 1 | `ROADMAP-MAESTRO.html` | `OBS\` |
| 2 | `Contexto vigente 2026-10-30.md` | `OBS\03 Documentacion Tecnica\` |
| 3 | `Handoff Claude - Headquarters 3D 2026-10-30.md` | `OBS\03 Documentacion Tecnica\` |
| 4 | `Estado de Sesión.md` | `OBS\01 Estado y Pendientes\` |
| 5 | `Pendientes Abiertos.md` | `OBS\01 Estado y Pendientes\` |
| 6 | `Plan de Fases.md` | `OBS\06 Roadmap\` |
| 7 | `PLAN-MAESTRO-SDD-HQ3D.md` (v1.1 aprobada) | Archivo entregado en este chat |

**Regla:** el conocimiento del Project es una copia; cuando uno de estos archivos cambie en disco (por ejemplo al cerrar F1), se resube la versión nueva y se retira la anterior para no dejar versiones obsoletas. Alternativa: con autorización, Claude puede escribirlos en el Project mediante su herramienta de Projects.

---

## 34. Próximas tres acciones

1. **Reiner:** revisar v1.1 y resolver lo que bloquea F1: D-15 (ejecutor: Claude Code en Windows), D-16 (nombre y correo locales de commits) y D-18 (autorización de F1).
2. **Reiner:** añadir al Project knowledge los 7 archivos de §33.1.
3. **Claude Code (tras D-18):** ejecutar el prompt de §32 y entregar `docs/evidencia/F1.md`; después se presenta D-02 (remoto) antes de F3.