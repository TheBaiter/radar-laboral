import type { LocalCatalogState } from "./local-store";
import { canonicalizeUrl } from "./normalize";
import type { Job } from "./types";

export type RemovedOffer = NonNullable<LocalCatalogState["removedOffers"]>[number];

/** Keep only identities, not deleted descriptions or personal markers. */
export function matchesRemovedOffer(removed: RemovedOffer[] | undefined, job: Pick<Job, "id" | "url" | "source" | "externalId">) {
  const url = canonicalizeUrl(job.url);
  return removed?.find(item => item.id === job.id ||
    item.urls.some(value => canonicalizeUrl(value) === url) ||
    item.identities.some(value => value.source === job.source && value.externalId === job.externalId));
}
