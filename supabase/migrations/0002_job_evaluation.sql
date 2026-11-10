-- Store only explicit, explainable agent evaluations. NULL means not evaluated.
alter table public.jobs
  add column if not exists evaluation jsonb;

alter table public.jobs
  add constraint jobs_evaluation_object_check
  check (evaluation is null or jsonb_typeof(evaluation) = 'object');

-- The local service-role caller is the only authorized writer; RLS remains active.
