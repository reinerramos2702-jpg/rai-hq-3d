# Arquitectura Cloud & Hostinger VPS — Edificio Empresarial RAI AGENCY

**Fecha:** 2026-12-22 · **Estado:** Diseño operativo listo para Horizonte B/C (sin despliegue automático sin aprobación)

---

## 1. Principios tomados del flujo agéntico V2/V3
1. **Bus de eventos abierto (SSE / WebSocket), cero polling:** el motor del Edificio mantiene la conexión abierta con el orquestador (`Core`) y recibe eventos en tiempo real (`TRABAJANDO`, `ESPERANDO_RESPUESTA`, `COMPLETADO`, `FALLIDO`), evitando respuestas partidas a la mitad.
2. **Enrutamiento por `@mención` única:** cuando Reiner escribe en un canal compartido, solo responde el agente/director mencionado (`@DIR-01`, `@WEB-DIR-01`, `@MEDIA-DIR-01`, `@CORE-01`). Sin `@mención`, el mensaje va al Director General para evitar que 3 agentes contesten a la vez.
3. **Visor directo de entregables:** los documentos (`.md`/`.pdf`), imágenes y videos (`.mp4` de Media Factory) deben previsualizarse embebidos en el panel derecho sin obligar al usuario a abrir Obsidian o el explorador de archivos.
4. **Control de Tokens y Rentabilidad (Suscripción vs API):** registrar tokens y costo equivalente API por modelo (`Claude`, `Codex`, `Gemini`) y por área de negocio (`Contenido/Media`, `Ventas`, `Web/Dev`, `Cerebro`, `Service Delivery`) para decidir dónde conviene suscripción fija vs pago por API.

---

## 2. Despliegue recomendado en Hostinger (VPS pago)
Hostinger VPS permite alojar el Edificio + Runtime privado bajo control total:

```text
[ Navegador de Reiner / Equipo ]
         │ HTTPS + Auth (JWT / Cloudflare Access)
         ▼
[ Nginx Reverse Proxy (VPS Hostinger) ]
   ├── /             → apps/web (UI 3D estática)
   ├── /api/core     → Orquestador Node/TS (puerto 4000, SSE/WS)
   ├── /api/web      → Adaptador RAI Web Factory (puerto 5182)
   ├── /api/media    → Adaptador RAI Media Factory (puerto 5183)
   └── /artifacts    → Carpeta aislada de entregables (solo lectura controlada)
```

### Pasos de puesta en marcha en Hostinger VPS (cuando se autorice)
1. **Contenedores Docker (`docker-compose.yml`):** separar `web`, `core-runtime` y `postgres/sqlite` con volúmenes persistentes.
2. **Seguridad y Secretos:** variables de API (`CLAUDE`, `OPENAI`, `GEMINI`) únicamente en `.env` del servidor VPS (nunca en el repo Git).
3. **Autenticación por empleado:** sesiones independientes con rol (`CEO`, `CTO/Dev`, `Operador`, `Cliente CRM limitado`).
4. **Backups automáticos diarios** de la base de datos de órdenes, memoria y reportes.
