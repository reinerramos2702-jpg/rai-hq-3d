# HQ 3D — proyecto de desarrollo (editable por partes)

Fuente de verdad del prototipo desde v15. Las versiones `prototipo-hq-vN.html` anteriores quedan congeladas.

## Arrancar
Doble clic en `iniciar-hq.bat` (raíz de `Headquarters 3D`) o: `node scripts/dev-server.mjs --open`.
Abre `http://localhost:5173/`. Al guardar un archivo, el navegador se actualiza solo (CSS sin recargar).

## Estructura
- `index.html`: estructura de la pantalla.
- `css/app.css`: estilos.
- `js/app.js`: lógica, escena 3D, agentes y vida social.
- `models/*.glb`: avatares Quaternius (CC0).
- `img/`: logo de RAI Agency (`logo-rai-1024.png` se usa en el cartel 3D).

## Congelar una versión en un solo archivo
`node scripts/bundle-hq.mjs v16` → `docs/03-wireframes/prototipo-hq-v16.html` (nunca sobrescribe).
Anotar el cambio en `docs/03-wireframes/CHANGELOG-prototipo.md`.

## Ajustes rápidos
- Logo 3D: constante `LOGO3D` en `js/app.js` (posición `y` y `size`).
- Logo del encabezado: `.mark` en `css/app.css`.
