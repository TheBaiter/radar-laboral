import { z } from "zod";
import { asWorkMode, createNormalizedJob, ConnectorHttpError, type ConnectorContext, type JobConnector, type NormalizedJob } from "./contracts";
import type { AtsBoardConfig } from "../jobs/search-contract";

const MAX_RESPONSE_BYTES = 4_000_000;
const UNKNOWN_DATE = "1970-01-01T00:00:00.000Z";
const greenhouseItemSchema = z.object({
  id: z.union([z.string(), z.number()]), title: z.string().min(1),
  absolute_url: z.string().url(), location: z.object({ name: z.string().nullish() }).nullish(),
  content: z.string().nullish(), updated_at: z.string().nullish(),
  first_published_at: z.string().nullish(), departments: z.array(z.object({ name: z.string() })).nullish(),
});
const leverItemSchema = z.object({
  id: z.string().min(1), text: z.string().min(1), hostedUrl: z.string().url(),
  descriptionPlain: z.string().nullish(), description: z.string().nullish(),
  createdAt: z.number().nullish(), workplaceType: z.string().nullish(),
  categories: z.object({
    location: z.string().nullish(), team: z.string().nullish(),
    department: z.string().nullish(), commitment: z.string().nullish(),
  }).nullish(),
  salaryRange: z.object({
    min: z.number().nullish(), max: z.number().nullish(),
    currency: z.string().nullish(), interval: z.string().nullish(),
  }).nullish(),
});
const ashbyItemSchema = z.object({
  id: z.string().nullish(), title: z.string().min(1), jobUrl: z.string().url(),
  location: z.string().nullish(), isListed: z.boolean().nullish(), isRemote: z.boolean().nullish(),
  workplaceType: z.string().nullish(), department: z.string().nullish(), team: z.string().nullish(),
  descriptionPlain: z.string().nullish(), descriptionHtml: z.string().nullish(),
  publishedAt: z.string().nullish(),
  compensation: z.object({ compensationTierSummary: z.string().nullish() }).nullish(),
});

function publicHttpsUrl(value: string): boolean {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}
function dateOrUnknown(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return UNKNOWN_DATE;
  const value = typeof input === "number" ? input : Date.parse(input);
  return Number.isFinite(value) ? new Date(value).toISOString() : UNKNOWN_DATE;
}
function salaryText(value: z.infer<typeof leverItemSchema>["salaryRange"]): string | null {
  if (!value || (value.min == null && value.max == null)) return null;
  const amount = [value.min, value.max].filter((v): v is number => v != null).join(" - ");
  return [value.currency, amount, value.interval ? "/ " + value.interval : ""].filter(Boolean).join(" ");
}
function matching(job: NormalizedJob, context: ConnectorContext): boolean {
  const searchable = [job.title, job.company, job.description, job.location, ...job.tags].join(" ").toLowerCase();
  const terms = (context.query ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.some((term) => !searchable.includes(term))) return false;
  if ((context.keywords ?? []).some((term) => !searchable.includes(term.toLowerCase()))) return false;
  if (context.locations?.length && !context.locations.some((place) => job.location.toLowerCase().includes(place.toLowerCase()))) return false;
  if (context.workModes?.length && !context.workModes.includes(job.workMode)) return false;
  return true;
}

/** Bounded unauthenticated JSON GET against an endpoint built only from fixed ATS hosts. */
async function getPublicBoardJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const target = new URL(url);
  if (target.protocol !== "https:" || !["boards-api.greenhouse.io", "api.lever.co", "api.eu.lever.co", "api.ashbyhq.com"].includes(target.hostname)) {
    throw new Error("Host ATS no autorizado");
  }
  const response = await fetch(target, {
    method: "GET", redirect: "manual", headers: { Accept: "application/json", "User-Agent": "radar-laboral/0.1" },
    cache: "no-store", signal,
  });
  if (!response.ok || response.status >= 300) throw new ConnectorHttpError(response.status, target.hostname, response.headers.get("retry-after"));
  if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("json")) throw new Error("La API ATS no devolvio JSON");
  if (Number(response.headers.get("content-length") ?? 0) > MAX_RESPONSE_BYTES) throw new Error("La respuesta ATS supera el limite de bytes");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("La API ATS devolvio un cuerpo vacio");
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      total += part.value.byteLength;
      if (total > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new Error("La respuesta ATS supera el limite de bytes");
      }
      chunks.push(part.value);
    }
  } finally {
    reader.releaseLock();
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(merged)) as unknown;
}

async function greenhouseJobs(board: AtsBoardConfig, context: ConnectorContext): Promise<NormalizedJob[]> {
  const base = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board.board)}`;
  const response = z.object({ jobs: z.array(z.unknown()) }).parse(await getPublicBoardJson(base + "/jobs?content=true", context.signal));
  // The board endpoint supplies the organization name; the slug itself is not a verified company name.
  let company = "Tablero " + board.board;
  try {
    const metadata = z.object({ name: z.string().min(1) }).parse(await getPublicBoardJson(base, context.signal));
    company = metadata.name;
  } catch {
    // Board metadata is auxiliary. A failed name request must not discard valid public postings.
  }
  const jobs: NormalizedJob[] = [];
  for (const raw of response.jobs) {
    const parsed = greenhouseItemSchema.safeParse(raw);
    if (!parsed.success || !publicHttpsUrl(parsed.data.absolute_url)) continue;
    const job = parsed.data;
    const location = job.location?.name || "No informado";
    const normalized = createNormalizedJob({
      source: "greenhouse", sourceLabel: "Greenhouse / " + board.board,
      externalId: board.board + ":" + job.id, title: job.title, company, location,
      workMode: asWorkMode(location), salary: null,
      postedAt: dateOrUnknown(job.first_published_at),
      url: job.absolute_url, description: job.content ?? "",
      tags: job.departments?.map((department) => department.name) ?? [],
    });
    if (matching(normalized, context)) jobs.push(normalized);
    if (jobs.length >= (context.limit ?? 25)) break;
  }
  return jobs;
}

async function leverJobs(board: AtsBoardConfig, context: ConnectorContext): Promise<NormalizedJob[]> {
  const host = board.region === "eu" ? "api.eu.lever.co" : "api.lever.co";
  const base = `https://${host}/v0/postings/${encodeURIComponent(board.board)}`;
  const result: NormalizedJob[] = [];
  const wanted = context.limit ?? 25;
  // At most three bounded pages per board. The query is matched locally against published fields.
  for (let page = 0; page < 3 && result.length < wanted; page++) {
    const raw = await getPublicBoardJson(`${base}?mode=json&skip=${page * 100}&limit=100`, context.signal);
    if (!Array.isArray(raw)) throw new Error("Lever devolvio una lista invalida");
    for (const entry of raw) {
      const parsed = leverItemSchema.safeParse(entry);
      if (!parsed.success || !publicHttpsUrl(parsed.data.hostedUrl)) continue;
      const job = parsed.data;
      const location = job.categories?.location || "No informado";
      const normalized = createNormalizedJob({
        source: "lever", sourceLabel: "Lever / " + board.board,
        externalId: board.board + ":" + (board.region ?? "global") + ":" + job.id,
        title: job.text, company: board.board, location,
        workMode: asWorkMode(job.workplaceType ?? location), salary: salaryText(job.salaryRange),
        postedAt: dateOrUnknown(job.createdAt), url: job.hostedUrl,
        description: job.descriptionPlain ?? job.description ?? "",
        tags: [job.categories?.team, job.categories?.department, job.categories?.commitment].filter((v): v is string => Boolean(v)),
      });
      if (matching(normalized, context)) result.push(normalized);
      if (result.length >= wanted) break;
    }
    if (raw.length < 100) break;
  }
  return result;
}

async function ashbyJobs(board: AtsBoardConfig, context: ConnectorContext): Promise<NormalizedJob[]> {
  const baseUrl = `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(board.board)}`;
  let raw: unknown;
  try {
    raw = await getPublicBoardJson(`${baseUrl}?includeCompensation=true`, context.signal);
  } catch (error) {
    if (!(error instanceof ConnectorHttpError) || error.status !== 404) throw error;
    // Compensation is optional in Ashby's public contract; some boards reject the query parameter.
    raw = await getPublicBoardJson(baseUrl, context.signal);
  }
  const response = z.object({ jobs: z.array(z.unknown()) }).parse(raw);
  const result: NormalizedJob[] = [];
  for (const entry of response.jobs) {
    const parsed = ashbyItemSchema.safeParse(entry);
    if (!parsed.success || parsed.data.isListed === false || !publicHttpsUrl(parsed.data.jobUrl)) continue;
    const job = parsed.data;
    const location = job.location || "No informado";
    const normalized = createNormalizedJob({
      source: "ashby", sourceLabel: "Ashby / " + board.board,
      externalId: board.board + ":" + (job.id ?? job.jobUrl),
      title: job.title, company: board.board, location,
      workMode: job.isRemote ? "Remoto" : asWorkMode(job.workplaceType ?? location),
      salary: job.compensation?.compensationTierSummary ?? null,
      postedAt: dateOrUnknown(job.publishedAt), url: job.jobUrl,
      description: job.descriptionPlain ?? job.descriptionHtml ?? "",
      tags: [job.department, job.team].filter((v): v is string => Boolean(v)),
    });
    if (matching(normalized, context)) result.push(normalized);
    if (result.length >= (context.limit ?? 25)) break;
  }
  return result;
}

/** Each configured company board is an isolated connector for source-level failure reporting. */
export function createAtsConnectors(boards: readonly AtsBoardConfig[]): JobConnector[] {
  return boards.map((board): JobConnector => ({
    id: `${board.source}:${board.region ?? "global"}:${board.board}`,
    sourceId: board.source, transport: "api", provider: "native",
    label: `${board.source} / ${board.board}`,
    endpoint: board.source === "greenhouse" ? "https://boards-api.greenhouse.io" :
      board.source === "lever" ? `https://${board.region === "eu" ? "api.eu.lever.co" : "api.lever.co"}` : "https://api.ashbyhq.com",
    capabilities: ["API publica", "Tablero por empresa", "Sin clave de API"],
    filterSupport: { keywords: () => "exact", locations: () => "exact", workModes: () => "exact" },
    fetchJobs: (context = {}) => board.source === "greenhouse" ? greenhouseJobs(board, context) :
      board.source === "lever" ? leverJobs(board, context) : ashbyJobs(board, context),
  }));
}
