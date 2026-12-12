import { jobSourceCatalog } from "./source-registry";
import { localEmployerWebsiteCatalog } from "./local-employer-sources";
import { listVerifiedAtsBoards } from "./verified-ats-boards";
import { buildDirectory } from "./source-directory.mjs";

/** Reuse the validated canonical registries; no job catalog or provider is accessed. */
export function readSourceDirectory() {
  return buildDirectory(jobSourceCatalog, localEmployerWebsiteCatalog, listVerifiedAtsBoards());
}
