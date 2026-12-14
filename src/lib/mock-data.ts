// Illustrative sample data for the prototype. Club names and all figures are fictional.
// Amounts are in RWF millions unless stated otherwise.

export type Severity = "low" | "medium" | "high" | "critical";
export type RecordStatus = "draft" | "submitted" | "verified" | "flagged";
export type ReqStatus = "met" | "partial" | "missing" | "review";
export type Category =
  | "Revenue"
  | "Expenses"
  | "Salaries"
  | "Transfer costs"
  | "Sponsorship"
  | "Debts";

export const CATEGORIES: Category[] = [
  "Revenue",
  "Expenses",
  "Salaries",
  "Transfer costs",
  "Sponsorship",
  "Debts",
];

export const PERIODS = ["2023/24", "2024/25", "2025/26"] as const;
export const QUARTERS = ["Q1 2025/26", "Q2 2025/26", "Q3 2025/26", "Q4 2025/26"] as const;
export const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export interface Club {
  id: string;
  name: string;
  short: string;
  city: string;
  founded: number;
  revenue: number;
  expenses: number;
  salaries: number;
  transfers: number;
  sponsorship: number;
  debt: number;
  overdue: number;
  cash: number;
  budgetVariance: number; // %
  riskScore: number; // 0–100 (AI)
  licenseReadiness: number; // %
  licenseStatus: "Granted" | "Under review" | "Conditional" | "At risk";
  trend: number[]; // net result last 6 quarters
}

const CLUB_SEED: Array<[string, string, string, number]> = [
  ["Kigali City FC", "KCF", "Kigali", 1998],
  ["Police FC", "HUY", "Kigali", 2000],
  ["Musanze FC", "MUS", "Musanze", 2001],
  ["Etincelles FC", "RUB", "Rubavu", 1962],
  ["SC Kiyovu", "NYA", "Kigali", 1964],
  ["Gasogi United", "MUH", "Kigali", 2016],
  ["Mukura Victory Sports", "RUS", "Huye", 1963],
  ["Rutsiro FC", "KAY", "Rutsiro", 2015],
  ["Bugesera FC", "BUG", "Bugesera", 2010],
  ["Rayon Sports FC", "NYZ", "Nyanza", 1965],
  ["Marines FC", "KAR", "Rubavu", 1995],
  ["Muhazi United", "RWA", "Rwamagana", 2006],
  ["Gicumbi FC", "GIC", "Gicumbi", 2011],
  ["Gorilla FC", "NGO", "Kigali", 2018],
  ["APR FC", "KIC", "Kigali", 1993],
  ["Amagaju FC", "NYM", "Nyamagabe", 1995],
];

export const clubs: Club[] = CLUB_SEED.map(([name, short, city, founded], i) => {
  const r = seeded(i * 97 + 13);
  const revenue = Math.round(380 + r() * 1400);
  const salaryRatio = 0.48 + r() * 0.42;
  const salaries = Math.round(revenue * salaryRatio);
  const otherExp = Math.round(revenue * (0.2 + r() * 0.3));
  const transfers = Math.round(revenue * (0.03 + r() * 0.15));
  const expenses = salaries + otherExp + transfers;
  const sponsorship = Math.round(revenue * (0.25 + r() * 0.45));
  const debt = Math.round(revenue * (0.1 + r() * 0.9));
  const overdue = r() > 0.55 ? Math.round(10 + r() * 120) : 0;
  const cash = Math.round(20 + r() * 260);
  const budgetVariance = Math.round((r() * 40 - 12) * 10) / 10;
  const net = revenue - expenses;
  const risk = Math.min(
    97,
    Math.max(
      8,
      Math.round(
        (salaries / revenue) * 55 + (debt / revenue) * 22 + (overdue > 0 ? 14 : 0) + (net < 0 ? 8 : -6) + r() * 6,
      ),
    ),
  );
  const readiness = Math.max(42, Math.min(100, Math.round(100 - risk * 0.45 - r() * 10)));
  const licenseStatus: Club["licenseStatus"] =
    risk >= 75 ? "At risk" : risk >= 55 ? "Conditional" : readiness > 85 ? "Granted" : "Under review";
  const trend = Array.from({ length: 6 }, (_, q) => Math.round(net / 4 + (r() - 0.5) * 80 - q * (risk > 60 ? 6 : -4)));
  return {
    id: short.toLowerCase(),
    name,
    short,
    city,
    founded,
    revenue,
    expenses,
    salaries,
    transfers,
    sponsorship,
    debt,
    overdue,
    cash,
    budgetVariance,
    riskScore: risk,
    licenseReadiness: readiness,
    licenseStatus,
    trend,
  };
});

export const clubById = (id: string) => clubs.find((c) => c.id === id)!;

export function riskLevel(score: number): Severity {
  if (score >= 75) return "critical";
  if (score >= 55) return "high";
  if (score >= 35) return "medium";
  return "low";
}

// ---------- League-wide monthly series ----------
export const leagueMonthly = MONTHS.map((m, i) => {
  const r = seeded(i + 200);
  const revenue = Math.round(1450 + Math.sin(i / 1.8) * 260 + r() * 180 + (i === 6 ? 520 : 0));
  const expenses = Math.round(1380 + Math.cos(i / 2.2) * 140 + r() * 160 + i * 18);
  const salaries = Math.round(expenses * (0.58 + r() * 0.08));
  return { month: m, revenue, expenses, salaries, sponsorship: Math.round(revenue * (0.38 + r() * 0.1)) };
});

export const seasonComparison = PERIODS.map((p, i) => ({
  period: p,
  Revenue: [14200, 16100, 17850][i],
  Expenses: [15100, 16600, 18900][i],
  Salaries: [8700, 9900, 11400][i],
  "Transfer costs": [1250, 1640, 2210][i],
  Sponsorship: [5400, 6200, 7150][i],
  Debts: [6900, 7400, 8800][i],
}));

export const revenueMix = [
  { name: "Sponsorship", value: 40 },
  { name: "Matchday & gate", value: 18 },
  { name: "FERWAFA / league grants", value: 17 },
  { name: "Broadcasting", value: 11 },
  { name: "Transfers out", value: 8 },
  { name: "Merchandise", value: 6 },
];

// AI anomaly series for one club (Kigali City FC) — monthly expense vs expected band
export const anomalySeries = MONTHS.map((m, i) => {
  const expected = Math.round(92 + Math.sin(i / 2) * 9 + i * 1.2);
  const anomalies: Record<number, number> = { 3: 41, 7: 58, 10: -29 };
  const actual = Math.round(expected + (anomalies[i] ?? (seeded(i + 7)() - 0.5) * 10));
  return {
    month: m,
    expected,
    actual,
    lower: expected - 12,
    band: 24,
    anomaly: anomalies[i] !== undefined ? actual : null,
  };
});

// AI cash forecast
export const cashForecast = [
  ...MONTHS.slice(0, 8).map((m, i) => ({ month: m, actual: 210 - i * 14 + Math.round(seeded(i + 40)() * 18), forecast: null as number | null, lo: null as number | null, hi: null as number | null })),
].concat(
  MONTHS.slice(8).map((m, i) => {
    const f = 98 - i * 17;
    return { month: m, actual: null as unknown as number, forecast: f, lo: f - 12 - i * 5, hi: f + 12 + i * 5 };
  }),
);
cashForecast[7].forecast = cashForecast[7].actual;
cashForecast[7].lo = cashForecast[7].actual;
cashForecast[7].hi = cashForecast[7].actual;

// ---------- Financial records ----------
export interface FinancialRecord {
  id: string;
  clubId: string;
  period: string;
  quarter: string;
  category: Category;
  item: string;
  amount: number;
  status: RecordStatus;
  submittedBy: string;
  updated: string;
  source: "Manual entry" | "Excel import" | "CSV import" | "Bank feed";
  issues: string[];
  evidence: string[];
}

const ITEMS: Record<Category, string[]> = {
  Revenue: ["Gate receipts", "Broadcasting share", "League distribution", "Merchandise sales"],
  Expenses: ["Stadium rental", "Travel & accommodation", "Medical & insurance", "Youth academy"],
  Salaries: ["First-team wages", "Technical staff wages", "Admin staff wages", "Signing bonuses"],
  "Transfer costs": ["Player acquisition fee", "Agent commission", "Training compensation", "Solidarity contribution"],
  Sponsorship: ["Main shirt sponsor", "Kit supplier deal", "Stadium naming partner", "Local business partners"],
  Debts: ["Bank loan balance", "Payable to clubs (transfers)", "Payable to employees", "Tax & RSSB payable"],
};

const OFFICERS = ["A. Uwase", "J. Mugisha", "C. Iradukunda", "E. Niyonsaba", "P. Habimana", "D. Mukamana"];
const STATUSES: RecordStatus[] = ["verified", "verified", "submitted", "submitted", "draft", "flagged"];

export const financialRecords: FinancialRecord[] = (() => {
  const out: FinancialRecord[] = [];
  let n = 1;
  clubs.forEach((c, ci) => {
    CATEGORIES.forEach((cat, ki) => {
      const r = seeded(ci * 31 + ki * 7 + 3);
      const count = 2;
      for (let k = 0; k < count; k++) {
        const status = STATUSES[Math.floor(r() * STATUSES.length)];
        const items = ITEMS[cat];
        const base =
          cat === "Revenue" ? c.revenue / 4 : cat === "Salaries" ? c.salaries / 4 : cat === "Expenses" ? (c.expenses - c.salaries) / 4 : cat === "Transfer costs" ? c.transfers / 2 : cat === "Sponsorship" ? c.sponsorship / 3 : c.debt / 2;
        const issues: string[] = [];
        if (status === "flagged") {
          issues.push(
            [
              "Amount deviates 3.1σ from club's 8-quarter baseline",
              "Supporting contract not linked",
              "Duplicate entry suspected (same amount & date as REC-0" + (n + 3) + ")",
              "Category mismatch: looks like a sponsorship receipt",
            ][Math.floor(r() * 4)],
          );
        }
        if (status === "draft" && r() > 0.5) issues.push("Reporting period missing end date");
        out.push({
          id: `REC-${String(n).padStart(4, "0")}`,
          clubId: c.id,
          period: "2025/26",
          quarter: QUARTERS[Math.floor(r() * 3)],
          category: cat,
          item: items[Math.floor(r() * items.length)],
          amount: Math.round(base * (0.7 + r() * 0.6)),
          status,
          submittedBy: OFFICERS[Math.floor(r() * OFFICERS.length)],
          updated: `2026-${String(8 + Math.floor(r() * 3)).padStart(2, "0")}-${String(1 + Math.floor(r() * 27)).padStart(2, "0")}`,
          source: (["Manual entry", "Excel import", "CSV import", "Bank feed"] as const)[Math.floor(r() * 4)],
          issues,
          evidence: r() > 0.3 ? [`${cat.replace(/\s/g, "_")}_${c.short}_Q.pdf`] : [],
        });
        n++;
      }
    });
  });
  return out;
})();

// ---------- Licensing requirements (FERWAFA Men's Club Licensing Regulation 2025) ----------
export interface Requirement {
  code: string;
  article: string;
  criterion: "Sporting" | "Infrastructure" | "Personnel & Admin" | "Legal" | "Financial";
  title: string;
  description: string;
  grade: "Mandatory" | "Encouraged" | "Best practice";
  evidence: string[];
  aiLinked: boolean;
}

export const requirements: Requirement[] = [
  { code: "F.01", article: "Art. 17.1", criterion: "Financial", title: "Bank account with traceable transactions", description: "Club bank account allowing traceability of transactions, in accordance with national legislation.", grade: "Mandatory", evidence: ["Bank account certificate"], aiLinked: true },
  { code: "F.02", article: "Art. 17.2", criterion: "Financial", title: "Audited annual financial statements", description: "Balance sheet, P&L, cash flow statement, notes and management financial review, audited by an independent (IFAC-compliant) auditor.", grade: "Mandatory", evidence: ["Audited statements", "Auditor's report", "Auditor independence letter"], aiLinked: true },
  { code: "F.03", article: "Art. 17.3", criterion: "Financial", title: "Annual budget (projected income & expenditure)", description: "Projected income and expenditure for the coming financial year with all sources and amounts.", grade: "Mandatory", evidence: ["Approved annual budget"], aiLinked: true },
  { code: "F.04", article: "Art. 17.4", criterion: "Financial", title: "No overdue payables — football clubs (transfers)", description: "No overdue payables from transfer activities, training compensation or solidarity contributions. 3-month grace period applies.", grade: "Mandatory", evidence: ["Signed declaration", "Transfer payable ledger"], aiLinked: true },
  { code: "F.05", article: "Art. 17.5", criterion: "Financial", title: "No overdue payables — employees", description: "No overdue wages, salaries, image rights, bonuses to current or former players and staff.", grade: "Mandatory", evidence: ["Signed declaration", "Payroll records"], aiLinked: true },
  { code: "F.06", article: "Art. 17.6", criterion: "Financial", title: "No overdue payables — social & tax authorities", description: "No overdue payables towards RRA and social security authorities.", grade: "Best practice", evidence: ["RRA clearance", "RSSB clearance"], aiLinked: false },
  { code: "F.07", article: "Art. 17.7", criterion: "Financial", title: "No overdue payables — CAF / CECAFA / FERWAFA", description: "No unpaid fines or financial disciplinary measures due to CAF, CECAFA or FERWAFA.", grade: "Mandatory", evidence: ["Signed declaration"], aiLinked: false },
  { code: "F.08", article: "Art. 17 (Other)", criterion: "Financial", title: "6-month bank statement & CEO co-signatory", description: "Bank statement for the last 6 months and proof the Club CEO is a co-signatory.", grade: "Mandatory", evidence: ["Bank statement (6 months)", "Signatory mandate"], aiLinked: true },
  { code: "F.09", article: "Art. 17 (Other)", criterion: "Financial", title: "Season payment guarantee & quarterly proof", description: "Letter of guarantee of payment of players, coaches and staff, and proof of payment every three months.", grade: "Mandatory", evidence: ["Guarantee letter", "Quarterly payment proof"], aiLinked: true },
  { code: "F.10", article: "Art. 17 (Other)", criterion: "Financial", title: "Licence application fee paid", description: "Proof of payment to FERWAFA of the licence application fee.", grade: "Mandatory", evidence: ["Payment receipt"], aiLinked: true },
  { code: "L.01", article: "Art. 16.1", criterion: "Legal", title: "Club ownership & legal entity", description: "Proof of ownership, incorporation documents and club statute.", grade: "Mandatory", evidence: ["Certificate of incorporation", "Club statute"], aiLinked: true },
  { code: "L.02", article: "Art. 16.2", criterion: "Legal", title: "Declaration — CAF & FERWAFA competitions", description: "Legally valid declaration recognising FIFA, CAF, FERWAFA statutes and CAS jurisdiction.", grade: "Mandatory", evidence: ["Signed declaration"], aiLinked: false },
  { code: "L.03", article: "Art. 16.3", criterion: "Legal", title: "Annual board meeting (budget & statements approved)", description: "Minutes of the annual ordinary meeting approving budget, financial statements and external auditors.", grade: "Mandatory", evidence: ["AGM minutes"], aiLinked: true },
  { code: "L.04", article: "Art. 16.4", criterion: "Legal", title: "Ownership & control — no multi-club influence", description: "Declaration that no person controls or influences another club in the same competition.", grade: "Mandatory", evidence: ["Signed declaration"], aiLinked: false },
  { code: "L.05", article: "Art. 16.5", criterion: "Legal", title: "Written player contracts & FIFA Connect registration", description: "Written contracts for all professional players; first team registered online.", grade: "Mandatory", evidence: ["Player contracts", "FIFA Connect export"], aiLinked: true },
  { code: "P.01", article: "Art. 15.1", criterion: "Personnel & Admin", title: "Club CEO appointed", description: "Employment contract recognising FERWAFA and CAF regulations.", grade: "Mandatory", evidence: ["CEO contract"], aiLinked: true },
  { code: "P.02", article: "Art. 15.2", criterion: "Personnel & Admin", title: "Qualified Finance Officer", description: "Finance Officer with minimum diploma in finance & accounting; contract and certified qualifications.", grade: "Mandatory", evidence: ["Contract", "Certified diploma"], aiLinked: true },
  { code: "P.03", article: "Art. 15.3–8", criterion: "Personnel & Admin", title: "Medical, media, marketing, security & CLOP staff", description: "Medical personnel, physiotherapist, marketing, media, safety & security and CLOP officers.", grade: "Mandatory", evidence: ["Appointment letters"], aiLinked: false },
  { code: "S.01", article: "Art. 13.2", criterion: "Sporting", title: "Medical examination & insurance", description: "Proof of medical examination and insurance coverage for registered players.", grade: "Mandatory", evidence: ["Insurance policy", "Medical reports"], aiLinked: false },
  { code: "S.02", article: "Art. 13.3", criterion: "Sporting", title: "Youth team (min. 15 U-20 on FIFA Connect)", description: "At least one youth team; minimum 15 U-20 players registered and approved.", grade: "Mandatory", evidence: ["Youth squad list"], aiLinked: false },
  { code: "S.03", article: "Art. 13.4–6", criterion: "Sporting", title: "Youth plan, women's football & safeguarding", description: "Youth development plan, women's team or partnership, safeguarding policy.", grade: "Encouraged", evidence: ["Youth plan", "Partnership agreement"], aiLinked: false },
  { code: "I.01", article: "Art. 14.1", criterion: "Infrastructure", title: "Stadium ownership or usage agreement", description: "Proof of ownership or minimum one-season usage agreement.", grade: "Mandatory", evidence: ["Stadium agreement"], aiLinked: true },
  { code: "I.02", article: "Art. 14.2–3", criterion: "Infrastructure", title: "Training facilities & office space", description: "Guaranteed access to training facilities and an equipped office.", grade: "Mandatory", evidence: ["Lease agreement"], aiLinked: false },
];

export function reqStatusFor(clubId: string, code: string): ReqStatus {
  const c = clubById(clubId);
  const r = seeded(clubId.charCodeAt(0) * 17 + clubId.charCodeAt(2) * 3 + code.charCodeAt(2) * 11 + Number(code.slice(2)) * 5)();
  if (code === "F.05" && c.overdue > 0) return c.overdue > 60 ? "missing" : "review";
  if (code === "F.04" && c.overdue > 80) return "review";
  const risk = c.riskScore / 100;
  if (r < 0.06 + risk * 0.18) return "missing";
  if (r < 0.14 + risk * 0.3) return "review";
  if (r < 0.2 + risk * 0.35) return "partial";
  return "met";
}

export const assessmentTimeline = [
  { date: "2026-06-30", title: "Licensing cycle opened", detail: "FERWAFA circular issued; submission window 45 days.", kind: "info" as const },
  { date: "2026-08-12", title: "Documentation submitted", detail: "23 requirement packs uploaded via club portal.", kind: "info" as const },
  { date: "2026-08-14", title: "AI evidence pre-screen", detail: "19 documents auto-classified; 4 linked with low confidence.", kind: "ai" as const },
  { date: "2026-09-02", title: "Compliance officer review", detail: "F.05 and L.03 marked for clarification.", kind: "warn" as const },
  { date: "2026-10-01", title: "Clarification received", detail: "Updated payroll declaration and AGM minutes provided.", kind: "info" as const },
  { date: "2026-10-20", title: "First Instance Body hearing", detail: "Scheduled — decision pending.", kind: "pending" as const },
];

// ---------- AI risk flags ----------
export interface RiskFlag {
  id: string;
  clubId: string;
  title: string;
  type: string;
  severity: Severity;
  confidence: number;
  detected: string;
  status: "Open" | "Under review" | "Confirmed" | "Dismissed";
  explanation: string;
  factors: { label: string; impact: number }[];
  article: string;
  recommendation: string;
  model: string;
}

export const riskFlags: RiskFlag[] = [
  {
    id: "FLG-1042", clubId: "mus", title: "Wage-to-revenue ratio above sustainable threshold", type: "Sustainability ratio", severity: "critical", confidence: 94, detected: "2026-10-28", status: "Open",
    explanation: "Player and staff wages reached 88% of total revenue in Q2 2025/26, up from 71% last season. Revenue fell 9% while wages grew 14%. UEFA FFP-inspired guidance treats ratios above 70% as a sustainability concern.",
    factors: [ { label: "Wage growth vs revenue growth", impact: 38 }, { label: "Ratio vs league median (63%)", impact: 27 }, { label: "Declining sponsorship income", impact: 18 }, { label: "Low cash buffer (1.4 months)", impact: 11 } ],
    article: "Art. 17.5 · Art. 17 (guarantee letter)", recommendation: "Request revised wage budget and payment guarantee letter; verify quarterly payment proof.", model: "Ratio deviation model v2",
  },
  {
    id: "FLG-1039", clubId: "kcf", title: "Unusual spike in 'Travel & accommodation' expenses", type: "Unusual pattern", severity: "high", confidence: 87, detected: "2026-10-24", status: "Under review",
    explanation: "October expenses were 41M RWF above the expected band. 72% came from three payments to the same vendor within 6 days, none with an attached invoice. The club had no away fixtures outside Rwanda in this period.",
    factors: [ { label: "Deviation from 24-month baseline (3.4σ)", impact: 41 }, { label: "Vendor concentration", impact: 26 }, { label: "Missing invoices", impact: 21 }, { label: "No matching fixture schedule", impact: 12 } ],
    article: "Art. 17.2 (audited statements)", recommendation: "Ask club finance officer for invoices and vendor contract; cross-check with fixture calendar.", model: "Isolation-forest anomaly detector",
  },
  {
    id: "FLG-1036", clubId: "nyz", title: "Overdue payables to former players detected", type: "Overdue payables", severity: "critical", confidence: 91, detected: "2026-10-19", status: "Confirmed",
    explanation: "Payroll ledger shows 3 former players with salary arrears older than 90 days (total 64M RWF). The club's signed declaration states no overdue payables to employees — the two sources conflict.",
    factors: [ { label: "Arrears > 90 days", impact: 44 }, { label: "Declaration conflicts with ledger", impact: 33 }, { label: "Prior season late payments", impact: 15 }, { label: "Grace period expiring", impact: 8 } ],
    article: "Art. 17.5 · Art. 20(b) · Art. 23", recommendation: "Escalate to Licensing Manager; possible ground for refusal under Art. 20(b).", model: "Cross-document consistency check",
  },
  {
    id: "FLG-1033", clubId: "rub", title: "Sponsorship concentration risk", type: "Revenue dependency", severity: "medium", confidence: 79, detected: "2026-10-15", status: "Open",
    explanation: "A single sponsor provides 67% of total revenue. The contract ends in June 2026 with no renewal evidence, which could create a funding gap of about 410M RWF next season.",
    factors: [ { label: "Single-source share (67%)", impact: 46 }, { label: "Contract expiry < 9 months", impact: 32 }, { label: "No renewal evidence", impact: 22 } ],
    article: "Art. 17.3 (annual budget)", recommendation: "Request sponsorship pipeline evidence and a budget scenario without the main sponsor.", model: "Revenue dependency scorer",
  },
  {
    id: "FLG-1030", clubId: "bug", title: "Budget vs actual variance exceeds 25%", type: "Budget variance", severity: "high", confidence: 83, detected: "2026-10-11", status: "Open",
    explanation: "Actual expenditure is 27.4% above the approved annual budget halfway through the season. The overrun comes from mid-season player acquisitions not included in the budget approved at the AGM.",
    factors: [ { label: "Variance magnitude", impact: 39 }, { label: "Unbudgeted transfers", impact: 34 }, { label: "No revised budget approval", impact: 27 } ],
    article: "Art. 17.3 · Art. 16.3(c)", recommendation: "Request revised budget approved by the board, per AGM requirements.", model: "Budget variance monitor",
  },
  {
    id: "FLG-1027", clubId: "kay", title: "Possible duplicate transfer fee entries", type: "Data quality", severity: "medium", confidence: 72, detected: "2026-10-08", status: "Under review",
    explanation: "Two transfer cost records (REC-0412, REC-0415) have the same amount (18.5M RWF), counterparty and value date. This may be a double entry or a split instalment.",
    factors: [ { label: "Same amount & date", impact: 52 }, { label: "Same counterparty", impact: 31 }, { label: "Imported in same batch", impact: 17 } ],
    article: "Art. 17.4 (transfer payables)", recommendation: "Confirm with club finance officer; merge or annotate the records.", model: "Duplicate detection rules + ML",
  },
  {
    id: "FLG-1024", clubId: "gic", title: "Significant change not notified within 15 working days", type: "Notification", severity: "medium", confidence: 76, detected: "2026-10-02", status: "Open",
    explanation: "A new bank loan of 120M RWF appeared in the September bank feed. No notification of significant change was received by FERWAFA within 15 working days.",
    factors: [ { label: "Material new liability", impact: 48 }, { label: "No notification record", impact: 40 }, { label: "Debt ratio jump", impact: 12 } ],
    article: "Art. 18 (duty to notify)", recommendation: "Send a notice reminding the club of its Art. 18 obligation and request loan documentation.", model: "Event detection on bank feed",
  },
  {
    id: "FLG-1019", clubId: "huy", title: "Revenue spike from unidentified source", type: "Unusual pattern", severity: "low", confidence: 64, detected: "2026-09-26", status: "Dismissed",
    explanation: "January revenue jumped 38% above forecast. Reviewer confirmed it was a one-off CAF participation grant — finding dismissed, and the model was retrained with this feedback.",
    factors: [ { label: "Deviation from forecast", impact: 61 }, { label: "Source category 'Other'", impact: 39 } ],
    article: "—", recommendation: "No action. Feedback stored to improve future detection.", model: "Isolation-forest anomaly detector",
  },
  {
    id: "FLG-1015", clubId: "nya", title: "Cash runway below 2 months", type: "Liquidity", severity: "high", confidence: 88, detected: "2026-09-20", status: "Open",
    explanation: "Based on the last 6 months' burn rate, the forecast shows cash running out in about 7 weeks. Upcoming wage payments total 96M RWF against a 61M RWF balance.",
    factors: [ { label: "Burn rate trend", impact: 45 }, { label: "Upcoming payroll obligations", impact: 35 }, { label: "No credit facility", impact: 20 } ],
    article: "Art. 17 (payment guarantee)", recommendation: "Request a cash-flow plan and evidence of the payment guarantee.", model: "Cash-flow forecaster (Prophet-style)",
  },
];

export const detectionHistory = [
  { week: "W36", low: 4, medium: 3, high: 1, critical: 0 },
  { week: "W37", low: 5, medium: 2, high: 2, critical: 1 },
  { week: "W38", low: 3, medium: 4, high: 2, critical: 0 },
  { week: "W39", low: 6, medium: 3, high: 3, critical: 1 },
  { week: "W40", low: 4, medium: 5, high: 2, critical: 1 },
  { week: "W41", low: 3, medium: 4, high: 4, critical: 2 },
  { week: "W42", low: 5, medium: 3, high: 3, critical: 1 },
  { week: "W43", low: 2, medium: 4, high: 5, critical: 2 },
];

// ---------- Access & audit ----------
export const ROLES = [
  { id: "finance", name: "Club Finance Officer", short: "Finance Officer", desc: "Submit and maintain club records, clarify data issues", scope: "Own club only", user: "Aline Uwase", org: "Kigali City FC" },
  { id: "club-mgmt", name: "Club Management / Reviewer", short: "Club Reviewer", desc: "Review club summaries and flagged risks", scope: "Own club only", user: "Eric Ndayisaba", org: "Kigali City FC" },
  { id: "analyst", name: "Rwanda Premier League Analyst", short: "League Analyst", desc: "Analyse club finances and investigate flags", scope: "All clubs", user: "Grace Ingabire", org: "Rwanda Premier League" },
  { id: "compliance", name: "Licensing / Compliance Officer", short: "Compliance Officer", desc: "Assess evidence against licensing requirements", scope: "All clubs", user: "Patrick Habimana", org: "FERWAFA Licensing" },
  { id: "executive", name: "Executive Management", short: "Executive", desc: "Review permitted summaries and monitoring reports", scope: "Summaries only", user: "Jules Karangwa", org: "Rwanda Premier League" },
  { id: "admin", name: "System Administrator", short: "Administrator", desc: "Manage accounts, permissions and configuration", scope: "No financial detail", user: "Kevin Mugabo", org: "IT Services" },
] as const;

export type RoleId = (typeof ROLES)[number]["id"];

export const MODULES = [
  "Financial data",
  "Sustainability analysis",
  "Licensing assessment",
  "AI risk detection",
  "Review & reporting",
  "Access & audit",
] as const;

export type Perm = "none" | "view" | "edit" | "approve";

export const permissionMatrix: Record<RoleId, Perm[]> = {
  finance: ["edit", "view", "view", "view", "none", "none"],
  "club-mgmt": ["view", "view", "view", "view", "view", "none"],
  analyst: ["view", "edit", "view", "edit", "edit", "none"],
  compliance: ["view", "view", "approve", "edit", "approve", "view"],
  executive: ["none", "view", "view", "view", "view", "none"],
  admin: ["none", "none", "none", "none", "none", "approve"],
};

export const auditLog = [
  { time: "2026-11-09 10:58", user: "Grace Ingabire", role: "League Analyst", action: "Viewed", target: "Musanze Lions — salary records", ip: "10.12.4.21", sensitive: true },
  { time: "2026-11-09 10:41", user: "AI Engine", role: "System", action: "Flag raised", target: "FLG-1042 Wage ratio (critical)", ip: "—", sensitive: false },
  { time: "2026-11-09 10:12", user: "Patrick Habimana", role: "Compliance Officer", action: "Decision recorded", target: "Nyanza Royals — F.05 not met", ip: "10.12.4.33", sensitive: true },
  { time: "2026-11-09 09:47", user: "Aline Uwase", role: "Finance Officer", action: "Submitted", target: "REC-0007 Sponsorship (Kigali City FC)", ip: "196.12.8.4", sensitive: false },
  { time: "2026-11-09 09:30", user: "Kevin Mugabo", role: "Administrator", action: "Permission changed", target: "Executive → Licensing assessment: view", ip: "10.12.1.2", sensitive: true },
  { time: "2026-11-08 17:22", user: "Jules Karangwa", role: "Executive", action: "Exported", target: "League monitoring report Q2 (PDF)", ip: "10.12.4.10", sensitive: true },
  { time: "2026-11-08 16:05", user: "Grace Ingabire", role: "League Analyst", action: "Feedback", target: "FLG-1019 dismissed (false positive)", ip: "10.12.4.21", sensitive: false },
  { time: "2026-11-08 14:50", user: "Unknown", role: "—", action: "Failed login", target: "3 attempts — account locked", ip: "41.186.22.7", sensitive: true },
  { time: "2026-11-08 11:18", user: "Eric Ndayisaba", role: "Club Reviewer", action: "Viewed", target: "Kigali City FC — risk summary", ip: "196.12.8.9", sensitive: false },
  { time: "2026-11-08 09:02", user: "Aline Uwase", role: "Finance Officer", action: "Imported", target: "Q2_financials_KCF.xlsx (48 rows)", ip: "196.12.8.4", sensitive: false },
];

export const sessions = [
  { user: "Grace Ingabire", device: "Chrome · Windows", location: "Kigali, RW", since: "08:12", current: true },
  { user: "Patrick Habimana", device: "Edge · Windows", location: "Kigali, RW", since: "07:55", current: false },
  { user: "Aline Uwase", device: "Safari · iPhone", location: "Kigali, RW", since: "09:40", current: false },
  { user: "Jules Karangwa", device: "Chrome · macOS", location: "Kigali, RW", since: "Yesterday", current: false },
];

export const reportHistory = [
  { id: "RPT-221", title: "League Financial Monitoring — Q2 2025/26", type: "Monitoring report", by: "Grace Ingabire", date: "2026-11-08", format: "PDF" },
  { id: "RPT-219", title: "Licensing Review List — Financial criteria", type: "Review list", by: "Patrick Habimana", date: "2026-11-02", format: "Excel" },
  { id: "RPT-214", title: "Musanze Lions — Club Risk Dossier", type: "Club dossier", by: "Grace Ingabire", date: "2026-10-29", format: "PDF" },
  { id: "RPT-208", title: "Executive Summary — Sustainability Indicators", type: "Executive summary", by: "AI draft · Jules Karangwa", date: "2026-10-15", format: "PDF" },
  { id: "RPT-201", title: "Risk Flags Register — September", type: "Risk register", by: "Grace Ingabire", date: "2026-10-01", format: "Excel" },
];

export const fmtM = (n: number) => `${n.toLocaleString("en-US")}M`;
export const fmtRWF = (n: number) => `RWF ${n.toLocaleString("en-US")}M`;
