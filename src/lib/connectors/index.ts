import { getApifyConfig } from "../apify/config";
import type { ApifyUsageRecord, ApifyUsageSummary } from "../apify/usage";
import { createApifyConnector } from "./apify";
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
  const result: JobConnector[] = [remotiveConnector, jobicyConnector, remoteOkConnector];
  try {
    const config = getApifyConfig(options.environment ?? process.env);
    if (config.runMode === "live") {
      const currentUsage = options.apifyUsage ?? { totalUsd: 0, unknownCostRuns: 0, ledgerStatus: "missing" as const };
      if (currentUsage.ledgerStatus === "invalid") throw new Error("Apify bloqueado: el ledger local no se puede leer");
      if (currentUsage.unknownCostRuns > 0) throw new Error("Apify bloqueado: existe una ejecución previa sin coste reportado");
      const remainingBudget = config.budgetUsd! - currentUsage.totalUsd;
      if (remainingBudget <= 0) throw new Error("Apify bloqueado: el presupuesto acumulado ya fue alcanzado");
      result.push(createApifyConnector({ ...config, maxTotalChargeUsd: Math.min(config.maxTotalChargeUsd!, remainingBudget) }, { recordUsage: options.recordApifyUsage, fetcher: options.fetcher }));
    }
  } catch (error) {
    options.onApifyConfigError?.(String(error));
  }
  return result;
}

export const connectors: JobConnector[] = createConnectors();
