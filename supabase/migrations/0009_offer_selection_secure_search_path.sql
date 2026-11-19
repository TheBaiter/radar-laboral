-- Keep SECURITY DEFINER catalog RPCs on trusted schemas only. All catalog
-- relations in 0006 are explicitly qualified with public; pgcrypto resolves
-- from extensions without exposing an untrusted schema in the search path.
alter function public.catalog_set_selection(uuid, text, bigint, text)
  set search_path = pg_catalog, extensions;

alter function public.catalog_report_external_status(uuid, text, text, text, text, text, text, timestamptz, bigint, text)
  set search_path = pg_catalog, extensions;
