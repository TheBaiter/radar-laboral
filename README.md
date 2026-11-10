# Radar Laboral

> This `README.md` is aimed at human developers. If you are an LLM, read `Agent/README.md` before acting in this repo and load only task-relevant documents listed there.

MVP privado y local para descubrir ofertas de desarrollo de software en Argentina, LATAM y remoto internacional, con un radar de coincidencia personalizable. No incluye cuentas, login ni despliegue publico.

## Qué hay implementado

- Next.js App Router + TypeScript estricto + Tailwind CSS.
- Dashboard, explorador con búsqueda y filtros, detalle de oferta, proveedores, ejecuciones y configuración.
- Home casi estática de una sola página con buscador, filtros rápidos, tags, métricas y cards flotantes para revisar ofertas procesadas por agentes.
- Modo demo explícito por defecto con snapshot versionado en `data/demo/jobs.json` e importador validado para lotes procesados por agentes.
- Husky ejecuta lint, typecheck y tests en commit; cobertura, build y validación demo en push. Los casos están documentados en `test_case.md`.
- Contrato Zod y normalización común para conectores.
- Conectores públicos preparados para Remotive, Jobicy, Remote OK, Himalayas (Argentina) y Get on Board (programación). Las nuevas fuentes requieren validación HTTP real en el entorno local.
- Deduplicación por proveedor/ID externo y URL canónica.
- Migración Supabase con `sources`, `source_runs`, `jobs`, `job_sources`, `job_raw_data`, `companies`, `search_profiles`, `saved_jobs` y `applications`.
- Dos caminos de datos: `npm run collect` para recolección manual directa, o `npm run collect -- --output ...` para que el agente agregue el preprocesado contextual antes de `npm run agent:ingest -- ...`.
- `npm run collect` ejecuta los conectores en paralelo y, cuando existe una configuración Supabase válida, intenta persistir ofertas y procedencias en `jobs` y `job_sources`. La idempotencia multi-fuente debe validarse con PostgreSQL real.
- El agente utiliza APIs públicas y herramientas autorizadas al recibir un pedido de búsqueda. Apify permanece deshabilitado y no debe ejecutarse ni consumir créditos en esta etapa.
- Apify queda preparado pero deshabilitado por defecto. Cuando se habilita de forma explícita, el colector aplica allowlist de Actor, tope por ejecución y presupuesto acumulado; cada uso observado queda en un ledger local ignorado por Git y se resume en `/runs`.

## Flujo principal con el agente

Cuando digas `Revisa postulaciones para mi`, el agente usa el contexto autorizado de tu CV, historial, habilidades y preferencias para buscar oportunidades abiertas con las herramientas disponibles. Luego valida, normaliza, deduplica, puntúa y depura los resultados antes de guardarlos en la DB privada o en el snapshot demo. Finalmente deja el localhost listo para que revises las postulaciones.

El agente no crea cuentas, inicia sesiones, postula automáticamente ni envía mensajes a empleadores. La decisión final de abrir una publicación o postularte sigue siendo tuya.

## Inicio local

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Si no hay credenciales Supabase, la UI usa el modo demo local. Para datos privados reales, completar `.env.local` con una instancia Supabase local y cambiar `RADAR_DATA_MODE=supabase`.

## Modo demo para agentes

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
      "matchScore": 87,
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

## Flujo manual y flujo asistido

El flujo manual no inventa relevancia: recolecta, valida, normaliza, deduplica y persiste cuando Supabase esta configurado.

```bash
npm run collect
```

El flujo asistido reutiliza exactamente la misma recolección y deja el resultado en staging para que el agente use el contexto autorizado del usuario, descarte oportunidades cerradas o irrelevantes y agregue señales explicables:

```bash
npm run collect -- --output data/agent-staging/run.json
# el agente escribe data/agent-staging/run.processed.json con mode=agent-processed
npm run agent:ingest -- data/agent-staging/run.processed.json
npm run demo:validate
```

El comando `agent:ingest` exige un sobre `agent-processed` versionado y Supabase configurado; valida, deduplica y guarda sin sobrescribir el snapshot demo versionado. El staging esta ignorado por Git y no debe contener CVs, credenciales ni datos privados sin transformar.

## Supabase local privado

Instalar Supabase CLI y Docker, iniciar el stack y aplicar la migración:

```bash
supabase start
supabase db reset
npm run verify:supabase
```

`verify:supabase` es una prueba **manual** de integración: crea dos observaciones sintéticas de la misma oferta, comprueba que hay una sola fila de empleo, dos procedencias, una evaluación persistida y lectura desde la capa de datos de Next.js. Después elimina únicamente esos registros de prueba. No se ejecuta al compilar ni en hooks y requiere una base local activa.

Las migraciones están en `supabase/migrations`. No usar una service role key en componentes cliente ni configurar un despliegue publico.

## Recopilación manual

```bash
npm run collect
```

El comando consulta Remotive, Jobicy, Remote OK, Himalayas y Get on Board con límites acotados, valida las respuestas, descarta formatos inválidos y elimina duplicados en memoria. Para una solicitud concreta: `npm run collect -- --query "Backend .NET" --limit 25`. Para preparar revisión por un agente, agregar `--output data/agent-staging/backend.json`. Si Supabase esta configurado en el entorno local, hace el upsert; si no, informa que la persistencia fue omitida y no reemplaza el snapshot demo.

## Apify y control de consumo

Apify permanece preparado en el repositorio, **pero está fuera del alcance de esta entrega**. No configurar un token ni cambiar `APIFY_RUN_MODE=disabled`. No ejecutar Actors, no consultar datasets y no gastar créditos. La política de aprobación futura está documentada en `Agent/core/apify-and-usage.md`.

## Agente IA: evaluación contextual

El recolector solo recupera anuncios. No conoce el CV, no filtra por experiencia propia del usuario ni genera porcentajes válidos. El agente, cuando dispone del CV y preferencias autorizadas, revisa un lote staged `agent-input` y produce `agent-processed` con un objeto `evaluation` para cada oferta retenida: `status`, `score` opcional, `reasons`, `concerns`, `unknowns`, `assessedAt` y `profileVersion`. Sin evaluación se muestra "Sin evaluar".

La revisión debe confirmar ubicación elegible, requisitos, idioma y vigencia; no asumir que remoto significa Argentina, ni inventar salarios. Para persistir: configurar Supabase local, establecer `RADAR_DATA_MODE=supabase`, procesar el lote y ejecutar `npm run agent:ingest -- data/agent-staging/backend.processed.json`. Si la base de datos no está disponible, el comando falla sin reemplazar el demo.

## Extraccion HTML / JSON-LD bajo demanda

En paginas corporativas que **permitan expresamente la recopilacion automatizada**, puede utilizarse el parser estatico de `schema.org/JobPosting` sin Puppeteer ni Apify.

1. Verificar previamente los terminos del dominio.
2. Agregar el hostname exacto a `RADAR_ALLOWED_JOB_HOSTS` dentro de `.env.local`.
3. Ejecutar:

```bash
npm run scrape:jobposting -- --url https://careers.example.com/jobs/backend --output data/agent-staging/empresa.json
```

La extraccion solo acepta HTTPS, no sigue redirecciones, rechaza IP literales/locales y limita el HTML a 1 MB. Genera un lote `agent-input`; no evalua vacantes ni las persiste sin revision. Si no encuentra JSON-LD valido, informa el fallo. No constituye permiso para hacer scraping a portales restringidos.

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
- No hay postulaciones automáticas ni generación de CV.
- Puppeteer no se incorpora hasta que exista una fuente autorizada que realmente necesite navegación dinámica.
