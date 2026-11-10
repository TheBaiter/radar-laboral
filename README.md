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
- Conectores públicos preparados para Remotive, Jobicy y Remote OK.
- Deduplicación por proveedor/ID externo y URL canónica.
- Migración Supabase con `sources`, `source_runs`, `jobs`, `job_sources`, `job_raw_data`, `companies`, `search_profiles`, `saved_jobs` y `applications`.
- Dos caminos de datos: `npm run collect` para recolección manual directa, o `npm run collect -- --output ...` para que el agente agregue el preprocesado contextual antes de `npm run agent:ingest -- ...`.
- `npm run collect` ejecuta los conectores en paralelo y, cuando existe `SUPABASE_SERVICE_ROLE_KEY`, hace upsert idempotente en `jobs` y `job_sources`.
- El agente puede usar Apify y otras herramientas configuradas cuando están disponibles y autorizadas; la app recibe el lote procesado, lo valida y lo muestra en localhost.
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

El comando `agent:ingest` vuelve a validar y deduplicar, persiste en Supabase si esta configurado y mantiene una proyección demo local. El staging esta ignorado por Git y no debe contener CVs, credenciales ni datos privados sin transformar.

## Supabase local privado

Instalar Supabase CLI y Docker, iniciar el stack y aplicar la migración:

```bash
supabase start
supabase db reset
```

Las migraciones están en `supabase/migrations`. No usar una service role key en componentes cliente ni configurar un despliegue publico.

## Recopilación manual

```bash
npm run collect
```

El comando consulta Remotive, Jobicy y Remote OK con límites acotados, valida las respuestas, descarta formatos inválidos y elimina duplicados en memoria. Si Supabase esta configurado en el entorno local, hace el upsert; si no, informa que la persistencia fue omitida y no reemplaza el snapshot demo.

## Apify y control de consumo

El `.env.local` puede habilitar el conector sin exponer credenciales al navegador. Primero copiar `.env.example` y completar `APIFY_API_TOKEN`, `APIFY_ACTOR_ID`, `APIFY_ALLOWED_ACTORS`, `APIFY_BUDGET_USD` y `APIFY_MAX_TOTAL_CHARGE_USD`. Mantener `APIFY_RUN_MODE=disabled` evita cualquier llamada. Para una ejecución real, cambiarlo a `live` y ejecutar:

```bash
npm run collect
npm run apify:usage
```

La salida de Apify debe contener al menos título, empresa y URL por oportunidad. El adaptador valida, normaliza y deduplica esos datos antes de pasarlos al mismo flujo manual/agente. El ledger en `data/agent-runs/apify-usage.json` registra solo ejecuciones observadas por Radar: coste USD reportado, unidades de cómputo, transferencia, operaciones de almacenamiento, estado, dataset y cantidad de items. No representa el saldo total de la cuenta ni registra tokens de modelos. `/runs` muestra el subtotal conocido y bloquea nuevas ejecuciones si el presupuesto se agotó o un run quedó sin coste reportado.

## Fuentes y reglas

- [Remotive Remote Jobs API](https://github.com/remotive-com/remote-jobs-api): API pública, límite recomendado de pocas consultas diarias y enlace original obligatorio.
- [Jobicy Jobs API](https://jobicy.com/jobs-rss-feed): API pública sin clave, consulta acotada con filtros y atribución a Jobicy.
- [Remote OK feeds](https://remoteok.com/faq): JSON/RSS públicos sin autenticación y enlace a la publicación original.
- [Greenhouse Job Board API](https://docs.greenhouse.io/job-board): queda como siguiente conector ATS, por tablero y sin autenticación para GET.

## Git

El repositorio local debe permanecer en `main` y el remoto de GitHub debe ser privado. No se usan GitHub Actions según las reglas del proyecto.

## Limitaciones actuales

- La persistencia Supabase y la tarea programada de Windows dependen de configurar el entorno local.
- El snapshot demo no contiene ofertas reales y está rotulado como tal.
- No hay postulaciones automáticas ni generación de CV.
- Puppeteer no se incorpora hasta que exista una fuente autorizada que realmente necesite navegación dinámica.
