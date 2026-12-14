import {
  clubs,
  requirements,
  reqStatusFor,
  riskFlags,
  riskLevel,
  type FinancialRecord,
  type Severity,
} from "./mock-data";

/**
 * Calculated financial indicators, derived from submitted records + club master data.
 * These are arithmetic indicators — not AI findings and not verified audit conclusions.
 */
export interface ClubMetrics {
  clubId: string;
  name: string;
  short: string;
  revenue: number;
  expenditure: number;
  net: number;
  liabilities: number;
  salaries: number;
  wageRatio: number; // 0–1
  cash: number;
  overdue: number;
  records: number;
  verifiedShare: number; // 0–1
  flaggedRecords: number;
  missingEvidence: number;
  aiFlags: number;
  irregularities: number;
  compliance: number; // 0–100 from licensing assessments
  dims: {
    revenueStability: number;
    expenditureControl: number;
    debtLevel: number;
    liquidity: number;
    obligations: number;
    compliance: number;
  };
  sustainability: number; // 0–100
  financialRisk: number; // 0–100
  complianceRisk: number; // 0–100
  severity: Severity;
}

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
const sumBy = (rs: FinancialRecord[], cats: string[]) =>
  rs.filter((r) => cats.includes(r.category)).reduce((s, r) => s + r.amount, 0);

export const DIMENSION_LABELS: Record<keyof ClubMetrics["dims"], string> = {
  revenueStability: "Revenue stability",
  expenditureControl: "Expenditure control",
  debtLevel: "Debt level",
  liquidity: "Liquidity",
  obligations: "Obligations",
  compliance: "Compliance",
};

export interface MetricFilter {
  period?: string; // e.g. "2025/26"
  quarter?: string; // exact quarter label or "all"
  clubIds?: string[];
}

export function deriveClubMetrics(all: FinancialRecord[], filter: MetricFilter = {}): ClubMetrics[] {
  const { period, quarter, clubIds } = filter;
  const scoped = all.filter((r) => (!period || r.period === period) && (!quarter || quarter === "all" || r.quarter === quarter));
  return clubs
    .filter((c) => !clubIds || clubIds.includes(c.id))
    .map((c) => {
      const rs = scoped.filter((r) => r.clubId === c.id);
      const revenue = sumBy(rs, ["Revenue", "Sponsorship"]);
      const expenditure = sumBy(rs, ["Expenses", "Salaries", "Transfer costs"]);
      const salaries = sumBy(rs, ["Salaries"]);
      const liabilities = sumBy(rs, ["Debts"]);
      const sponsorship = sumBy(rs, ["Sponsorship"]);

      // quarterly revenue variability
      const byQ = new Map<string, number>();
      rs.filter((r) => r.category === "Revenue" || r.category === "Sponsorship").forEach((r) => byQ.set(r.quarter, (byQ.get(r.quarter) ?? 0) + r.amount));
      const qv = [...byQ.values()];
      const mean = qv.reduce((a, b) => a + b, 0) / (qv.length || 1);
      const cv = qv.length > 1 && mean > 0 ? Math.sqrt(qv.reduce((a, b) => a + (b - mean) ** 2, 0) / qv.length) / mean : 0.15;
      const sponsorShare = revenue > 0 ? sponsorship / revenue : 0;

      const statuses = ["met", "partial", "missing", "review"] as const;
      const reqs = requirements.map((q) => reqStatusFor(c.id, q.code));
      const compliance = clamp(
        (reqs.filter((s) => s === statuses[0]).length + reqs.filter((s) => s === statuses[1]).length * 0.5) / (reqs.length || 1) * 100,
      );

      const hasData = rs.length > 0 && revenue > 0;
      const monthlyExp = expenditure / 6 || 1; // records cover roughly half a season
      const dims = {
        revenueStability: hasData ? clamp(100 - cv * 120 - sponsorShare * 35) : 0,
        expenditureControl: hasData ? clamp(100 - (expenditure / revenue - 0.55) * 220) : 0,
        debtLevel: hasData ? clamp(100 - (liabilities / revenue) * 70) : 0,
        liquidity: hasData ? clamp((c.cash / monthlyExp) * 30) : 0,
        obligations: hasData ? clamp(100 - (c.overdue / revenue) * 400) : 0,
        compliance,
      };
      const sustainability = hasData
        ? Math.round(dims.revenueStability * 0.2 + dims.expenditureControl * 0.2 + dims.debtLevel * 0.2 + dims.liquidity * 0.15 + dims.obligations * 0.1 + dims.compliance * 0.15)
        : 0;

      const flaggedRecords = rs.filter((r) => r.status === "flagged").length;
      const missingEvidence = rs.filter((r) => r.evidence.length === 0).length;
      const aiFlags = riskFlags.filter((f) => f.clubId === c.id && f.status !== "Dismissed").length;
      const irregularities = flaggedRecords + missingEvidence + aiFlags;
      const financialRisk = hasData ? clamp(100 - (dims.expenditureControl * 0.35 + dims.debtLevel * 0.3 + dims.liquidity * 0.2 + dims.revenueStability * 0.15) + flaggedRecords * 3) : 0;
      const complianceRisk = clamp(100 - compliance + (c.overdue > 0 ? 8 : 0));
      const composite = hasData ? Math.round(financialRisk * 0.6 + complianceRisk * 0.4) : 0;

      return {
        clubId: c.id,
        name: c.name,
        short: c.short,
        revenue,
        expenditure,
        net: revenue - expenditure,
        liabilities,
        salaries,
        wageRatio: revenue > 0 ? salaries / revenue : 0,
        cash: c.cash,
        overdue: c.overdue,
        records: rs.length,
        verifiedShare: rs.length ? rs.filter((r) => r.status === "verified").length / rs.length : 0,
        flaggedRecords,
        missingEvidence,
        aiFlags,
        irregularities,
        compliance: Math.round(compliance),
        dims: Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, Math.round(v)])) as ClubMetrics["dims"],
        sustainability,
        financialRisk: Math.round(financialRisk),
        complianceRisk: Math.round(complianceRisk),
        severity: riskLevel(composite),
      };
    });
}

export const SEVERITY_COLOUR: Record<Severity, string> = {
  low: "#22966B",
  medium: "#E9A23B",
  high: "#E06A2C",
  critical: "#DC4545",
};

export function leagueSummary(ms: ClubMetrics[]) {
  const withData = ms.filter((m) => m.records > 0);
  return {
    clubs: ms.length,
    revenue: ms.reduce((s, m) => s + m.revenue, 0),
    expenditure: ms.reduce((s, m) => s + m.expenditure, 0),
    liabilities: ms.reduce((s, m) => s + m.liabilities, 0),
    overdue: ms.reduce((s, m) => s + m.overdue, 0),
    index: withData.length ? Math.round(withData.reduce((s, m) => s + m.sustainability, 0) / withData.length) : 0,
    highRisk: withData.filter((m) => m.severity === "high" || m.severity === "critical").length,
    attention: withData.filter((m) => m.severity === "medium").length,
    compliant: withData.filter((m) => m.severity === "low").length,
  };
}
