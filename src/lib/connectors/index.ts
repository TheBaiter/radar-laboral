import { getOnBoardConnector } from "./getonbrd";
import { himalayasConnector } from "./himalayas";
import { jobicyConnector } from "./jobicy";
import { remotiveConnector } from "./remotive";
import { remoteOkConnector } from "./remoteok";
import type { JobConnector } from "./contracts";

export type ConnectorFactoryOptions = {
  environment?: Record<string, string | undefined>;
  onApifyConfigError?: (message: string) => void;
};

/** Builds only the free public connector list; Apify is frozen for this product scope. */
export function createConnectors(options: ConnectorFactoryOptions = {}): JobConnector[] {
  const result: JobConnector[] = [remotiveConnector, jobicyConnector, remoteOkConnector, himalayasConnector, getOnBoardConnector];
  if ((options.environment ?? process.env).APIFY_RUN_MODE === "live") options.onApifyConfigError?.("Apify bloqueado por alcance: no se ejecutan Actors ni se consumen créditos");
  return result;
}

export const connectors: JobConnector[] = createConnectors();
