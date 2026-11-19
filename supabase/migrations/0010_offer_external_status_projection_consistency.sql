-- Keep direct service-role writes aligned with the event that owns each status.
-- The RPC remains the normal write path; these checks protect the projection
-- when a trusted operator uses the table API directly.
alter table public.offer_external_status_events
  add constraint external_event_job_id_id_key unique (job_id, id),
  add constraint external_event_gmail_channel_required check (
    evidence_source <> 'gmail' or (channel is not null and channel = 'email')
  );

alter table public.offer_external_status
  add constraint external_status_event_same_job_fkey foreign key (job_id, last_event_id)
    references public.offer_external_status_events (job_id, id) on delete restrict,
  add constraint external_status_gmail_channel_required check (
    evidence_source <> 'gmail' or (channel is not null and channel = 'email')
  );

alter table public.offer_external_status_events
  add constraint external_event_reason_required check (
    status not in ('manual_action_required','delivery_failed','failed','cancelled')
    or reason_code is not null
  ),
  add constraint external_event_reply_channel check (
    status <> 'reply_received' or (channel is not null and channel = 'email')
  );

alter table public.offer_external_status
  add constraint external_status_reason_required check (
    status not in ('manual_action_required','delivery_failed','failed','cancelled')
    or reason_code is not null
  ),
  add constraint external_status_reply_channel check (
    status <> 'reply_received' or (channel is not null and channel = 'email')
  );

create or replace function public.validate_external_status_projection()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  v_event public.offer_external_status_events%rowtype;
  v_existing public.offer_external_status%rowtype;
begin
  select * into v_event
  from public.offer_external_status_events
  where job_id = new.job_id and id = new.last_event_id;

  if not found
    or new.status is distinct from v_event.status
    or new.channel is distinct from v_event.channel
    or new.attempt_id is distinct from v_event.attempt_id
    or new.evidence_source is distinct from v_event.evidence_source
    or new.evidence_ref is distinct from v_event.evidence_ref
    or new.reason_code is distinct from v_event.reason_code
    or new.observed_at is distinct from v_event.observed_at
    or new.version is distinct from v_event.new_version
  then
    raise exception 'EXTERNAL_STATUS_PROJECTION_MISMATCH' using errcode = 'P0001';
  end if;

  if tg_op = 'UPDATE'
    and (v_event.previous_version is distinct from old.version
      or new.version is distinct from old.version + 1)
  then
    raise exception 'EXTERNAL_STATUS_PROJECTION_VERSION_MISMATCH' using errcode = 'P0001';
  end if;

  if tg_op = 'INSERT' then
    select * into v_existing
    from public.offer_external_status
    where job_id = new.job_id;
  end if;

  if tg_op = 'INSERT'
    and v_existing.job_id is null
    and (v_event.previous_version is distinct from 0 or new.version is distinct from 1)
  then
    raise exception 'EXTERNAL_STATUS_PROJECTION_VERSION_MISMATCH' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_external_status_projection on public.offer_external_status;
create trigger validate_external_status_projection
before insert or update on public.offer_external_status
for each row execute function public.validate_external_status_projection();
