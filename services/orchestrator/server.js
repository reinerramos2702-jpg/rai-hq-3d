/* ==========================================================================
   Edificio Empresarial RAI AGENCY · Orchestrator Server (Zero-Dependency Node)
   SSE Event Stream, Gemini Proxy, Idempotent SDD 00 Orders & Token Telemetry
   ========================================================================== */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { listFactoriesStatus } = require('./adapters');

const PORT = Number(process.env.PORT || 8788);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    }
  } catch (err) {
    console.warn('No se pudo leer state.json, iniciando limpio:', err.message);
  }
  return {
    orders: [],
    tokenUsage: {
      'gemini-2.5-pro': { calls: 0, inputTokens: 0, outputTokens: 0, estCostUsd: 0 },
      'gemini-2.5-flash': { calls: 0, inputTokens: 0, outputTokens: 0, estCostUsd: 0 },
      'gemini-2.5-flash-lite': { calls: 0, inputTokens: 0, outputTokens: 0, estCostUsd: 0 }
    },
    artifacts: [
      {
        id: 'art-sdd-00',
        type: 'doc',
        title: 'SDD 00 · Contrato de Integración',
        meta: 'CEREBRO · docs/sdd/PLAN-MAESTRO-SDD.md',
        status: 'APPROVED',
        content: '# SDD 00 · Contrato Común de Fábricas\n\n- Pisos 1–3: Estructura empresarial existente.\n- Piso 4: RAI Web Factory (`WEB-DIR-01`).\n- Piso 5: RAI Media Factory (`MEDIA-DIR-01`).\n- Regla: Sin duplicación de órdenes (`idempotency_key`).'
      }
    ]
  };
}

let state = loadState();
const sseClients = new Set();

function saveState() {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('Error guardando state.json:', err.message);
  }
}

function broadcast(event, payload) {
  const frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try { res.write(frame); } catch { sseClients.delete(res); }
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Payload demasiado grande'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error('JSON inválido')); }
    });
    req.on('error', reject);
  });
}

function estimateCostUsd(model, inTok, outTok) {
  const rates = {
    'gemini-2.5-pro': [1.25 / 1e6, 10.0 / 1e6],
    'gemini-2.5-flash': [0.15 / 1e6, 0.60 / 1e6],
    'gemini-2.5-flash-lite': [0.075 / 1e6, 0.30 / 1e6]
  };
  const [rIn, rOut] = rates[model] || rates['gemini-2.5-flash'];
  return +(inTok * rIn + outTok * rOut).toFixed(6);
}

function recordTokens(model, inTok, outTok) {
  if (!state.tokenUsage[model]) {
    state.tokenUsage[model] = { calls: 0, inputTokens: 0, outputTokens: 0, estCostUsd: 0 };
  }
  const bucket = state.tokenUsage[model];
  bucket.calls += 1;
  bucket.inputTokens += inTok;
  bucket.outputTokens += outTok;
  bucket.estCostUsd = +(bucket.estCostUsd + estimateCostUsd(model, inTok, outTok)).toFixed(6);
  saveState();
}

async function callGeminiServer(model, system, message) {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    const inTok = Math.max(24, Math.ceil((system.length + message.length) / 4));
    const reply = `[Orquestador Local · ${model}] Recibido: "${message}". Configura GEMINI_API_KEY en el servidor para respuestas LLM en vivo.`;
    const outTok = Math.ceil(reply.length / 4);
    recordTokens(model, inTok, outTok);
    return { reply, mode: 'ORCHESTRATOR_LOCAL', tokens: { inTok, outTok } };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: message }] }]
    })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `Gemini HTTP ${res.status}`);
  const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sin texto en respuesta.';
  const meta = data.usageMetadata || {};
  const inTok = meta.promptTokenCount || Math.ceil((system.length + message.length) / 4);
  const outTok = meta.candidatesTokenCount || Math.ceil(reply.length / 4);
  recordTokens(model, inTok, outTok);
  return { reply, mode: 'GEMINI_LIVE', tokens: { inTok, outTok } };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const route = urlObj.pathname;

  if (req.method === 'GET' && route === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'rai-orchestrator',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      factories: listFactoriesStatus(),
      uptimeSec: Math.round(process.uptime())
    });
  }

  if (req.method === 'GET' && route === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  if (req.method === 'GET' && route === '/api/tokens') {
    return sendJson(res, 200, { ok: true, tokenUsage: state.tokenUsage });
  }

  if (req.method === 'GET' && route === '/api/artifacts') {
    return sendJson(res, 200, { ok: true, artifacts: state.artifacts });
  }

  if (req.method === 'POST' && route === '/api/chat') {
    try {
      const body = await readBody(req);
      const agentId = String(body.agent_id || 'DIR-01');
      const model = String(body.model || 'gemini-2.5-flash');
      const fallbackModel = String(body.fallback_model || 'gemini-2.5-flash-lite');
      const message = String(body.message || '').trim();
      const system = String(body.system || `Eres ${agentId} de RAI Agency.`);
      if (!message) return sendJson(res, 400, { ok: false, error: 'Mensaje vacío' });

      broadcast('agent_started', { agentId, model });
      let result;
      let usedModel = model;
      try {
        result = await callGeminiServer(model, system, message);
      } catch (primaryErr) {
        usedModel = fallbackModel;
        result = await callGeminiServer(fallbackModel, system, message);
        result.fallbackFrom = model;
        result.primaryError = primaryErr.message;
      }
      broadcast('agent_completed', { agentId, model: usedModel, tokens: result.tokens });
      return sendJson(res, 200, { ok: true, agentId, model: usedModel, ...result });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (req.method === 'POST' && route === '/api/orders') {
    try {
      const body = await readBody(req);
      const key = String(body.idempotency_key || crypto.randomUUID());
      const existing = state.orders.find(o => o.idempotency_key === key);
      if (existing) {
        return sendJson(res, 200, { ok: true, deduplicated: true, order: existing });
      }
      const order = {
        task_id: `ORD-${String(state.orders.length + 1).padStart(3, '0')}`,
        idempotency_key: key,
        director_id: String(body.director_id || 'DIR-01'),
        objective: String(body.objective || ''),
        priority: String(body.priority || 'MEDIA'),
        status: 'RECEIVED',
        createdAt: new Date().toISOString()
      };
      state.orders.unshift(order);
      saveState();
      broadcast('order_received', order);
      return sendJson(res, 201, { ok: true, deduplicated: false, order });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === 'POST' && route === '/api/pipeline') {
    try {
      const body = await readBody(req);
      const topic = String(body.topic || '').trim();
      const format = String(body.format || 'Reel');
      if (!topic) return sendJson(res, 400, { ok: false, error: 'Tema vacío' });
      const art = {
        id: `art-${Date.now()}`,
        type: format.toLowerCase().includes('reel') ? 'media' : 'doc',
        title: `${format}: ${topic.slice(0, 42)}`,
        meta: `CADENA · ${format} → Revisión Anti-IA → CEO`,
        status: 'WAITING',
        content: `[Borrador generado]\nTema: ${topic}\n\n1. Gancho (0-3s): "¿Sabías que esto te ahorra horas cada semana?"\n2. Desarrollo: Paso a paso práctico adaptado al tono de RAI Agency.\n3. Revisión Anti-IA (AUD-01): Lenguaje natural validado.\n4. CTA: Comentario o enlace en bio.`
      };
      state.artifacts.unshift(art);
      saveState();
      broadcast('artifact_ready', art);
      return sendJson(res, 201, { ok: true, artifact: art });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (req.method === 'POST' && route === '/api/notify/telegram') {
    const token = process.env.TELEGRAM_BOT_TOKEN || '';
    const chatId = process.env.TELEGRAM_CHAT_ID || '';
    if (!token || !chatId) {
      return sendJson(res, 200, { ok: true, sent: false, note: 'TELEGRAM_BOT_TOKEN/CHAT_ID no configurados en el servidor' });
    }
    try {
      const body = await readBody(req);
      const text = String(body.text || 'Actualización de RAI Agency');
      const tgRes = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text })
      });
      return sendJson(res, 200, { ok: tgRes.ok, sent: tgRes.ok });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  return sendJson(res, 404, { ok: false, error: 'Ruta no encontrada' });
});

server.listen(PORT, HOST, () => {
  console.log(`RAI Orchestrator escuchando en http://${HOST}:${PORT}`);
});
