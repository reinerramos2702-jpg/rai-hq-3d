/* ==========================================================================
   RAI HQ V20 · Domain Data (DEMO)
   ========================================================================== */

window.RAI_DATA = (() => {
  'use strict';

  const DEPTS = {
    MKT: { name: 'Marketing', color: '#d65bf0', floor: 2, col: 0, zone: 'Estrategia y contenido' },
    DIR: { name: 'Dirección', color: '#e0bb69', floor: 4, col: 0, zone: 'Gobierno y coordinación' },
    DEV: { name: 'Desarrollo', color: '#67aef2', floor: 3, col: 0, zone: 'Ingeniería de software' },
    VEN: { name: 'Ventas', color: '#8d84ef', floor: 2, col: 2, zone: 'Comercial y oportunidades' },
    CORE: { name: 'Núcleo IA', color: '#a28be5', floor: 4, col: 1, zone: 'Orquestación y memoria' },
    AUD: { name: 'Auditoría', color: '#61c99c', floor: 4, col: 2, zone: 'Calidad y riesgos' },
    SUP: { name: 'Soporte', color: '#efa36b', floor: 1, col: 2, zone: 'Atención y servicio' },
    REC: { name: 'Recepción', color: '#b6a9d5', floor: 1, col: 0, zone: 'Entrada y clasificación' },
    ANA: { name: 'Analítica', color: '#64cfca', floor: 3, col: 2, zone: 'Datos y rentabilidad' }
  };

  const FLOOR_META = {
    4: { name: 'Dirección & Gobierno', sub: 'Estrategia · Orquestación · Calidad', count: 12, rooms: ['DIR', 'CORE', 'AUD'], caption: 'DIRECCIÓN · NÚCLEO IA · AUDITORÍA', color: '#d8b45c' },
    3: { name: 'Ingeniería & Datos', sub: 'Construcción · Medición · Inteligencia', count: 8, rooms: ['DEV', 'LAB', 'ANA'], caption: 'DESARROLLO · COLABORACIÓN · ANALÍTICA', color: '#76b7e7' },
    2: { name: 'Marketing & Comercial', sub: 'Adquisición · Contenido · Ventas', count: 8, rooms: ['MKT', 'STUDIO', 'VEN'], caption: 'MARKETING · ESTUDIO · VENTAS', color: '#b28bd7' },
    1: { name: 'Atención & Servicio', sub: 'Recepción · Experiencia · Soporte', count: 8, rooms: ['REC', 'LOUNGE', 'SUP'], caption: 'RECEPCIÓN · LOUNGE · SOPORTE', color: '#71c5b1' }
  };

  const RAW = [
    ['MKT-01', 'Director de Marketing', 'MKT', 'Define la estrategia, reparte trabajo y valida coherencia', 'Proponer, no publicar', 'L2'],
    ['MKT-02', 'Estratega Digital', 'MKT', 'Diseña audiencias, embudos y calendario', 'Lectura de datos autorizados', 'L1'],
    ['MKT-03', 'Copywriter', 'MKT', 'Produce copys para anuncios, web y mensajes', 'Borradores únicamente', 'L1'],
    ['MKT-04', 'Especialista en Publicidad', 'MKT', 'Estructura campañas, creativos y experimentos', 'Sin gasto ni publicación automática', 'L1'],
    ['DIR-01', 'Director de Operaciones', 'DIR', 'Recibe misiones y coordina departamentos', 'Orquesta; no elude permisos', 'L2'],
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
    ['ANA-04', 'Generador de Reportes', 'ANA', 'Compone informes ejecutivos', 'Informe para revisión', 'L1']
  ];

  const WALKERS = new Set(['MKT-02', 'DIR-02', 'DEV-04', 'VEN-04', 'CORE-01', 'AUD-02', 'SUP-01', 'REC-03', 'ANA-02']);
  const RUNNING = new Set(['MKT-03', 'DIR-01', 'DEV-02', 'CORE-01', 'AUD-01', 'ANA-02', 'REC-02']);
  const WAITING = new Set(['MKT-01', 'AUD-04']);

  const TASKS = {
    'CORE-01': 'Distribuir subtareas y revisar dependencias',
    'MKT-03': 'Redactar variantes de propuesta comercial',
    'DEV-02': 'Preparar componentes de la experiencia web',
    'AUD-01': 'Validar criterios de calidad y marca',
    'ANA-02': 'Consolidar métricas del CRM',
    'REC-02': 'Clasificar solicitudes entrantes',
    'DIR-01': 'Coordinar la misión entre departamentos',
    'MKT-01': 'Esperando aprobación humana de estrategia',
    'AUD-04': 'Revisión de riesgos y permisos'
  };

  const MODEL_BY_DEPT = {
    MKT: 'Casual_Hoodie', DIR: 'Suit', DEV: 'Worker', VEN: 'Casual_2',
    CORE: 'Suit', AUD: 'Worker', SUP: 'Worker', REC: 'Casual_2', ANA: 'Casual_Hoodie'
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
    skin: SKINS[i % SKINS.length],
    hair: HAIRS[i % HAIRS.length]
  }));

  const feedItems = [
    { icon: '↗', tone: 'purple', agent: 'CORE-01', msg: 'Distribuye dependencias entre equipos de trabajo.', time: 'AHORA' },
    { icon: '✦', tone: '', agent: 'MKT-03', msg: 'Prepara variantes de una propuesta comercial.', time: '00:18' },
    { icon: '✓', tone: 'green', agent: 'AUD-01', msg: 'Contrasta entregable con criterios de calidad.', time: '00:31' },
    { icon: '⌁', tone: 'blue', agent: 'DIR-02', msg: 'Recorre el área de coordinación del piso 04.', time: '00:46' },
    { icon: '↔', tone: '', agent: 'DEV-02', msg: 'Trabaja en componentes de interfaz V20.', time: '01:02' }
  ];

  const missionTasks = [
    { id: 'T01', agent: 'REC-02', title: 'Clasificar solicitud entrante', status: 'DONE', gate: false, note: 'Contexto inicial validado' },
    { id: 'T02', agent: 'DIR-01', title: 'Definir alcance y asignar equipos', status: 'DONE', gate: false, note: 'Plan entregado a CORE-01' },
    { id: 'T03', agent: 'CORE-01', title: 'Orquestar dependencias DAG', status: 'RUNNING', gate: false, note: '3 ramas en paralelo' },
    { id: 'T04', agent: 'MKT-03', title: 'Generar variantes de copy', status: 'RUNNING', gate: false, note: 'Solo borradores locales' },
    { id: 'T05', agent: 'DEV-02', title: 'Construir vista y componentes', status: 'RUNNING', gate: false, note: 'Rama aislada · sin merge' },
    { id: 'T06', agent: 'AUD-01', title: 'Auditoría de marca y calidad', status: 'PENDING', gate: false, note: 'Verifica criterios objetivos' },
    { id: 'T07', agent: 'AUD-04', title: 'Compuerta de aprobación humana', status: 'WAITING', gate: true, note: 'Requiere firma de Reiner antes de salida' }
  ];

  const governanceCards = [
    { level: 'L0 · Servicio Determinista', title: 'Núcleo sin autonomía externa', desc: 'CORE-01..04 ejecutan reglas deterministas, enrutamiento y trazabilidad. Nunca improvisan permisos.', badge: 'ACTIVO EN DISEÑO' },
    { level: 'L1 · Lectura & Borradores', title: 'Operación segura por defecto', desc: 'La mayoría de los 36 agentes solo leen fuentes autorizadas y producen borradores revisables.', badge: 'POR DEFECTO' },
    { level: 'L2 · Propuesta con Compuerta', title: 'Aprobación humana obligatoria', desc: 'Ningún envío externo, cambio de precio, despliegue o escritura en CRM ocurre sin confirmación.', badge: 'COMPUERTA ACTIVA' },
    { level: 'L3 / L4 · Bloqueado', title: 'Producción aislada', desc: 'La ejecución autónoma en producción permanece deshabilitada hasta superar pruebas en LOCAL y STAGING.', badge: 'BLOQUEADO' }
  ];

  return { DEPTS, FLOOR_META, agents, feedItems, missionTasks, governanceCards };
})();
