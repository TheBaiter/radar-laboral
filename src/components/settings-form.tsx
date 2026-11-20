'use client';

import { useEffect, useState } from "react";
import { defaultCollectionSources, parseSearchCriteria } from "@/lib/jobs/search-contract";
import { searchSourceCatalog } from "@/lib/jobs/search-catalog";
import { settingsToSearchCriteria, type SettingsFormValues } from "./settings-form-contract";

const preferencesKey = "radar-laboral:v1:search-preferences";
const enabledSources = searchSourceCatalog.filter((source) => source.availability !== "unavailable");
const workModeOptions = ["Remoto", "Híbrido", "Presencial"];

const initialValues: SettingsFormValues = {
  query: "",
  keywords: "",
  locations: "",
  workModes: [],
  limit: 25,
  sourceMode: "all-enabled",
  sources: [...defaultCollectionSources],
  atsBoards: "",
};

type Feedback = { tone: "success" | "error"; text: string } | null;
type RunPayload = {
  status?: string;
  persistedCount?: number;
  error?: string;
  plan?: {
    state?: string;
    skippedSources?: Array<{ source: string; reason: string }>;
  };
};

function partialRunNote(payload: RunPayload): string {
  if (payload.plan?.state !== "partial") return "";
  const skipped = payload.plan.skippedSources?.map((item) => item.source).filter(Boolean) ?? [];
  return skipped.length > 0 ? ` Fuentes omitidas: ${skipped.join(", ")}.` : " La ejecución fue parcial.";
}

function isSource(value: unknown): value is SettingsFormValues["sources"][number] {
  return typeof value === "string" && enabledSources.some((source) => source.id === value);
}

function readPreferences(): SettingsFormValues | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(preferencesKey);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<SettingsFormValues> | null;
    if (!stored || typeof stored !== "object") return null;
    return {
      query: typeof stored.query === "string" ? stored.query : initialValues.query,
      keywords: typeof stored.keywords === "string" ? stored.keywords : initialValues.keywords,
      locations: typeof stored.locations === "string" ? stored.locations : initialValues.locations,
      workModes: Array.isArray(stored.workModes) ? stored.workModes.filter((value): value is string => typeof value === "string" && workModeOptions.includes(value)) : initialValues.workModes,
      limit: typeof stored.limit === "number" && Number.isInteger(stored.limit) ? stored.limit : initialValues.limit,
      sourceMode: stored.sourceMode === "selected-sources" ? "selected-sources" : initialValues.sourceMode,
      sources: Array.isArray(stored.sources) ? stored.sources.filter(isSource) : initialValues.sources,
      atsBoards: typeof stored.atsBoards === "string" ? stored.atsBoards : "",
    };
  } catch {
    return null;
  }
}

/** Collects technical search criteria locally and starts only an explicit manual run. */
export function SettingsForm() {
  const [values, setValues] = useState<SettingsFormValues>(initialValues);
  const [savedValues, setSavedValues] = useState<SettingsFormValues | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<Feedback>(null);
  const [runFeedback, setRunFeedback] = useState<Feedback>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const stored = readPreferences();
    if (!stored) return;
    queueMicrotask(() => {
      setValues(stored);
      setSavedValues(stored);
    });
  }, []);

  function updateValue<Key extends keyof SettingsFormValues>(key: Key, value: SettingsFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function toggleSource(source: SettingsFormValues["sources"][number]) {
    updateValue("sources", values.sources.includes(source) ? values.sources.filter((item) => item !== source) : [...values.sources, source]);
  }

  function toggleWorkMode(workMode: string) {
    updateValue("workModes", values.workModes.includes(workMode) ? values.workModes.filter((item) => item !== workMode) : [...values.workModes, workMode]);
  }

  function savePreferences() {
    if (!Number.isInteger(values.limit) || values.limit < 1 || values.limit > 100) {
      setSaveFeedback({ tone: "error", text: "El límite debe ser un número entero entre 1 y 100." });
      return;
    }
    if (values.sourceMode === "selected-sources" && values.sources.length === 0) {
      setSaveFeedback({ tone: "error", text: "Elegí al menos una fuente antes de guardar." });
      return;
    }
    try {
      const normalized = parseSearchCriteria(settingsToSearchCriteria(values));
      if (values.sourceMode === "selected-sources" && values.sources.some((source) => ["greenhouse", "lever", "ashby"].includes(source) && !normalized.providerOptions.atsBoards?.some((board) => board.source === source))) {
        throw new Error("Cada ATS seleccionado requiere al menos un tablero configurado.");
      }
      window.localStorage.setItem(preferencesKey, JSON.stringify(values));
      setSavedValues(values);
      setSaveFeedback({ tone: "success", text: "Configuración guardada en este navegador. Guardar no inicia una búsqueda." });
      setRunFeedback(null);
    } catch (error) {
      setSaveFeedback({ tone: "error", text: error instanceof Error ? error.message : "No se pudo guardar la configuración local." });
    }
  }

  async function runSearch() {
    setRunFeedback(null);
    if (!savedValues) {
      setRunFeedback({ tone: "error", text: "Guardá la configuración antes de buscar." });
      return;
    }
    if (savedValues.sourceMode === "selected-sources" && savedValues.sources.length === 0) {
      setRunFeedback({ tone: "error", text: "Elegí al menos una fuente y guardá la configuración." });
      return;
    }

    setRunning(true);
    try {
      const response = await fetch("/api/collections/run", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(settingsToSearchCriteria(savedValues)),
      });
      const payload = await response.json() as RunPayload;
      if (!response.ok) {
        setRunFeedback({ tone: "error", text: `${payload.error ?? "La búsqueda no pudo completarse."}${partialRunNote(payload)}` });
        return;
      }
      setRunFeedback({ tone: "success", text: `Búsqueda completada. ${payload.persistedCount ?? 0} ofertas nuevas o actualizadas.${partialRunNote(payload)}` });
    } catch {
      setRunFeedback({ tone: "error", text: "No se pudo contactar la ejecución local." });
    } finally {
      setRunning(false);
    }
  }

  const hasUnsavedChanges = savedValues !== null && JSON.stringify(values) !== JSON.stringify(savedValues);
  const invalidLimit = !Number.isInteger(values.limit) || values.limit < 1 || values.limit > 100;
  const atsBoardError = saveFeedback?.tone === "error" && (saveFeedback.text.startsWith("Tablero ATS invalido") || saveFeedback.text.includes("Cada ATS seleccionado requiere"));
  const canRun = savedValues !== null && !hasUnsavedChanges && !invalidLimit;
  const includesLocalWeb = values.sourceMode === "selected-sources" && values.sources.includes("local-web");

  return <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void runSearch(); }}>
    <fieldset disabled={running} className="space-y-4 border-0 p-0">
    <section className="surface-card p-5" aria-labelledby="criteria-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Criterios técnicos</p>
          <h2 id="criteria-title" className="mt-1 text-[17px] font-semibold">Definí qué ofertas querés traer.</h2>
          <p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[var(--ink-muted)]">Estos datos describen una búsqueda de catálogo. No incluyen identidad, CV ni información de postulaciones.</p>
        </div>
        <span className="rounded-full bg-[var(--signal-soft)] px-3 py-1.5 text-[10px] font-bold text-[var(--signal-dark)]">{includesLocalWeb ? "API pública + sitios oficiales" : "API pública"}</span>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="field-label md:col-span-2" htmlFor="search-query">Consulta general
          <input id="search-query" className="field-input" value={values.query} onChange={(event) => updateValue("query", event.target.value)} placeholder="Backend .NET, Node.js, data" />
        </label>
        <label className="field-label" htmlFor="search-keywords">Palabras clave
          <input id="search-keywords" className="field-input" value={values.keywords} onChange={(event) => updateValue("keywords", event.target.value)} placeholder="TypeScript, PostgreSQL" />
          <span className="mt-1 block text-[10px] font-normal text-[var(--ink-muted)]">Separadas por coma.</span>
        </label>
        <label className="field-label" htmlFor="search-locations">Ubicaciones
          <input id="search-locations" className="field-input" value={values.locations} onChange={(event) => updateValue("locations", event.target.value)} placeholder="Argentina, LATAM" />
          <span className="mt-1 block text-[10px] font-normal text-[var(--ink-muted)]">La cobertura depende de cada proveedor.</span>
        </label>
        <label className="field-label" htmlFor="search-limit">Límite por fuente
          <input id="search-limit" className="field-input" type="number" min={1} max={100} aria-invalid={invalidLimit} aria-describedby="limit-help" value={values.limit} onChange={(event) => updateValue("limit", Number(event.target.value))} />
          <span id="limit-help" className={`mt-1 block text-[10px] font-normal ${invalidLimit ? "text-[#a04b3c]" : "text-[var(--ink-muted)]"}`}>{invalidLimit ? "Usá un entero entre 1 y 100." : "Máximo solicitado por fuente."}</span>
        </label>
        <fieldset>
          <legend className="field-label">Modalidad</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {workModeOptions.map((workMode) => <label key={workMode} className="flex min-h-[38px] items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-[11px] text-[var(--ink-muted)]">
              <input type="checkbox" checked={values.workModes.includes(workMode)} onChange={() => toggleWorkMode(workMode)} />
              {workMode}
            </label>)}
          </div>
        </fieldset>
      </div>
    </section>

    <section className="surface-card p-5" id="fuentes" aria-labelledby="sources-title">
      <div>
        <p className="eyebrow">Fuentes</p>
        <h2 id="sources-title" className="mt-1 text-[17px] font-semibold">Elegí el alcance de esta búsqueda.</h2>
      </div>
      <fieldset className="mt-5">
        <legend className="sr-only">Modo de selección de fuentes</legend>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex gap-3 rounded-xl border border-[var(--line)] p-3 text-[12px]">
            <input type="radio" name="source-mode" aria-describedby="sources-help" checked={values.sourceMode === "all-enabled"} onChange={() => updateValue("sourceMode", "all-enabled")} />
            <span><span className="block font-semibold">Todas las fuentes habilitadas</span><span className="mt-1 block text-[11px] leading-5 text-[var(--ink-muted)]">Consulta las fuentes nativas y los tableros empresariales configurados; informa los filtros no admitidos.</span></span>
          </label>
          <label className="flex gap-3 rounded-xl border border-[var(--line)] p-3 text-[12px]">
            <input type="radio" name="source-mode" aria-describedby="sources-help" checked={values.sourceMode === "selected-sources"} onChange={() => updateValue("sourceMode", "selected-sources")} />
            <span><span className="block font-semibold">Fuentes seleccionadas</span><span className="mt-1 block text-[11px] leading-5 text-[var(--ink-muted)]">Ejecuta sólo las que marques abajo.</span></span>
          </label>
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="field-label text-[11px]">Fuentes disponibles</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {enabledSources.map((source) => <label key={source.id} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] ${values.sourceMode === "selected-sources" ? "border-[var(--line)]" : "border-transparent bg-[var(--surface-soft)] text-[var(--ink-muted)]"}`}>
            <input type="checkbox" disabled={values.sourceMode !== "selected-sources"} checked={values.sources.includes(source.id)} onChange={() => toggleSource(source.id)} />
            {source.label}
          </label>)}
        </div>
      </fieldset>
      <div className="mt-5 rounded-xl bg-[var(--surface-soft)] p-4">
        <label htmlFor="ats-boards" className="field-label">Tableros públicos de empresas (Greenhouse, Lever, Ashby)</label>
        <textarea id="ats-boards" className="field-input mt-2 min-h-[100px] w-full" value={values.atsBoards ?? ""} onChange={(event) => updateValue("atsBoards", event.target.value)} placeholder={"greenhouse:empresa\nlever:empresa\nlever-eu:empresa\nashby:empresa"} aria-invalid={atsBoardError} aria-describedby={atsBoardError ? "ats-boards-help save-feedback" : "ats-boards-help"} />
        <p id="ats-boards-help" className="mt-2 text-[11px] leading-5 text-[var(--ink-muted)]">Un tablero por línea; utilizá el identificador real de la página de empleos de la empresa. Se guardan solo referencias públicas en este navegador. No se consultan automáticamente.</p>
      </div>
      <p id="sources-help" className="mt-4 border-t border-[var(--line)] pt-4 text-[11px] leading-5 text-[var(--ink-muted)]">Las palabras clave, ubicaciones y modalidades pueden tener cobertura parcial según la fuente. Si una fuente seleccionada no puede aplicar un filtro exactamente, la búsqueda se bloquea; con todas las fuentes, esa fuente se omite y el resultado lo informa. Los ATS necesitan tableros concretos. El filtro de ubicación compara texto publicado y no garantiza elegibilidad laboral. LinkedIn continúa no disponible; Apify y scraping general siguen bloqueados. “Empleadores locales” revisa únicamente páginas oficiales curadas.</p>
    </section>
    </fieldset>

    <section className="surface-card flex flex-wrap items-center justify-between gap-4 p-5" aria-label="Acciones de búsqueda">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold">La búsqueda usa la última configuración guardada.</p>
        <p className="mt-1 text-[11px] leading-5 text-[var(--ink-muted)]">Guardar conserva criterios en este navegador. Buscar solicita persistencia real y registra la ejecución técnica.</p>
        {hasUnsavedChanges && <p className="mt-2 text-[11px] text-[#a56129]" role="status">Hay cambios sin guardar.</p>}
        {saveFeedback && <p id="save-feedback" className={`mt-2 text-[11px] ${saveFeedback.tone === "error" ? "text-[#a04b3c]" : "text-[var(--signal-dark)]"}`} role="status">{saveFeedback.text}</p>}
        {runFeedback && <p className={`mt-2 text-[11px] ${runFeedback.tone === "error" ? "text-[#a04b3c]" : "text-[var(--signal-dark)]"}`} role="status" aria-live="polite">{runFeedback.text}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="button-link button-link-secondary" onClick={savePreferences} disabled={running}>Guardar configuración</button>
        <button type="submit" className="button-link" disabled={running || !canRun}>{running ? "Buscando…" : "Buscar ofertas"}</button>
      </div>
    </section>
  </form>;
}
