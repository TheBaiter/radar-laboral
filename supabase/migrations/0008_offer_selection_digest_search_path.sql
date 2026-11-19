-- Supabase installs pgcrypto functions in the extensions schema. The RPCs in
-- 0006 are SECURITY DEFINER functions with a restricted search_path, so make
-- that dependency explicit without rewriting an already-applied migration.
alter function public.catalog_set_selection(uuid, text, bigint, text)
  set search_path = public, extensions;

alter function public.catalog_report_external_status(uuid, text, text, text, text, text, text, timestamptz, bigint, text)
  set search_path = public, extensions;
