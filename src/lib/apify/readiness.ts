import { getApifyConfig, type ApifyConfig } from "./config";
import type { ApifyUsageSummary } from "./usage";

export type ApifyReadiness = {
  state: "disabled" | "ready" | "blocked";
  reason: string;
  config?: ApifyConfig;
  remainingBudgetUsd?: number;
};

const emptyUsage: Pick<ApifyUsageSummary, "totalUsd" | "unknownCostRuns" | "ledgerStatus"> = {
  totalUsd: 0,
  unknownCostRuns: 0,
  ledgerStatus: "missing",
};

/** Resolves one Apify readiness contract for both the provider UI and collector. */
export function getApifyReadiness(environment: Record<string, string | undefined> = process.env, usage: Pick<ApifyUsageSummary, "totalUsd" | "unknownCostRuns" | "ledgerStatus"> = emptyUsage): ApifyReadiness {
  try {
    const config = getApifyConfig(environment);
    if (config.runMode !== "live") return { state: "disabled", reason: "Apify permanece deshabilitado hasta habilitar el modo live." , config };
    if (usage.ledgerStatus === "invalid") return { state: "blocked", reason: "Apify bloqueado: el registro local de uso no se puede leer.", config };
    if (usage.unknownCostRuns > 0) return { state: "blocked", reason: "Apify bloqueado: existe una ejecución previa sin coste reportado.", config };
    const remainingBudgetUsd = config.budgetUsd! - usage.totalUsd;
    if (remainingBudgetUsd <= 0) return { state: "blocked", reason: "Apify bloqueado: el presupuesto acumulado ya fue alcanzado.", config, remainingBudgetUsd };
    return { state: "ready", reason: "Listo para una ejecución acotada por Actor, límite individual y presupuesto acumulado.", config, remainingBudgetUsd };
  } catch (error) {
    return { state: "blocked", reason: String(error) };
  }
}
