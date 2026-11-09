# Plan de interfaz — Radar Laboral

## Registro de cumplimiento

Problem: la interfaz MVP ya renderiza, pero mezclaba jerarquías entre rutas, repetía acciones en resultados, exponía estados de fixture como si fueran métricas operativas y dejaba controles sin comportamiento.

Requested outcome: una home casi estática, minimalista y de una sola página para revisar oportunidades procesadas por agentes, con buscador, filtros, tags y cards flotantes; las rutas secundarias quedan como soporte honesto para detalle, fuentes, ejecuciones y preferencias.

Task class: SURFACE_REDESIGN
Skill entrypoint read: COMPLETE
Router traversal: COMPLETE
Coverage strategy: MIXED — auditoría delegada + revisión de fuente + QA renderizada
Compact preflight: PASS
Deep core required: YES
Deep core: PASS (la revisión amplia de shell, estados, redundancia, procedencia, rutas y responsive es necesaria)
Case packs: cross-page layout, shell/brand, component harmony, focus/tab ownership, placement/redundancy, mode/provenance, interface language, controls, state source, search/data display, forms/validation, viewport/contrast, shared ownership, validation/regressions, visual direction
Route closure: COMPLETE — home principal y rutas secundarias revisadas con evidencia renderizada
Delegated audit: REDUCED — las auditorías amplias de Kierkegaard y Carson fueron cerradas por el entorno sin informe utilizable. Una instancia fresca de revisión de fuente sí entregó hallazgos y se integró; la evidencia visual/runtime permanece bajo responsabilidad del agente principal.
Unread required sources: NONE for the governing skills; no claim of delegated pack closure

## Evidencia y decisiones

- Producto: Radar Laboral reduce el tiempo entre detectar una oferta y decidir si merece investigación.
- Estilo derivado: “señal editorial”. Azul tinta para estructura, verde petróleo para acciones y estados positivos, arena para novedades, reglas finas y geometría contenida. El radar aparece como un único gesto visual en la marca/hero; no se agrega glassmorphism, gradientes ni tarjetas idénticas por defecto.
- Frame canónico: sidebar de escritorio + barra superior de página + contenido con `max-width` y gutter compartidos. En móvil, navegación compacta bajo la barra superior.
- Patrón principal: resultados como una fila/tarjeta con un único enlace primario al detalle; las acciones independientes (guardar) tienen su propio nombre accesible y no compiten con la navegación.
- Estado de búsqueda: búsqueda, fuente, orden y vista guardados son estado derivado del componente; la persistencia local de guardados se identifica como preferencia del navegador, no como persistencia de Supabase.
- Alcance visual: la home es el producto principal; el contenido se presenta como un tablero de lectura con un único hero, métricas compactas, cards flotantes, búsqueda y filtros/tag chips. No se agrega complejidad de workflow al frontend porque la ingesta y el procesamiento quedan a cargo de agentes.
- Procedencia/modo: `demo` se muestra como aviso explícito del snapshot local procesado por agentes; `fallback` se reserva para una caída de Supabase; ninguno se presenta como actividad real de producción.
- Estado ausente: el historial real de `source_runs` no se inventa; en modo demo se muestra únicamente el snapshot local y sus métricas, mientras que el historial operativo queda pendiente de persistencia.
- Validación requerida: lint, typecheck, tests, build, servidor local, smoke de búsqueda/filtro y capturas de home. El viewport exacto solicitado es 1366×768; también se inspecciona 390×844. Las rutas secundarias se comprueban como soporte sin desplazar el foco de la home.

## Auditoría fresca integrada

- Origen de datos: proveedores y ejecuciones consumen el resultado real de `getJobsWithOrigin`, no infieren conexión solo por variables de entorno.
- Integridad externa: `mapRow` valida el contrato completo con Zod y descarta filas cuya URL externa no cumple el esquema.
- Ownership de resultado: el explorador conserva un solo enlace primario al detalle por oferta; guardar es la única acción independiente.
- Copy de conectores: “Disponible para el colector local” evita prometer una búsqueda iniciada desde esta vista.
- Demo operativo: la fuente canónica de datos demo es `data/demo/jobs.json`; `npm run demo:ingest` es el único camino de importación, con validación Zod, descarte de inválidos y deduplicación.
- Ownership de carga: `/runs#demo` explica el último snapshot, cantidad de ofertas/fuentes, fecha del lote y el comando de ingestión; la home solo consume y filtra ese resultado.
- Responsive: la navegación móvil se revisa con seis destinos a 390px; se mantiene legible y con focus visible.

## Gate de implementación

READY con QA:VISUAL REQUIRED y QA:SMOKE REQUIRED. No hay una decisión de producto bloqueante: el alcance se limita al frontend y a persistencia local honesta para las interacciones que todavía no tienen backend.

## Revisión

Reabrir los packs de estados, ownership y layout después de cada cambio material o captura si aparecen solapamientos, acciones duplicadas, claims no derivados o diferencias de frame entre rutas.
