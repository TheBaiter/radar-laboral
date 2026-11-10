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

/** Converts same-key and localStorage.clear events into one safe snapshot value. */
export function getStorageEventValue(key: string, event: Pick<StorageEvent, "key" | "newValue">): string | null {
  if (event.key !== null && event.key !== key) return null;
  return event.key === null ? (key === settingsKey ? "null" : "[]") : event.newValue ?? (key === settingsKey ? "null" : "[]");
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
    const nextValue = getStorageEventValue(key, event);
    if (nextValue === null) return;
    update(nextValue);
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

/** Persists one saved-job change before notifying subscribers, so UI state never claims an uncommitted write. */
export function updateSavedJob(id: string, saved: boolean): boolean {
  const ids = new Set(parseStringArray(savedSnapshot, "[]"));
  if (saved) ids.add(id); else ids.delete(id);
  const nextSnapshot = JSON.stringify([...ids]);
  try { window.localStorage.setItem(savedJobsKey, nextSnapshot); } catch { return false; }
  savedSnapshot = nextSnapshot;
  savedListeners.forEach((listener) => listener());
  return true;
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
});

export function saveSettings(value: unknown) {
  const parsed = settingsStorageSchema.safeParse(value);
  if (!parsed.success) return false;
  const serialized = JSON.stringify(parsed.data);
  try { window.localStorage.setItem(settingsKey, serialized); } catch { return false; }
  settingsSnapshot = serialized;
  settingsListeners.forEach((listener) => listener());
  return true;
}
