-- Defense-in-depth constraints for the status projection and event history.
-- The RPC remains the write owner; these checks also protect service-role inserts
-- that bypass the RPC and keep both tables aligned with the catalog contract.
alter table public.offer_external_status_events
  add constraint external_event_attempt_id_format check (
    attempt_id is null or attempt_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'
  ),
  add constraint external_event_evidence_ref_format check (
    evidence_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'
  ),
  add constraint external_event_reason_consistency check (
    (status in ('manual_action_required','delivery_failed','failed','cancelled')
      and reason_code in ('operator_confirmation_required','delivery_failure','technical_failure','operator_cancelled'))
    or (status in ('sent_by_external_operator','reply_received') and reason_code is null)
  ),
  add constraint external_event_gmail_channel check (
    evidence_source <> 'gmail' or channel = 'email'
  );

alter table public.offer_external_status
  add constraint external_status_attempt_id_format check (
    attempt_id is null or attempt_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'
  ),
  add constraint external_status_evidence_ref_format check (
    evidence_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'
  ),
  add constraint external_status_reason_consistency check (
    (status in ('manual_action_required','delivery_failed','failed','cancelled')
      and reason_code in ('operator_confirmation_required','delivery_failure','technical_failure','operator_cancelled'))
    or (status in ('sent_by_external_operator','reply_received') and reason_code is null)
  ),
  add constraint external_status_gmail_channel check (
    evidence_source <> 'gmail' or channel = 'email'
  );
