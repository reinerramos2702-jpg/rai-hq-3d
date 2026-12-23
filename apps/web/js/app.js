/* ==========================================================================
   Edificio Empresarial RAI AGENCY · Application Controller
   5-Floor Elevator, Command Center, Factory Registry & Settings Module
   ========================================================================== */

(() => {
  'use strict';

  const { DEPTS, FLOOR_META, GEMINI_MODELS, agents, FACTORIES_DEFAULT, SETTINGS_DEFAULT, feedItems, missionTasks, governanceCards, COLLAB_CHATS, TOKEN_BUDGETS } = window.RAI_DATA;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const LS_SETTINGS = 'rai.edificio.settings.v1';
  const LS_FACTORIES = 'rai.edificio.factories.v1';
  const LS_AGENT_MODELS = 'rai.edificio.agentModels.v1';
  const LS_AGENT_STATES = 'rai.edificio.agentStates.v1';
  const SS_GEMINI_KEY = 'rai.edificio.geminiKey.session';

  let settings = { ...SETTINGS_DEFAULT };
  try {
    const saved = JSON.parse(localStorage.getItem(LS_SETTINGS) || 'null');
    if (saved) settings = { ...SETTINGS_DEFAULT, ...saved };
  } catch (e) { /* ignore */ }

  let factories = [...FACTORIES_DEFAULT];
  try {
    const savedF = JSON.parse(localStorage.getItem(LS_FACTORIES) || 'null');
    if (Array.isArray(savedF) && savedF.length) factories = savedF;
  } catch (e) { /* ignore */ }

  try {
    const savedModels = JSON.parse(localStorage.getItem(LS_AGENT_MODELS) || 'null');
    if (savedModels && typeof savedModels === 'object') {
      agents.forEach(a => {
        if (savedModels[a.id]) a.llmModel = savedModels[a.id];
      });
    }
    const savedStates = JSON.parse(localStorage.getItem(LS_AGENT_STATES) || 'null');
    if (savedStates && typeof savedStates === 'object') {
      agents.forEach(a => {
        if (typeof savedStates[a.id] === 'boolean') a.enabled = savedStates[a.id];
      });
    }
  } catch (e) { /* ignore */ }

  const agentChats = {};
  const meetingParticipants = ['DIR-01', 'WEB-DIR-01', 'MEDIA-DIR-01', 'CORE-01'];
  const meetingStatus = { 'DIR-01': 'done', 'WEB-DIR-01': 'done', 'MEDIA-DIR-01': 'done', 'CORE-01': 'done' };
  const meetingThread = [
    {
      sender: 'DIR-01',
      role: 'agent',
      model: (agents.find(x => x.id === 'DIR-01') || {}).llmModel || 'gemini-2.5-pro',
      time: 'Ahora',
      text: 'Sala de Reuniones lista. Menciona un agente con @ (ej. @WEB-DIR-01 o @DEV-01) para hablar directo con él, o escribe sin @ para que yo coordine entre pisos.'
    }
  ];
  const meetingArtifacts = [
    {
      id: 'art-sdd-00',
      type: 'doc',
      title: 'SDD 00 · Contrato de Fábricas',
      meta: 'CEREBRO · docs/sdd/PLAN-MAESTRO-SDD.md',
      status: 'APPROVED',
      note: 'Pisos 1–3 Central, Piso 4 Web Factory, Piso 5 Media Factory.',
      content: '# SDD 00 · Visión y Arquitectura\n\n- Pisos 1–3: Estructura empresarial.\n- Piso 4: RAI Web Factory (@WEB-DIR-01).\n- Piso 5: RAI Media Factory (@MEDIA-DIR-01 · 10 agentes).\n- Idempotencia: 1 orden = 1 task_id único.'
    },
    {
      id: 'art-reel-01',
      type: 'media',
      title: 'Reel Lanzamiento CRM · Borrador',
      meta: 'MEDIA FACTORY · Piso 05 · Compuerta L2',
      status: 'WAITING',
      note: 'Requiere aprobación de Reiner antes de publicar.',
      content: 'Guión 30s + Hook + Subtítulos RAI ORBIT 2.0 listos en Piso 05. Esperando aprobación humana para render final.'
    }
  ];
  let selectedArtifactId = 'art-sdd-00';
  let liveTokenUsage = null;
  let sseConn = null;

  let selectedFloor = 4;
  let selectedAgent = 'CORE-01';
  let isolateFloor = false;
  let currentView = 'campus';
  let dirFilter = 'ALL';
  let dirQuery = '';
  let toastTimer = 0;

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function statusText(a) {
    if (a.state === 'RUNNING') return 'Trabajando';
    if (a.state === 'WAITING_APPROVAL') return 'Esperando respuesta';
    if (a.moving) return 'Proponiendo ideas';
    return 'En escritorio';
  }

  function statusColor(a) {
    if (a.state === 'RUNNING') return '#5CE0A8';
    if (a.state === 'WAITING_APPROVAL') return '#F2AC63';
    if (a.moving) return '#6C98FF';
    return '#9D8CB5';
  }

  function floorAgentCount(f) {
    return agents.filter(a => DEPTS[a.dept].floor === f).length;
  }

  function switchView(view) {
    currentView = view;
    $$('.rail-btn[data-view]').forEach(btn => {
      const active = btn.dataset.view === view;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
    $$('.view-panel').forEach(p => p.classList.toggle('active', p.id === 'view-' + view));

    const crumbs = {
      campus: 'TORRE DE OPERACIONES 3D',
      agents: 'DIRECTORIO DE AGENTES Y FÁBRICAS',
      missions: 'FÁBRICAS & CENTRO DE MANDO',
      governance: 'GOBERNANZA Y AUDITORÍA',
      settings: 'CONFIGURACIONES DEL EDIFICIO'
    };
    $('#crumbCurrent').textContent = crumbs[view] || 'EDIFICIO EMPRESARIAL';

    if (view === 'campus') setTimeout(() => window.RAI_SCENE.resize(), 40);
  }

  function renderFloors() {
    $('#floorList').innerHTML = [5, 4, 3, 2, 1].map(f => {
      const m = FLOOR_META[f];
      const n = floorAgentCount(f);
      const running = agents.filter(a => DEPTS[a.dept].floor === f && a.state === 'RUNNING').length;
      const roomsText = f >= 4
        ? m.sub
        : m.rooms.map(c => c === 'LAB' ? 'Colaboración' : c === 'STUDIO' ? 'Estudio' : c === 'LOUNGE' ? 'Lounge' : DEPTS[c].name).join(' · ');
      return `
        <button class="floor-btn ${f === selectedFloor ? 'active' : ''}" data-floor="${f}" style="--floor-color:${m.color}">
          <div class="floor-top">
            <span class="floor-num">PISO 0${f}</span>
            <span class="floor-agents tabular">${String(n).padStart(2, '0')} AG.</span>
          </div>
          <div class="floor-name">${esc(m.name)}</div>
          <div class="floor-depts">${esc(roomsText)}</div>
          <div class="floor-bottom">
            <span class="floor-bars"><i></i><i></i><i></i></span>
            <span class="floor-activity tabular">${running} ${running === 1 ? 'activo' : 'activos'}</span>
          </div>
        </button>`;
    }).join('');
  }

  function renderInspector() {
    const a = agents.find(x => x.id === selectedAgent) || agents[0];
    const d = DEPTS[a.dept];
    const initials = a.name.split(' ').filter(x => x.length > 2).slice(0, 2).map(x => x[0]).join('').toUpperCase();
    const color = statusColor(a);

    $('#agentCard').innerHTML = `
      <div class="agent-id-row">
        <div class="agent-avatar-ui">${initials}</div>
        <div>
          <div class="agent-name">${esc(a.name)}</div>
          <div class="agent-meta">${a.id} · ${d.name.toUpperCase()} · ${a.level}</div>
        </div>
      </div>
      <div class="state-chip" style="color:${color};border:1px solid ${color}40;background:${color}16">
        <i></i>${statusText(a)} · DEMO
      </div>
      <p class="agent-description">${esc(a.role)}.</p>
      <div class="detail-pairs">
        <div class="detail-pair"><small>UBICACIÓN</small><b>Piso 0${d.floor} · ${d.name}</b></div>
        <div class="detail-pair"><small>TIPO</small><b>${a.id.startsWith('CORE') ? 'Servicio núcleo' : a.id.includes('DIR') ? 'Director' : 'Especialista'}</b></div>
        <div class="detail-pair"><small>AUTONOMÍA</small><b>Nivel ${a.level}</b></div>
        <div class="detail-pair"><small>RUNTIME</small><b>Contrato v1.0</b></div>
      </div>`;

    const pct = a.state === 'RUNNING' ? a.progress : a.state === 'WAITING_APPROVAL' ? 100 : a.moving ? 35 : 0;
    const barBg = a.state === 'WAITING_APPROVAL'
      ? 'linear-gradient(90deg,#d18a56,#f0c08b)'
      : 'linear-gradient(90deg,#DDAA53,#F2C977)';

    $('#agentTask').innerHTML = `
      <div class="section-mini-title"><span>Actividad asignada</span><small class="tabular">${pct}%</small></div>
      <div class="task-title">${esc(a.task)}</div>
      <div class="progress-line"><i style="width:${pct}%;background:${barBg}"></i></div>
      <div class="permission-box">Límite operativo: ${esc(a.limit)}.</div>`;

    const team = agents.filter(x => x.dept === a.dept);
    $('#teamCount').textContent = String(team.length).padStart(2, '0') + ' AGENTES';
    $('#teamList').innerHTML = team.map(x =>
      `<button class="team-agent ${x.id === a.id ? 'selected' : ''}" data-agent="${x.id}" title="${esc(x.name)}">${x.id}</button>`
    ).join('');

    const sel = $('#agentModelSelect');
    if (sel) {
      sel.innerHTML = GEMINI_MODELS.map(m =>
        `<option value="${m.id}" ${a.llmModel === m.id ? 'selected' : ''}>${esc(m.label)} · ${esc(m.note)}</option>`
      ).join('');
    }
    const badge = $('#agentModelBadge');
    if (badge) badge.textContent = (a.llmModel || 'gemini-2.5-flash').toUpperCase();
    const toggleBtn = $('#agentToggleActiveBtn');
    if (toggleBtn) {
      toggleBtn.textContent = a.enabled !== false ? 'Activo' : 'De baja';
      toggleBtn.classList.toggle('active', a.enabled !== false);
    }
    const fbNote = $('#agentFallbackNote');
    if (fbNote) fbNote.textContent = `Fallback: ${a.fallbackModel || 'gemini-2.5-flash-lite'}`;
    renderAgentChat(a);
  }

  function getConnMode() {
    if (settings.orchestratorUrl) return 'ORCHESTRATOR';
    try { if (sessionStorage.getItem(SS_GEMINI_KEY)) return 'GEMINI_DIRECT'; } catch {}
    return 'DEMO';
  }

  function renderAgentChat(a) {
    const log = $('#agentChatLog');
    const modeEl = $('#agentChatMode');
    if (!log) return;
    const mode = getConnMode();
    if (modeEl) modeEl.textContent = mode === 'ORCHESTRATOR' ? 'ORQUESTADOR' : mode === 'GEMINI_DIRECT' ? 'GEMINI EN VIVO' : 'DEMO CONTEXTUAL';
    const history = agentChats[a.id] || [
      { role: 'agent', sender: a.id, model: a.llmModel, text: `Hola Reiner, soy ${a.name} (${a.id}) en Piso 0${DEPTS[a.dept].floor}. Ahora mismo: ${a.task}.` }
    ];
    agentChats[a.id] = history;
    log.innerHTML = history.map(m => `
      <div class="chat-msg ${m.role}">
        <div class="chat-msg-head"><span>${esc(m.sender)}</span><span>${esc(m.model || '')}</span></div>
        <div>${esc(m.text)}</div>
      </div>`).join('');
    log.scrollTop = log.scrollHeight;
  }

  function renderMeeting() {
    const pEl = $('#meetingParticipants');
    const mBar = $('#mentionBar');
    const tEl = $('#meetingThread');
    const aEl = $('#meetingArtifacts');
    const cBadge = $('#meetingConnBadge');
    if (!pEl || !tEl) return;

    const mode = getConnMode();
    if (cBadge) cBadge.textContent = mode === 'ORCHESTRATOR' ? 'CONECTADO A ORQUESTADOR' : mode === 'GEMINI_DIRECT' ? 'GEMINI API EN VIVO' : 'MODO DEMO CONTEXTUAL';

    const list = [...new Set([...meetingParticipants, selectedAgent])];
    pEl.innerHTML = list.map(id => {
      const st = meetingStatus[id] || 'done';
      const label = st === 'working' ? 'Trabajando…' : st === 'waiting' ? 'Esperando respuesta' : 'Listo';
      return `<span class="status-pill ${st}"><b>@${esc(id)}</b> · ${label}</span>`;
    }).join('');

    if (mBar) {
      mBar.innerHTML = list.map(id => {
        const ag = agents.find(x => x.id === id);
        return `<button type="button" class="mention-chip" data-mention="${esc(id)}">@${esc(id)} <small style="opacity:.7;font-weight:500">${esc(ag?.llmModel?.replace('gemini-', '') || '')}</small></button>`;
      }).join('');
    }

    tEl.innerHTML = meetingThread.map(m => `
      <div class="chat-msg ${m.role}">
        <div class="chat-msg-head"><span>${esc(m.sender)}</span><span>${esc(m.model || m.time || '')}</span></div>
        <div>${esc(m.text)}</div>
      </div>`).join('');
    tEl.scrollTop = tEl.scrollHeight;

    if (aEl) {
      aEl.innerHTML = meetingArtifacts.map(art => `
        <button type="button" class="artifact-card ${art.id === selectedArtifactId ? 'active' : ''}" data-art="${esc(art.id)}">
          <div style="display:flex;justify-content:space-between;gap:8px;font:700 10px var(--font-mono);color:var(--ink-muted)">
            <span>${esc(art.meta)}</span>
            <span style="color:${art.status === 'APPROVED' ? 'var(--green-400)' : art.status === 'REJECTED' ? 'var(--orange-400)' : 'var(--gold-400)'}">${esc(art.status)}</span>
          </div>
          <div style="font:700 13px var(--font-sans);margin-top:4px">${esc(art.title)}</div>
          <div style="font-size:12px;color:var(--ink-secondary);margin-top:3px">${esc(art.note)}</div>
        </button>`).join('');
    }
    const prevEl = $('#artifactPreview');
    if (prevEl) {
      const activeArt = meetingArtifacts.find(x => x.id === selectedArtifactId) || meetingArtifacts[0];
      if (activeArt) {
        prevEl.innerHTML = `
          <div class="section-mini-title"><span>Vista previa editable</span><small>${esc(activeArt.type.toUpperCase())}</small></div>
          <textarea class="artifact-doc-edit" id="artifactEditArea" aria-label="Editar contenido del artefacto">${esc(activeArt.content || activeArt.note)}</textarea>
          <div class="gate-actions">
            <button type="button" class="action-btn primary" data-art-gate="APPROVED">Aprobar ✓</button>
            <button type="button" class="action-btn" data-art-gate="CHANGES">Pedir cambios</button>
            <button type="button" class="action-btn" data-art-gate="REJECTED">Rechazar</button>
          </div>`;
      }
    }
  }

  async function askAgentLLM(agent, userText, history) {
    const model = agent.llmModel || settings.defaultGeminiModel || 'gemini-2.5-flash';
    const d = DEPTS[agent.dept];
    const sysPrompt = `Eres ${agent.name} (${agent.id}), del departamento ${d.name} en el Piso 0${d.floor} de ${settings.buildingName}. Tu rol: ${agent.role}. Tu actividad actual: ${agent.task}. Tu límite operativo (${agent.level}): ${agent.limit}. Responde de forma concisa, práctica y en español a Reiner.`;

    if (settings.orchestratorUrl) {
      try {
        const res = await fetch(`${settings.orchestratorUrl.replace(/\/$/, '')}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agent_id: agent.id,
            model,
            fallback_model: agent.fallbackModel || 'gemini-2.5-flash-lite',
            message: userText,
            history: history.slice(-6),
            system: sysPrompt
          })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        return data.reply || data.text || 'Sin respuesta del orquestador.';
      } catch (err) {
        return `[Error Orquestador: ${err.message}] Modo respaldo: sigo en ${agent.task} (${model}).`;
      }
    }

    let apiKey = '';
    try { apiKey = sessionStorage.getItem(SS_GEMINI_KEY) || ''; } catch {}
    if (apiKey) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userText }] }]
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error?.message || 'HTTP ' + res.status);
        return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Respuesta vacía de Gemini.';
      } catch (err) {
        return `[Error Gemini API: ${err.message}] Verifica tu clave o modelo ${model} en Configuraciones.`;
      }
    }

    const q = userText.toLowerCase();
    if (q.includes('qué haces') || q.includes('que haces') || q.includes('estado') || q.includes('trabaj')) {
      return `Estoy en Piso 0${d.floor} (${d.name}) con modelo ${model}. Mi tarea actual: "${agent.task}" (${agent.progress}%). Límite: ${agent.limit}.`;
    }
    if (q.includes('mejora') || q.includes('idea') || q.includes('prop')) {
      return `[${model} · DEMO] Como ${agent.name}, propongo automatizar un checklist previo en ${d.name} antes de pasar entregables a ${d.floor >= 4 ? 'QA' : 'DIR-01'}. ¿Quieres que lo convierta en orden?`;
    }
    return `[${model} · DEMO] Recibido: "${userText}". Opero bajo nivel ${agent.level} (${agent.limit}). Para respuestas reales con LLM, conecta tu Gemini API Key o Endpoint Orquestador en Configuraciones.`;
  }

  function renderFeed() {
    $('#eventList').innerHTML = feedItems.map(f => `
      <div class="event">
        <div class="event-icon ${f.tone}">${f.icon}</div>
        <div><b>${esc(f.agent)}</b><p>${esc(f.msg)}</p></div>
        <time class="tabular">${esc(f.time)}</time>
      </div>`).join('');
  }

  function updateHud() {
    const f = selectedFloor;
    const m = FLOOR_META[f];
    $('#hudFloorName').textContent = isolateFloor ? `Piso 0${f} · ${m.name}` : 'Edificio completo';
    $('#hudFloorSub').textContent = isolateFloor ? m.sub : 'Torre 5 pisos · Data Center · Ascensor';
    $('#hudFloorCode').textContent = `TORRE / P0${f}`;
    $('#hudFloorCaption').textContent = m.caption;
    $('#stageSubtitle').textContent = isolateFloor ? `Vista aislada · piso 0${f}` : `Edificio completo · ascensor en piso 0${f}`;
  }

  function selectAgent(id, focus = true) {
    const a = agents.find(x => x.id === id);
    if (!a) return;
    selectedAgent = id;
    selectedFloor = DEPTS[a.dept].floor;
    window.RAI_SCENE.setSelection(selectedAgent, selectedFloor);
    renderFloors();
    renderInspector();
    updateHud();
    if (focus && window.RAI_SCENE.isReady()) window.RAI_SCENE.focusAgent(id);
  }

  function setFloor(f, focus = true) {
    selectedFloor = Number(f);
    const a = agents.find(x => DEPTS[x.dept].floor === selectedFloor);
    if (a) selectedAgent = a.id;
    window.RAI_SCENE.setSelection(selectedAgent, selectedFloor);
    renderFloors();
    renderInspector();
    updateHud();
    if (focus && window.RAI_SCENE.isReady()) window.RAI_SCENE.focusFloor(selectedFloor);
  }

  function setIsolate(value) {
    isolateFloor = window.RAI_SCENE.setIsolate(value, selectedFloor);
    $('#overviewBtn').classList.toggle('active', !isolateFloor);
    $('#floorFocusBtn').classList.toggle('active', isolateFloor);
    updateHud();
    toast(isolateFloor ? `Mostrando únicamente el piso 0${selectedFloor}` : 'Edificio completo restaurado');
  }

  function renderDirectory() {
    const depts = ['ALL', ...Object.keys(DEPTS)];
    $('#agentFilterPills').innerHTML = depts.map(d =>
      `<button class="pill-btn ${dirFilter === d ? 'active' : ''}" data-dept="${d}">${d === 'ALL' ? `Todos (${agents.length})` : d}</button>`
    ).join('');

    const q = dirQuery.trim().toLowerCase();
    const list = agents.filter(a => {
      if (dirFilter !== 'ALL' && a.dept !== dirFilter) return false;
      if (!q) return true;
      return a.id.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q);
    });

    $('#directoryGrid').innerHTML = list.map(a => {
      const d = DEPTS[a.dept];
      const color = statusColor(a);
      return `
        <article class="agent-tile spotlight-card">
          <div class="agent-id-row">
            <div class="agent-avatar-ui" style="width:40px;height:40px;font-size:12px">${a.dept}</div>
            <div>
              <div class="agent-name">${esc(a.name)}</div>
              <div class="agent-meta">${a.id} · Piso 0${d.floor} · ${a.level}</div>
            </div>
          </div>
          <div class="state-chip" style="margin-top:4px;color:${color};border:1px solid ${color}40;background:${color}16"><i></i>${statusText(a)}</div>
          <p class="agent-description" style="margin-top:2px">${esc(a.role)}.</p>
          <div class="tile-foot">
            <small style="color:var(--ink-muted);font-size:11px">${esc(a.limit)}</small>
            <button class="team-agent selected" data-jump-agent="${a.id}">Ver en 3D ↗</button>
          </div>
        </article>`;
    }).join('') || `<p style="color:var(--ink-muted)">No hay agentes que coincidan con "${esc(dirQuery)}".</p>`;
  }

  function renderFactories() {
    $('#factoryCountBadge').textContent = String(factories.length).padStart(2, '0') + ' REGISTRADAS';
    $('#metricFactories').innerHTML = `${String(factories.length).padStart(2, '0')} <small>unidades raíz</small>`;
    $('#factoriesList').innerHTML = factories.map(f => {
      const badgeColor = f.connection_status === 'CONNECTED' || f.connection_status === 'DEMO_LOCAL' ? 'var(--green-400)' : 'var(--orange-400)';
      return `
        <div class="factory-row">
          <div>
            <b>Piso ${esc(f.floor)} · ${esc(f.name)}</b>
            <small>Director: ${esc(f.director_id)} · Ruta: ${esc(f.local_path || 'N/A')} · ${esc(f.interface_url)}</small>
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <span class="state-chip" style="margin:0;color:${badgeColor};border:1px solid ${badgeColor}40;background:${badgeColor}14">${esc(f.connection_status)}</span>
            ${typeof f.floor === 'number' && f.floor <= 5 ? `<button class="team-agent" data-jump-floor="${f.floor}">Ir al piso</button>` : ''}
          </div>
        </div>`;
    }).join('');
  }

  function renderMissions() {
    $('#dagGrid').innerHTML = missionTasks.map(t => `
      <article class="dag-card ${t.gate ? 'gate' : ''}">
        <div class="floor-top">
          <span class="floor-num">${esc(t.id)} · ${esc(t.agent)}</span>
          <span class="floor-agents">${esc(t.status)}</span>
        </div>
        <div class="floor-name" style="margin-top:2px">${esc(t.title)}</div>
        <div class="floor-depts">${esc(t.note)}</div>
        <div class="tile-foot" style="margin-top:8px">
          <span style="font-size:11px;color:${t.gate ? 'var(--orange-400)' : 'var(--ink-muted)'}">${t.gate ? 'Compuerta humana' : 'Orden de contrato'}</span>
          <button class="team-agent" data-jump-agent="${t.agent}">Inspeccionar</button>
        </div>
      </article>`).join('');
  }

  function renderGovernance() {
    $('#govGrid').innerHTML = governanceCards.map(c => `
      <article class="dag-card">
        <div class="floor-top">
          <span class="floor-num">${esc(c.level)}</span>
          <span class="floor-agents">${esc(c.badge)}</span>
        </div>
        <div class="floor-name" style="margin-top:4px">${esc(c.title)}</div>
        <p class="agent-description" style="margin-top:4px">${esc(c.desc)}</p>
      </article>`).join('');

    const liveCards = liveTokenUsage ? Object.entries(liveTokenUsage).map(([m, u]) => `
      <article class="dag-card">
        <div class="floor-top">
          <span class="floor-num">${esc(m)} (EN VIVO)</span>
          <span class="floor-agents" style="color:var(--green-400)">${u.calls} LLAMADAS</span>
        </div>
        <div class="floor-name" style="margin-top:4px">In: ${u.inputTokens} · Out: ${u.outputTokens} tok</div>
        <div class="floor-depts">Costo API est.: $${u.estCostUsd} USD</div>
      </article>`).join('') : '';

    $('#tokenGrid').innerHTML = liveCards + TOKEN_BUDGETS.map(t => `
      <article class="dag-card">
        <div class="floor-top">
          <span class="floor-num">${esc(t.provider)}</span>
          <span class="floor-agents" style="color:var(--${t.tone}-400)">${esc(t.verdict)}</span>
        </div>
        <div class="floor-name" style="margin-top:4px">${esc(t.subCost)} · API: ${esc(t.apiEquiv)}</div>
        <div class="floor-depts">${esc(t.area)}</div>
      </article>`).join('');

    const hrEl = $('#hrReportGrid');
    if (hrEl) {
      const activeCount = agents.filter(a => a.enabled !== false).length;
      const offCount = agents.length - activeCount;
      const topAgents = agents.filter(a => a.state === 'RUNNING').slice(0, 4);
      hrEl.innerHTML = `
        <article class="dag-card">
          <div class="floor-top"><span class="floor-num">PLANTILLA ACTIVA</span><span class="floor-agents" style="color:var(--green-400)">${activeCount}/${agents.length} ACTIVOS</span></div>
          <div class="floor-name" style="margin-top:4px">${offCount} agentes en pausa / de baja</div>
          <div class="floor-depts">Activa o desactiva agentes desde su Ficha para ahorrar cuota.</div>
        </article>` + topAgents.map(a => `
        <article class="dag-card">
          <div class="floor-top"><span class="floor-num">${esc(a.id)} · ${esc(a.llmModel)}</span><span class="floor-agents" style="color:var(--gold-400)">ALTO RENDIMIENTO</span></div>
          <div class="floor-name" style="margin-top:4px">${esc(a.name)}</div>
          <div class="floor-depts">Progreso: ${a.progress}% · ${esc(a.task)}</div>
        </article>`).join('');
    }
  }

  function renderIdeas() {
    $('#ideasList').innerHTML = COLLAB_CHATS.map((c, idx) => `
      <div class="factory-row">
        <div>
          <b>${esc(c.from)} → ${esc(c.to)} <span style="color:var(--gold-400);font-size:11px;font-family:var(--font-mono)">[${esc(c.mode)}]</span></b>
          <small style="color:var(--ink-secondary);font-family:var(--font-sans);font-size:13px">${esc(c.msg)}</small>
        </div>
        <button class="team-agent selected" data-convert-idea="${idx}">Convertir en Orden ↗</button>
      </div>`).join('');
  }

  function syncSettingsUI() {
    $('#cfgBuildingName').value = settings.buildingName;
    $('#cfgBudgetCap').value = settings.dailyBudgetCapUsd;
    $('#cfgHumanGate').checked = !!settings.humanGate;
    $('#cfgBlockExternal').checked = !!settings.blockExternalSpend;
    $('#cfgDeduplicate').checked = !!settings.deduplicateOrders;
    $('#cfgQualityMode').value = settings.qualityMode;
    $('#cfgLabels3d').checked = !!settings.show3dLabels;
    if ($('#cfgDefaultGemini')) $('#cfgDefaultGemini').value = settings.defaultGeminiModel || 'gemini-2.5-flash';
    if ($('#cfgOrchestratorUrl')) $('#cfgOrchestratorUrl').value = settings.orchestratorUrl || '';
    if ($('#cfgGeminiKey')) {
      try { $('#cfgGeminiKey').value = sessionStorage.getItem(SS_GEMINI_KEY) || ''; } catch {}
    }
    $('#brandCrumb').textContent = settings.buildingName.toUpperCase();
    document.title = settings.buildingName + ' · Centro de Mando 3D';
  }

  function renderCmdList(query = '') {
    const q = query.trim().toLowerCase();
    const items = [];
    [5, 4, 3, 2, 1].forEach(f => {
      const m = FLOOR_META[f];
      if (!q || `piso ${f} ${m.name}`.toLowerCase().includes(q)) {
        items.push({ type: 'floor', id: f, label: `Piso 0${f} · ${m.name}`, meta: 'MOVER ASCENSOR' });
      }
    });
    agents.forEach(a => {
      if (!q || `${a.id} ${a.name} ${a.dept}`.toLowerCase().includes(q)) {
        items.push({ type: 'agent', id: a.id, label: `${a.id} · ${a.name}`, meta: DEPTS[a.dept].name.toUpperCase() });
      }
    });
    $('#cmdList').innerHTML = items.slice(0, 12).map(it => `
      <button class="cmd-item" data-cmd-type="${it.type}" data-cmd-id="${it.id}">
        <span>${esc(it.label)}</span>
        <small style="font:700 11px var(--font-mono);color:var(--gold-400)">${it.meta}</small>
      </button>`).join('') || `<p style="color:var(--ink-muted)">Sin coincidencias.</p>`;
  }

  function openModal(id) { $(id).classList.add('show'); }
  function closeModal(id) { $(id).classList.remove('show'); }

  // Event Wiring
  $$('.rail-btn[data-view]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
  $('#brandBtn').addEventListener('click', () => switchView('campus'));

  $('#floorList').addEventListener('click', e => {
    const b = e.target.closest('[data-floor]');
    if (!b) return;
    setFloor(b.dataset.floor, true);
    if (isolateFloor) setIsolate(true);
  });

  $('#teamList').addEventListener('click', e => {
    const b = e.target.closest('[data-agent]');
    if (b) selectAgent(b.dataset.agent, true);
  });

  $('#overviewBtn').addEventListener('click', () => setIsolate(false));
  $('#floorFocusBtn').addEventListener('click', () => setIsolate(!isolateFloor));
  $('#labelsBtn').addEventListener('click', () => {
    const on = window.RAI_SCENE.toggleLabels();
    $('#labelsBtn').classList.toggle('active', on);
    toast(on ? 'Etiquetas 3D activadas' : 'Etiquetas 3D ocultas');
  });
  $('#flowsBtn').addEventListener('click', () => {
    const on = window.RAI_SCENE.toggleFlows();
    $('#flowsBtn').classList.toggle('active', on);
    toast(on ? 'Flujos visuales activados' : 'Flujos visuales ocultos');
  });
  $('#atmoBtn').addEventListener('click', () => {
    const mode = window.RAI_SCENE.toggleAtmosphere();
    $('#atmoBtn').classList.toggle('active', mode === 'dusk');
    toast(mode === 'dusk' ? 'Atmósfera: Crepúsculo dorado' : 'Atmósfera: Noche ejecutiva');
  });
  $('#rotateBtn').addEventListener('click', () => {
    const on = window.RAI_SCENE.toggleRotate();
    $('#rotateBtn').classList.toggle('active', on);
    toast(on ? 'Rotación automática activada' : 'Rotación automática detenida');
  });
  $('#resetBtn').addEventListener('click', () => {
    isolateFloor = window.RAI_SCENE.setIsolate(false, selectedFloor);
    $('#overviewBtn').classList.add('active');
    $('#floorFocusBtn').classList.remove('active');
    updateHud();
    toast('Cámara restablecida');
  });
  $('#pauseBtn').addEventListener('click', () => {
    const p = window.RAI_SCENE.togglePause();
    $('#pauseBtn').textContent = p ? 'Reanudar ▶' : 'Pausar Ⅱ';
    toast(p ? 'Escena pausada' : 'Escena reanudada');
  });

  $('#agentFocusBtn').addEventListener('click', () => { if (window.RAI_SCENE.isReady()) window.RAI_SCENE.focusAgent(selectedAgent); });
  $('#teamFocusBtn').addEventListener('click', () => setIsolate(true));

  document.addEventListener('click', e => {
    const jump = e.target.closest('[data-jump-agent]');
    if (jump) {
      switchView('campus');
      selectAgent(jump.dataset.jumpAgent, true);
      return;
    }
    const jFloor = e.target.closest('[data-jump-floor]');
    if (jFloor) {
      switchView('campus');
      setFloor(jFloor.dataset.jumpFloor, true);
      return;
    }
    const conv = e.target.closest('[data-convert-idea]');
    if (conv) {
      const idea = COLLAB_CHATS[Number(conv.dataset.convertIdea)];
      if (!idea) return;
      const id = 'ORD-' + String(missionTasks.length + 1).padStart(2, '0');
      missionTasks.unshift({ id, agent: idea.target, title: idea.proposalTitle, status: 'RECEIVED', gate: settings.humanGate, note: `Propuesta de ${idea.from} -> ${idea.to}` });
      feedItems.unshift({ icon: '✦', tone: 'purple', agent: idea.from, msg: `Idea convertida en orden ${id}: ${idea.proposalTitle}`, time: 'AHORA' });
      renderMissions();
      renderFeed();
      toast(`Idea convertida en ${id} (@${idea.target})`);
    }
  });

  $('#agentFilterPills').addEventListener('click', e => {
    const b = e.target.closest('[data-dept]');
    if (!b) return;
    dirFilter = b.dataset.dept;
    renderDirectory();
  });
  $('#agentSearchInput').addEventListener('input', e => {
    dirQuery = e.target.value;
    renderDirectory();
  });

  // Order Dispatch Form
  $('#orderForm').addEventListener('submit', e => {
    e.preventDefault();
    const target = $('#orderTarget').value;
    const priority = $('#orderPriority').value;
    const obj = $('#orderObjective').value.trim();
    const crit = $('#orderCriteria').value.trim() || 'Revisión humana antes de salida';
    if (!obj) return;
    const id = 'ORD-' + String(missionTasks.length + 1).padStart(2, '0');
    missionTasks.unshift({ id, agent: target, title: obj, status: 'RECEIVED', gate: settings.humanGate, note: `Prioridad ${priority} · ${crit}` });
    feedItems.unshift({ icon: '↗', tone: 'purple', agent: target, msg: `Nueva orden ${id}: ${obj}`, time: 'AHORA' });
    $('#orderObjective').value = '';
    $('#orderCriteria').value = '';
    renderMissions();
    renderFeed();
    toast(`Orden ${id} enviada a ${target}`);
  });

  // Settings Module Wiring
  $('#cfgSaveBtn').addEventListener('click', () => {
    settings.buildingName = $('#cfgBuildingName').value.trim() || SETTINGS_DEFAULT.buildingName;
    settings.dailyBudgetCapUsd = Number($('#cfgBudgetCap').value) || 25;
    settings.humanGate = $('#cfgHumanGate').checked;
    settings.blockExternalSpend = $('#cfgBlockExternal').checked;
    settings.deduplicateOrders = $('#cfgDeduplicate').checked;
    settings.qualityMode = $('#cfgQualityMode').value;
    settings.show3dLabels = $('#cfgLabels3d').checked;
    if ($('#cfgDefaultGemini')) settings.defaultGeminiModel = $('#cfgDefaultGemini').value;
    if ($('#cfgOrchestratorUrl')) settings.orchestratorUrl = $('#cfgOrchestratorUrl').value.trim();
    if ($('#cfgGeminiKey')) {
      const k = $('#cfgGeminiKey').value.trim();
      try {
        if (k) sessionStorage.setItem(SS_GEMINI_KEY, k);
        else sessionStorage.removeItem(SS_GEMINI_KEY);
      } catch {}
    }
    try { localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); } catch {}
    window.RAI_SCENE.setQualityMode(settings.qualityMode);
    syncSettingsUI();
    renderInspector();
    renderMeeting();
    toast('Configuración guardada localmente');
  });

  // Per-Agent Gemini Model Switcher
  $('#agentModelSelect')?.addEventListener('change', e => {
    const a = agents.find(x => x.id === selectedAgent);
    if (!a) return;
    a.llmModel = e.target.value;
    const map = {};
    agents.forEach(x => { map[x.id] = x.llmModel; });
    try { localStorage.setItem(LS_AGENT_MODELS, JSON.stringify(map)); } catch {}
    renderInspector();
    renderMeeting();
    toast(`${a.id} ahora usa ${a.llmModel}`);
  });

  // Direct Chat in Inspector
  $('#agentChatForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const input = $('#agentChatInput');
    const text = input.value.trim();
    const a = agents.find(x => x.id === selectedAgent);
    if (!text || !a) return;
    input.value = '';
    const history = agentChats[a.id] || [];
    history.push({ role: 'user', sender: 'Reiner', model: '', text });
    agentChats[a.id] = history;
    renderAgentChat(a);

    const btn = $('#agentChatForm button[type="submit"]');
    if (btn) btn.disabled = true;
    const reply = await askAgentLLM(a, text, history);
    history.push({ role: 'agent', sender: a.id, model: a.llmModel, text: reply });
    if (btn) btn.disabled = false;
    if (selectedAgent === a.id) renderAgentChat(a);
  });

  // Meeting Room @mention & Multi-Agent Chat
  $('#mentionBar')?.addEventListener('click', e => {
    const chip = e.target.closest('[data-mention]');
    if (!chip) return;
    const input = $('#meetingInput');
    const tag = '@' + chip.dataset.mention + ' ';
    if (!input.value.startsWith(tag)) input.value = tag + input.value.replace(/^@\S+\s*/, '');
    input.focus();
  });

  $('#meetingForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const input = $('#meetingInput');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';

    const match = text.match(/@([A-Z0-9-]+)/i);
    const mentionedId = match ? match[1].toUpperCase() : '';
    const targetAgent = (mentionedId && agents.find(x => x.id === mentionedId))
      || agents.find(x => x.id === 'DIR-01')
      || agents[0];

    meetingThread.push({ role: 'user', sender: 'Reiner', model: mentionedId ? `→ @${targetAgent.id}` : '→ @DIR-01 (Central)', text });
    meetingStatus[targetAgent.id] = 'working';
    renderMeeting();

    const btn = $('#meetingForm button[type="submit"]');
    if (btn) btn.disabled = true;
    const reply = await askAgentLLM(targetAgent, text, meetingThread);
    const needsReply = reply.includes('?');
    meetingStatus[targetAgent.id] = needsReply ? 'waiting' : 'done';
    meetingThread.push({ role: 'agent', sender: targetAgent.id, model: targetAgent.llmModel, text: reply });
    if (btn) btn.disabled = false;
    renderMeeting();
  });

  $('#cfgExportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ settings, factories }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rai-edificio-config.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Configuración exportada en JSON');
  });

  $('#cfgResetBtn').addEventListener('click', () => {
    settings = { ...SETTINGS_DEFAULT };
    factories = [...FACTORIES_DEFAULT];
    try {
      localStorage.removeItem(LS_SETTINGS);
      localStorage.removeItem(LS_FACTORIES);
    } catch {}
    syncSettingsUI();
    renderFactories();
    toast('Valores por defecto restaurados');
  });

  $('#addFactoryForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = $('#newFacId').value.trim();
    const name = $('#newFacName').value.trim();
    const floor = Number($('#newFacFloor').value);
    const director = $('#newFacDirector').value.trim();
    if (!id || !name || !director) return;
    if (factories.some(f => f.factory_id === id)) {
      toast(`Ya existe una fábrica con ID ${id}`);
      return;
    }
    factories.push({
      factory_id: id,
      floor,
      name,
      director_id: director,
      capabilities: ['Modular'],
      interface_url: $('#newFacUrl').value.trim() || 'pendiente',
      local_path: $('#newFacPath').value.trim() || '../' + name,
      connection_status: 'DISCONNECTED',
      protocol_version: '1.0.0'
    });
    try { localStorage.setItem(LS_FACTORIES, JSON.stringify(factories)); } catch {}
    renderFactories();
    $('#addFactoryForm').reset();
    $('#newFacFloor').value = String(floor + 1);
    toast(`Fábrica ${name} registrada en Piso ${floor}`);
  });

  // Modals & Command Palette
  $('#helpBtn').addEventListener('click', () => openModal('#aboutModal'));
  $('#helpTop').addEventListener('click', () => openModal('#aboutModal'));
  $('#modalClose').addEventListener('click', () => closeModal('#aboutModal'));
  $('#modalOk').addEventListener('click', () => closeModal('#aboutModal'));
  $('#aboutModal').addEventListener('click', e => { if (e.target.id === 'aboutModal') closeModal('#aboutModal'); });

  $('#cmdOpenBtn').addEventListener('click', () => {
    openModal('#cmdModal');
    renderCmdList('');
    setTimeout(() => $('#cmdInput').focus(), 40);
  });
  $('#cmdClose').addEventListener('click', () => closeModal('#cmdModal'));
  $('#cmdModal').addEventListener('click', e => { if (e.target.id === 'cmdModal') closeModal('#cmdModal'); });
  $('#cmdInput').addEventListener('input', e => renderCmdList(e.target.value));
  $('#cmdList').addEventListener('click', e => {
    const item = e.target.closest('[data-cmd-type]');
    if (!item) return;
    closeModal('#cmdModal');
    switchView('campus');
    if (item.dataset.cmdType === 'floor') setFloor(item.dataset.cmdId, true);
    else selectAgent(item.dataset.cmdId, true);
  });

  // Keyboard shortcuts (1-5 elevator floors, Ctrl+K, Space, Esc)
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('#cmdOpenBtn').click();
      return;
    }
    if (e.key === 'Escape') {
      closeModal('#aboutModal');
      closeModal('#cmdModal');
      return;
    }
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (['1', '2', '3', '4', '5'].includes(e.key) && currentView === 'campus') setFloor(e.key, true);
    if (e.key === ' ' && currentView === 'campus') { e.preventDefault(); $('#pauseBtn').click(); }
  });

  // Pointer-reactive radial spotlight (skip when dragging on 3D canvas)
  if (window.matchMedia('(hover: hover)').matches) {
    let spotRaf = 0;
    let lastEvent = null;
    document.addEventListener('pointermove', e => {
      if (e.target && e.target.id === 'raiScene') return;
      lastEvent = e;
      if (spotRaf) return;
      spotRaf = requestAnimationFrame(() => {
        spotRaf = 0;
        const ev = lastEvent;
        const card = ev?.target?.closest?.('.spotlight-card');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        card.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
    }, { passive: true });
  }

  // Initial Render
  syncSettingsUI();
  renderFloors();
  renderInspector();
  renderFeed();
  // Agent Active / De Baja Toggle
  $('#agentToggleActiveBtn')?.addEventListener('click', () => {
    const a = agents.find(x => x.id === selectedAgent);
    if (!a) return;
    a.enabled = a.enabled === false;
    const map = {};
    agents.forEach(x => { map[x.id] = x.enabled !== false; });
    try { localStorage.setItem(LS_AGENT_STATES, JSON.stringify(map)); } catch {}
    renderInspector();
    renderGovernance();
    toast(`${a.id} marcado como ${a.enabled ? 'Activo' : 'De baja'}`);
  });

  // Urgent Brainstorming, Surprise Me & Chain Pipeline
  function runBrainstorm(topic, isSurprise = false) {
    const cleanTopic = topic.trim() || 'Automatización IA rentable para agencias en 2027';
    meetingThread.push({ role: 'user', sender: 'Reiner', model: isSurprise ? '✨ SORPRÉNDEME' : '⚡ REUNIÓN URGENTE', text: isSurprise ? 'Tema libre: sorpréndanme con 3 ideas de alto impacto.' : `Reunión urgente: ${cleanTopic}` });
    const proposals = [
      `1. [MEDIA-SCR-01] Reel 45s sobre "${cleanTopic}" con caso real + CTA a demo.`,
      `2. [WEB-DIR-01] Micro-herramienta o calculadora interactiva para captar leads de "${cleanTopic}".`,
      `3. [AUD-01] Revisión Anti-IA aplicada: tono directo y sin tecnicismos vacíos.`
    ].join('\n');
    meetingThread.push({ role: 'agent', sender: 'DIR-01', model: 'gemini-2.5-pro', text: `Resumen moderado entre pisos:\n${proposals}` });
    const newArt = {
      id: `art-${Date.now()}`,
      type: 'doc',
      title: isSurprise ? 'Ideas Libres del Equipo' : `Acta: ${cleanTopic.slice(0, 32)}`,
      meta: 'SALA DE REUNIONES · ACTA',
      status: 'WAITING',
      note: 'Propuesta lista para aprobar o editar.',
      content: proposals
    };
    meetingArtifacts.unshift(newArt);
    selectedArtifactId = newArt.id;
    renderMeeting();
    toast('Acta de reunión guardada en Cerebro & Artefactos');
  }

  $('#urgentMeetingBtn')?.addEventListener('click', () => {
    const inp = $('#urgentTopicInput');
    runBrainstorm(inp?.value || '', false);
    if (inp) inp.value = '';
  });

  $('#surpriseMeetingBtn')?.addEventListener('click', () => {
    runBrainstorm('', true);
  });

  $('#chainPipelineBtn')?.addEventListener('click', async () => {
    const inp = $('#urgentTopicInput');
    const topic = (inp?.value || '').trim() || 'Cómo automatizar tu agencia con RAI HQ 3D';
    if (inp) inp.value = '';

    let art = {
      id: `art-${Date.now()}`,
      type: 'media',
      title: `Reel: ${topic.slice(0, 34)}`,
      meta: 'CADENA · Guión → Anti-IA → CEO',
      status: 'WAITING',
      note: 'Listo en bandeja de aprobación.',
      content: `1. Gancho (0-3s): "Deja de coordinar agentes a ciegas."\n2. Desarrollo: Muestra el edificio 3D + ${topic}.\n3. Revisión Anti-IA (AUD-01): Tono natural verificado.\n4. Caption + CTA: "Comenta RAI y te paso la arquitectura."`
    };
    if (settings.orchestratorUrl) {
      try {
        const res = await fetch(`${settings.orchestratorUrl.replace(/\/$/, '')}/api/pipeline`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic, format: 'Reel' })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.artifact) art = data.artifact;
        }
      } catch {}
    }
    meetingThread.push({ role: 'agent', sender: 'MEDIA-DIR-01', model: 'CADENA QA', text: `Cadena completada para "${topic}". Pasó revisión Anti-IA (AUD-01) y quedó en tu bandeja para aprobar.` });
    meetingArtifacts.unshift(art);
    selectedArtifactId = art.id;
    renderMeeting();
    toast('Cadena Reel → Anti-IA lista para tu aprobación');
  });

  // Artifact Viewer & Human Gate
  $('#meetingArtifacts')?.addEventListener('click', e => {
    const card = e.target.closest('[data-art]');
    if (!card) return;
    selectedArtifactId = card.dataset.art;
    renderMeeting();
  });

  $('#artifactPreview')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-art-gate]');
    if (!btn) return;
    const art = meetingArtifacts.find(x => x.id === selectedArtifactId);
    if (!art) return;
    const area = $('#artifactEditArea');
    if (area) art.content = area.value;
    art.status = btn.dataset.artGate;
    renderMeeting();
    toast(`Artefacto "${art.title}" → ${art.status}`);
  });

  // Live Orchestrator Sync (SSE + Tokens + Health)
  async function syncOrchestrator() {
    const base = (settings.orchestratorUrl || '').replace(/\/$/, '');
    const envPill = $('#envStatusPill');
    if (!base) {
      if (sseConn) { sseConn.close(); sseConn = null; }
      if (envPill) envPill.innerHTML = '<i></i> DEMO · CONTRATOS v1.0';
      return;
    }
    try {
      const [hRes, tRes] = await Promise.all([fetch(`${base}/api/health`), fetch(`${base}/api/tokens`)]);
      if (hRes.ok) {
        const h = await hRes.json();
        if (envPill) envPill.innerHTML = `<i></i> ORQUESTADOR ${h.geminiConfigured ? 'GEMINI LIVE' : 'LOCAL'}`;
      }
      if (tRes.ok) {
        const t = await tRes.json();
        liveTokenUsage = t.tokenUsage || null;
        renderGovernance();
      }
      if (!sseConn && window.EventSource) {
        sseConn = new EventSource(`${base}/api/stream`);
        sseConn.addEventListener('agent_completed', () => syncOrchestrator());
      }
    } catch {
      if (envPill) envPill.innerHTML = '<i></i> ORQUESTADOR OFFLINE (DEMO)';
    }
  }

  $('#operatorSelect')?.addEventListener('change', e => {
    toast(`Sesión activa: ${e.target.value}`);
  });

  renderDirectory();
  renderFactories();
  renderMissions();
  renderIdeas();
  renderGovernance();
  renderMeeting();
  syncOrchestrator();
  updateHud();
  $('#metricAgents').innerHTML = `${agents.length} <small>en torre</small>`;
  $('#metricRunning').innerHTML = String(agents.filter(a => a.state === 'RUNNING').length).padStart(2, '0') + ' <small>activos</small>';

  window.RAI_SCENE.init({
    onSelectAgent: id => selectAgent(id, true),
    onStatus: msg => { $('#viewStatus').textContent = msg; },
    onFps: fps => { $('#fpsReadout').textContent = String(fps); },
    onMovingCount: () => { $('#movingCount').textContent = String(agents.length).padStart(2, '0'); }
  });
})();
