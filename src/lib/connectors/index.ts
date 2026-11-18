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

/** Builds the public connector list; Apify remains frozen unless a separate scope authorizes it. */
export function createConnectors(options: ConnectorFactoryOptions = {}): JobConnector[] {
  const available: JobConnector[] = [remotiveConnector, jobicyConnector, remoteOkConnector, himalayasConnector, getOnBoardConnector];
  if ((options.environment ?? process.env).APIFY_RUN_MODE === "live") options.onApifyConfigError?.("Apify bloqueado por alcance: no se ejecutan Actors ni se consumen créditos");
  return available;
}

export const connectors: JobConnector[] = createConnectors();
