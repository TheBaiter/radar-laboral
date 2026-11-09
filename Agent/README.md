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

- Pendiente ejecutar tras la implementación: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Pendiente inspección visual del servidor a 1366×768.
- Pendiente probar `npm run collect` con fuentes públicas y registrar resultados; con Supabase sin configurar solo debe reportar el conteo y no persistir.
- Supabase CLI/Vercel CLI no estaban instalados al iniciar; no afirmar migración ni persistencia ejecutadas.

## Errores y prevención

### 2026-11-09 — incompatibilidad al instalar Vitest

- Fallo: `npm install -D vitest tsx` rechazó dependencias porque el scaffold declaraba `@types/node` `^20` y Vitest actual requería `^22` o `>=24`.
- Causa: se instaló Vitest sin revisar primero el rango de types del scaffold y la versión activa de Node.
- Corrección: actualizar `@types/node` a `^24` y repetir la instalación.
- Prevención: revisar peers de paquetes de tooling antes de fijar versiones; ejecutar typecheck inmediatamente después.

### 2026-11-09 — primer intento de scaffold con carpeta inexistente

- Fallo: `create-next-app` no pudo iniciar porque `D:\Programas\radar-laboral` aún no existía.
- Causa: se usó como `workdir` sin crear el directorio.
- Corrección: crear explícitamente la carpeta y relanzar el scaffold.
- Prevención: comprobar `Test-Path` y crear el destino antes de usarlo como directorio de proceso.
