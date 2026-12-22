# Estado de sesión — AI Headquarters 3D

**Última actualización:** 2026-10-30 (Claude Code, Windows — Fase F1)
**Fase vigente:** F1 «Línea base y gobernanza local» del Plan Maestro SDD v1.1.1 (`docs/sdd/PLAN-MAESTRO-SDD.md`), en curso en la rama `rai-hq-chore-gobernanza`. Evidencia en `docs/evidencia/F1.md`; manifiesto SHA-256 en `docs/MANIFIESTO-LINEA-BASE.md`.

## Estado vigente (2026-10-30)
- Versión vigente del prototipo: **v17**. `hq-dev` es idéntico a `prototipo-hq-v17.html` (verificado por SHA-256 en F1).
- **v15 nunca se empaquetó** (no existe `prototipo-hq-v15.html`); `hq-dev` = v17.
- Headquarters 3D es un **sistema interno de RAI Agency** (D-13), no un módulo comercial. Integración con el CRM: futura, solo vía contratos.
- Git local sin remoto; línea base etiquetada `baseline-v17`. Bundles v6–v17 fuera de Git (intactos en disco). Las secciones siguientes son historial de sesiones anteriores (varias marcan v12–v14 como «vigente»: superado por v17).

## Historial (2026-10-18 / 2026-10-19)
**Fecha original:** 2026-10-18
**Fase entonces:** Diseño, prototipo visual iterativo. Iteración 1 de 6 ejecutada con presupuesto gráfico pendiente; prompt de Claude Code en pausa hasta orden de Reiner.

## Hecho
- Estructura de carpetas creada en raíz.
- Handoff v1 copiado a `00-handoff/`.
- ADR-001 cerrado (alcance MVP M1–M12, stack, agentes de código).
- Prototipo navegable v0: `03-wireframes/prototipo-hq-v0.html` (3D + mapa 2D, misión IG en DEMO).
- Prototipo v1 (rediseño UX/UI, mobile-first, WCAG AA): `03-wireframes/prototipo-hq-v1.html`.
- Design system v1: `04-design-system/tokens-v1.md`.
- Prototipo v2 (agentes que caminan/se sientan/reaccionan, salas que se iluminan, rayos del núcleo, etiquetas HTML de sala, recorrido de cámara, pestañas compactas): `03-wireframes/prototipo-hq-v2.html`.
- Prototipo v3 (mensajeros que llevan entregables por los pasillos, utilería animada por sala, cámara que sigue a un agente, flujo DAG de la misión, actividad reciente por agente): `03-wireframes/prototipo-hq-v3.html`.
- Prototipo v4 alta gama (render ACES + sRGB + reflejos de entorno, cielo en gradiente, estructura del edificio, partículas, salas de vidrio, escritorios/monitores/sillas detallados, avatares facetados con ojos, cabello variado y corbata del depto, sombras de contacto, etiquetas de sala con ícono + ocupación en vivo + vástago y pin, anti-solapamiento, ficha flotante sobre el agente): `03-wireframes/prototipo-hq-v4.html`.
- Prototipo v5 (`03-wireframes/prototipo-hq-v5.html`): bus `fx.on` desde `emit`, selector de efectos, instancias únicamente de mobiliario estático con picking por agente, pixelRatio adaptable, medidor FPS/draw calls y pausa al ocultar la pestaña. `scripts/check-proto.mjs` valida la sintaxis del script inline. Detalle y pruebas en `03-wireframes/CHANGELOG-prototipo.md`.

## Decisiones tomadas
Ver `decisiones/ADR-001-decisiones-base.md`: piloto Instagram · low-poly · avatar dueño sí · M6 sí · notificación WhatsApp + CRM.

## Hecho en la última sesión (v9 → v15, Claude)
- v15: logo real de RAI Agency (encabezado, carga y cartel 3D sobre el núcleo) y **proyecto dev** `docs/03-wireframes/hq-dev/` con servidor local de recarga automática (`iniciar-hq.bat`, `scripts/dev-server.mjs`, `scripts/bundle-hq.mjs`). Fuente de verdad desde ahora.
- v9: ayuda de controles cierra con Esc / clic fuera / ×.
- v10: HUD con paleta RAI (KPIs con ícono y color de marca, ficha de sala/agente con degradado grafito, FPS solo con `#debug`).
- v11: pose sentada reescrita (`poseClip` apunta huesos a direcciones en espacio del modelo; cadera a altura real del asiento).
- v14: sentado medido (causa raíz: rig IK, ver CHANGELOG), vida social con burbujas de ideas, paneles ocultables con animación y tiradores de tamaño, visor más alto (`prototipo-hq-v14.html` vigente, `scripts/build-v14.py`).
- v13: paleta del logo RAI (negro cósmico/violeta/azul nébula/oro), UI refinada, cielo estelar y núcleo 3D con cristal + letras RAI doradas (`scripts/build-v13.py`, `prototipo-hq-v13.html` vigente).
- v12: HUD pantalla completa ~35% más pequeño para despejar la vista (`03-wireframes/prototipo-hq-v12.html`, vigente).
- Script `scripts/contexto_reciente.py` creado (base de la skill `contexto-organizacion-departamental`; lee solo estado/CHANGELOG/decisiones/git log/nombres de archivo, nunca `.env`).
- Contexto: OpenCode (GPT-6 Sol) llegó hasta v8; suscripción vencida → Claude toma el pulido.

## Continuación OpenCode — v16 → v17
- Se detectó y adoptó `hq-dev/` como fuente de verdad editable desde v15. No se sobrescribieron versiones anteriores ni el trabajo v9–v15 de Claude.
- `hq-dev/js/app.js`: corrección del paneo Mayús+arrastrar (antes rotaba en Chromium); el medidor FPS ya no llama "v8" al render actual. v16 quedó congelada como primer paquete y v17 como paquete final de esta corrección (`03-wireframes/prototipo-hq-v17.html`, 9.477.010 bytes).
- Verificado: `node --check` de `app.js`, `check-proto.mjs` de v17, render HTTP sin errores JS, paneo Shift horizontal y botón derecho, Ctrl+rueda cancelada sobre el canvas sin zoom del navegador, 375 draw calls en una lectura local. Checklist ampliado en `03-wireframes/CHANGELOG-prototipo.md`.

## Decisiones tomadas
- ADR-001: piloto Instagram · low-poly · avatar dueño sí · M6 sí · notificación WhatsApp + CRM.
- Pulido visual pasa de OpenCode a Claude al vencer la suscripción (motivo: continuidad sin esperar renovación).
- Desde v15 se edita `hq-dev/` en vivo con el servidor local; una versión se congela con `node scripts/bundle-hq.mjs vN` + entrada en `CHANGELOG-prototipo.md`. v1–v14 quedan intactas. Motivo: regenerar el HTML de 6 MB en cada cambio gastaba muchos tokens; alternativa descartada: seguir con `build-vN.py`.
- Claude no recibe acceso a la carpeta local del CRM (delicada); este módulo HQ sí está accesible.

## Archivos/módulos tocados
- `docs/03-wireframes/prototipo-hq-v9.html` … `v14.html`
- `docs/03-wireframes/hq-dev/` (index, css, js, models, img, LEEME.md), `iniciar-hq.bat`, `scripts/dev-server.mjs`, `scripts/bundle-hq.mjs`
- `docs/03-wireframes/CHANGELOG-prototipo.md`
- `docs/ESTADO-SESION.md`
- `scripts/contexto_reciente.py`, `scripts/embed-assets.mjs`, `scripts/check-proto.mjs`
- `assets/avatars/*.gltf` (Casual_2, Casual_Hoodie, Suit, Worker)

## Pendiente para la próxima sesión
- Verificar en `hq-dev` (v15) con captura de Reiner: pistolas eliminadas, tatuajes visibles en manos/antebrazos, personajes sentados mirando al monitor, zoom sin conflicto con el navegador.
- Verificar en `hq-dev`/v17 con capturas de Reiner: Shift+arrastrar, zoom/pellizco físico, fullscreen y FPS en su equipo. La medición ≥50 FPS en laptop media permanece abierta.
- Rendimiento: v5 medía ≈1366 draw calls / ≈17 FPS (meta ≤400 / ≥50 **no cumplida**); medir v12 en el equipo de Reiner antes de cerrar It.1.
- Terminar y probar la skill `contexto-organizacion-departamental` (salida .md + JSON para alimentar al HQ).
- Product Tour / Guided UI Onboarding del HQ/CRM (CRM en Vercel).
- E20 (It.5): `S.events` máx. 5.000 en DEMO, snapshots cada 25 eventos, replay desde el más cercano.
- Escribir `01-features/features-mvp.md` y flujos; luego wireframes → estilo 3D → modelo de datos.
- Instalar OpenClaw y Hermes; sacar agentes a live cuando cada uno tenga harness.

## Siguiente
Reiner prueba `iniciar-hq.bat` (fuente editable `hq-dev/`) y manda capturas; v17 es el HTML autocontenido para compartir. Corregir lo observado y decidir optimización vs. It.2 tras esa revisión.

---

## Actualización 2026-11-09 — Auditoría maestra y propuesta multiagente (solo hechos verificados)

- Herramienta: Claude Cowork (nube + puente). Rama `main` @ `1740bd1`; sin commits en esta sesión. `.hq-editor.lock` creado y liberado al cerrar.
- [V] `docs/ROADMAP-MAESTRO.html` **no existe** en el repo; la única copia es `ROADMAP-MAESTRO.html` en el vault de Obsidian (16.356 B, 2026-10-30).
- [V] 0 agentes ejecutables; no existen `registry/`, `runtime/`, `schemas/`, `package.json` ni pruebas automatizadas. Gemini, Apify, Playwright y Node runtime no están integrados en HQ (sin código, dependencia ni `.env`).
- [V] `main` y `rai-hq-chore-gobernanza` están en `1740bd1`; `baseline-v17` apunta a `a905c85`.
- Documentos nuevos (propuestas, sin aprobar): `docs/auditorias/AUDITORIA-DOCUMENTAL-RAI-HQ.md`, `docs/sdd/PROPUESTA-ARQUITECTURA-AGENTES-RUNTIME.md`, `docs/agentes/PLANTILLA-PERSONALITY.md`, `docs/agentes/PLANTILLA-OPERATING-SYSTEM.md`, `docs/agentes/REGISTRO-MAESTRO.md`.
- Pendiente de decisión de Reiner/ChatGPT: D-A1…D-A10 (ver propuesta §12). Próximo paso: revisión estratégica; no construir agentes antes.

---

## Actualización 2026-11-13 — Superdirectiva V20.2 (solo hechos verificados)

- Herramienta: Claude Cowork. `main` @ `1740bd1`; sin commits.
- [V] SHA-256 de `RAI-HQ-Module-v19.html` (5.908.017 B) = `6ce935bab31297e6c3d268d5b924e0d08eb9c7ccf247adac4e31e38bc8c934e8` (coincide con la directiva). v19 **no está** en el repositorio.
- [V] v19: Three.js r128 (CDN), 4 pisos, 36 agentes con los mismos IDs que v17, 4 GLB idénticos a `hq-dev/models`, datos 100 % simulados; 30 declaraciones de tipografía entre 7 y 10 px.
- [V] F1: 17 bundles recalculados contra la Tabla B del manifiesto → 0 discrepancias; `hq-dev` sin cambios respecto de `baseline-v17`.
- [V] `docs/sdd/PLAN-MAESTRO-SDD.md` es idéntico (SHA-256 `e6d0ea74…`) a la copia v1.1.1 de Obsidian; v16 y v17 difieren (no son duplicados).
- [V] Roadmap: solo existe en Obsidian (`c67cc256…`); sin cambios desde el 2026-10-30.
- Documentos nuevos (propuestas, sin aprobar): `docs/auditorias/AUDITORIA-V19-Y-COMPARACION-V17.md`, `docs/sdd/SPEC-UI-V20-PROPUESTA.md`, `docs/sdd/RECONCILIACION-DECISIONES-Y-ROADMAP-V20.md`, `docs/sdd/HANDOFF-Y-PROMPT-CLAUDE-CODE-G1.md`.
- Pendiente: no se recibió `RAI-HQ-DIRECTIVA-MAESTRA-V20.md`; rotación de claves Gemini sin confirmar; decisiones D-A1…D-A10 sin respuesta.

## 2026-11-13 (tarde) — Orden de diseño UI PRO V20.1 (Cowork) — solo hechos
- Recibido `RAI-HQ-SPEC-UI-PRO-V20-ALTA-GAMA.md`; copiado literal a `docs/sdd/SPEC-UI-PRO-V20-ALTA-GAMA-ChatGPT.md` (SHA-256 `e9e52f07ce233ef2ff01ac49686605da27be3d13750d9903ff2dfd04b424b63b`).
- Creados (propuestos, sin commit): `docs/sdd/SPEC-UI-V20.1-BORRADOR.md` (fusión, matriz M-01…M-26, arquitectura, criterios) y `docs/sdd/ENCARGO-CLAUDE-CODE-G2-UI.md` (bloqueos, autorizaciones, fases, prompt, comando PowerShell, URL `http://localhost:5180/`).
- Logo candidato localizado: `docs/03-wireframes/hq-dev/img/logo-rai-{1024,256,64}.png` (pendiente confirmación de Reiner).
- No se modificó código, v17, v19, CRM ni `main`. Sin commits. Sin red externa.
- Estado: ESPERA aprobación de Reiner (B1–B6).

---

## Actualización 2026-12-22 — Edificio Empresarial RAI AGENCY (Rama `feat-ui-v20-studio`)

- **Herramienta:** Antigravity. Rama `feat-ui-v20-studio` (`main` intacta); repo remoto creado en `https://github.com/reinerramos2702-jpg/rai-hq-3d` con publicación en `gh-pages` (`https://reinerramos2702-jpg.github.io/rai-hq-3d/`).
- **Construido y verificado:**
  - `apps/web/` (V20 Studio con paleta oficial **RAI ORBIT 2.0**, torre 3D de 5 pisos + ascensor conectado + **RAI Data Center** anexo, Directorio de 44 unidades, Fábricas & Centro de Mando, Gobernanza `L0–L4` y Módulo de Configuraciones con registro de fábricas Piso 6+).
  - `packages/contracts/factory-contract.json` y `packages/registry/factories.json` creados para escalar sin acoplamiento.
  - Optimización 360° (cierre de `isOrbiting` en arrastre, `shadowMap` desactivado, geometrías/texturas cacheadas, `z-fighting` resuelto, Inspector sin recorte).
- **Documentación registrada:** `docs/sdd/ROADMAP-ESCALABILIDAD-AGENCIA-AI.md` con arquitectura de escala, horizontes A/B/C y las 80 propuestas priorizadas.
- **Pendiente para Reiner:** renombrar la carpeta física en Windows cuando cierre el IDE (`Rename-Item "...\Headquarters 3D" "Edificio Empresarial RAI AGENCY"`) y entregar rutas locales reales de `RAI Web Factory` (Piso 4) y `RAI Media Factory` (Piso 5) para iniciar Horizonte A.
