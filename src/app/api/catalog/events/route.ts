import { watch } from "node:fs";
import { mkdir } from "node:fs/promises";
import { basename, dirname } from "node:path";
import { getLocalCatalogPath, readLocalCatalog } from "@/lib/jobs/local-store";
import { nextCatalogTransition } from "@/lib/jobs/catalog-lifecycle";

/** Watch the directory because atomic saves replace the file. No offer data leaves this stream. */
export async function GET(request: Request) {
  if (process.env.RADAR_DATA_MODE === "demo") return new Response(null, { status: 204 });
  let file: string;
  try { file = getLocalCatalogPath(); }
  catch { return new Response(null, { status: 204 }); }
  const directory = dirname(file);
  await mkdir(directory, { recursive: true });
  const watcher = watch(directory, { signal: request.signal });
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let generation = 0;
  const stopTimer = () => { generation++; clearTimeout(timer); };
  const stream = new ReadableStream({
    start(controller) {
      const changed = () => {
        if (cancelled) return;
        controller.enqueue(new TextEncoder().encode("data: changed\n\n"));
        stopTimer();
        const current = generation;
        const observedAt = new Date();
        void readLocalCatalog(file).then(state => {
          if (cancelled || current !== generation) return;
          const next = nextCatalogTransition(state?.jobs ?? [], observedAt);
          if (next !== null) {
            // Node timers have a signed 32-bit delay limit; re-arm long waits.
            timer = setTimeout(changed, Math.max(1, Math.min(next - Date.now(), 2_147_483_647)));
          }
        }).catch(() => { /* File errors are surfaced by the refreshed repository. */ });
      };
      watcher.on("change", (_, name) => {
        if (!cancelled && (!name || name === basename(file))) changed();
      });
      watcher.on("error", () => watcher.close());
      watcher.on("close", () => {
        stopTimer();
        if (!cancelled) { cancelled = true; controller.close(); }
      });
      changed();
    },
    cancel() { cancelled = true; stopTimer(); watcher.close(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" } });
}
