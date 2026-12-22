# RAI Agency · Orchestrator Service (`services/orchestrator`)

Servidor HTTP + SSE sin dependencias externas (Node.js puro) para conectar el Edificio Empresarial 3D con Gemini API, los adaptadores de fábricas (`SDD 00`), persistencia de órdenes idempotentes y telemetría real de tokens.

## Arranque en local
```powershell
$env:GEMINI_API_KEY="tu_clave_gemini"
node services/orchestrator/server.js
```

## Despliegue en Hostinger VPS (Docker + Nginx)
```bash
docker build -t rai-orchestrator ./services/orchestrator
docker run -d --name rai-orchestrator -p 127.0.0.1:8788:8788 \
  -e GEMINI_API_KEY="tu_clave_gemini" \
  -v rai_orch_data:/app/data \
  --restart unless-stopped rai-orchestrator
```
En Nginx, haz proxy de `/api/` hacia `http://127.0.0.1:8788` con `proxy_buffering off;` para SSE.
