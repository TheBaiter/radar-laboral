-- Catalog-only selections and externally reported facts; no applicant or Gmail data.
-- Existing saved_jobs/applications remain untouched (legacy compatibility).
create table public.offer_selections (
  job_id uuid primary key references public.jobs(id) on delete restrict,
  selection_state text not null check (selection_state in ('selected','cleared')),
  selected_at timestamptz,
  cleared_at timestamptz,
  version bigint not null check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.offer_selection_events (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete restrict,
  selection_state text not null check (selection_state in ('selected','cleared')),
  idempotency_key text not null unique,
  payload_hash char(64) not null,
  observed_at timestamptz not null default now(),
  previous_version bigint not null check (previous_version >= 0),
  new_version bigint not null check (new_version = previous_version + 1),
  created_at timestamptz not null default now()
);

create table public.offer_external_status_events (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete restrict,
  event_type text not null default 'status_reported' check (event_type = 'status_reported'),
  status text not null check (status in ('manual_action_required','sent_by_external_operator','delivery_failed','reply_received','failed','cancelled')),
  channel text check (channel in ('email','portal','other')),
  attempt_id text,
  evidence_source text not null check (evidence_source in ('operator_report','gmail','other')),
  evidence_ref text not null,
  reason_code text check (reason_code in ('operator_confirmation_required','delivery_failure','reply_observed','technical_failure','operator_cancelled')),
  observed_at timestamptz not null,
  idempotency_key text not null unique,
  payload_hash char(64) not null,
  previous_version bigint not null check (previous_version >= 0),
  new_version bigint not null check (new_version = previous_version + 1),
  created_at timestamptz not null default now(),
  constraint event_reason_required check (
    (status in ('manual_action_required','delivery_failed','failed','cancelled') and reason_code is not null)
    or (status in ('sent_by_external_operator','reply_received') and reason_code is null)
  ),
  constraint event_gmail_channel check (evidence_source <> 'gmail' or channel = 'email')
);

create table public.offer_external_status (
  job_id uuid primary key references public.jobs(id) on delete restrict,
  status text not null check (status in ('manual_action_required','sent_by_external_operator','delivery_failed','reply_received','failed','cancelled')),
  channel text check (channel in ('email','portal','other')),
  attempt_id text,
  evidence_source text not null check (evidence_source in ('operator_report','gmail','other')),
  evidence_ref text not null,
  reason_code text check (reason_code in ('operator_confirmation_required','delivery_failure','reply_observed','technical_failure','operator_cancelled')),
  observed_at timestamptz not null,
  last_event_id uuid not null references public.offer_external_status_events(id) on delete restrict,
  version bigint not null check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One global idempotency namespace shared by selection and external reports.
create table public.catalog_operation_keys (
  idempotency_key text primary key,
  operation_kind text not null check (operation_kind in ('selection','external_status')),
  payload_hash char(64) not null,
  result_receipt jsonb not null,
  created_at timestamptz not null default now()
);

create index offer_selection_events_job_idx on public.offer_selection_events (job_id, observed_at desc);
create index offer_status_events_job_idx on public.offer_external_status_events (job_id, observed_at desc);
create index offer_selections_state_idx on public.offer_selections (selection_state, updated_at desc, job_id);

alter table public.offer_selections enable row level security;
alter table public.offer_selection_events enable row level security;
alter table public.offer_external_status enable row level security;
alter table public.offer_external_status_events enable row level security;
alter table public.catalog_operation_keys enable row level security;

-- No public/authenticated policies: server-side service-role access only.
create or replace function public.catalog_set_selection(
  p_job_id uuid, p_state text, p_expected_version bigint, p_idempotency_key text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_current public.offer_selections%rowtype;
  v_previous bigint := 0;
  v_hash char(64);
  v_key public.catalog_operation_keys%rowtype;
  v_now timestamptz := now();
begin
  if p_job_id is null or p_state is null or p_state not in ('selected','cleared') or p_expected_version is null or p_expected_version < 0
     or p_idempotency_key is null or p_idempotency_key !~ '^[A-Za-z0-9][A-Za-z0-9_-]{7,127}$'
  then raise exception 'INVALID_INPUT' using errcode = 'P0001'; end if;
  v_hash := encode(digest(jsonb_build_object(
    'jobId',p_job_id,'state',p_state,'expectedVersion',p_expected_version
  )::text,'sha256'),'hex');

  -- Lock jobs, which exist before a first selection row, to serialize first writes.
  perform id from public.jobs where id = p_job_id for update;
  if not found then raise exception 'OFFER_NOT_FOUND' using errcode = 'P0001'; end if;

  select * into v_key from public.catalog_operation_keys where idempotency_key = p_idempotency_key;
  if found then
    if v_key.operation_kind <> 'selection' or v_key.payload_hash <> v_hash
    then raise exception 'CONFLICT' using errcode = 'P0001'; end if;
    return v_key.result_receipt || jsonb_build_object('replayed',true);
  end if;

  select * into v_current from public.offer_selections where job_id = p_job_id;
  if found then v_previous := v_current.version; end if;
  if v_previous <> p_expected_version then raise exception 'CONFLICT' using errcode = 'P0001'; end if;

  -- Reapplying the same selection state is a documented no-op, even with a
  -- fresh idempotency key. Record its receipt, but do not inflate version/history.
  if v_previous > 0 and v_current.selection_state = p_state then
    insert into public.catalog_operation_keys(idempotency_key,operation_kind,payload_hash,result_receipt)
    values (p_idempotency_key,'selection',v_hash,
      jsonb_build_object('jobId',p_job_id,'selectionState',p_state,
      'selectionVersion',v_previous,'updatedAt',v_current.updated_at,'replayed',false));
    return jsonb_build_object('jobId',p_job_id,'selectionState',p_state,
      'selectionVersion',v_previous,'updatedAt',v_current.updated_at,'replayed',false);
  end if;

  insert into public.catalog_operation_keys(idempotency_key,operation_kind,payload_hash,result_receipt)
  values (p_idempotency_key,'selection',v_hash,
    jsonb_build_object('jobId',p_job_id,'selectionState',p_state,
      'selectionVersion',v_previous+1,'updatedAt',v_now,'replayed',false));
  insert into public.offer_selection_events(job_id,selection_state,idempotency_key,payload_hash,observed_at,previous_version,new_version)
  values (p_job_id,p_state,p_idempotency_key,v_hash,v_now,v_previous,v_previous+1);

  insert into public.offer_selections(job_id,selection_state,selected_at,cleared_at,version,updated_at)
  values (p_job_id,p_state,case when p_state='selected' then v_now end,
          case when p_state='cleared' then v_now end,v_previous+1,v_now)
  on conflict(job_id) do update
    set selection_state = excluded.selection_state,
        selected_at = case when excluded.selection_state='selected' then excluded.selected_at else public.offer_selections.selected_at end,
        cleared_at = excluded.cleared_at,version=excluded.version,updated_at=excluded.updated_at;
  return jsonb_build_object('jobId',p_job_id,'selectionState',p_state,'selectionVersion',v_previous+1,'updatedAt',v_now,'replayed',false);
end;
$$;

create or replace function public.catalog_report_external_status(
  p_job_id uuid, p_status text, p_channel text, p_attempt_id text,
  p_evidence_source text, p_evidence_ref text, p_reason_code text,
  p_observed_at timestamptz, p_expected_version bigint, p_idempotency_key text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_current public.offer_external_status%rowtype;
  v_previous bigint := 0;
  v_hash char(64);
  v_key public.catalog_operation_keys%rowtype;
  v_event_id uuid;
  v_now timestamptz := coalesce(p_observed_at,now());
begin
  if p_job_id is null
    or p_status is null or p_status not in ('manual_action_required','sent_by_external_operator','delivery_failed','reply_received','failed','cancelled')
    or (p_channel is not null and p_channel not in ('email','portal','other'))
    or p_evidence_source is null or p_evidence_source not in ('operator_report','gmail','other')
    or p_evidence_ref is null or p_evidence_ref !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'
    or (p_attempt_id is not null and p_attempt_id !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$')
    or (p_status in ('manual_action_required','delivery_failed','failed','cancelled')
          and (p_reason_code is null or p_reason_code not in ('operator_confirmation_required','delivery_failure','technical_failure','operator_cancelled')))
    or (p_status in ('sent_by_external_operator','reply_received') and p_reason_code is not null)
    or (p_status = 'reply_received' and p_channel is distinct from 'email')
    or (p_evidence_source = 'gmail' and p_channel is distinct from 'email')
    or (p_observed_at is not null and (p_observed_at > now() + interval '5 minutes' or p_observed_at < '2000-01-01'::timestamptz))
    or p_expected_version is null or p_expected_version < 0
    or p_idempotency_key is null or p_idempotency_key !~ '^[A-Za-z0-9][A-Za-z0-9_-]{7,127}$'
  then raise exception 'INVALID_INPUT' using errcode='P0001'; end if;
  v_hash := encode(digest(jsonb_build_object(
    'jobId',p_job_id,'status',p_status,'channel',p_channel,'attemptId',p_attempt_id,
    'evidenceSource',p_evidence_source,'evidenceRef',p_evidence_ref,'reasonCode',p_reason_code,
    'observedAt',p_observed_at,'expectedVersion',p_expected_version
  )::text,'sha256'),'hex');

  perform id from public.jobs where id=p_job_id for update;
  if not found then raise exception 'OFFER_NOT_FOUND' using errcode='P0001'; end if;

  select * into v_key from public.catalog_operation_keys where idempotency_key=p_idempotency_key;
  if found then
    if v_key.operation_kind <> 'external_status' or v_key.payload_hash <> v_hash
    then raise exception 'CONFLICT' using errcode='P0001'; end if;
    return v_key.result_receipt || jsonb_build_object('replayed',true);
  end if;

  select * into v_current from public.offer_external_status where job_id=p_job_id;
  if found then v_previous := v_current.version; end if;
  if v_previous <> p_expected_version then raise exception 'CONFLICT' using errcode='P0001'; end if;

  insert into public.catalog_operation_keys(idempotency_key,operation_kind,payload_hash,result_receipt)
    values (p_idempotency_key,'external_status',v_hash,
      jsonb_build_object('jobId',p_job_id,'externalStatus',p_status,
        'statusVersion',v_previous+1,'evidenceSource',p_evidence_source,
        'evidenceRef',p_evidence_ref,'observedAt',v_now,'replayed',false));
  insert into public.offer_external_status_events(job_id,status,channel,attempt_id,evidence_source,
    evidence_ref,reason_code,observed_at,idempotency_key,payload_hash,previous_version,new_version)
    values (p_job_id,p_status,p_channel,p_attempt_id,p_evidence_source,p_evidence_ref,
      p_reason_code,v_now,p_idempotency_key,v_hash,v_previous,v_previous+1) returning id into v_event_id;
  insert into public.offer_external_status(job_id,status,channel,attempt_id,evidence_source,
    evidence_ref,reason_code,observed_at,last_event_id,version,updated_at)
    values (p_job_id,p_status,p_channel,p_attempt_id,p_evidence_source,p_evidence_ref,
      p_reason_code,v_now,v_event_id,v_previous+1,v_now)
    on conflict(job_id) do update set status=excluded.status,channel=excluded.channel,
      attempt_id=excluded.attempt_id,evidence_source=excluded.evidence_source,
      evidence_ref=excluded.evidence_ref,reason_code=excluded.reason_code,observed_at=excluded.observed_at,
      last_event_id=excluded.last_event_id,version=excluded.version,updated_at=excluded.updated_at;
  return jsonb_build_object('jobId',p_job_id,'externalStatus',p_status,'statusVersion',v_previous+1,
    'evidenceSource',p_evidence_source,'evidenceRef',p_evidence_ref,'observedAt',v_now,'replayed',false);
end;
$$;

revoke all on function public.catalog_set_selection(uuid,text,bigint,text) from public, anon, authenticated;
revoke all on function public.catalog_report_external_status(uuid,text,text,text,text,text,text,timestamptz,bigint,text) from public, anon, authenticated;
grant execute on function public.catalog_set_selection(uuid,text,bigint,text) to service_role;
grant execute on function public.catalog_report_external_status(uuid,text,text,text,text,text,text,timestamptz,bigint,text) to service_role;
