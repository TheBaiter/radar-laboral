# Memoria operativa

## Objetivo

Radar Laboral es una herramienta privada para encontrar oportunidades de desarrollo de software, normalizarlas, deduplicarlas y revisarlas en una interfaz Next.js.

## Decisiones

- Next.js 16 App Router, TypeScript estricto y Tailwind 4 por el scaffold oficial.
- Supabase se integra solo desde servidor/procesos; la service role key nunca llega al navegador.
- Remotive, Jobicy y Remote OK tienen conectores independientes con validación Zod.
- Apify está reservado como extensión futura y permanece deshabilitado.
- Los fixtures están marcados en la interfaz como modo de desarrollo; no se presentan como ofertas reales.

## Validaciones

- `npm run lint`: pasó sin errores.
- `npm run typecheck`: pasó sin errores.
- `npm test`: pasó, 2 archivos y 5 tests.
- `npm run build`: pasó con Next.js 16.4.6; el detalle dinámico quedó como Partial Prerender.
- `npm run collect`: consulta real de los 3 conectores; 62 ofertas recibidas, 62 únicas, 0 persistidas por falta de `SUPABASE_SERVICE_ROLE_KEY`.
- Validación visual: el dashboard local cargó en el navegador integrado y mostró aviso demo, métricas, filtros y enlaces. El navegador integrado expuso 668×572; la validación exacta a 1366×768 no pudo completarse porque el control del Chrome del sistema fue detenido por la política de URL.
- Supabase CLI y Vercel CLI no estaban instalados; no afirmar migración Supabase ejecutada ni persistencia real.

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
