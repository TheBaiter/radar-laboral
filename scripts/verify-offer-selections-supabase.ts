import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { CatalogError } from "../src/lib/jobs/offer-contract";
import {
  listSelectedOffers, listSelectedMarkers, reportExternalStatus,
  writeSelection, getExternalStatus,
} from "../src/lib/jobs/offer-repository";
import { getSupabaseAdminClient } from "../src/lib/supabase/admin";
import { logError, logEvent } from "../src/lib/logging";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function expectCatalogError(
  label: string,
  action: () => Promise<unknown>,
  expected: CatalogError["code"],
) {
  try {
    await action();
  } catch (error) {
    assert(error instanceof CatalogError && error.code === expected,
      `${label}: se esperaba ${expected} y se obtuvo ${error instanceof CatalogError ? error.code : "error desconocido"}`);
    return;
  }
  throw new Error(`${label}: la operacion debia fallar con ${expected}`);
}

function key(prefix: string, token: string) {
  return `${prefix}_${token.slice(0, 16)}`;
}

const execFileAsync = promisify(execFile);

async function runCli(args: string[], environment: NodeJS.ProcessEnv = process.env) {
  try {
    const result = await execFileAsync(process.execPath, ["--import", "tsx", "scripts/offer-cli.ts", ...args], {
      cwd: process.cwd(), env: environment, windowsHide: true,
    });
    return { code: 0, stdout: result.stdout.trim(), stderr: result.stderr.trim() };
  } catch (error) {
    const failure = error as { code?: number | string; stdout?: string; stderr?: string };
    return {
      code: Number(failure.code ?? -1), stdout: String(failure.stdout ?? "").trim(), stderr: String(failure.stderr ?? "").trim(),
    };
  }
}

function parseCliJson(label: string, result: { code: number; stdout: string; stderr: string }) {
  assert(!/SUPABASE_SERVICE_ROLE_KEY|service_role|person@example\.com|https:\/\/example\.org\/token/i.test(`${result.stdout}\n${result.stderr}`), `${label}: stdout/stderr contiene datos sensibles o evidencia sin redaccion`);
  assert(result.stderr === "", `${label}: stderr no esta vacio`);
  const lines = result.stdout.split(/\r?\n/).filter(Boolean);
  assert(lines.length === 1, `${label}: stdout no contiene un unico JSON`);
  try {
    const value = JSON.parse(lines[0]) as Record<string, unknown>;
    assert(value.version === 1, `${label}: el envelope no tiene version 1`);
    return value;
  } catch {
    throw new Error(`${label}: stdout no es JSON valido`);
  }
}

async function verifyLocalBoundary() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  assert(rawUrl, "Falta NEXT_PUBLIC_SUPABASE_URL");
  const url = new URL(rawUrl);
  assert((url.hostname === "127.0.0.1" || url.hostname === "localhost") && url.port === "57321",
    "La verificacion solo admite la API local de Radar Laboral en 57321");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const tokenPayload = serviceKey.split(".")[1];
  assert(tokenPayload, "La clave local no tiene formato JWT");
  const claims = JSON.parse(Buffer.from(tokenPayload, "base64url").toString("utf8")) as { iss?: string; role?: string };
  assert(claims.iss === "supabase-demo" && claims.role === "service_role", "La clave no corresponde al role service_role local");

  const containers = (await execFileAsync("docker", [
    "ps", "--filter", "label=com.supabase.cli.project=radar-laboral", "--format", "{{.Names}}",
  ])).stdout.split(/\r?\n/).filter(Boolean);
  const databaseContainers = containers.filter((name) => name === "supabase_db_radar-laboral");
  assert(databaseContainers.length === 1, "No se encontro exactamente un contenedor DB de Radar Laboral");
  const workdir = (await execFileAsync("docker", [
    "inspect", "--format", "{{index .Config.Labels \"com.supabase.cli.workdir\"}}", databaseContainers[0],
  ])).stdout.trim();
  assert(workdir === process.cwd(), "El contenedor DB no pertenece al worktree actual");

  const sql = [
    "select 'migrations=' || string_agg(version, ',' order by version) from supabase_migrations.schema_migrations where version between '0001' and '0010';",
    "select 'tables=' || count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('offer_selections','offer_selection_events','offer_external_status','offer_external_status_events','catalog_operation_keys');",
    "select 'rls=' || count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('offer_selections','offer_selection_events','offer_external_status','offer_external_status_events','catalog_operation_keys') and c.relrowsecurity;",
    "select 'policies=' || count(*) from pg_policies where schemaname='public' and tablename in ('offer_selections','offer_selection_events','offer_external_status','offer_external_status_events','catalog_operation_keys');",
    "select 'restrict_fks=' || count(*) from pg_constraint where contype='f' and confdeltype='r' and conrelid in ('public.offer_selections'::regclass,'public.offer_selection_events'::regclass,'public.offer_external_status'::regclass,'public.offer_external_status_events'::regclass);",
    "select 'table_grants=anon_select:' || bool_and(has_table_privilege('anon', c.oid, 'select')) || ':anon_insert:' || bool_and(has_table_privilege('anon', c.oid, 'insert')) || ':authenticated_select:' || bool_and(has_table_privilege('authenticated', c.oid, 'select')) || ':service_select:' || bool_and(has_table_privilege('service_role', c.oid, 'select')) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('offer_selections','offer_selection_events','offer_external_status','offer_external_status_events','catalog_operation_keys');",
    "select 'extensions_create=anon:' || has_schema_privilege('anon','extensions','create') || ':service:' || has_schema_privilege('service_role','extensions','create');",
    "select 'functions=' || string_agg(p.proname || ':definer=' || p.prosecdef || ':service=' || has_function_privilege('service_role',p.oid,'execute') || ':anon=' || has_function_privilege('anon',p.oid,'execute') || ':authenticated=' || has_function_privilege('authenticated',p.oid,'execute') || ':config=' || array_to_string(p.proconfig, ';'), ',') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('catalog_set_selection','catalog_report_external_status');",
  ].join(" ");
  const inspection = (await execFileAsync("docker", [
    "exec", databaseContainers[0], "psql", "-U", "postgres", "-d", "postgres", "-At", "-F", "|", "-c", sql,
  ])).stdout;
  assert(inspection.includes("migrations=0001,0002,0003,0004,0005,0006,0007,0008,0009,0010") && inspection.includes("tables=5") && inspection.includes("rls=5") && inspection.includes("policies=0") && inspection.includes("restrict_fks=6"),
    `Inspeccion SQL inesperada: ${inspection}`);
  assert(inspection.includes("table_grants=anon_select:true:anon_insert:true:authenticated_select:true:service_select:true") && inspection.includes("extensions_create=anon:false:service:false"),
    `Grants de tablas o schema extensions inesperados: ${inspection}`);
  assert(inspection.includes("service=true:anon=false:authenticated=false:config=search_path=pg_catalog, extensions"),
    `Permisos o search_path inesperados: ${inspection}`);
}

async function verifyAnonymousBoundary(rawUrl: string, jobId: string) {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  assert(anonKey, "Falta NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const anon = createClient(rawUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const visibleRows = await anon.from("offer_selections").select("job_id").eq("job_id", jobId);
  assert(!visibleRows.error && (visibleRows.data?.length ?? 0) === 0, "RLS anon expuso una fila real de seleccion");
  const deniedInsert = await anon.from("offer_selections").insert({ job_id: jobId, selection_state: "selected", version: 1 });
  assert(deniedInsert.error?.code === "42501", `RLS anon no rechazo el insert: ${deniedInsert.error?.code ?? "sin error"}`);
  const deniedRpc = await anon.rpc("catalog_set_selection", {
    p_job_id: jobId, p_state: "selected", p_expected_version: 0, p_idempotency_key: key("qa_anon", randomUUID()),
  });
  assert(deniedRpc.error?.code === "42501", `La RPC anon no fue rechazada: ${deniedRpc.error?.code ?? "sin error"}`);
}

async function main() {
  assert(process.env.RADAR_DATA_MODE === "supabase", "RADAR_DATA_MODE debe ser supabase");
  await verifyLocalBoundary();
  const admin = getSupabaseAdminClient();
  assert(admin, "Falta el cliente administrativo de Supabase");

  const token = randomUUID();
  const sourceSlug = `radar-qa-${token}`;
  const jobIds: string[] = [];
  const operationKeys: string[] = [];
  const now = new Date().toISOString();
  const syntheticJobs = Array.from({ length: 5 }, (_, index) => ({
    source: sourceSlug,
    source_label: "Radar QA synthetic",
    external_id: `${token}-${index}`,
    title: `Synthetic QA offer ${index}`,
    company_name: "Synthetic QA Company",
    location_text: "Argentina",
    work_mode: "Remoto",
    canonical_url: `https://example.org/radar-qa/${token}/${index}`,
    original_url: `https://example.org/radar-qa/${token}/${index}`,
    description_text: "Synthetic catalog fixture for issue 33.",
    tags: ["QA", "TypeScript"],
    published_at: now,
    discovered_at: now,
    last_seen_at: now,
    is_active: true,
    is_new: true,
  }));

  const selectionKeys = [
    key("qa_select_first", token), key("qa_select_noop", token),
    key("qa_clear", token), key("qa_reselect", token),
    key("qa_concurrent_a", token), key("qa_concurrent_b", token),
    key("qa_select_three", token), key("qa_select_four", token),
    key("qa_select_inactive", token), key("qa_clear_inactive", token),
  ];
  const statusKeys = [key("qa_status_first", token), key("qa_status_reply", token)];
  const cliSelectionKey = key("qa_cli_select", token);
  const cliStatusKey = key("qa_cli_status", token);
  operationKeys.push(...selectionKeys, ...statusKeys, cliSelectionKey, cliStatusKey);

  try {
    const { data: source, error: sourceError } = await admin.from("sources").upsert({
      slug: sourceSlug, name: "Radar QA synthetic", endpoint: "https://example.org/radar-qa",
    }, { onConflict: "slug" }).select("id").single();
    assert(!sourceError && source, `No se pudo crear la fuente sintetica: ${sourceError?.message ?? "sin respuesta"}`);

    const { data: jobs, error: jobsError } = await admin.from("jobs").insert(syntheticJobs).select("id,external_id");
    assert(!jobsError && jobs?.length === syntheticJobs.length, `No se pudieron crear las ofertas sinteticas: ${jobsError?.message ?? "cantidad inesperada"}`);
    jobIds.push(...(jobs ?? []).map((job) => String(job.id)));
    assert(jobIds.length === 5, "La fixture sintetica no creo cinco ofertas");

    const { error: sourceLinksError } = await admin.from("job_sources").insert(jobIds.map((jobId, index) => ({
      job_id: jobId, source_id: source.id, external_id: syntheticJobs[index].external_id,
      source_url: syntheticJobs[index].original_url,
    })));
    assert(!sourceLinksError, `No se pudieron crear procedencias sinteticas: ${sourceLinksError?.message ?? "error desconocido"}`);

    const firstJobId = jobIds[0];
    const concurrentJobId = jobIds[1];
    const thirdJobId = jobIds[2];
    const fourthJobId = jobIds[3];
    const fifthJobId = jobIds[4];
    const firstSelection = await writeSelection({
      jobId: firstJobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: selectionKeys[0],
    });
    assert(firstSelection.selectionVersion === 1 && !firstSelection.replayed, "La primera seleccion no creo version 1");
    await verifyAnonymousBoundary(process.env.NEXT_PUBLIC_SUPABASE_URL!, firstJobId);

    const replayedSelection = await writeSelection({
      jobId: firstJobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: selectionKeys[0],
    });
    assert(replayedSelection.selectionVersion === 1 && replayedSelection.replayed, "El replay de seleccion no devolvio el recibo original");

    const noOpSelection = await writeSelection({
      jobId: firstJobId, selectionState: "selected", expectedVersion: 1, idempotencyKey: selectionKeys[1],
    });
    assert(noOpSelection.selectionVersion === 1 && !noOpSelection.replayed, "La seleccion repetida con clave nueva cambio la version");

    const { data: noOpEvents, error: noOpEventsError } = await admin.from("offer_selection_events")
      .select("id").eq("job_id", firstJobId);
    assert(!noOpEventsError && noOpEvents?.length === 1, "La seleccion repetida agrego un evento historico redundante");

    const cleared = await writeSelection({
      jobId: firstJobId, selectionState: "cleared", expectedVersion: 1, idempotencyKey: selectionKeys[2],
    });
    assert(cleared.selectionVersion === 2, "El clear no incremento a version 2");
    const markersAfterClear = await listSelectedMarkers();
    const clearedMarker = markersAfterClear.find((marker) => marker.jobId === firstJobId);
    assert(clearedMarker?.selectionState === "cleared" && clearedMarker.selectionVersion === 2,
      "La fila cleared no conservo su version para re-seleccionar");

    const reselected = await writeSelection({
      jobId: firstJobId, selectionState: "selected", expectedVersion: 2, idempotencyKey: selectionKeys[3],
    });
    assert(reselected.selectionVersion === 3, "La re-seleccion no incremento a version 3");
    await expectCatalogError("version de seleccion obsoleta", () => writeSelection({
      jobId: firstJobId, selectionState: "cleared", expectedVersion: 2, idempotencyKey: key("qa_stale", token),
    }), "CONFLICT");
    await expectCatalogError("clave de seleccion reutilizada", () => writeSelection({
      jobId: firstJobId, selectionState: "cleared", expectedVersion: 3, idempotencyKey: selectionKeys[0],
    }), "CONFLICT");

    const concurrentResults = await Promise.allSettled([
      writeSelection({ jobId: concurrentJobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: selectionKeys[4] }),
      writeSelection({ jobId: concurrentJobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: selectionKeys[5] }),
    ]);
    const concurrentSuccesses = concurrentResults.filter((result) => result.status === "fulfilled");
    const concurrentConflicts = concurrentResults.filter((result) => result.status === "rejected" && result.reason instanceof CatalogError && result.reason.code === "CONFLICT");
    assert(concurrentSuccesses.length === 1 && concurrentConflicts.length === 1, "Las escrituras concurrentes no produjeron un unico ganador y un conflicto");
    const { data: concurrentEvents, error: concurrentEventsError } = await admin.from("offer_selection_events")
      .select("id").eq("job_id", concurrentJobId);
    assert(!concurrentEventsError && concurrentEvents?.length === 1, "La concurrencia agrego mas de un evento inicial");

    await writeSelection({ jobId: thirdJobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: selectionKeys[6] });
    await writeSelection({ jobId: fourthJobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: selectionKeys[7] });

    const statusAttemptId = key("qa_attempt", token);
    const statusEvidenceRef = key("qa_evidence", token);
    const status = await reportExternalStatus({
      jobId: firstJobId, externalStatus: "manual_action_required", channel: "portal", attemptId: statusAttemptId,
      evidenceSource: "operator_report", evidenceRef: statusEvidenceRef, reasonCode: "operator_confirmation_required",
      expectedVersion: 0, idempotencyKey: statusKeys[0],
    });
    assert(status.statusVersion === 1 && !status.replayed, "El primer estado externo no creo version 1");
    const statusReplay = await reportExternalStatus({
      jobId: firstJobId, externalStatus: "manual_action_required", channel: "portal", attemptId: statusAttemptId,
      evidenceSource: "operator_report", evidenceRef: statusEvidenceRef, reasonCode: "operator_confirmation_required",
      expectedVersion: 0, idempotencyKey: statusKeys[0],
    });
    assert(statusReplay.statusVersion === 1 && statusReplay.replayed, "El replay de estado externo no devolvio el recibo original");
    await expectCatalogError("estado externo con version obsoleta", () => reportExternalStatus({
      jobId: firstJobId, externalStatus: "reply_received", channel: "email", evidenceSource: "operator_report",
      evidenceRef: key("qa_reply_stale", token), expectedVersion: 0, idempotencyKey: statusKeys[1],
    }), "CONFLICT");
    await expectCatalogError("clave de estado reutilizada", () => reportExternalStatus({
      jobId: firstJobId, externalStatus: "reply_received", channel: "email", evidenceSource: "operator_report",
      evidenceRef: key("qa_reply_conflict", token), expectedVersion: 1, idempotencyKey: statusKeys[0],
    }), "CONFLICT");
    await expectCatalogError("evidencia con email", () => reportExternalStatus({
      jobId: firstJobId, externalStatus: "reply_received", channel: "email", evidenceSource: "operator_report",
      evidenceRef: "person@example.com", expectedVersion: 1, idempotencyKey: key("qa_bad_email", token),
    }), "INVALID_INPUT");
    await expectCatalogError("evidencia con URL", () => reportExternalStatus({
      jobId: firstJobId, externalStatus: "reply_received", channel: "email", evidenceSource: "operator_report",
      evidenceRef: "https://example.org/token", expectedVersion: 1, idempotencyKey: key("qa_bad_url", token),
    }), "INVALID_INPUT");
    await expectCatalogError("razon incompatible", () => reportExternalStatus({
      jobId: firstJobId, externalStatus: "reply_received", channel: "email", evidenceSource: "operator_report",
      evidenceRef: key("qa_reply_bad_reason", token), reasonCode: "operator_confirmation_required",
      expectedVersion: 1, idempotencyKey: key("qa_bad_reason", token),
    }), "INVALID_INPUT");

    const reply = await reportExternalStatus({
      jobId: firstJobId, externalStatus: "reply_received", channel: "email", evidenceSource: "operator_report",
      evidenceRef: key("qa_reply", token), expectedVersion: 1, idempotencyKey: statusKeys[1],
    });
    assert(reply.statusVersion === 2, "El reporte de respuesta no incremento a version 2");
    const readStatus = await getExternalStatus(firstJobId);
    assert(readStatus.externalStatus === "reply_received" && readStatus.statusVersion === 2, "La lectura de estado no coincide con PostgreSQL");

    await expectCatalogError("oferta inexistente en seleccion", () => writeSelection({
      jobId: randomUUID(), selectionState: "selected", expectedVersion: 0, idempotencyKey: key("qa_missing", token),
    }), "OFFER_NOT_FOUND");
    await expectCatalogError("oferta inexistente en estado", () => getExternalStatus(randomUUID()), "OFFER_NOT_FOUND");

    const { error: inactiveError } = await admin.from("jobs").update({ is_active: false }).eq("id", fourthJobId);
    assert(!inactiveError, `No se pudo marcar inactiva la oferta: ${inactiveError?.message ?? "error desconocido"}`);
    const { error: fifthInactiveError } = await admin.from("jobs").update({ is_active: false }).eq("id", fifthJobId);
    assert(!fifthInactiveError, `No se pudo marcar inactiva la quinta oferta: ${fifthInactiveError?.message ?? "error desconocido"}`);
    const inactiveSelection = await writeSelection({
      jobId: fifthJobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: selectionKeys[8],
    });
    assert(inactiveSelection.selectionVersion === 1, "No se pudo seleccionar una oferta ya inactiva");
    const inactiveClear = await writeSelection({
      jobId: fifthJobId, selectionState: "cleared", expectedVersion: 1, idempotencyKey: selectionKeys[9],
    });
    assert(inactiveClear.selectionVersion === 2, "No se pudo limpiar una seleccion de oferta inactiva");
    const firstPage = await listSelectedOffers({ limit: 2 });
    assert(firstPage.items.length === 2 && firstPage.pagination.nextCursor, "La primera pagina no devolvio cursor");
    const secondPage = await listSelectedOffers({ limit: 2, cursor: firstPage.pagination.nextCursor ?? undefined });
    const listedItems = [...firstPage.items, ...secondPage.items];
    const listedIds = listedItems.map((item) => item.jobId);
    assert(listedIds.length === 4 && new Set(listedIds).size === 4, "La paginacion no devolvio las cuatro selecciones sin duplicados");
    assert(listedItems.some((item) => item.jobId === fourthJobId && !item.isActive), "La oferta inactiva no quedo listable con isActive=false");
    assert(listedItems.some((item) => item.jobId === firstJobId && item.externalStatus === "reply_received"), `La lista no proyecto el estado externo actual: ${JSON.stringify(listedItems.map((item) => ({ jobId: item.jobId, externalStatus: item.externalStatus, statusVersion: item.statusVersion })))}`);

    const cliListFirst = await runCli(["list", "--selection-state", "selected", "--limit", "2", "--json"]);
    const cliListFirstJson = parseCliJson("CLI list pagina 1", cliListFirst);
    assert(cliListFirst.code === 0 && cliListFirstJson.version === 1 && cliListFirstJson.origin === "supabase", "CLI list no devolvio un envelope Supabase exitoso");
    const cliFirstPagination = cliListFirstJson.pagination as { nextCursor?: string | null } | undefined;
    const cliCursorValue = cliFirstPagination?.nextCursor;
    assert(typeof cliCursorValue === "string", "CLI list no devolvio cursor de paginacion");
    const cliListSecond = await runCli(["list", "--selection-state", "selected", "--limit", "2", "--cursor", cliCursorValue, "--json"]);
    const cliListSecondJson = parseCliJson("CLI list pagina 2", cliListSecond);
    assert(cliListSecond.code === 0 && Array.isArray(cliListSecondJson.items), "CLI list pagina 2 no fue exitosa");

    const cliSelection = await runCli(["select", "--id", firstJobId, "--selection-state", "selected", "--expected-version", "3", "--idempotency-key", cliSelectionKey, "--json"]);
    const cliSelectionJson = parseCliJson("CLI selection no-op", cliSelection);
    assert(cliSelection.code === 0 && cliSelectionJson.selectionVersion === 3, "CLI selection no-op no preservo la version");
    const cliStatus = await runCli([
      "status", "--id", firstJobId, "--external-status", "cancelled", "--channel", "portal",
      "--evidence-source", "operator_report", "--evidence-ref", key("qa_cli_evidence", token),
      "--reason-code", "operator_cancelled", "--expected-version", "2", "--idempotency-key", cliStatusKey, "--json",
    ]);
    const cliStatusJson = parseCliJson("CLI external status", cliStatus);
    assert(cliStatus.code === 0 && cliStatusJson.statusVersion === 3, "CLI status no creo la version 3");
    const cliGet = await runCli(["get", "--id", firstJobId, "--json"]);
    const cliGetJson = parseCliJson("CLI external status get", cliGet);
    assert(cliGet.code === 0 && cliGetJson.externalStatus === "cancelled" && cliGetJson.statusVersion === 3, "CLI get no recupero el estado persistido");
    const cliMissing = await runCli(["select", "--id", randomUUID(), "--selection-state", "selected", "--expected-version", "0", "--idempotency-key", key("qa_cli_missing", token), "--json"]);
    const cliMissingJson = parseCliJson("CLI offer not found", cliMissing);
    assert(cliMissing.code === 3 && (cliMissingJson.error as { code?: string })?.code === "OFFER_NOT_FOUND", "CLI no asigno codigo 3 a oferta inexistente");
    const cliConflict = await runCli(["select", "--id", firstJobId, "--selection-state", "cleared", "--expected-version", "2", "--idempotency-key", key("qa_cli_conflict", token), "--json"]);
    const cliConflictJson = parseCliJson("CLI conflict", cliConflict);
    assert(cliConflict.code === 4 && (cliConflictJson.error as { code?: string })?.code === "CONFLICT", "CLI no asigno codigo 4 al conflicto de version");
    const cliCursor = await runCli(["list", "--selection-state", "selected", "--cursor", "bad-cursor", "--json"]);
    const cliCursorJson = parseCliJson("CLI invalid cursor", cliCursor);
    assert(cliCursor.code === 7 && (cliCursorJson.error as { code?: string })?.code === "CURSOR_INVALID", "CLI no asigno codigo 7 al cursor invalido");
    const cliBadStatus = await runCli([
      "status", "--id", firstJobId, "--external-status", "reply_received", "--channel", "email",
      "--evidence-source", "operator_report", "--evidence-ref", "person@example.com", "--expected-version", "3",
      "--idempotency-key", key("qa_cli_bad", token), "--json",
    ]);
    const cliBadStatusJson = parseCliJson("CLI invalid evidence", cliBadStatus);
    assert(cliBadStatus.code === 2 && (cliBadStatusJson.error as { code?: string })?.code === "INVALID_INPUT", "CLI no rechazo evidencia invalida con codigo 2");
    const cliUnavailable = await runCli(["list", "--json"], { ...process.env, RADAR_DATA_MODE: "demo" });
    const cliUnavailableJson = parseCliJson("CLI Supabase no configurado", cliUnavailable);
    assert(cliUnavailable.code === 6 && (cliUnavailableJson.error as { code?: string })?.code === "PERSISTENCE_UNAVAILABLE", "CLI no asigno codigo 6 a Supabase no configurado");
    const cliFailure = await runCli([
      "select", "--id", firstJobId, "--selection-state", "selected", "--expected-version", "3",
      "--idempotency-key", key("qa_cli_failure", token), "--json",
    ], { ...process.env, SUPABASE_SERVICE_ROLE_KEY: "not-a-jwt" });
    const cliFailureJson = parseCliJson("CLI error de persistencia", cliFailure);
    assert(cliFailure.code === 5 && (cliFailureJson.error as { code?: string })?.code === "PERSISTENCE_FAILURE", "CLI no asigno codigo 5 al error de persistencia");

    const { data: selectionHistory, error: selectionHistoryError } = await admin.from("offer_selection_events")
      .select("id").in("job_id", jobIds);
    assert(!selectionHistoryError && selectionHistory?.length === 8, "El historial de seleccion no coincide con ocho cambios reales");
    const { data: statusHistory, error: statusHistoryError } = await admin.from("offer_external_status_events")
      .select("id").in("job_id", jobIds);
    assert(!statusHistoryError && statusHistory?.length === 3, "El historial de estados no coincide con tres reportes reales");

    const { error: savedError } = await admin.from("saved_jobs").insert({ job_id: firstJobId, status: "saved" });
    assert(!savedError, `No se pudo crear el marcador guardado: ${savedError?.message ?? "error desconocido"}`);
    const { data: saved, error: savedReadError } = await admin.from("saved_jobs").select("status").eq("job_id", firstJobId).single();
    assert(!savedReadError && saved?.status === "saved", "El marcador guardado no permanecio independiente");

    const nullSelection = await admin.rpc("catalog_set_selection", {
      p_job_id: firstJobId, p_state: null, p_expected_version: 3, p_idempotency_key: key("qa_null_state", token),
    });
    assert(nullSelection.error?.message.includes("INVALID_INPUT"), "La RPC no rechazo p_state NULL con INVALID_INPUT");

    const { data: directEvent, error: directEventError } = await admin.from("offer_external_status_events").insert({
      job_id: concurrentJobId, status: "sent_by_external_operator", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_cross_job_event", token), observed_at: now, idempotency_key: key("qa_cross_job_key", token),
      payload_hash: "1".repeat(64), previous_version: 0, new_version: 1,
    }).select("id").single();
    assert(!directEventError && directEvent, `No se pudo crear el evento sintetico para probar el FK compuesto: ${directEventError?.message ?? "sin respuesta"}`);
    const validProjection = await admin.from("offer_external_status").insert({
      job_id: concurrentJobId, status: "sent_by_external_operator", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_cross_job_event", token), observed_at: now, last_event_id: directEvent.id, version: 1,
    });
    assert(!validProjection.error, `Una proyeccion valida no pudo vincularse con su evento: ${validProjection.error?.message ?? "sin respuesta"}`);
    const { data: directUpdateEvent, error: directUpdateEventError } = await admin.from("offer_external_status_events").insert({
      job_id: concurrentJobId, status: "reply_received", channel: "email", evidence_source: "operator_report",
      evidence_ref: key("qa_direct_update", token), observed_at: now, idempotency_key: key("qa_direct_update_key", token),
      payload_hash: "5".repeat(64), previous_version: 1, new_version: 2,
    }).select("id").single();
    assert(!directUpdateEventError && directUpdateEvent, `No se pudo crear el evento para probar el update valido: ${directUpdateEventError?.message ?? "sin respuesta"}`);
    const validProjectionUpdate = await admin.from("offer_external_status").update({
      status: "reply_received", channel: "email", evidence_source: "operator_report",
      evidence_ref: key("qa_direct_update", token), observed_at: now, last_event_id: directUpdateEvent.id, version: 2,
    }).eq("job_id", concurrentJobId);
    assert(!validProjectionUpdate.error, `Una actualizacion valida de proyeccion fallo: ${validProjectionUpdate.error?.message ?? "sin respuesta"}`);
    const { data: invalidUpdateEvent, error: invalidUpdateEventError } = await admin.from("offer_external_status_events").insert({
      job_id: concurrentJobId, status: "sent_by_external_operator", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_bad_update_version", token), observed_at: now, idempotency_key: key("qa_bad_update_version_key", token),
      payload_hash: "6".repeat(64), previous_version: 0, new_version: 1,
    }).select("id").single();
    assert(!invalidUpdateEventError && invalidUpdateEvent, `No se pudo crear el evento para probar el update de version: ${invalidUpdateEventError?.message ?? "sin respuesta"}`);
    const invalidProjectionUpdate = await admin.from("offer_external_status").update({
      status: "sent_by_external_operator", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_bad_update_version", token), observed_at: now, last_event_id: invalidUpdateEvent.id, version: 1,
    }).eq("job_id", concurrentJobId);
    assert(invalidProjectionUpdate.error?.message.includes("EXTERNAL_STATUS_PROJECTION_VERSION_MISMATCH"), "Una actualizacion directa pudo retroceder la version de la proyeccion");
    const { data: directReasonEvent, error: directReasonEventError } = await admin.from("offer_external_status_events").insert({
      job_id: fifthJobId, status: "manual_action_required", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_reason_event", token), reason_code: "operator_confirmation_required", observed_at: now,
      idempotency_key: key("qa_reason_event_key", token), payload_hash: "3".repeat(64), previous_version: 0, new_version: 1,
    }).select("id").single();
    assert(!directReasonEventError && directReasonEvent, `No se pudo crear el evento para probar reason_code: ${directReasonEventError?.message ?? "sin respuesta"}`);

    const { data: nonInitialEvent, error: nonInitialEventError } = await admin.from("offer_external_status_events").insert({
      job_id: fifthJobId, status: "sent_by_external_operator", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_non_initial_projection", token), observed_at: now, idempotency_key: key("qa_non_initial_projection_key", token),
      payload_hash: "7".repeat(64), previous_version: 1, new_version: 2,
    }).select("id").single();
    assert(!nonInitialEventError && nonInitialEvent, `No se pudo crear el evento para probar el insert no inicial: ${nonInitialEventError?.message ?? "sin respuesta"}`);
    const nonInitialProjection = await admin.from("offer_external_status").insert({
      job_id: fifthJobId, status: "sent_by_external_operator", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_non_initial_projection", token), observed_at: now, last_event_id: nonInitialEvent.id, version: 2,
    });
    assert(nonInitialProjection.error?.message.includes("EXTERNAL_STATUS_PROJECTION_VERSION_MISMATCH"), "Un insert directo pudo iniciar una proyeccion en una version mayor que uno");

    const mismatchedProjection = await admin.from("offer_external_status").insert({
      job_id: fifthJobId, status: "sent_by_external_operator", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_cross_job_projection", token), observed_at: now, last_event_id: directEvent.id, version: 1,
    });
    assert(mismatchedProjection.error, "Una proyeccion pudo referenciar un evento de otro job");

    const mismatchedProjectionData = await admin.from("offer_external_status").insert({
      job_id: fifthJobId, status: "cancelled", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_projection_state_mismatch", token), reason_code: "operator_cancelled",
      observed_at: now, last_event_id: directReasonEvent.id, version: 1,
    });
    assert(mismatchedProjectionData.error?.message.includes("EXTERNAL_STATUS_PROJECTION_MISMATCH"), "Una proyeccion pudo contradecir los datos de su evento sin activar su trigger");

    const invalidReplyEvent = await admin.from("offer_external_status_events").insert({
      job_id: firstJobId, status: "reply_received", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_bad_reply_channel", token), observed_at: now, idempotency_key: key("qa_bad_reply_channel_key", token),
      payload_hash: "2".repeat(64), previous_version: 2, new_version: 3,
    });
    assert(invalidReplyEvent.error, "Un evento reply_received acepto un canal distinto de email");

    const invalidStatusProjection = await admin.from("offer_external_status").insert({
      job_id: fifthJobId, status: "manual_action_required", channel: "portal", evidence_source: "operator_report",
      evidence_ref: key("qa_missing_reason", token), observed_at: now, last_event_id: directReasonEvent.id, version: 1,
    });
    assert(invalidStatusProjection.error, "Una proyeccion de accion requerida acepto reason_code NULL");

    const directInvalidEvent = await admin.from("offer_external_status_events").insert({
      job_id: firstJobId, status: "sent_by_external_operator", channel: "email", evidence_source: "operator_report",
      evidence_ref: "bad reference", observed_at: now, idempotency_key: key("qa_direct_invalid", token),
      payload_hash: "0".repeat(64), previous_version: 0, new_version: 1,
    });
    assert(directInvalidEvent.error, "Una escritura directa invalida eludio las restricciones de evidencia");

    const directNullGmailEvent = await admin.from("offer_external_status_events").insert({
      job_id: fifthJobId, status: "sent_by_external_operator", channel: null, evidence_source: "gmail",
      evidence_ref: key("qa_null_gmail", token), observed_at: now, idempotency_key: key("qa_null_gmail_key", token),
      payload_hash: "4".repeat(64), previous_version: 0, new_version: 1,
    });
    assert(directNullGmailEvent.error, "Un evento Gmail acepto channel NULL");

    const restrictedDelete = await admin.from("jobs").delete().eq("id", firstJobId);
    assert(restrictedDelete.error, "Una oferta con historial se pudo eliminar sin restriccion");

    logEvent("info", "verify.offer_selection.ok", {
      syntheticJobs: jobIds.length, selectedOffers: listedIds.length,
      selectionEvents: selectionHistory?.length ?? 0, statusEvents: statusHistory?.length ?? 0, statusVersion: 3,
      concurrentWinners: concurrentSuccesses.length, paginationPages: 2,
      inactiveListed: true, restrictedDelete: true, rpcBoundaryChecked: true,
      cliExitCodes: [0, 2, 3, 4, 5, 6, 7],
    });
  } finally {
    const statusProjection = await admin.from("offer_external_status").delete().in("job_id", jobIds);
    const statusEvents = await admin.from("offer_external_status_events").delete().in("job_id", jobIds);
    const selectionProjection = await admin.from("offer_selections").delete().in("job_id", jobIds);
    const selectionEvents = await admin.from("offer_selection_events").delete().in("job_id", jobIds);
    const operationKeyRows = operationKeys.length
      ? await admin.from("catalog_operation_keys").delete().in("idempotency_key", operationKeys)
      : { error: null };
    const savedRows = await admin.from("saved_jobs").delete().in("job_id", jobIds);
    const sourceLinks = await admin.from("job_sources").delete().in("job_id", jobIds);
    const jobs = await admin.from("jobs").delete().in("id", jobIds);
    const source = await admin.from("sources").delete().eq("slug", sourceSlug);
    const cleanupError = [statusProjection, statusEvents, selectionProjection, selectionEvents, operationKeyRows, savedRows, sourceLinks, jobs, source]
      .map((result) => result.error).find(Boolean);
    if (cleanupError) {
      logError("verify.offer_selection.cleanup_failed", cleanupError);
      process.exitCode = 1;
    }
    const [remainingJobs, remainingSelections, remainingSelectionEvents, remainingStatusProjection, remainingStatusEvents, remainingSavedJobs, remainingSourceLinks, remainingSource, remainingKeys] = await Promise.all([
      admin.from("jobs").select("id", { count: "exact", head: true }).in("id", jobIds),
      admin.from("offer_selections").select("job_id", { count: "exact", head: true }).in("job_id", jobIds),
      admin.from("offer_selection_events").select("id", { count: "exact", head: true }).in("job_id", jobIds),
      admin.from("offer_external_status").select("job_id", { count: "exact", head: true }).in("job_id", jobIds),
      admin.from("offer_external_status_events").select("id", { count: "exact", head: true }).in("job_id", jobIds),
      admin.from("saved_jobs").select("job_id", { count: "exact", head: true }).in("job_id", jobIds),
      admin.from("job_sources").select("job_id", { count: "exact", head: true }).in("job_id", jobIds),
      admin.from("sources").select("id", { count: "exact", head: true }).eq("slug", sourceSlug),
      operationKeys.length
        ? admin.from("catalog_operation_keys").select("idempotency_key", { count: "exact", head: true }).in("idempotency_key", operationKeys)
        : Promise.resolve({ count: 0, error: null }),
    ]);
    const residualError = [remainingJobs, remainingSelections, remainingSelectionEvents, remainingStatusProjection, remainingStatusEvents, remainingSavedJobs, remainingSourceLinks, remainingSource, remainingKeys]
      .map((result) => result.error).find(Boolean);
    const residualCount = [remainingJobs, remainingSelections, remainingSelectionEvents, remainingStatusProjection, remainingStatusEvents, remainingSavedJobs, remainingSourceLinks, remainingSource, remainingKeys]
      .reduce((total, result) => total + (result.count ?? 0), 0);
    if (residualError || residualCount !== 0) {
      logError("verify.offer_selection.cleanup_incomplete", residualError ?? new Error(`Quedaron ${residualCount} filas sinteticas`));
      process.exitCode = 1;
    }
  }
}

try {
  await main();
} catch (error) {
  logError("verify.offer_selection.failed", error);
  process.exit(1);
}
