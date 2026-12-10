import type { RiskLevel } from "@hydra/db";

/**
 * Matriz 5x5 de classificação do risco: linha = probabilidade (1-5), coluna = severidade (1-5). Nível 1 a 5
 * (Irrelevante, Baixo, Médio, Alto, Crítico). É a mesma matriz da avaliação do risco no cargo.
 */
const GRID: number[][] = [
  [1, 1, 2, 3, 3],
  [1, 2, 3, 3, 4],
  [1, 2, 3, 4, 5],
  [2, 2, 3, 4, 5],
  [2, 3, 4, 5, 5],
];
const LEVELS: RiskLevel[] = ["IRRELEVANT", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

const clamp = (n: number) => Math.min(5, Math.max(1, Math.round(n) || 1));

export function computeRiskLevel(probability: number, severity: number, exceedsLimit = false): RiskLevel {
  const idx = GRID[clamp(probability) - 1]![clamp(severity) - 1]! - 1;
  // exposição acima do LT = no mínimo Alto (nível 4), independentemente da matriz
  return LEVELS[exceedsLimit ? Math.max(idx, 3) : idx]!;
}

const LABEL: Record<RiskLevel, string> = { IRRELEVANT: "Irrelevante", LOW: "Baixo", MEDIUM: "Médio", HIGH: "Alto", CRITICAL: "Crítico" };

/** Nível de risco por extenso (Irrelevante, Baixo, Médio, Alto, Crítico). */
export const riskLevelLabel = (level: RiskLevel) => LABEL[level];

const CLASSIFICATION: Record<RiskLevel, string> = {
  IRRELEVANT: "Aceitável",
  LOW: "Tolerável",
  MEDIUM: "Moderado",
  HIGH: "Substancial",
  CRITICAL: "Intolerável",
};

/** Classificação do risco (Aceitável … Intolerável), calculada junto com o nível. */
export const riskClassification = (level: RiskLevel) => CLASSIFICATION[level];

/** Risco ainda não avaliado: marcador sem valor (nunca é "aceitável"). */
export const NOT_EVALUATED = { probability: 1, severity: 1, riskLevel: "IRRELEVANT" as RiskLevel, classification: "Não avaliado", evaluated: false };

/**
 * Regra da metodologia: exposição medida acima do limite de tolerância (LT) = probabilidade no mínimo 4
 * (Provável), ou seja, risco no mínimo Alto, independentemente da probabilidade informada.
 * Só vale quando há medição e limite; sem medição, a probabilidade informada é mantida.
 */
export function exceedsLimit(value: unknown, limit: unknown): boolean {
  const v = value == null || value === "" ? NaN : Number(value);
  const l = limit == null || limit === "" ? NaN : Number(limit);
  return !Number.isNaN(v) && !Number.isNaN(l) && l > 0 && v > l;
}

export function exposureFloor(
  probability: number | null | undefined,
  value: unknown,
  limit: unknown,
): number | null | undefined {
  const v = value == null || value === "" ? NaN : Number(value);
  const l = limit == null || limit === "" ? NaN : Number(limit);
  if (probability == null || Number.isNaN(v) || Number.isNaN(l) || l <= 0) return probability;
  return v > l && probability < 4 ? 4 : probability;
}
