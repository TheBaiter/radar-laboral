"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { z } from "zod";
import { notifyError, notifyWarningOnce } from "./notifications";
import { saveSettings, useSettingsSnapshot } from "./local-preferences";

type Settings = {
  roles: string;
  technologies: string;
  locations: string;
  mode: string;
  dailySearch: boolean;
  retainRaw: boolean;
};

const settingsSchema = z.object({
  roles: z.string().trim().max(500),
  technologies: z.string().trim().max(500),
  locations: z.string().trim().max(500),
  mode: z.enum(["Remoto e híbrido", "Solo remoto", "Cualquier modalidad"]),
  dailySearch: z.boolean(),
  retainRaw: z.boolean(),
});

const defaults: Settings = { roles: "Backend Developer, Full Stack, .NET", technologies: "TypeScript, React, Node.js, C#, SQL", locations: "Argentina, LATAM, remoto internacional", mode: "Remoto e híbrido", dailySearch: true, retainRaw: true };

export function SettingsForm() {
  useEffect(() => {
    notifyWarningOnce("settings:local-persistence", "Las preferencias se guardan solo en este navegador hasta conectar la persistencia.");
  }, []);
  const snapshot = useSettingsSnapshot();
  const persistedSettings = useMemo(() => {
    try {
      const stored: unknown = JSON.parse(snapshot);
      const parsed = settingsSchema.safeParse(stored);
      return parsed.success ? parsed.data : defaults;
    } catch { return defaults; }
  }, [snapshot]);
  const [draft, setDraft] = useState<Settings | null>(null);
  const settings = draft ?? persistedSettings;
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSaved(false);
    setDraft((current) => ({ ...(current ?? settings), [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings.roles.trim() || !settings.technologies.trim()) {
      const message = "Completá puestos de interés y tecnologías para guardar las preferencias.";
      setError(message);
      notifyError("Revisá los campos requeridos para guardar.");
      setSaved(false);
      return;
    }
    setError("");
    const parsed = settingsSchema.safeParse(settings);
    if (!parsed.success) {
      const message = "Revisá los valores de configuración e intentá nuevamente.";
      setError(message);
      notifyError("No se pudieron validar las preferencias.");
      setSaved(false);
      return;
    }
    saveSettings(parsed.data);
    setSaved(true);
  }

  return <form className="space-y-4" onSubmit={handleSubmit} noValidate>
    <section className="surface-card p-5"><h2 className="text-[15px] font-semibold">Preferencias principales</h2><p className="mt-1 text-[11px] text-[var(--ink-muted)]">Se guardan en este navegador mientras la persistencia de perfil no esté conectada.</p><div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="field-label" htmlFor="roles">Puestos de interés<input id="roles" value={settings.roles} onChange={(event) => update("roles", event.target.value)} className="field-input" /></label>
      <label className="field-label" htmlFor="technologies">Tecnologías<input id="technologies" value={settings.technologies} onChange={(event) => update("technologies", event.target.value)} className="field-input" /></label>
      <label className="field-label" htmlFor="locations">Ubicaciones<input id="locations" value={settings.locations} onChange={(event) => update("locations", event.target.value)} className="field-input" /></label>
      <label className="field-label" htmlFor="mode">Modalidad<select id="mode" value={settings.mode} onChange={(event) => update("mode", event.target.value)} className="field-input"><option>Remoto e híbrido</option><option>Solo remoto</option><option>Cualquier modalidad</option></select></label>
    </div></section>
    <section className="surface-card p-5" id="fuentes"><h2 className="text-[15px] font-semibold">Fuentes y frecuencia</h2><div className="mt-4 divide-y divide-[var(--line)]"><label className="flex items-center justify-between gap-4 py-3 text-[12px]" htmlFor="daily-search"><span><strong className="block">Búsqueda diaria</strong><span className="text-[11px] text-[var(--ink-muted)]">Ejecutar al iniciar manualmente o por tarea programada</span></span><input id="daily-search" type="checkbox" checked={settings.dailySearch} onChange={(event) => update("dailySearch", event.target.checked)} className="h-4 w-4 accent-[var(--signal)]" /></label><label className="flex items-center justify-between gap-4 py-3 text-[12px]" htmlFor="retain-raw"><span><strong className="block">Guardar datos originales</strong><span className="text-[11px] text-[var(--ink-muted)]">Necesario para depurar cambios de los proveedores</span></span><input id="retain-raw" type="checkbox" checked={settings.retainRaw} onChange={(event) => update("retainRaw", event.target.checked)} className="h-4 w-4 accent-[var(--signal)]" /></label></div></section>
    {error && <p role="alert" className="rounded-xl border border-[#e3bcbc] bg-[#fff4f4] px-4 py-3 text-[12px] text-[#8d4545]">{error}</p>}
    {saved && <p role="status" className="rounded-xl border border-[#b7ded1] bg-[var(--signal-soft)] px-4 py-3 text-[12px] text-[var(--signal-dark)]">Preferencias guardadas en este navegador.</p>}
    <button type="submit" className="button-link">Guardar preferencias</button>
  </form>;
}
