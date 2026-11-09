import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

export const savedJobsKey = "radar-laboral:v1:saved-jobs";
export const settingsKey = "radar-laboral:v1:settings";

let savedSnapshot = "[]";
let savedInitialized = false;
let settingsSnapshot = "null";
let settingsInitialized = false;
const savedListeners = new Set<() => void>();
const settingsListeners = new Set<() => void>();

function readStorage(key: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  try { return window.localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}

function getSavedSnapshot() {
  if (!savedInitialized) { savedSnapshot = readStorage(savedJobsKey, "[]"); savedInitialized = true; }
  return savedSnapshot;
}

function getSettingsSnapshot() {
  if (!settingsInitialized) { settingsSnapshot = readStorage(settingsKey, "null"); settingsInitialized = true; }
  return settingsSnapshot;
}

function subscribeToStorage(key: string, listeners: Set<() => void>, update: (value: string) => void, callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== key) return;
    update(event.newValue ?? (key === settingsKey ? "null" : "[]"));
    listeners.forEach((listener) => listener());
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(callback); window.removeEventListener("storage", onStorage); };
}

export function useSavedJobIds() {
  const snapshot = useSyncExternalStore((callback) => subscribeToStorage(savedJobsKey, savedListeners, (value) => { savedSnapshot = value; }, callback), getSavedSnapshot, () => "[]");
  return useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(snapshot);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
    } catch { return []; }
  }, [snapshot]);
}

export function updateSavedJob(id: string, saved: boolean) {
  const ids = new Set(parseStringArray(savedSnapshot, "[]"));
  if (saved) ids.add(id); else ids.delete(id);
  savedSnapshot = JSON.stringify([...ids]);
  try { window.localStorage.setItem(savedJobsKey, savedSnapshot); } catch { /* Optional until Supabase is configured. */ }
  savedListeners.forEach((listener) => listener());
}

function parseStringArray(snapshot: string, fallback: string) {
  try {
    const parsed: unknown = JSON.parse(snapshot || fallback);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}

export function useSettingsSnapshot() {
  return useSyncExternalStore((callback) => subscribeToStorage(settingsKey, settingsListeners, (value) => { settingsSnapshot = value; }, callback), getSettingsSnapshot, () => "null");
}

const settingsStorageSchema = z.object({
  roles: z.string().trim().max(500),
  technologies: z.string().trim().max(500),
  locations: z.string().trim().max(500),
  mode: z.enum(["Remoto e híbrido", "Solo remoto", "Cualquier modalidad"]),
  dailySearch: z.boolean(),
  retainRaw: z.boolean(),
});

export function saveSettings(value: unknown) {
  const parsed = settingsStorageSchema.safeParse(value);
  if (!parsed.success) return false;
  settingsSnapshot = JSON.stringify(parsed.data);
  try { window.localStorage.setItem(settingsKey, settingsSnapshot); } catch { /* Optional until Supabase is configured. */ }
  settingsListeners.forEach((listener) => listener());
  return true;
}
