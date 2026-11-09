# Radar Laboral

MVP privado para descubrir ofertas de desarrollo de software en Argentina, LATAM y remoto internacional, con un radar de coincidencia personalizable.

## Qué hay implementado

- Next.js App Router + TypeScript estricto + Tailwind CSS.
- Dashboard, explorador con búsqueda y filtros, detalle de oferta, proveedores, ejecuciones y configuración.
- Home casi estática de una sola página con buscador, filtros rápidos, tags, métricas y cards flotantes para revisar ofertas procesadas por agentes.
- Contrato Zod y normalización común para conectores.
- Conectores públicos preparados para Remotive, Jobicy y Remote OK.
- Deduplicación por proveedor/ID externo y URL canónica.
- Migración Supabase con `sources`, `source_runs`, `jobs`, `job_sources`, `job_raw_data`, `companies`, `search_profiles`, `saved_jobs` y `applications`.
- `npm run collect` para ejecutar los conectores en paralelo y, cuando existe `SUPABASE_SERVICE_ROLE_KEY`, hacer upsert idempotente en `jobs` y `job_sources`.
- Apify documentado como extensión futura deshabilitada; no se ejecuta ni consume créditos.

## Inicio local

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Si no hay credenciales Supabase, la UI usa fixtures marcados como `Modo de desarrollo`. Para datos reales, completar `.env.local` con una instancia local o Cloud y configurar el acceso de servidor.

## Supabase local

Instalar Supabase CLI y Docker, iniciar el stack y aplicar la migración:

```bash
supabase start
supabase db reset
```

Las migraciones están en `supabase/migrations`. No usar una service role key en componentes cliente.

## Recopilación manual

```bash
npm run collect
```

El comando consulta Remotive, Jobicy y Remote OK con límites acotados, valida las respuestas, descarta formatos inválidos y elimina duplicados en memoria. La escritura en Supabase queda como siguiente paso de integración una vez configuradas las variables y la política de acceso.

## Fuentes y reglas

- [Remotive Remote Jobs API](https://github.com/remotive-com/remote-jobs-api): API pública, límite recomendado de pocas consultas diarias y enlace original obligatorio.
- [Jobicy Jobs API](https://jobicy.com/jobs-rss-feed): API pública sin clave, paginación por cursor y atribución a Jobicy.
- [Remote OK feeds](https://remoteok.com/faq): JSON/RSS públicos sin autenticación y enlace a la publicación original.
- [Greenhouse Job Board API](https://docs.greenhouse.io/job-board): queda como siguiente conector ATS, por tablero y sin autenticación para GET.

## Git

El repositorio local debe permanecer en `main` y el remoto de GitHub debe ser privado. No se usan GitHub Actions según las reglas del proyecto.

## Limitaciones actuales

- La persistencia Supabase y la tarea programada de Windows dependen de configurar el entorno local.
- Los fixtures no son ofertas reales y están rotulados como tales.
- No hay postulaciones automáticas ni generación de CV.
- Puppeteer no se incorpora hasta que exista una fuente autorizada que realmente necesite navegación dinámica.
