export type ConnectorCatalogEntry = {
  id: string;
  label: string;
  endpoint: string;
  description: string;
  capabilities: string[];
};

export const connectorCatalog: ConnectorCatalogEntry[] = [
  { id: "remotive", label: "Remotive", endpoint: "remotive.com/api/remote-jobs", description: "API pública de oportunidades remotas. Se consulta con límites conservadores y conserva el enlace original.", capabilities: ["JSON", "Software dev", "Sin API key"] },
  { id: "jobicy", label: "Jobicy", endpoint: "jobicy.com/api/jobs", description: "Feed público con filtros por industria, ubicación y etiqueta. La integración no solicita enlaces ATS comerciales.", capabilities: ["JSON", "Filtros", "Atribución"] },
  { id: "remoteok", label: "Remote OK", endpoint: "remoteok.com/api", description: "Feed JSON público para roles remotos. El encabezado legal se detecta y se excluye cuando está presente.", capabilities: ["JSON", "Tags", "Sin API key"] },
  { id: "apify", label: "Apify (preparado)", endpoint: "api.apify.com/v2/actors/:actorId/runs", description: "Conector aislado para Actors y datasets. Permanece deshabilitado por defecto y exige allowlist, tope por ejecución y presupuesto acumulado.", capabilities: ["Deshabilitado", "Dataset", "Tope de gasto"] },
];
