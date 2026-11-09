# AGENTS.md — Radar Laboral

## Reglas operativas

- Leer este archivo y `/Agent` antes de cada sesión de trabajo importante.
- Mantener Next.js App Router, TypeScript estricto, React y Tailwind.
- No usar Apify: el conector futuro debe permanecer deshabilitado, sin token ni llamadas.
- No commitear secretos, `.env.local`, currículums privados ni datos personales.
- Las fuentes externas se validan con Zod, se normalizan y se deduplican antes de persistir.
- Un proveedor fallido no debe frenar a los demás; los límites y respuestas 429 se deben respetar.
- Usar `apply_patch` para editar archivos y mantener cambios pequeños y trazables.
- Antes de entregar: leer `/Agent`, revisar diff, ejecutar lint, typecheck, tests y build; si se toca UI, abrirla y validar visualmente a 1366×768.

## Cadena de contexto obligatoria

Este archivo es la fuente canónica de instrucciones para Codex y los subagentes del repositorio. La carpeta `/Agent` contiene la memoria y la evidencia, no reemplaza estas reglas.

1. Leer `AGENTS.md` al comenzar una tarea importante.
2. Leer `Agent/README.md` antes de inspeccionar, modificar o entregar código.
3. Leer `Agent/ui-plan.md` cuando la tarea toque UI, UX, accesibilidad, responsive, copy o QA visual.
4. Consultar la sección `Errores y prevención` de `Agent/README.md` antes de repetir una solución.
5. Registrar en `Agent/README.md` cada error operativo o técnico relevante, junto con su causa, corrección y prevención.
6. Actualizar `Agent/ui-plan.md` si cambia el alcance, el dueño de un estado o la evidencia visual requerida.

## Skills obligatorias y permanentes

Estas skills forman parte del protocolo del proyecto. No se deben omitir por familiaridad o por haberlas usado en una sesión anterior:

- `$intensive-ui-questioning` — obligatoria para cualquier cambio o revisión visible/perceptible de frontend. Leer completamente `C:\Users\lucia\.codex\skills\intensive-ui-questioning\SKILL.md`, ejecutar su preflight/router y activar los packs que correspondan.
- `$frontend-design` — usar cuando se cree o rediseñe una superficie visual. Leer `C:\Users\lucia\.agents\skills\frontend-design\SKILL.md` antes de decidir estilo, layout, tipografía o copy visual.
- `$vercel:verification` — usar para validar flujos completos, servidor, API, datos, entorno y respuesta renderizada. Leer `C:\Users\lucia\.codex\plugins\cache\openai-curated-remote\vercel\0.54.1\skills\verification\SKILL.md`.
- `$vercel:react-best-practices` — usar al crear o revisar múltiples archivos TSX/React. Leer `C:\Users\lucia\.codex\plugins\cache\openai-curated-remote\vercel\0.54.1\skills\react-best-practices\SKILL.md`.

Cuando una skill activa no pueda leerse, marcar el trabajo como `PARTIAL` o `BLOCKED`; no reconstruir sus reglas de memoria. Cuando se usen subagentes, asignarles un alcance disjunto, indicarles las skills y exigir evidencia concreta en su informe.

## Regla de depuración

Cada flujo funcional debe poder inspeccionarse por capas: entrada/UI, request, handler/API, fuente de datos, validación/normalización, respuesta y render. Preferir comandos reproducibles (`npm run demo:validate`, `npm run demo:ingest`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`) y registrar las salidas relevantes en `/Agent`.

## Arquitectura actual

- `src/app`: rutas App Router, dashboard, explorador, detalle, proveedores, ejecuciones y configuración.
- `src/components`: shell y componentes interactivos de interfaz.
- `src/lib/jobs`: contrato, snapshot demo validado, normalización y repositorio Supabase.
- `src/lib/connectors`: contrato Zod y conectores Remotive, Jobicy y Remote OK.
- `supabase/migrations`: esquema SQL versionado.
- `scripts/collect.ts`: ejecución manual aislada; todavía no persiste hasta configurar Supabase.

## Estado honesto

La interfaz funciona en modo demo local por defecto (`RADAR_DATA_MODE=demo`) y cambia a Supabase solo cuando el modo se declara explícitamente. La migración está lista para ejecutarse con Supabase CLI/Docker; esos comandos deben registrarse con su resultado real. No afirmar que hay ofertas reales almacenadas si no se ejecutó la persistencia.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
