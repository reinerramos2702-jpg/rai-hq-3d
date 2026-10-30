# ADR-001 — Decisiones base del MVP

**Fecha:** 2026-10-18 · **Decide:** Reiner · **Estado:** aceptado

| # | Tema | Decisión |
|---|---|---|
| 1 | Flujo piloto | **A — Instagram** (programación/publicación, prioridad actual del CRM) |
| 2 | Estilo avatar | **Low-poly** |
| 3 | Avatar del dueño en Dirección | **Sí** — rasgos + tatuajes fijos (ojos, serpientes, daga en manos/antebrazos) |
| 4 | M6 Chat con agente en MVP | **Sí** |
| 5 | M4 Canal de notificación | **WhatsApp + CRM** (push web → F2) |
| 6 | Alcance MVP | M1–M6 completos · M7 básico (on/off) · M8 básico (costo por misión + tope diario) · M9 → F2 · M10 = mapa 2D responsive · **+M11 kill switch · +M12 DEMO/LIVE** |
| 7 | Stack | Cloudflare (Pages + Workers/Queues/DO/Cron) + Supabase (staging) |
| 8 | Agentes de código | Claude Code principal; OpenCode + Codex de respaldo. Fuente común: `AGENTS.md` + `ESTADO-SESION.md` (CLAUDE.md importa AGENTS.md) |
