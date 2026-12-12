import { watch } from "node:fs";
import { mkdir } from "node:fs/promises";
import { basename, dirname } from "node:path";
import { getLocalCatalogPath } from "@/lib/jobs/local-store";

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
  const stream = new ReadableStream({
    start(controller) {
      const changed = () => controller.enqueue(new TextEncoder().encode("data: changed\n\n"));
      watcher.on("change", (_, name) => {
        if (!cancelled && (!name || name === basename(file))) changed();
      });
      watcher.on("error", () => watcher.close());
      watcher.on("close", () => {
        if (!cancelled) controller.close();
      });
      changed();
    },
    cancel() { cancelled = true; watcher.close(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" } });
}
