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

## Arquitectura actual

- `src/app`: rutas App Router, dashboard, explorador, detalle, proveedores, ejecuciones y configuración.
- `src/components`: shell y componentes interactivos de interfaz.
- `src/lib/jobs`: contrato, fixtures identificados, normalización y repositorio Supabase.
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
