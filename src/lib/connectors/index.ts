import { getApifyConfig } from "../apify/config";
import { getApifyReadiness } from "../apify/readiness";
import type { ApifyUsageRecord, ApifyUsageSummary } from "../apify/usage";
import { createApifyConnector } from "./apify";
import { getOnBoardConnector } from "./getonbrd";
import { himalayasConnector } from "./himalayas";
import { jobicyConnector } from "./jobicy";
import { remotiveConnector } from "./remotive";
import { remoteOkConnector } from "./remoteok";
import type { JobConnector } from "./contracts";

export type ConnectorFactoryOptions = {
  environment?: Record<string, string | undefined>;
  recordApifyUsage?: (record: ApifyUsageRecord) => Promise<void> | void;
  fetcher?: typeof fetch;
  apifyUsage?: Pick<ApifyUsageSummary, "totalUsd" | "unknownCostRuns" | "ledgerStatus">;
  onApifyConfigError?: (message: string) => void;
};

/** Builds the provider list and includes Apify only when live mode passes every safety check. */
export function createConnectors(options: ConnectorFactoryOptions = {}): JobConnector[] {
  const result: JobConnector[] = [remotiveConnector, jobicyConnector, remoteOkConnector, himalayasConnector, getOnBoardConnector];
  try {
    const environment = options.environment ?? process.env;
    const config = getApifyConfig(environment);
    if (config.runMode !== "live") return result;
    if (!options.apifyUsage) throw new Error("Apify bloqueado: falta el resumen local de uso");
    if (!options.recordApifyUsage) throw new Error("Apify bloqueado: falta el registro local de uso");
    const readiness = getApifyReadiness(environment, options.apifyUsage);
    if (readiness.state === "ready" && readiness.config && readiness.remainingBudgetUsd !== undefined) {
      result.push(createApifyConnector({ ...readiness.config, maxTotalChargeUsd: Math.min(readiness.config.maxTotalChargeUsd!, readiness.remainingBudgetUsd) }, { recordUsage: options.recordApifyUsage, fetcher: options.fetcher }));
    } else {
      throw new Error(readiness.reason);
    }
  } catch (error) {
    options.onApifyConfigError?.(String(error));
  }
  return result;
}

export const connectors: JobConnector[] = createConnectors();
