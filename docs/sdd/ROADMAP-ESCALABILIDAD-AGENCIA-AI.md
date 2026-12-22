# Roadmap y Registro de Escalabilidad — Edificio Empresarial RAI AGENCY

**Fecha:** 2026-12-22 · **Rama:** `feat-ui-v20-studio` · **Estado:** Activo (documento maestro de referencia para escala a Agencia de IA)

---

## 1. Línea base construida y verificada hoy
- **Identidad:** `Edificio Empresarial RAI AGENCY` con paleta oficial **RAI ORBIT 2.0** (`#10091B` Night, `#20132E` Navy, `#6A2BB7` Violet, `#AB75E5` Ultraviolet, `#DDAA53` Gold, `#335AD4` Cobalt, `#FFFDF8` Paper).
- **Interfaz y Motor 3D (`apps/web/`):**
  - Torre 3D de **5 pisos** + **ascensor panorámico** conectado al piso activo (`1–5`) + **RAI Data Center** anexo (12 racks, torre criogénica, doble puente aéreo, ventiladores y paquetes de fibra óptica).
  - **5 vistas funcionales:** Edificio 3D, Directorio (44 unidades), Fábricas & Centro de Mando, Gobernanza (`L0–L4`) y **Módulo de Configuraciones** (persistido en `localStorage`, exportable en JSON y con Laboratorio para registrar fábricas Piso 6+).
  - Optimizado para arrastre 360° sin lag (`isOrbiting`, geometrías/texturas cacheadas, `pixelRatio 1x` en modo rendimiento).
- **Contratos y Registro para escalar:**
  - `packages/contracts/factory-contract.json` (v1.0.0: fábricas, órdenes y reportes).
  - `packages/registry/factories.json` (Pisos 1–3 Empresa, Piso 4 `RAI Web Factory`, Piso 5 `RAI Media Factory`).
- **Despliegue:** Repositorio `reinerramos2702-jpg/rai-hq-3d` y vista pública en GitHub Pages (`gh-pages`).

---

## 2. Principios obligatorios para escalar a Agencia de IA
1. **Desacoplamiento por carpeta raíz:** cada fábrica conserva su propio código, agentes, memoria y entregables. El Edificio solo coordina por contratos (`factory_id`, `floor`, `director_id`, `interface_url`, `connection_status`).
2. **Una sola fuente de verdad:** la fábrica es dueña de su ejecución; el Edificio es dueño del registro de coordinación y trazabilidad.
3. **Deduplicación y compuertas humanas (`L0–L4`):** ninguna orden se ejecuta dos veces entre directores; ninguna salida externa (publicar, gastar, escribir en CRM o producción) ocurre sin aprobación humana.
4. **CRM separado:** el CRM comercial consume capacidades autorizadas por contrato, sin acceso directo a las oficinas privadas de RAI.
5. **Progresión segura de entornos:** `DEMO → LOCAL → STAGING → PRODUCCIÓN`.

---

## 3. Plan de ejecución por horizontes (para ahorrar tiempo y escalar sin reescribir)

### Horizonte A — Ahorita (Conexión Local Real)
1. Inspeccionar rutas reales de `RAI Web Factory` (Piso 4) y `RAI Media Factory` (Piso 5) sin mover archivos.
2. Levantar adaptador local HTTP/WebSocket por fábrica que responda `/health`, `/order` y `/report` según `factory-contract.json`.
3. Conectar la **Bandeja de Aprobaciones (Human Gate)** y el **Chat con Directores** (Central + Directo por piso).
4. Persistir órdenes, reportes y bitácoras en **IndexedDB / SQLite local** (salir de `localStorage` para historial largo).
5. Agregar **Importación de configuración JSON** en el Módulo de Configuraciones y **Kill Switch global por piso**.

### Horizonte B — Corto Plazo (Operación de Agencia 24/7)
1. **Presupuestos y topes por fábrica/proveedor** con alertas al 80% y corte automático al 100%.
2. **Visor de entregables integrado** (HTML, imágenes, carruseles, guiones) + **Comparador A/B** antes de aprobar.
3. **Programador de rutinas (Cron)** y **Plantillas rápidas de órdenes**.
4. **Auditoría exportable (CSV/PDF)** e **Inspector de memoria/contexto** por director.
5. **Auto-detección de puertos locales** y simulador de fallos/desconexiones.

### Horizonte C — Escala Comercial (Agencia AI Multi-Empresa)
1. **Modo Multi-Empresa (Tenant Switcher)** y **Modo Presentación Comercial** (sin etiquetas `DEMO`).
2. **Clonador de Plantillas de Fábrica (Piso 6+)** en 3 pasos.
3. **Sistema de Roles y Permisos (RBAC)** para Dueño, Directores y Clientes CRM.
4. **Despliegue en Cloudflare Workers/Pages + Supabase** con contratos autenticados.
5. **Suite E2E (Playwright) y unitaria (Vitest)** sobre contratos, ascensor y flujos críticos.

---

## 4. Backlog completo registrado (80 propuestas)

### A. 20 Funciones Nuevas
1. Chat en vivo con Directores (Central y por piso).
2. Bandeja de Aprobaciones (Human Gate Inbox).
3. Kill Switch Global por Piso o Fábrica.
4. Adaptador HTTP/WebSocket local por fábrica.
5. Visor de Entregables Integrado (web, imagen, video, guion).
6. Replay Temporal de Misiones.
7. Gestor de Presupuestos por Fábrica (USD/tokens).
8. Modo Multi-Empresa (Tenant Switcher).
9. Clonador de Plantillas de Fábrica (Piso 6+).
10. Programador de Rutinas (Cron Visual).
11. Inspector de Memoria / Contexto por Director.
12. Notificaciones Push / WhatsApp / Telegram para aprobaciones.
13. Comparador A/B de Propuestas.
14. Simulador de Fallos & Desconexiones.
15. Registro de Auditoría Exportable (CSV/PDF).
16. Modo Presentación Comercial.
17. Asignación Drag & Drop de Tareas sobre pisos.
18. Monitor de Salud del Data Center en vivo.
19. Sistema de Roles y Permisos (RBAC).
20. Sincronización bidireccional con Obsidian.

### B. 20 Mejoras Visuales
1. Mapas PBR de normal/rugosidad en concreto, madera y acero.
2. Iluminación volumétrica sutil en el Prisma RAI y entrada.
3. Reflejos en tiempo real en los espejos de agua.
4. Hologramas 3D específicos por fábrica (Piso 4 Web / Piso 5 Media).
5. Pantallas de monitores animadas con shaders.
6. Avatares diferenciados por rango (Directores vs Especialistas).
7. Bloom selectivo (`UnrealBloomPass`) para LEDs y prisma.
8. Indicador luminoso de piso activo en el hueco del ascensor.
9. Animación de puertas del ascensor al llegar al piso.
10. Clima dinámico opcional (lluvia nocturna / estrellas).
11. Etiquetas 3D vectoriales (`CSS2DRenderer`) sin pixelado.
12. Líneas de flujo HQ ↔ Data Center proporcionales a carga real.
13. Pasillo caliente/frío diferenciado dentro del Data Center.
14. Mobiliario variado (pizarras de vidrio, estudio con aros de luz, cafetería).
15. Vuelo de cámara cinematográfico en arco entre pisos.
16. Resaltado por contorno (`OutlinePass`) en hover sobre agentes/edificios.
17. Tema Claro Editorial ("Cream & Paper") desde Configuraciones.
18. Pulso sutil en tarjetas de piso cuando ejecutan tareas.
19. Logo RAI 3D extruido en relieve dorado.
20. Minimap 2D ortogonal por piso.

### C. 20 Mejoras en Funciones
1. Deduplicación inteligente por hash de objetivo.
2. Validación estricta contra `factory-contract.json`.
3. Reintentos con *exponential backoff* ante desconexiones.
4. Persistencia en IndexedDB para historial largo.
5. Búsqueda difusa en `Ctrl+K` por capacidades/habilidades.
6. Filtrado combinado multi-criterio (Piso + Estado + Nivel `L0–L4`).
7. Sincronización entre pestañas (`BroadcastChannel`).
8. Auto-detección de puertos locales (`5182`, `5183`, etc.).
9. Cálculo de ruta crítica en el DAG.
10. Estimador automático de tiempo y costo antes de enviar orden.
11. Historial de versiones por entregable (`v1`, `v2`, `final`).
12. Pausa selectiva por fábrica sin detener la torre.
13. Importación de configuración JSON.
14. Validación de rutas relativas locales entre equipos.
15. Archivo automático de eventos antiguos (>5,000).
16. Plantillas rápidas de órdenes recurrentes.
17. Etiquetas de prioridad y bloqueo (`URGENTE`, `BLOQUEADA`, `ESPERANDO_FIRMA`).
18. Indicador de carga de trabajo por agente.
19. Web Worker para contratos y búsqueda sin bloquear UI.
20. Pruebas automatizadas Playwright + Vitest sobre contratos.

### D. 20 Mejoras en Interfaz Intuitiva
1. Tour guiado interactivo de 60 segundos.
2. Tooltips contextuales con atajos de teclado.
3. Drawer lateral de Chat Directo sin tapar el 3D.
4. Breadcrumbs clicables entre torre, piso y fábrica.
5. Vista "Split Screen" (3D + Centro de Mando) en `>1440px`.
6. Botón "Enfocar Data Center" directo en la barra del 3D.
7. Indicador grande de piso en el HUD al mover el ascensor.
8. Menú contextual (clic derecho) sobre agentes 3D.
9. Badges numéricos en el rail izquierdo con aprobaciones pendientes.
10. Estados vacíos accionables ("Limpiar filtros").
11. Confirmación visual con check verde al guardar configuración.
12. Gestos táctiles verticales en el selector de ascensor móvil.
13. Modo "Solo lectura / Kiosco" para pantallas de oficina.
14. Borde del Inspector tintado con el color del piso activo.
15. Atajo `/` para abrir búsqueda además de `Ctrl+K`.
16. Sección "Recientes" en `Ctrl+K`.
17. Etiqueta explícita `DEMO` vs `REAL` en cada métrica y fábrica.
18. Botón "Copiar JSON de orden" en cada tarjeta del Centro de Mando.
19. Agrupación colapsable por piso en el Directorio.
20. Modo Alto Contraste y escala de fuente en Configuraciones.
