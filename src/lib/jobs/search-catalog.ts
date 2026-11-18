import { connectorCatalog } from "../connectors/catalog";
import { collectionSourceSchema, type CollectionMethod, type CollectionProvider, type CollectionSource } from "./search-contract";

export type SearchSourceCatalogEntry = {
  id: CollectionSource;
  label: string;
  endpoint: string;
  methods: CollectionMethod[];
  provider: CollectionProvider;
  availability: "enabled" | "unavailable";
  reason?: string;
};

const nativeSources: SearchSourceCatalogEntry[] = connectorCatalog.flatMap((entry) => {
  const source = collectionSourceSchema.safeParse(entry.id);
  if (!source.success) return [];
  return [{
    id: source.data,
    label: entry.label,
    endpoint: entry.endpoint,
    methods: ["api"],
    provider: "native",
    availability: "enabled",
  }];
});

/**
 * Declares target sites separately from execution providers. LinkedIn remains visible
 * to planning code but unavailable until an authorized access path is verified.
 */
export const searchSourceCatalog: SearchSourceCatalogEntry[] = [
  ...nativeSources,
  {
    id: "linkedin",
    label: "LinkedIn",
    endpoint: "https://www.linkedin.com/jobs",
    methods: ["api"],
    provider: "native",
    availability: "unavailable",
    reason: "No hay una via autorizada verificada para recopilar ofertas; no se ejecuta scraping ni automatizacion.",
  },
];
