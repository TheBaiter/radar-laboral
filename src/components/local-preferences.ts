import { useEffect, useMemo, useSyncExternalStore } from "react";

export const savedJobsKey = "radar-laboral:v1:saved-jobs";

let savedSnapshot = "[]";
let savedInitialized = false;
const savedListeners = new Set<() => void>();
let remoteSavedSnapshot = "loading";
let remoteSavedInitialized = false;
const remoteSavedListeners = new Set<() => void>();

function readStorage(key: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  try { return window.localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}

/** Converts same-key and localStorage.clear events into one safe saved-offer snapshot. */
export function getStorageEventValue(key: string, event: Pick<StorageEvent, "key" | "newValue">): string | null {
  if (event.key !== null && event.key !== key) return null;
  return event.key === null ? "[]" : event.newValue ?? "[]";
}

function getSavedSnapshot() {
  if (!savedInitialized) { savedSnapshot = readStorage(savedJobsKey, "[]"); savedInitialized = true; }
  return savedSnapshot;
}

function getRemoteSavedSnapshot() {
  return remoteSavedSnapshot;
}

function subscribeToSaved(callback: () => void) {
  savedListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    const nextValue = getStorageEventValue(savedJobsKey, event);
    if (nextValue === null) return;
    savedSnapshot = nextValue;
    savedListeners.forEach((listener) => listener());
  };
  window.addEventListener("storage", onStorage);
  return () => { savedListeners.delete(callback); window.removeEventListener("storage", onStorage); };
}

function subscribeToRemoteSaved(callback: () => void) {
  remoteSavedListeners.add(callback);
  return () => remoteSavedListeners.delete(callback);
}

function setRemoteSavedSnapshot(value: string) {
  remoteSavedSnapshot = value;
  remoteSavedListeners.forEach((listener) => listener());
}

async function loadRemoteSavedJobs() {
  if (remoteSavedInitialized || typeof window === "undefined") return;
  remoteSavedInitialized = true;
  try {
    const response = await fetch("/api/saved-jobs", { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error("No se pudo consultar la persistencia");
    const body = await response.json() as { configured?: boolean; ids?: unknown };
    if (body.configured === true) {
      const ids = Array.isArray(body.ids) ? body.ids.filter((id): id is string => typeof id === "string") : [];
      setRemoteSavedSnapshot(`remote:${JSON.stringify(ids)}`);
    } else {
      setRemoteSavedSnapshot("local");
    }
  } catch {
    setRemoteSavedSnapshot("error");
  }
}

function remoteIdsFromSnapshot(snapshot: string) {
  return snapshot.startsWith("remote:") ? parseStringArray(snapshot.slice("remote:".length), "[]") : [];
}

export function useSavedJobState() {
  const snapshot = useSyncExternalStore(subscribeToSaved, getSavedSnapshot, () => "[]");
  const remoteSnapshot = useSyncExternalStore(subscribeToRemoteSaved, getRemoteSavedSnapshot, () => "local");
  useEffect(() => { void loadRemoteSavedJobs(); }, []);
  const localIds = useMemo(() => parseStringArray(snapshot, "[]"), [snapshot]);
  const remoteIds = useMemo(() => remoteIdsFromSnapshot(remoteSnapshot), [remoteSnapshot]);
  return { ids: remoteSnapshot.startsWith("remote:") ? remoteIds : localIds, mode: remoteSnapshot.startsWith("remote:") ? "remote" as const : remoteSnapshot === "loading" ? "loading" as const : remoteSnapshot === "error" ? "error" as const : "local" as const };
}

export function useSavedJobIds() {
  return useSavedJobState().ids;
}

export function updateSavedJob(id: string, saved: boolean) {
  const ids = new Set(parseStringArray(savedSnapshot, "[]"));
  if (saved) ids.add(id); else ids.delete(id);
  savedSnapshot = JSON.stringify([...ids]);
  try { window.localStorage.setItem(savedJobsKey, savedSnapshot); } catch { /* Browser fallback is optional because the server file is canonical. */ }
  savedListeners.forEach((listener) => listener());
}

function parseStringArray(snapshot: string, fallback: string) {
  try {
    const parsed: unknown = JSON.parse(snapshot || fallback);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}

export async function persistSavedJob(id: string, saved: boolean) {
  const response = await fetch("/api/saved-jobs", {
    method: "PUT",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ jobId: id, saved }),
  });
  if (!response.ok) throw new Error("No se pudo actualizar la oferta guardada");
  const body = await response.json() as { configured?: boolean };
  if (body.configured !== true) throw new Error("La persistencia local no está disponible");
  const ids = new Set(remoteIdsFromSnapshot(remoteSavedSnapshot));
  if (saved) ids.add(id); else ids.delete(id);
  setRemoteSavedSnapshot(`remote:${JSON.stringify([...ids])}`);
}

