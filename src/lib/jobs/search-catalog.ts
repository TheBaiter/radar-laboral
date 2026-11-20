import { connectorCatalog } from "../connectors/catalog";
import { collectionSourceSchema, type CollectionMethod, type CollectionProvider, type CollectionSource } from "./search-contract";

export type SearchSourceCatalogEntry = {
  id: CollectionSource;
  label: string;
  endpoint: string;
  methods: CollectionMethod[];
  provider: CollectionProvider;
  availability: "enabled" | "unavailable" | "requires-configuration";
  reason?: string;
};

const nativeSources: SearchSourceCatalogEntry[] = connectorCatalog.flatMap((entry) => {
  const source = collectionSourceSchema.safeParse(entry.id);
  if (!source.success || ["greenhouse", "lever", "ashby", "local-web"].includes(entry.id)) return [];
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
  ...(["greenhouse", "lever", "ashby"] as const).map((id): SearchSourceCatalogEntry => {
    const info = connectorCatalog.find((entry) => entry.id === id);
    if (!info) throw new Error("Falta el catalogo de fuente ATS: " + id);
    return { id, label: info.label, endpoint: info.endpoint, methods: ["api"], provider: "native", availability: "requires-configuration", reason: "Configura al menos un tablero publico de empresa" };
  }),
  {
    id: "local-web",
    label: "Empleadores locales",
    endpoint: "Sitios oficiales curados",
    methods: ["authorized-scraping"],
    provider: "native",
    availability: "requires-configuration",
    reason: "Selecciona explícitamente la fuente local para revisar páginas oficiales curadas",
  },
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
