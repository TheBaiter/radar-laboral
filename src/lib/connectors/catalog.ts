export type ConnectorCatalogEntry = {
  id: string;
  label: string;
  endpoint: string;
  description: string;
  capabilities: string[];
};

export const connectorCatalog: ConnectorCatalogEntry[] = [
  { id: "remotive", label: "Remotive", endpoint: "remotive.com/api/remote-jobs", description: "API pública de oportunidades remotas. Se consulta con límites conservadores y conserva el enlace original.", capabilities: ["JSON", "Software dev", "Sin API key"] },
  { id: "jobicy", label: "Jobicy", endpoint: "jobicy.com/api/jobs", description: "Feed público de los últimos siete días con filtros por industria, ubicación y etiqueta. Esta integración usa una sola página por consulta y conserva el enlace original.", capabilities: ["JSON", "Feed 7 días", "Atribución"] },
  { id: "remoteok", label: "Remote OK", endpoint: "remoteok.com/api", description: "Feed JSON público para roles remotos. El primer elemento legal del feed se descarta antes de normalizar.", capabilities: ["JSON", "Feed remoto", "Sin API key"] },
  { id: "himalayas", label: "Himalayas", endpoint: "himalayas.app/jobs/api/search", description: "API publica de empleos remotos que admiten Argentina. Requiere conservar el applicationLink original.", capabilities: ["JSON", "Remoto", "Argentina"] },
  { id: "getonbrd", label: "Get on Board", endpoint: "getonbrd.com/api/v0/categories/programming/jobs", description: "API publica para empleos de tecnologia y programacion en LATAM.", capabilities: ["JSON", "LATAM", "Programacion"] },
  { id: "greenhouse", label: "Greenhouse", endpoint: "boards-api.greenhouse.io/v1/boards/{slug}", description: "API pública por tablero empresarial configurado. Sin tablero no se ejecuta.", capabilities: ["JSON", "Por empresa", "Sin API key"] },
  { id: "lever", label: "Lever", endpoint: "api.lever.co/v0/postings/{slug}", description: "API pública de postings por empresa; se admite la región EU.", capabilities: ["JSON", "Por empresa", "Sin API key"] },
  { id: "ashby", label: "Ashby", endpoint: "api.ashbyhq.com/posting-api/job-board/{slug}", description: "API pública por tablero; incluye compensación publicada.", capabilities: ["JSON", "Por empresa", "Sin API key"] },
  { id: "local-web", label: "Empleadores locales", endpoint: "Sitios oficiales curados", description: "Páginas HTTPS oficiales de empleadores locales; extrae únicamente schema.org/JobPosting con selección explícita.", capabilities: ["HTML", "JobPosting", "Por empleador"] },
  { id: "apify", label: "Apify (preparado)", endpoint: "api.apify.com/v2/actors/:actorId/runs", description: "Conector aislado para Actors y datasets. Permanece deshabilitado por defecto y exige allowlist, tope por ejecución y presupuesto acumulado.", capabilities: ["Deshabilitado", "Dataset", "Tope de gasto"] },
];
