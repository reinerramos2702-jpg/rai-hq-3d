# Design system v1 — RAI HQ

Fuente viva: `03-wireframes/prototipo-hq-v1.html` (bloque `:root`). Mobile-first. Un solo tema oscuro de marca.

## Color
| Token | Hex | Uso | Contraste sobre #141a29 |
|---|---|---|---|
| --bg | #0f1422 | Fondo de página | — |
| --graphite | #141a29 | Paneles | — |
| --surface / --surface-2 | #192034 / #1f2740 | Tarjetas / hover y seleccionado | — |
| --line / --line-2 | #2a3350 / #3a4570 | Bordes | — |
| --fg | #e7eaf3 | Texto principal | 14.4:1 |
| --muted | #9aa3bd | Texto secundario | 6.9:1 |
| --faint | #808aa8 | Texto terciario (solo sobre graphite/bg) | 4.8:1 |
| --violet | #8058df | Botón primario (texto blanco 4.8:1) | — |
| --violet-text | #a58bf0 | Violeta como texto | 6.2:1 |
| --cyan | #20c4ea | Foco, ejecución, progreso | 8.4:1 |
| --gold / --on-gold | #d3aa58 / #1a1405 | Solo acciones del dueño (aprobar) | 8.4:1 |

## Estados (color + forma)
| Estado | Color | Forma |
|---|---|---|
| Disponible | #9aa3bd | Círculo hueco |
| En cola | #9a86e8 | Círculo hueco |
| Ejecutando | #20c4ea | Círculo lleno + pulso |
| Esperando dependencia | #e8893a | Cuadrado |
| Esperando aprobación | #d3aa58 | Rombo |
| Completado | #3ccf8e | Círculo lleno |
| Falló / Pausado | #f47373 | Cruz |
| Desactivado | #808aa8 | Guion |

## Tipografía
- Display: Chakra Petch 600/700 (títulos, cifras grandes, etiquetas 3D)
- Cuerpo: IBM Plex Sans 400/500/600
- Datos: IBM Plex Mono (IDs, bitácora)
- Escala: 12 · 13 · 14 · 16 · 20 · 24 px. Mínimo 12 px.

## Espaciado, forma y movimiento
- Grid de 8 px: 4 · 8 · 12 · 16 · 24 · 32
- Radios: 6 (controles) · 10 (paneles) · pill
- Sombras: sh-1 (tarjetas) · sh-2 (flotantes)
- Movimiento: 120 ms (hover/press) · 200 ms (paneles); `prefers-reduced-motion` desactiva todo
- Área táctil: 36 px con puntero fino · 44 px con puntero táctil

## Breakpoints
Base móvil → 560 → 768 → 1024 (escritorio, panel fijo 400 px) → 1280 (panel 440 px)
