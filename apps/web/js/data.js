/* ==========================================================================
   Edificio Empresarial RAI AGENCY · Domain Data & Factory Contracts (DEMO)
   Pisos 1-3: Estructura Empresarial · Piso 4: RAI Web Factory · Piso 5: RAI Media Factory
   ========================================================================== */

window.RAI_DATA = (() => {
  'use strict';

  const DEPTS = {
    MKT:   { name: 'Marketing', color: '#d65bf0', floor: 2, col: 0, zone: 'Estrategia y contenido' },
    VEN:   { name: 'Ventas', color: '#8d84ef', floor: 2, col: 2, zone: 'Comercial y oportunidades' },
    DIR:   { name: 'Dirección', color: '#e0bb69', floor: 3, col: 0, zone: 'Gobierno y coordinación' },
    CORE:  { name: 'Núcleo IA', color: '#a28be5', floor: 3, col: 1, zone: 'Orquestación y memoria' },
    DEV:   { name: 'Desarrollo', color: '#67aef2', floor: 3, col: 2, zone: 'Ingeniería de software' },
    AUD:   { name: 'Auditoría', color: '#61c99c', floor: 4, col: 2, zone: 'Calidad y riesgos' },
    ANA:   { name: 'Analítica', color: '#64cfca', floor: 4, col: 0, zone: 'Datos y rentabilidad' },
    SUP:   { name: 'Soporte', color: '#efa36b', floor: 1, col: 2, zone: 'Atención y servicio' },
    REC:   { name: 'Recepción', color: '#b6a9d5', floor: 1, col: 0, zone: 'Entrada y clasificación' },
    WEB:   { name: 'RAI Web Factory', color: '#335AD4', floor: 4, col: 1, zone: 'Fábrica de sitios y apps web' },
    MEDIA: { name: 'RAI Media Factory', color: '#AB75E5', floor: 5, col: 1, zone: 'Fábrica audiovisual y contenido' }
  };

  const FLOOR_META = {
    5: { name: 'RAI Media Factory', sub: 'Guión · Producción Audiovisual · Publicación', count: 4, rooms: ['MEDIA_LAB', 'MEDIA', 'MEDIA_PUB'], caption: 'PISO 05 · RAI MEDIA FACTORY', color: '#AB75E5', factoryId: 'rai-media-factory' },
    4: { name: 'RAI Web Factory', sub: 'Analítica · Web Factory · Auditoría', count: 12, rooms: ['ANA', 'WEB', 'AUD'], caption: 'PISO 04 · WEB FACTORY · ANA · AUD', color: '#335AD4', factoryId: 'rai-web-factory' },
    3: { name: 'Dirección & Ingeniería', sub: 'Gobierno · Núcleo IA · Desarrollo', count: 12, rooms: ['DIR', 'CORE', 'DEV'], caption: 'DIRECCIÓN · NÚCLEO IA · DESARROLLO', color: '#DDAA53', factoryId: 'corp-core' },
    2: { name: 'Marketing & Comercial', sub: 'Adquisición · Estudio · Ventas', count: 8, rooms: ['MKT', 'STUDIO', 'VEN'], caption: 'MARKETING · ESTUDIO · VENTAS', color: '#d65bf0', factoryId: 'corp-core' },
    1: { name: 'Atención & Servicio', sub: 'Recepción · Lounge · Soporte', count: 8, rooms: ['REC', 'LOUNGE', 'SUP'], caption: 'RECEPCIÓN · LOUNGE · SOPORTE', color: '#5CE0A8', factoryId: 'corp-core' }
  };

  const RAW = [
    ['MKT-01', 'Director de Marketing', 'MKT', 'Define la estrategia, reparte trabajo y valida coherencia', 'Proponer, no publicar', 'L2'],
    ['MKT-02', 'Estratega Digital', 'MKT', 'Diseña audiencias, embudos y calendario', 'Lectura de datos autorizados', 'L1'],
    ['MKT-03', 'Copywriter', 'MKT', 'Produce copys para anuncios, web y mensajes', 'Borradores únicamente', 'L1'],
    ['MKT-04', 'Especialista en Publicidad', 'MKT', 'Estructura campañas, creativos y experimentos', 'Sin gasto ni publicación automática', 'L1'],
    ['DIR-01', 'Director de Operaciones', 'DIR', 'Recibe misiones y coordina departamentos y fábricas', 'Orquesta; no elude permisos', 'L2'],
    ['DIR-02', 'Planificador Estratégico', 'DIR', 'Descompone objetivos y dependencias', 'Planes sujetos a revisión', 'L1'],
    ['DIR-03', 'Coordinador de Proyectos', 'DIR', 'Ordena tareas por estado y responsable', 'Escritura en CRM según permisos', 'L2'],
    ['DIR-04', 'Supervisor de Productividad', 'DIR', 'Monitorea cuellos de botella y alertas', 'No altera prioridades críticas solo', 'L1'],
    ['DEV-01', 'Arquitecto de Software', 'DEV', 'Diseña arquitectura e interfaces técnicas', 'Lectura de repo autorizada', 'L1'],
    ['DEV-02', 'Desarrollador Frontend', 'DEV', 'Prepara UI, componentes y pruebas', 'Ramas aisladas; sin merge directo', 'L2'],
    ['DEV-03', 'Desarrollador Backend', 'DEV', 'Implementa servicios e integraciones', 'Nunca producción sin autorización', 'L2'],
    ['DEV-04', 'Especialista DevOps', 'DEV', 'Prepara CI, staging y observabilidad', 'Despliegues requieren aprobación', 'L1'],
    ['VEN-01', 'Director Comercial', 'VEN', 'Prioriza oportunidades y revisa propuestas', 'Sin compromisos no aprobados', 'L2'],
    ['VEN-02', 'Prospector de Clientes', 'VEN', 'Clasifica leads de origen permitido', 'Sin scraping invasivo ni envío libre', 'L1'],
    ['VEN-03', 'Especialista en Cotizaciones', 'VEN', 'Calcula presupuestos según reglas', 'No altera precios aprobados', 'L1'],
    ['VEN-04', 'Agente de Seguimiento', 'VEN', 'Prepara mensajes y agenda seguimientos', 'Envío solo tras autorización', 'L1'],
    ['CORE-01', 'Orquestador Principal', 'CORE', 'Distribuye objetivos y administra dependencias', 'Motor controlado; servicio', 'L0'],
    ['CORE-02', 'Router de Modelos', 'CORE', 'Selecciona modelo según costo y capacidad', 'Reglas deterministas; servicio', 'L0'],
    ['CORE-03', 'Gestor de Memoria', 'CORE', 'Recupera conocimiento permitido y vigente', 'RLS y filtros de acceso', 'L0'],
    ['CORE-04', 'Monitor de Ejecuciones', 'CORE', 'Gestiona estados, reintentos y gastos', 'Servicio, no agente autónomo', 'L0'],
    ['AUD-01', 'Auditor de Calidad', 'AUD', 'Contrasta entregables con criterios', 'No autoriza salidas externas', 'L1'],
    ['AUD-02', 'Revisor de Código', 'AUD', 'Detecta errores de código y pruebas', 'Lectura controlada del repositorio', 'L1'],
    ['AUD-03', 'Verificador de Documentos', 'AUD', 'Comprueba consistencia y referencias', 'No inventa fuentes', 'L1'],
    ['AUD-04', 'Analista de Riesgos', 'AUD', 'Detecta riesgos de permisos, costos y marca', 'Bloquea y escala al humano', 'L2'],
    ['SUP-01', 'Coordinador de Soporte', 'SUP', 'Clasifica y distribuye tickets', 'No promete SLA inexistente', 'L1'],
    ['SUP-02', 'Asistente Técnico', 'SUP', 'Propone soluciones sobre documentación', 'Sin cambios en producción', 'L1'],
    ['SUP-03', 'Gestor de Incidencias', 'SUP', 'Agrupa eventos e identifica prioridad', 'Escalada humana por severidad', 'L1'],
    ['SUP-04', 'Especialista de Onboarding', 'SUP', 'Prepara guías para nuevos clientes', 'Borrador antes de envío', 'L1'],
    ['REC-01', 'Recepcionista Virtual', 'REC', 'Recibe solicitudes de canales autorizados', 'Sin respuesta automática por defecto', 'L1'],
    ['REC-02', 'Clasificador de Solicitudes', 'REC', 'Detecta intención y departamento destino', 'Clasificación revisable', 'L1'],
    ['REC-03', 'Asistente de Agenda', 'REC', 'Propone citas según calendarios conectados', 'Invitación con aprobación', 'L1'],
    ['REC-04', 'Gestor de Comunicaciones', 'REC', 'Relaciona mensajes con expedientes', 'Mínima exposición de mensajes', 'L1'],
    ['ANA-01', 'Director de Analítica', 'ANA', 'Define indicadores y calidad de medición', 'No afirma causalidad sin evidencia', 'L1'],
    ['ANA-02', 'Analista de Datos', 'ANA', 'Calcula métricas y anomalías', 'Solo lecturas autorizadas', 'L1'],
    ['ANA-03', 'Especialista en Rentabilidad', 'ANA', 'Estima costos y margen por proyecto', 'No presenta estimaciones como hechos', 'L1'],
    ['ANA-04', 'Generador de Reportes', 'ANA', 'Compone informes ejecutivos', 'Informe para revisión', 'L1'],
    // Piso 4: RAI Web Factory
    ['WEB-DIR-01', 'Director RAI Web Factory', 'WEB', 'Orquesta producción de sitios web de alta gama', 'Entrega reporte al Edificio Central', 'L2'],
    ['WEB-UI-02', 'Diseñador de Sistemas UI', 'WEB', 'Genera tokens, retículas y componentes web', 'Rama aislada en Web Factory', 'L1'],
    ['WEB-FE-03', 'Ingeniero Frontend Web', 'WEB', 'Ensambla páginas, animaciones y responsive', 'Sin deploy a producción sin gate', 'L2'],
    ['WEB-QA-04', 'Auditor Web & Lighthouse', 'WEB', 'Valida rendimiento, SEO técnico y accesibilidad', 'Solo lectura y reporte QA', 'L1'],
    // Piso 5: RAI Media Factory
    ['MEDIA-DIR-01', 'Director RAI Media Factory', 'MEDIA', 'Coordina los 10 agentes de producción audiovisual', 'No publica externamente sin permiso', 'L2'],
    ['MEDIA-SCR-02', 'Guionista & Hooks', 'MEDIA', 'Estructura guiones, carruseles y storytelling', 'Borradores alineados a Brand Book', 'L1'],
    ['MEDIA-VIS-03', 'Productor Visual & Reels', 'MEDIA', 'Genera piezas gráficas y clips audiovisuales', 'Activos en carpeta local de Media', 'L1'],
    ['MEDIA-QA-04', 'Verificador de Marca Media', 'MEDIA', 'Comprueba paleta, tipografía y claims antes de salida', 'Bloquea piezas fuera de norma', 'L2']
  ];

  const WALKERS = new Set(['MKT-02', 'DIR-02', 'DEV-04', 'VEN-04', 'CORE-01', 'SUP-01', 'REC-03', 'WEB-FE-03', 'MEDIA-VIS-03']);
  const RUNNING = new Set(['MKT-03', 'DIR-01', 'DEV-02', 'CORE-01', 'AUD-01', 'ANA-02', 'REC-02', 'WEB-DIR-01', 'MEDIA-DIR-01']);
  const WAITING = new Set(['MKT-01', 'AUD-04', 'MEDIA-QA-04']);

  const TASKS = {
    'CORE-01': 'Distribuir subtareas entre pisos y fábricas',
    'MKT-03': 'Redactar variantes de propuesta comercial',
    'DEV-02': 'Preparar componentes de la experiencia web',
    'AUD-01': 'Validar criterios de calidad y marca',
    'ANA-02': 'Consolidar métricas del CRM',
    'REC-02': 'Clasificar solicitudes entrantes',
    'DIR-01': 'Coordinar orden central con Web y Media Factory',
    'MKT-01': 'Esperando aprobación humana de estrategia',
    'AUD-04': 'Revisión de riesgos y permisos',
    'WEB-DIR-01': 'Supervisar build de landing corporativa (Piso 4)',
    'MEDIA-DIR-01': 'Coordinar lote audiovisual de 10 agentes (Piso 5)',
    'MEDIA-QA-04': 'Verificando cumplimiento RAI ORBIT 2.0'
  };

  const MODEL_BY_DEPT = {
    MKT: 'Casual_Hoodie', DIR: 'Suit', DEV: 'Worker', VEN: 'Casual_2',
    CORE: 'Suit', AUD: 'Worker', SUP: 'Worker', REC: 'Casual_2',
    ANA: 'Casual_Hoodie', WEB: 'Worker', MEDIA: 'Casual_Hoodie'
  };

  const SKINS = ['#d2a17e', '#9a684b', '#e0b38b', '#80553c', '#c48e69', '#f0c5a0'];
  const HAIRS = ['#1c1716', '#34251c', '#11131a', '#553923', '#25212a', '#4b3b30'];

  const agents = RAW.map((r, i) => ({
    id: r[0],
    name: r[1],
    dept: r[2],
    role: r[3],
    limit: r[4],
    level: r[5],
    index: i,
    state: WAITING.has(r[0]) ? 'WAITING_APPROVAL' : RUNNING.has(r[0]) ? 'RUNNING' : WALKERS.has(r[0]) ? 'MOVING' : 'AVAILABLE',
    moving: WALKERS.has(r[0]),
    task: TASKS[r[0]] || 'Disponible para recibir una misión',
    progress: RUNNING.has(r[0]) ? 35 + (i * 7) % 55 : 0,
    model: MODEL_BY_DEPT[r[2]],
    llmModel: (r[0].includes('DIR') || r[0].startsWith('CORE') || r[0] === 'AUD-01')
      ? 'gemini-2.5-pro'
      : (r[0].startsWith('REC') || r[0].startsWith('SUP') || r[0].includes('QA'))
        ? 'gemini-2.5-flash-lite'
        : 'gemini-2.5-flash',
    fallbackModel: 'gemini-2.5-flash-lite',
    enabled: true,
    skin: SKINS[i % SKINS.length],
    hair: HAIRS[i % HAIRS.length]
  }));

  const GEMINI_MODELS = [
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', note: 'Razonamiento y dirección' },
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', note: 'Velocidad y ejecución' },
    { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite', note: 'Ligero y bajo costo' }
  ];

  const FACTORIES_DEFAULT = [
    {
      factory_id: 'corp-core',
      floor: '1–3',
      name: 'Estructura Empresarial',
      director_id: 'DIR-01',
      capabilities: ['Orquestación', 'Marketing', 'Desarrollo', 'Ventas', 'Soporte', 'Auditoría'],
      interface_url: '#campus',
      local_path: './',
      connection_status: 'DEMO_LOCAL',
      protocol_version: '1.0.0'
    },
    {
      factory_id: 'rai-web-factory',
      floor: 4,
      name: 'RAI Web Factory',
      director_id: 'WEB-DIR-01',
      capabilities: ['Sitios Web', 'Landing Pages', 'Componentes UI', 'SEO Técnico', 'QA Visual'],
      interface_url: 'http://127.0.0.1:5182/',
      local_path: '../RAI Web Factory',
      connection_status: 'DISCONNECTED',
      protocol_version: '1.0.0'
    },
    {
      factory_id: 'rai-media-factory',
      floor: 5,
      name: 'RAI Media Factory',
      director_id: 'MEDIA-DIR-01',
      capabilities: ['Guiones', '10 Agentes Media', 'Reels & Carruseles', 'Edición', 'Publicación'],
      interface_url: 'http://127.0.0.1:5183/',
      local_path: '../RAI Media Factory',
      connection_status: 'DISCONNECTED',
      protocol_version: '1.0.0'
    }
  ];

  const SETTINGS_DEFAULT = {
    buildingName: 'Edificio Empresarial RAI AGENCY',
    humanGate: true,
    blockExternalSpend: true,
    deduplicateOrders: true,
    dailyBudgetCapUsd: 25,
    atmosphere: 'night',
    qualityMode: 'performance',
    show3dLabels: false,
    autoRotate: false,
    defaultGeminiModel: 'gemini-2.5-flash',
    orchestratorUrl: ''
  };

  const feedItems = [
    { icon: '↗', tone: 'purple', agent: 'DIR-01', msg: 'Enruta orden central hacia Piso 04 (Web Factory) y Piso 05 (Media Factory).', time: 'AHORA' },
    { icon: '✦', tone: '', agent: 'WEB-DIR-01', msg: 'Prepara arquitectura de sitio web en rama aislada (Piso 04).', time: '00:12' },
    { icon: '◈', tone: 'purple', agent: 'MEDIA-DIR-01', msg: 'Coordina lote de contenido audiovisual (Piso 05 · 10 agentes).', time: '00:24' },
    { icon: '✓', tone: 'green', agent: 'AUD-01', msg: 'Contrasta entregable con criterios de marca RAI ORBIT 2.0.', time: '00:38' },
    { icon: '↔', tone: 'blue', agent: 'CORE-01', msg: 'Sincroniza telemetría de memoria y nodos con el Data Center.', time: '00:55' }
  ];

  const missionTasks = [
    { id: 'ORD-01', agent: 'DIR-01', title: 'Recibir objetivo central y deduplicar', status: 'DONE', gate: false, note: 'Contrato v1.0 · sin colisiones' },
    { id: 'ORD-02', agent: 'CORE-01', title: 'Asignar dependencias por piso', status: 'DONE', gate: false, note: 'Piso 04 + Piso 05 sincronizados' },
    { id: 'ORD-03', agent: 'WEB-DIR-01', title: 'Generar landing y componentes (Piso 04)', status: 'RUNNING', gate: false, note: 'Adaptador Web Factory (DEMO)' },
    { id: 'ORD-04', agent: 'MEDIA-DIR-01', title: 'Producir carrusel + reel (Piso 05)', status: 'RUNNING', gate: false, note: 'Adaptador Media Factory (DEMO)' },
    { id: 'ORD-05', agent: 'AUD-01', title: 'Auditoría técnica y de marca', status: 'PENDING', gate: false, note: 'Verifica paleta y claims' },
    { id: 'ORD-06', agent: 'MEDIA-QA-04', title: 'Compuerta de aprobación humana', status: 'WAITING', gate: true, note: 'Requiere firma de Reiner antes de publicar' }
  ];

  const governanceCards = [
    { level: 'L0 · Servicio Determinista', title: 'Núcleo sin autonomía externa', desc: 'CORE-01..04 ejecutan reglas deterministas, deduplicación y trazabilidad en el Data Center.', badge: 'ACTIVO EN DISEÑO' },
    { level: 'L1 · Lectura & Borradores', title: 'Operación segura por defecto', desc: 'Los agentes producen borradores en su propia carpeta raíz sin alterar sistemas externos.', badge: 'POR DEFECTO' },
    { level: 'L2 · Propuesta con Compuerta', title: 'Aprobación humana obligatoria', desc: 'Ningún envío externo, cambio de precio, despliegue o escritura en CRM ocurre sin confirmación.', badge: 'COMPUERTA ACTIVA' },
    { level: 'L3 / L4 · Aislamiento CRM', title: 'Contratos por servicio', desc: 'El CRM comercial opera separado de las oficinas internas RAI y consume solo servicios autorizados.', badge: 'PROTEGIDO' }
  ];

  const COLLAB_CHATS = [
    {
      from: 'DEV-02', to: 'DEV-01', dept: 'DEV', mode: 'PROYECTO',
      msg: 'Propongo cachear respuestas del Router CORE-02 para reducir latencia en 40% en la torre.',
      proposalTitle: 'Implementar caché de respuestas en Router CORE-02', target: 'DIR-01'
    },
    {
      from: 'WEB-FE-03', to: 'WEB-DIR-01', dept: 'WEB', mode: 'PROYECTO',
      msg: 'Sugiero añadir vista previa móvil automática antes de cada entrega de Web Factory.',
      proposalTitle: 'Agregar QA móvil automático en RAI Web Factory', target: 'WEB-DIR-01'
    },
    {
      from: 'MEDIA-SCR-02', to: 'MEDIA-DIR-01', dept: 'MEDIA', mode: 'IDEA INNOVADORA',
      msg: 'Idea para Reiner: convertir cada caso de éxito del CRM en un reel + carrusel 4:5 automáticamente.',
      proposalTitle: 'Pipeline automático Caso de Éxito -> Reel + Carrusel', target: 'MEDIA-DIR-01'
    },
    {
      from: 'MKT-02', to: 'VEN-01', dept: 'MKT', mode: 'IDEA INNOVADORA',
      msg: 'Idea para Reiner: seguimiento inteligente a prospectos que piden precio pero no agendan en 48h.',
      proposalTitle: 'Secuencia de seguimiento 48h con aprobación humana', target: 'DIR-01'
    },
    {
      from: 'ANA-03', to: 'CORE-01', dept: 'ANA', mode: 'IDEA INNOVADORA',
      msg: 'Idea: alertar en tiempo real cuando una suscripción IA rinda menos que su costo equivalente por API.',
      proposalTitle: 'Alerta de rentabilidad Suscripción vs API', target: 'DIR-01'
    }
  ];

  const TOKEN_BUDGETS = [
    { provider: 'Claude (Pro / Max)', subCost: '€200 / mes', apiEquiv: '$554 / mes', verdict: 'RENTABLE (2.7x ahorro)', tone: 'green', area: 'Desarrollo, Cerebro & Estrategia' },
    { provider: 'Codex / OpenAI', subCost: '€20 / mes', apiEquiv: '$4.57 / mes', verdict: 'REVISAR → PASAR A API', tone: 'orange', area: 'Automatizaciones puntuales' },
    { provider: 'Gemini (Google AI)', subCost: 'Integrado', apiEquiv: '$18.40 / mes', verdict: 'ÓPTIMO EN LOCAL-EXT', tone: 'blue', area: 'Research, Síntesis & Media' },
    { provider: 'Desglose por Área', subCost: '42% Contenido · 28% Ventas', apiEquiv: '18% Web/Dev · 12% Cerebro', verdict: 'FOCO CEO: VENTAS & MEDIA', tone: 'purple', area: 'Datos DEMO ilustrativos' }
  ];

  return { DEPTS, FLOOR_META, GEMINI_MODELS, agents, FACTORIES_DEFAULT, SETTINGS_DEFAULT, feedItems, missionTasks, governanceCards, COLLAB_CHATS, TOKEN_BUDGETS };
})();
