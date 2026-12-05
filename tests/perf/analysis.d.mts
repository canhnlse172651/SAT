export interface Bound {
  min?: number;
  max?: number;
}
export type BudgetTable = {
  profiles: Record<string, Record<string, Record<string, Bound>>>;
};
export type Verdict = 'PASS' | 'WARN' | 'SKIP';
export interface MetricResult {
  screen: string;
  metric: string;
  value: number | null;
  bound: Bound;
  status: Verdict;
}
export interface FrameStats {
  frames: number;
  fpsMean: number;
  fpsP5: number | null;
  p95ms: number;
  jank100: number;
}
export function mean(values: number[]): number;
export function percentile(sortedAscending: number[], q: number): number | null;
export function frameStats(frameMs: number[]): FrameStats;
export function boundsFor(
  budgets: BudgetTable,
  profile: string,
  screen: string,
): Record<string, Bound>;
export function checkBound(value: number | null | undefined, bound: Bound): Verdict;
export function compareBudgets(
  budgets: BudgetTable,
  profile: string,
  measured: Record<string, Record<string, number | null | undefined>>,
): MetricResult[];
export function hasFailure(results: MetricResult[]): boolean;
export function formatSummary(run: {
  profile: string;
  stamp: string;
  gpu?: string;
  screens: Record<string, Record<string, unknown>>;
  results: MetricResult[];
  suites?: Record<string, unknown>;
}): string;
export interface WarmLoad {
  readyMs: number | null;
  longTaskMax: number;
  kb: Record<string, number>;
  requests: number;
  cached: number;
}
export function formatWarm(
  rows: Record<string, { cold: WarmLoad; warm: WarmLoad } | { error: string }>,
): string[];
