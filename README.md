# Radar Laboral

> This `README.md` is aimed at human developers. If you are an LLM, read `Agent/README.md` before acting in this repo and load only task-relevant documents listed there.

MVP privado y local para **recopilar, guardar en Supabase y mostrar** ofertas de desarrollo de software en Argentina, LATAM y remoto internacional. No incluye CV, evaluación personalizada por IA, envíos de postulaciones, cuentas, cron ni despliegue público.

## Qué hay implementado

- Next.js App Router + TypeScript estricto + Tailwind CSS.
- Dashboard, explorador con búsqueda y filtros, detalle de oferta, proveedores, ejecuciones y configuración.
- Home con buscador, filtros básicos, etiquetas y tarjetas para revisar ofertas recopiladas. No calcula compatibilidad con CV.
- Modo demo explícito por defecto con snapshot versionado en `data/demo/jobs.json` e importador validado para lotes procesados por agentes.
- Husky ejecuta lint, typecheck y tests en commit; cobertura, build y validación demo en push. Los casos están documentados en `test_case.md`.
- Contrato Zod y normalización común para conectores.
- Conectores públicos preparados para Remotive, Jobicy, Remote OK, Himalayas (Argentina) y Get on Board (programación). Las nuevas fuentes requieren validación HTTP real en el entorno local.
- Deduplicación por proveedor/ID externo y URL canónica.
- Migración Supabase con `sources`, `source_runs`, `jobs`, `job_sources`, `job_raw_data`, `companies`, `search_profiles`, `saved_jobs` y `applications`.
- Ruta principal de datos: `npm run collect` manual → validación/deduplicación → Supabase → Next.js. El staging y `agent:ingest` heredados son compatibilidad técnica, no un flujo obligatorio de IA.
- `npm run collect` ejecuta los conectores en paralelo y, cuando existe una configuración Supabase válida, intenta persistir ofertas y procedencias en `jobs` y `job_sources`. La idempotencia multi-fuente debe validarse con PostgreSQL real.
- El agente utiliza APIs públicas y herramientas autorizadas al recibir un pedido de búsqueda. Apify permanece deshabilitado y no debe ejecutarse ni consumir créditos en esta etapa.
- Apify queda preparado pero deshabilitado por defecto. Cuando se habilita de forma explícita, el colector aplica allowlist de Actor, tope por ejecución y presupuesto acumulado; cada uso observado queda en un ledger local ignorado por Git y se resume en `/runs`.

## División de responsabilidades

**Radar Laboral solamente recopila y muestra anuncios de empleo.** El agente conversacional ChatGPT gestiona fuera del proyecto el CV, evaluación personalizada, selección y eventual postulación a una oferta cuando el usuario se lo pida y existan herramientas autorizadas.

El repositorio no integra Gmail/Drive ni tiene acceso automático a las conexiones de ChatGPT. Tampoco prepara adjuntos ni envía solicitudes. Para conversar con ChatGPT sobre una oferta del sitio, el usuario puede compartir su enlace original.


**Regla para cualquier agente que mantenga el repositorio:** declarar el responsable de cada issue antes de programar. Si la petición implica CV, información personal para una candidatura, análisis de compatibilidad con el CV, correo, formulario o seguimiento de una postulación, corresponde a ChatGPT y **no debe implementarse en Radar Laboral**. Revisar el contrato de `AGENTS.md` y la [issue #15](https://github.com/TheBaiter/radar-laboral/issues/15) para prevenir regresiones de alcance. Las publicaciones y vacantes de la web no son postulaciones enviadas.

## Inicio local

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Si no hay credenciales Supabase, la UI usa el modo demo local. Para datos privados reales, completar `.env.local` con una instancia Supabase local y cambiar `RADAR_DATA_MODE=supabase`.

## Modo demo de desarrollo

El modo demo evita llamadas externas y sirve para validar el recorrido `lote procesado → Zod → deduplicación → snapshot local → UI`. Está activo por defecto con `RADAR_DATA_MODE=demo`.

Para validar el snapshot actual:

```bash
npm run demo:validate
```

Para cargar un lote procesado por un agente en modo demo, usar un JSON con esta forma mínima:

```json
{
  "jobs": [
    {
      "externalId": "agent-001",
      "source": "greenhouse",
      "sourceLabel": "Greenhouse",
      "title": "Frontend Engineer",
      "company": "Example Co",
      "location": "Remote",
      "workMode": "Remoto",
      "url": "https://example.com/jobs/agent-001",
      "description": "Construcción de interfaces web.",
      "tags": ["React", "TypeScript"],
      "isNew": true
    }
  ]
}
```

```bash
npm run demo:ingest -- ruta/al/lote-procesado.json
npm run demo:validate
```

El importador completa valores opcionales, valida URLs y fechas con Zod, marca el lote como demo, deduplica por fuente/ID y reemplaza `data/demo/jobs.json`. En desarrollo se recarga la página; en producción se ejecuta un nuevo build.

## Recopilación manual

El recolector obtiene y valida ofertas, normaliza, deduplica y persiste cuando Supabase está configurado. Se ejecuta **solo a pedido**: no hay cron, monitor continuo ni IA de ranking en la aplicación.

```bash
npm run collect
npm run collect -- --query "Backend .NET" --limit 25
```

Para depurar o transportar un lote, se puede usar `--output data/agent-staging/run.json`; ese archivo no constituye una evaluación personal ni una postulación. El script `agent:ingest` queda como compatibilidad con lotes anteriores; no debe utilizarse como condición obligatoria para guardar ofertas obtenidas válidamente de un proveedor.

## Supabase local privado

Instalar Supabase CLI y Docker, iniciar el stack y aplicar la migración:

```bash
supabase start
supabase db reset
npm run verify:supabase
```

`verify:supabase` es una prueba **manual** de integración: crea dos observaciones sintéticas de la misma oferta, comprueba la identidad de una oferta entre dos fuentes y la lectura desde la capa de datos de Next.js. La verificación de evaluaciones heredadas no forma parte del objetivo del producto. Después elimina únicamente esos registros de prueba. No se ejecuta al compilar ni en hooks y requiere una base local activa.

Las migraciones están en `supabase/migrations`. No usar una service role key en componentes cliente ni configurar un despliegue publico.

## Recopilación manual

```bash
npm run collect
```

El comando consulta Remotive, Jobicy, Remote OK, Himalayas y Get on Board con límites acotados, valida las respuestas, descarta formatos inválidos y elimina duplicados en memoria. Para una solicitud concreta: `npm run collect -- --query "Backend .NET" --limit 25`. Para preparar revisión por un agente, agregar `--output data/agent-staging/backend.json`. Si Supabase esta configurado en el entorno local, hace el upsert; si no, informa que la persistencia fue omitida y no reemplaza el snapshot demo.

## Apify y control de consumo

Apify permanece preparado en el repositorio, **pero está fuera del alcance de esta entrega**. No configurar un token ni cambiar `APIFY_RUN_MODE=disabled`. No ejecutar Actors, no consultar datasets y no gastar créditos. La política de aprobación futura está documentada en `Agent/core/apify-and-usage.md`.

## Fuera del alcance del proyecto

Las evaluaciones personales de compatibilidad, datos del CV, preparación de correos y envío por Gmail o formularios pertenecen a ChatGPT, **no a Radar Laboral**. Los campos de evaluación y postulación que puedan permanecer en el esquema/código son heredados y no deben ampliarse; cualquier retirada requiere migración y pruebas para no perder datos reales. La UI no debe mostrar porcentajes inventados como si fueran resultados del recolector.

## Extraccion HTML / JSON-LD bajo demanda

En paginas corporativas que **permitan expresamente la recopilacion automatizada**, puede utilizarse el parser estatico de `schema.org/JobPosting` sin Puppeteer ni Apify.

1. Verificar previamente los terminos del dominio.
2. Agregar el hostname exacto a `RADAR_ALLOWED_JOB_HOSTS` dentro de `.env.local`.
3. Ejecutar:

```bash
npm run scrape:jobposting -- --url https://careers.example.com/jobs/backend --output data/agent-staging/empresa.json
```

La extraccion solo acepta HTTPS, no sigue redirecciones, rechaza IP literales/locales y limita el HTML a 1 MB. Genera un lote de fuente; no evalúa compatibilidad personal ni envía postulaciones. La persistencia de datos públicos válidos no debe depender de una revisión del CV. Si no encuentra JSON-LD valido, informa el fallo. No constituye permiso para hacer scraping a portales restringidos.

## Fuentes y reglas

- [Remotive Remote Jobs API](https://github.com/remotive-com/remote-jobs-api): API pública, límite recomendado de pocas consultas diarias y enlace original obligatorio.
- [Jobicy Jobs API](https://jobicy.com/jobs-rss-feed): API pública sin clave, paginación por cursor y atribución a Jobicy.
- [Remote OK feeds](https://remoteok.com/faq): JSON/RSS públicos sin autenticación y enlace a la publicación original.
- [Greenhouse Job Board API](https://docs.greenhouse.io/job-board): queda como siguiente conector ATS, por tablero y sin autenticación para GET.

## Git

El repositorio local debe permanecer en `main` y el remoto de GitHub debe ser privado. No se usan GitHub Actions según las reglas del proyecto.

## Limitaciones actuales

- La persistencia Supabase requiere configurar Docker/CLI y ejecutar una prueba real de extremo a extremo. No existe ni se necesita una tarea programada de Windows.
- El snapshot demo no contiene ofertas reales y está rotulado como tal.
- El proyecto no contempla postularse, generar CV, evaluar compatibilidad personal ni usar conectores Gmail/Drive. Esas tareas son externas, a cargo de ChatGPT.
- Puppeteer no se incorpora hasta que exista una fuente autorizada que realmente necesite navegación dinámica.
