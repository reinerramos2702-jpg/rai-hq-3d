# Changelog del prototipo HQ

> Nota (F1, 2026-10-30): v15 no se empaquetó; hq-dev = v17.

## v5 — 2026-10-18 · Iteración 1: rendimiento y bus de efectos

- Base: copia íntegra de `prototipo-hq-v4.html`; v4 permanece intacta.
- IDs de efectos nuevos: ninguno del catálogo E01–E35. Infraestructura para ellos: `fx.on(eventType, handler)` recibe eventos desde `emit()`; las entregas visuales por `task.started` y las respuestas visuales a `approval.granted/rejected` pasan por el bus.
- Selector de cabecera **Efectos: Completo / Reducido / Apagado**. `prefers-reduced-motion` fuerza Apagado. Apagado suprime animaciones CSS, partículas, mensajeros y paquetes visuales, pero conserva estados y acciones de la misión.
- Solo mobiliario estático repetido usa `InstancedMesh` (tableros, patas, respaldos/asientos de silla, teclado y ratón). Monitores, anillos, avatares, materiales de estado y elementos que cambian de color siguen individuales. El picking de instancias recupera el ID del agente por `instanceId`.
- Resolución adaptable por FPS, lectura FPS/draw calls en `#debug`, pausa del bucle de render y simulación al ocultar la pestaña. Limpieza de geometrías/materiales temporales de RoomEnvironment.
- Verificación: `node scripts/check-proto.mjs docs/03-wireframes/prototipo-hq-v5.html` válido; Chrome local: flujo de misión DEMO con fallo QA, reintento, devolución, nueva aprobación, notificaciones y finalización; kill switch, tope con auto-pausa, tabs, Escape, 390 px, `prefers-reduced-motion`, fallback sin Three.js y picking de escritorio instanciado. Ningún error JS en carga normal.
- **Presupuesto pendiente:** en el navegador de prueba, vista 3D general ≈1366 draw calls y ≈17 FPS con pixelRatio 0.75. Ese navegador no representa una laptop media, pero incumple el límite de 400 draw calls; avatares y arquitectura no se fusionaron por la restricción de alcance. No se declara alcanzada la meta ≥50 FPS. Requiere medición en el equipo de Reiner y decisión sobre ampliar la optimización visual.
- Deuda aceptada para `E20` en la iteración 5: elevar `S.events` a 5.000 en DEMO, snapshot de misión/tareas/agentes cada 25 eventos y reconstrucción desde el snapshot más cercano. No implementado en v5.

## v6–v8 — 2026-10-18 · It.Q y feedback urgente (OpenCode)
- v6: cuatro GLB Quaternius CC0 embebidos, siete clips permitidos por modelo, 33 mixers, instanciación de mobiliario y fusión de muros, renovación de KPIs/DAG/bitácora y escena. `scripts/embed-assets.mjs` los genera por versión.
- v7: filtro físico de nodos/mallas agresivos en la conversión y filtro al cargar. Eliminados: `Suit` → `Pistol`; `Casual_2`, `Casual_Hoodie`, `Worker` → ninguno. Reiner mantiene tatuajes CanvasTexture en antebrazos y muñecas.
- v8: zoom al cursor con rueda/Ctrl+rueda, fullscreen nativo y fallback, teclado/ayuda, orientación hacia monitores y pose sentada. Fue la base de v9; los ajustes posteriores de sentado medido, HUD y logo están documentados abajo.

## v9 — 2026-10-18 · Corrección (Claude)
- Base: copia de v8 (última de OpenCode; se interrumpió por fin de suscripción).
- Ayuda de controles: Esc la cierra, clic fuera la cierra, botón × dentro, formato en lista compacta (no tapa el mapa).
- Verificación: `node scripts/check-proto.mjs docs/03-wireframes/prototipo-hq-v9.html` válido.

## v10 — 2026-10-18 · Módulos HUD con paleta RAI (Claude)
- KPIs rediseñados: ícono por indicador con color de marca (cian trabajo, violeta gasto, oro aprobaciones), filete superior, valor en Chakra Petch, pulso cuando hay actividad.
- Pantalla completa: HUD compacto y centrado (barra única de KPIs, banner de aprobación dorado con franja diagonal), "Trabajando ahora" abajo para liberar la vista.
- Ficha de sala/agente: degradado grafito, filete violeta→cian, filas con hover violeta.
- Medidor FPS solo visible con #debug en la URL.
- Verificado: sintaxis válida y render en pantalla completa sin errores.

## v11 — 2026-10-18 · Pose sentada corregida (Claude)
- `poseClip` reescrito: en vez de rotar ejes locales fijos (que abrían las piernas hacia los lados), apunta cada hueso a una dirección en espacio del modelo (muslos al frente, canillas abajo, brazos al teclado) y calcula la rotación local resultante. Cadera bajada a la altura real del asiento (y=0,60 m mundo).
- Tecleo: alterna dos poses de antebrazo; reposo: manos en el regazo.
- Verificado: sintaxis válida; render en Desarrollo con agentes sentados, mirando al monitor y manos en el teclado.

## v12 — 2026-10-18 · HUD compacto (Claude)
- Pantalla completa: KPIs, banner, ficha de sala, botones, selector de efectos y etiquetas de sala ~35% más pequeños para despejar la vista de los departamentos.

## v13 — 2026-10-18 · Ecosistema RAI: paleta del logo + núcleo 3D (Claude)
- Base: copia de v12 (generada con `scripts/build-v13.py`; v12 intacta).
- Paleta: negro cósmico `#07050f`, violeta galaxia `#8b4dff`, azul nébula `#52a0ff`, oro `#f2bf5a` (degradado `#ffe9a8→#f2bf5a→#b87a1a`), texto cálido `#f5efe2`. Estados semánticos (éxito/fallo/aprobación) se conservan.
- Interfaz: fondo estelar + nebulosa, filete dorado-violeta en paneles, pestañas activas doradas, botones con degradado (primario violeta, dorado), logo vectorial (diamante + órbita + aro) y wordmark dorado. Sin desenfoques.
- 3D: cielo estrellado (900 puntos), bordes y vigas doradas, pasillos dorados, suelo y mobiliario violeta-negro, núcleo con cristal diamante violeta-oro + aro dorado + órbita, y letras `RAI` / `Agency` doradas 3D flotando sobre el núcleo (requiere cargar `FontLoader` y fuente desde jsDelivr; si falla, el resto sigue).

## v14 — 2026-10-18 · Sentado medido, vida social, paneles ocultables (Claude)
- Base: v13 (generada con `scripts/build-v14.py`; v13 intacta).
- **Causa raíz del sentado:** el rig es de tipo IK. Las piernas cuelgan de `Body` (hermano de `Hips`), `LowerLeg` es hueso hoja y los pies (`FootL`/`FootR`) son huesos sueltos bajo `Root`. Las versiones anteriores solo movían `Hips` y orientaban muslos por FK: los pies quedaban en pie y los muslos en el aire. v14 mueve `Body`, orienta muslo y espinilla, coloca los pies a mano y **mide la malla deformada** (`boneTransform`) para apoyar nalgas en el asiento (`0,52 m`) y suelas en el suelo.
- Verificado en render real (Chromium + three r128): 29 agentes sentados → nalgas `0,513–0,523 m`, suelas `0,090–0,093 m`, cabeza `1,56–1,57 m`, rodillas `z -0,42` (fuera del escritorio, que empieza en `-0,455`). Capturas laterales de 4 modelos distintos: espalda recta, muslos sobre el asiento, manos en el teclado.
- **Vida social:** los agentes ya no pasean solos. Cada 2–5 s se forman reuniones (2–4 agentes de una sala, en círculo) o visitas a un compañero. Se levantan, caminan, se miran al hablar, gesticulan y cada uno dice líneas de trabajo por departamento (burbujas sobre la cabeza). Ideas y reuniones salen en la bitácora (`agent.idea`, `agent.huddle`). Vuelven al puesto al terminar o en cuanto reciben trabajo real (`RUNNING`, `WAITING_APPROVAL`, `FAILED`); los que solo esperan (`QUEUED`, `WAITING_DEPENDENCY`) sí pueden charlar.
- **Paneles:** botones `Panel`, `Bitácora`, `Indicadores` (atajos `P`, `L`, `K`) con animación de deslizamiento; pestañas de borde para reabrir. En pantalla completa los paneles son cajones superpuestos. Tiradores de arrastre (borde derecho y borde inferior del visor; doble clic restablece), el tamaño se recuerda.
- **Visor:** más alto (`minmax(440px,1fr)`), la página desplaza si la ventana es baja; `Indicadores` oculto por defecto en ventanas bajas (el aviso de aprobación sigue visible). Mapa 2D estira las tarjetas en vertical. `Controles (?)` ya no tapa fichas ni el mapa.
- Se quitaron dos `<script>` inexistentes en r128 (`FontLoader.js`, `TextGeometry.js`); ya vienen en el núcleo.

## v15 — 2026-10-18 · Proyecto dev con recarga automática + logo real (Claude)
- **Proyecto dev:** v14 se separó en `docs/03-wireframes/hq-dev/` (`index.html`, `css/app.css`, `js/app.js`, `models/*.glb`, `img/`). Los avatares ya no van en base64: `loadAvatars` los pide a `models/NAME.glb` (o a `window.HQ_EMBEDDED` en el empaquetado). Motivo: regenerar un HTML de 6 MB en cada cambio gastaba muchos tokens; ahora cada ajuste es una edición pequeña de un archivo.
- **Servidor local:** `iniciar-hq.bat` (doble clic) o `node scripts/dev-server.mjs --open` → `http://localhost:5173/`. Sin dependencias. Vigila los archivos cada 400 ms: CSS se aplica sin recargar, el resto recarga la página.
- **Congelar versión:** `node scripts/bundle-hq.mjs vN` genera `prototipo-hq-vN.html` en un solo archivo (nunca sobrescribe). v1–v14 siguen intactas.
- **Logo:** se usa el logo original de RAI Agency (`img/logo-rai-*.png`, fondo negro convertido a transparencia, sin desenfoques). Encabezado 74 px (antes 40 px con dibujo vectorial) y pantalla de carga. En 3D, cartel `12×12` sobre el núcleo (`LOGO3D` en `js/app.js`) que siempre mira a la cámara con leve flotación; reemplaza las letras 3D que dependían de `FontLoader`.
- Verificado en Chromium (r128): carga por `http` y por `file://` del empaquetado, 33 rigs de avatar, recarga automática (evento `css` y `reload`).

## v16 — 2026-10-19 · Paneo Mayús+arrastrar (OpenCode)
- Fuente: `hq-dev/`, sin tocar v1–v15. Se corrigió el conflicto entre `Shift+izquierdo` y `OrbitControls`: ahora el arrastre con Mayús desplaza el objetivo y la cámara, con captura del puntero, sin rotar ni seleccionar accidentalmente un agente. El botón derecho mantiene su paneo nativo.
- Verificado en Chromium: desplazamiento horizontal de la etiqueta Marketing sin cambiar su altura; Ctrl+rueda sobre el 3D conserva `preventDefault` y `visualViewport.scale=1`. HTML empaquetado en v16; sintaxis válida.

## v17 — 2026-10-19 · HUD de rendimiento sin etiqueta obsoleta (OpenCode)
- Fuente de verdad editable: `hq-dev/js/app.js`. El medidor `#debug` ahora compara `v5 general 1363 / HQ actual N` en vez de atribuir la escena actual a v8. `prototipo-hq-v16.html` permanece intacto; v17 es el paquete vigente (9.477.010 bytes, <15 MB).
- `node --check docs/03-wireframes/hq-dev/js/app.js` y `node scripts/check-proto.mjs docs/03-wireframes/prototipo-hq-v17.html` válidos; render HTTP sin errores JS, Shift+izquierdo desplaza ~128 px sin rotar en la prueba, `#debug` mostró 375–376 draw calls y 32–36 FPS en lecturas locales. La cifra ≥50 FPS en laptop media sigue pendiente de medición de Reiner.

### Checklist de regresión v17
- [x] Misión DEMO: arranque automático, fallo/reintento de AUD-01, aprobación y devolución, aviso y finalización; repetido directamente en v17.
- [x] Kill switch de dos clics, tope con auto-pausa y validación >0; mapa 2D y fallback sin WebGL; pestañas con flechas, Escape y 390 px sin desplazamiento horizontal; repetido directamente en v17.
- [x] Rueda/Ctrl+rueda sobre canvas: evento cancelado y zoom de escena; fuera del visor no se cancela. `gesturestart/change/end` y touchmove cancelables, `touch-action:none` en visor 3D (verificado en v8/hq-dev).
- [x] Fullscreen nativo y fallback simulado, botón/`Esc`/`F`, HUD/KPIs/toasts dentro del visor; entrada/salida repetida directamente en v17. El banner interactivo se verificó en v8, sin cambio en esa ruta.
- [x] Agentes `Worker`, `Casual_2` y `Casual_Hoodie`: cadera ≈0,482 m frente a asiento 0,48 m, muñecas adelantadas; Reiner de pie y GLB sin nodos de armas (v8; v14 refina el sentado midiendo suelas y nalgas).
- [x] Shift+izquierdo y botón derecho desplazan; izquierda rota; Q/E, WASD/flechas, +/- y R conservan la navegación (Shift y derecho comprobados directamente en `hq-dev`/v17; atajos restantes comprobados en v8, cuyo manejador se conserva).
- [ ] Capturas de Reiner en `http://localhost:5173/`: confirmar pellizco real, fullscreen en su navegador, tatuajes visibles, sentado en las cuatro variantes y FPS del equipo. Los gestos físicos no se sustituyen con eventos sintéticos.
