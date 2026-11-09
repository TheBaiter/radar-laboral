# Memoria operativa

## Fuente de instrucciones

`D:\Programas\radar-laboral\AGENTS.md` es el archivo canónico que Codex debe leer siempre. Esta carpeta conserva la memoria operativa y la evidencia que complementan esas reglas:

- `Agent/README.md`: decisiones, validaciones, errores y prevención.
- `Agent/ui-plan.md`: alcance visual, ownership de estados y evidencia de QA.
- `data/demo/jobs.json`: snapshot local validado para el modo demo.

Las skills obligatorias están registradas en `AGENTS.md`; para frontend se debe activar especialmente `$intensive-ui-questioning` y cumplir su router/preflight antes de implementar o aprobar cambios visibles.

## Objetivo

Radar Laboral es una herramienta privada para encontrar oportunidades de desarrollo de software, normalizarlas, deduplicarlas y revisarlas en una interfaz Next.js.

## Decisiones

- Next.js 16 App Router, TypeScript estricto y Tailwind 4 por el scaffold oficial.
- Supabase se integra solo desde servidor/procesos; la service role key nunca llega al navegador.
- Remotive, Jobicy y Remote OK tienen conectores independientes con validación Zod.
- Apify está reservado como extensión futura y permanece deshabilitado.
- El modo demo es explícito por defecto (`RADAR_DATA_MODE=demo`) y lee `data/demo/jobs.json`; los registros se marcan como demo, no como ofertas reales.
- Los agentes pueden importar lotes procesados con `npm run demo:ingest -- ruta/al/lote.json`; el contrato se valida con Zod y se deduplica antes de reemplazar el snapshot local.

## Validaciones

- `npm run lint`: pasó sin errores.
- `npm run typecheck`: pasó sin errores.
- `npm test`: pasó, 3 archivos y 7 tests.
- `npm run build`: pasó con Next.js 16.4.6; el detalle dinámico quedó como Partial Prerender.
- `npm run collect`: consulta real de los 3 conectores; 62 ofertas recibidas, 62 únicas, 0 persistidas por falta de `SUPABASE_SERVICE_ROLE_KEY`.
- Histórico de QA 2026-11-09: la primera pasada del dashboard cargó en el navegador integrado y mostró aviso demo, métricas, filtros y enlaces; el control inicial expuso 668×572 y no permitió completar el viewport exacto por una política de URL.
- Validación de frontend ampliada 2026-11-09: lint, typecheck, tests (3 archivos/7 tests), build y QA visual final pasaron después de normalizar shell móvil, aviso de procedencia, frame compartido y tablero principal.
- QA visual final 2026-11-09: home casi estática validada con capturas a 1366×768 y 390×844; se revisaron aviso de modo demo, buscador, filtros `Todas/Nuevas/Remotas`, tags, métricas y cards flotantes. Smoke: buscar `React` devuelve 2 ofertas y activar `Nuevas` deja 1 resultado.
- Supabase CLI y Vercel CLI no estaban instalados; no afirmar migración Supabase ejecutada ni persistencia real.
- Modo demo 2026-11-09: `npm run demo:validate` confirma el snapshot local y `npm test` cubre carga del dataset, contrato mínimo de agente y rechazo de URL inválida.
- QA demo final 2026-11-09: capturas a 1366×768 de home y `/runs#demo`, 390×844 de home; se comprobó que el aviso, el estado `Demo`, el resumen del lote y el comando de ingestión son visibles, sin errores de consola.
- Smoke runtime 2026-11-09: `/api/health` respondió `ok: true` con `dataOrigin: demo`; `/api/jobs?q=React` devolvió 2 ofertas (`Senior Full Stack Engineer`, `React Product Engineer`).

## Errores y prevención

### 2026-11-09 — incompatibilidad al instalar Vitest

- Fallo: `npm install -D vitest tsx` rechazó dependencias porque el scaffold declaraba `@types/node` `^20` y Vitest actual requería `^22` o `>=24`.
- Causa: se instaló Vitest sin revisar primero el rango de types del scaffold y la versión activa de Node.
- Corrección: actualizar `@types/node` a `^24` y repetir la instalación.
- Prevención: revisar peers de paquetes de tooling antes de fijar versiones; ejecutar typecheck inmediatamente después.

### 2026-11-09 — prerender del detalle dinámico

- Fallo: el primer `npm run build` falló al prerenderizar `/jobs/[id]` porque `params` y la consulta de datos eran runtime data con Cache Components.
- Causa: el contenido dinámico estaba directamente en la página sin una frontera de streaming.
- Corrección: la página quedó como shell síncrono y mueve `params`/consulta al componente servidor `JobDetail` dentro de `Suspense`.
- Prevención: en Next.js 16 con Cache Components, envolver parámetros y lecturas no cacheadas en `Suspense`, o moverlas a una función `use cache` cuando corresponda.

### 2026-11-09 — primer intento de scaffold con carpeta inexistente

- Fallo: `create-next-app` no pudo iniciar porque `D:\Programas\radar-laboral` aún no existía.
- Causa: se usó como `workdir` sin crear el directorio.
- Corrección: crear explícitamente la carpeta y relanzar el scaffold.
- Prevención: comprobar `Test-Path` y crear el destino antes de usarlo como directorio de proceso.

### 2026-11-09 — valor dinámico durante el prerender de Next 16

- Fallo: `npm run build` falló al prerenderizar `/_not-found` porque `PageTopbar` ejecutaba `new Date()` durante la generación estática.
- Causa: Next.js 16 con Cache Components rechaza valores de tiempo no estables en una ruta prerenderizada.
- Corrección: se eliminó la fecha decorativa del topbar y se dejó el contexto estable `Sesión local`.
- Prevención: no usar `Date`, `Math.random` ni valores de entorno dinámicos en componentes compartidos estáticos; si el dato es funcional, moverlo a una frontera dinámica o cliente y validarlo con build.

### 2026-11-09 — `searchParams` leído fuera de Suspense en Next 16

- Fallo: el servidor de desarrollo mostró el warning de Next.js sobre datos de URL usados durante el prerender de `/jobs`.
- Causa: la página esperaba `searchParams` directamente en el componente raíz, sin una frontera de streaming.
- Corrección: `/jobs` ahora deja el shell estable en la página raíz y mueve `searchParams` y la consulta al contenido async dentro de `Suspense`.
- Prevención: en Next.js 16, tratar `searchParams`, `params`, cookies y headers como datos dinámicos y encerrarlos en `Suspense` cuando la ruta use Cache Components.

### 2026-11-09 — ruta inicial incorrecta para una skill

- Fallo: la primera lectura buscó `C:\Users\lucia\.agents\skills\intensive-ui-questioning\SKILL.md`, pero la skill disponible estaba bajo `.codex\skills`.
- Causa: se confundió la raíz `r0` con la raíz `r1` del catálogo de skills.
- Corrección: se resolvió la ruta desde el catálogo disponible y se leyó la skill completa.
- Prevención: verificar la raíz asignada antes de abrir una skill y registrar el estado `BLOCKED` solo si la ruta corregida tampoco existe.

### 2026-11-09 — auditoría delegada sin informe utilizable

- Fallo: dos instancias de auditoría fueron cerradas por el entorno sin devolver los informes por pack solicitados.
- Causa: el ciclo delegado terminó en estado `shutdown` antes de persistir la salida.
- Corrección: no se declaró cobertura delegada; se completó revisión secuencial propia de las fuentes activas y se acotaron las afirmaciones de QA a evidencia realmente obtenida.
- Prevención: persistir la recepción de cada auditoría antes de cerrarla y tratar la ausencia de salida como cobertura reducida, no como aprobación.

### 2026-11-09 — parche compuesto con operaciones solapadas

- Fallo: un `apply_patch` que borraba y recreaba `src/lib/jobs/fixtures.ts` en la misma operación fue rechazado por el aplicador.
- Causa: el parche contenía dos operaciones sobre el mismo path.
- Corrección: separar el borrado y la creación en operaciones trazables; no se perdió código.
- Prevención: no combinar `Delete File` y `Add File` para el mismo archivo en un único parche.

### 2026-11-09 — handle de viewport inválido durante QA

- Fallo: la primera captura intentó usar un objeto de viewport que no exponía `set()` en la sesión de navegador actual.
- Causa: se reutilizó un handle de una sesión anterior después de que el tab fuera liberado.
- Corrección: leer la documentación de la capability, obtener el handle actual y crear un tab fresco antes de capturar.
- Prevención: tratar tabs y capabilities como recursos de sesión; reobtenerlos después de un cierre o cambio de turno.

### 2026-11-09 — escape duplicado en una ruta Windows de documentación

- Fallo: una actualización de la memoria escribió separadores `\\` duplicados en la ruta canónica de `AGENTS.md`.
- Causa: el texto fue escapado dos veces dentro del parche JavaScript.
- Corrección: se reemplazó por la ruta literal `D:\\Programas\\radar-laboral\\AGENTS.md` y se verificó con `rg`.
- Prevención: comprobar las rutas Windows renderizadas después de editar documentación desde una cadena escapada.
