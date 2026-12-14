import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  AlertTriangle, ArrowRight, Banknote, BadgeCheck, Building2, ClipboardCheck, Gauge, Percent, ShieldAlert, TrendingDown, TrendingUp, type LucideIcon,
} from "lucide-react";
import { PageHeader, Panel, SeverityBadge, StatusBadge, ClubCrest, EvidenceBadge, AuditStatusBadge, severityToAudit, ChartDownloadMenu } from "@/components/app/ui-bits";
import { AnalyticsWorkbench } from "@/components/app/analytics-workbench";
import { C, tooltipStyle, axis } from "@/components/app/chart-theme";
import { clubs, riskFlags, clubById, seasonComparison, QUARTERS, auditLog } from "@/lib/mock-data";
import { deriveClubMetrics, leagueSummary } from "@/lib/metrics";
import { useRecords } from "@/lib/records-store";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Overview — Rwanda Football Financial Sustainability" },
      { name: "description", content: "League-wide financial sustainability overview for Rwanda Premier League club licensing." },
      { property: "og:title", content: "Overview — Rwanda Football Financial Sustainability" },
      { property: "og:description", content: "League-wide financial sustainability overview for Rwanda Premier League club licensing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const PERIOD = "2025/26";
const rwf = (n: number) => `RWF ${Math.round(n).toLocaleString("en-US")}M`;

/** Demonstration schedule. Replace with the licensing calendar from the backend. */
const DEADLINES = [
  { date: "2026-11-20", title: "Q3 financial submissions due", who: "All clubs" },
  { date: "2026-11-30", title: "Audited annual statements (F.02)", who: "Clubs under assessment" },
  { date: "2026-12-10", title: "Licence application fee proof (F.10)", who: "Clubs under assessment" },
  { date: "2026-12-15", title: "First Instance Body licensing hearing", who: "FERWAFA" },
];
const daysUntil = (d: string) => Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);

function Dashboard() {
  const { role, visibleClubIds, clubScoped } = useRole();
  const records = useRecords();
  const list = clubs.filter((c) => visibleClubIds.includes(c.id));
  const metrics = useMemo(() => deriveClubMetrics(records, { period: PERIOD, clubIds: visibleClubIds }), [records, visibleClubIds]);
  const sum = leagueSummary(metrics);
  const flags = riskFlags.filter((f) => visibleClubIds.includes(f.clubId) && f.status !== "Dismissed");
  const scoped = records.filter((r) => visibleClubIds.includes(r.clubId) && r.period === PERIOD);

  const granted = list.filter((c) => c.licenseStatus === "Granted").length;
  const underReview = list.filter((c) => c.licenseStatus === "Under review").length;
  const attention = list.filter((c) => c.licenseStatus === "Conditional").length;
  const prev = seasonComparison[1]!;
  const cur = seasonComparison[2]!;
  const debtDelta = Math.round(((cur.Debts! - prev.Debts!) / prev.Debts!) * 100);

  const kpis: { label: string; value: string; note: string; icon: LucideIcon; share?: number | undefined; delta?: { v: number; goodWhenDown?: boolean } | undefined; tone?: "risk" | "warn" | "good" | undefined }[] = [
    { label: "Registered clubs", value: String(list.length), note: "Rwanda Premier League 2025/26", icon: Building2 },
    { label: "Under assessment", value: String(underReview), note: "Licensing review in progress", icon: ClipboardCheck, share: underReview / (list.length || 1) },
    { label: "Compliant clubs", value: String(sum.compliant), note: "Low calculated risk, no major gaps", icon: BadgeCheck, share: sum.compliant / (list.length || 1), tone: "good" },
    { label: "Requiring attention", value: String(attention), note: "Conditional licence or open conditions", icon: AlertTriangle, share: attention / (list.length || 1), tone: "warn" },
    { label: "High financial risk", value: String(sum.highRisk), note: "Calculated risk of high or critical", icon: ShieldAlert, share: sum.highRisk / (list.length || 1), tone: sum.highRisk ? "risk" : undefined },
    { label: "Outstanding obligations", value: rwf(sum.overdue), note: `Total debts ${debtDelta >= 0 ? "up" : "down"} ${Math.abs(debtDelta)}% on 2024/25`, icon: Banknote, delta: { v: debtDelta, goodWhenDown: true } },
    { label: "Licensing approval rate", value: `${Math.round(((granted + attention) / (list.length || 1)) * 100)}%`, note: `${granted + attention} of ${list.length} licensed, ${attention} with conditions`, icon: Percent, share: (granted + attention) / (list.length || 1) },
    { label: "Sustainability index", value: `${sum.index}/100`, note: "Average of six calculated dimensions", icon: Gauge, share: sum.index / 100, tone: sum.index < 50 ? "risk" : undefined },
  ];

  const quarterly = QUARTERS.map((q) => ({
    quarter: q.replace(" 2025/26", ""),
    Revenue: scoped.filter((r) => r.quarter === q && (r.category === "Revenue" || r.category === "Sponsorship")).reduce((s, r) => s + r.amount, 0),
    Expenditure: scoped.filter((r) => r.quarter === q && ["Expenses", "Salaries", "Transfer costs"].includes(r.category)).reduce((s, r) => s + r.amount, 0),
  }));

  const submissions = [...scoped].filter((r) => r.status === "submitted" || r.status === "draft").sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 5);
  const noEvidence = scoped.filter((r) => r.evidence.length === 0).slice(0, 5);
  const noEvidenceTotal = scoped.filter((r) => r.evidence.length === 0).length;
  const findings = [...flags].sort((a, b) => b.detected.localeCompare(a.detected)).slice(0, 5);
  const alerts = flags.filter((f) => f.severity === "critical" || f.severity === "high").slice(0, 3);
  const decisions = [...list].filter((c) => c.licenseStatus !== "Under review").sort((a, b) => a.licenseStatus.localeCompare(b.licenseStatus)).slice(0, 5);
  const ranked = [...metrics].sort((a, b) => a.sustainability - b.sustainability);
  const decisionLog = auditLog.filter((l) => l.action === "Decision recorded").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Welcome back, ${role.user.split(" ")[0]}`}
        title={clubScoped ? "Kigali City FC: financial health and licensing" : "League financial sustainability and licensing"}
        description={`Season ${PERIOD}. Indicators are calculated from submitted financial records. Demonstration data until a backend is connected.`}
        actions={
          <>
            <Button asChild size="sm" variant="pitch"><Link to="/ai-risk">Review AI observations <ArrowRight /></Link></Button>
            <Button asChild size="sm" variant="outline"><Link to="/reports">Open reports</Link></Button>
          </>
        }
      />

      <dl className="grid overflow-hidden rounded-lg border bg-card sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={cn("flex flex-col p-4", "border-b xl:[&:nth-child(n+5)]:border-b-0", i % 4 !== 3 && "xl:border-r", i % 2 === 0 && "sm:max-xl:border-r")}>
              <div className="flex items-start justify-between gap-2">
                <dt className="text-[13px] font-medium text-muted-foreground">{k.label}</dt>
                <Icon className={cn("h-4 w-4", k.tone === "risk" ? "text-destructive" : k.tone === "warn" ? "text-warning" : k.tone === "good" ? "text-success" : "text-[#1D3A59]")} aria-hidden />
              </div>
              <dd className={cn("tabular mt-1.5 whitespace-nowrap text-[1.7rem] font-semibold leading-none", k.tone === "risk" ? "text-destructive" : "text-foreground")}>{k.value}</dd>
              <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                {k.delta && (k.delta.v >= 0 ? <TrendingUp className="h-3 w-3 text-destructive" /> : <TrendingDown className="h-3 w-3 text-success" />)}
                {k.note}
              </p>
              {k.share !== undefined && (
                <div className="mt-2 h-1 bg-muted" role="presentation"><div className={cn("h-full", k.tone === "risk" ? "bg-destructive" : k.tone === "warn" ? "bg-warning" : "bg-primary")} style={{ width: `${Math.min(100, Math.round(k.share * 100))}%` }} /></div>
              )}
            </div>
          );
        })}
      </dl>

      {alerts.length > 0 && (
        <section aria-label="High-priority alerts" className="rounded-lg border border-destructive/30 bg-destructive/5">
          <h2 className="flex items-center gap-2 border-b border-destructive/20 px-4 py-2.5 text-sm font-semibold text-destructive">
            <AlertTriangle className="h-4 w-4" /> High-priority alerts
            <span className="font-normal text-muted-foreground">· AI observations awaiting an auditor</span>
          </h2>
          <ul className="divide-y divide-destructive/15">
            {alerts.map((f) => (
              <li key={f.id}>
                <Link to="/ai-risk" className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm hover:bg-destructive/5">
                  <SeverityBadge s={f.severity} />
                  <span className="font-medium">{clubById(f.clubId).name}</span>
                  <span className="text-muted-foreground">{f.title}</span>
                  <EvidenceBadge kind="ai" className="ml-auto" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AnalyticsWorkbench clubIds={visibleClubIds} />

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Revenue and expenditure by quarter"
          subtitle={`From submitted records, ${PERIOD}. Updates when records change.`}
          action={
            <div className="flex items-center gap-2">
              <EvidenceBadge kind="calculated" />
              <ChartDownloadMenu
                containerId="chart-quarterly-revenue-expenditure"
                title="Revenue and expenditure by quarter"
                subtitle={`From submitted records, ${PERIOD}. League totals in RWF millions.`}
                data={quarterly}
                dateRange={PERIOD}
              />
            </div>
          }
        >
          <div id="chart-quarterly-revenue-expenditure" className="h-64">
            <ResponsiveContainer>
              <BarChart data={quarterly}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="quarter" {...axis} />
                <YAxis {...axis} width={48} tickFormatter={(v) => `${v}M`} />
                <Tooltip {...tooltipStyle} formatter={(v: number) => rwf(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Revenue" fill={C.pitch} />
                <Bar dataKey="Expenditure" fill={C.sky} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Upcoming compliance deadlines" subtitle="Demonstration schedule">
          <ul className="divide-y">
            {DEADLINES.map((d) => {
              const n = daysUntil(d.date);
              return (
                <li key={d.title} className="flex items-start gap-3 py-2.5">
                  <div className="w-12 shrink-0 text-center">
                    <p className="text-lg font-semibold leading-none">{new Date(d.date).getDate()}</p>
                    <p className="text-[11px] text-muted-foreground">{new Date(d.date).toLocaleString("en-GB", { month: "short" })}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug">{d.title}</p>
                    <p className="text-xs text-muted-foreground">{d.who}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-sm px-1.5 py-0.5 text-[11px] font-semibold", n <= 14 ? "bg-warning/20 text-[#7A5200]" : "bg-muted text-muted-foreground")}>{n < 0 ? "Passed" : `${n} days`}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Recent financial submissions" subtitle="Draft and submitted records awaiting verification" action={<Link to="/financial-data" className="text-xs font-semibold text-primary hover:underline">All records</Link>}>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="pb-2 font-medium">Club</th><th className="pb-2 font-medium">Item</th><th className="pb-2 text-right font-medium">Amount</th><th className="pb-2 pl-3 font-medium">Status</th></tr></thead>
            <tbody>
              {submissions.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="py-2"><span className="flex items-center gap-2"><ClubCrest short={clubById(r.clubId).short} className="h-6 w-5 text-[8px]" />{clubById(r.clubId).short}</span></td>
                  <td className="py-2 text-xs">{r.item}<span className="block text-[11px] text-muted-foreground">{r.id} · {r.updated}</span></td>
                  <td className="tabular py-2 text-right text-xs font-semibold">{rwf(r.amount)}</td>
                  <td className="py-2 pl-3"><StatusBadge s={r.status} /></td>
                </tr>
              ))}
              {submissions.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No submissions waiting.</td></tr>}
            </tbody>
          </table>
        </Panel>

        <Panel title="Pending club documentation" subtitle={`${noEvidenceTotal} records have no supporting evidence attached`} action={<Link to="/licensing" className="text-xs font-semibold text-primary hover:underline">Licensing</Link>}>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="pb-2 font-medium">Club</th><th className="pb-2 font-medium">Record</th><th className="pb-2 font-medium">Missing</th></tr></thead>
            <tbody>
              {noEvidence.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="py-2">{clubById(r.clubId).name}</td>
                  <td className="py-2 text-xs">{r.category} · {r.item}<span className="block text-[11px] text-muted-foreground">{r.id}</span></td>
                  <td className="py-2"><span className="rounded-sm border border-warning/50 bg-warning/15 px-1.5 py-0.5 text-[11px] font-semibold text-[#7A5200]">Evidence missing</span></td>
                </tr>
              ))}
              {noEvidence.length === 0 && <tr><td colSpan={3} className="py-6 text-center text-sm text-muted-foreground">All records have evidence attached.</td></tr>}
            </tbody>
          </table>
        </Panel>

        <Panel title="Latest audit findings" subtitle="AI observations stay labelled until an auditor confirms them" action={<Link to="/ai-risk" className="text-xs font-semibold text-primary hover:underline">All findings</Link>}>
          <ul className="divide-y">
            {findings.map((f) => (
              <li key={f.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug">{f.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{clubById(f.clubId).name} · {f.id} · {f.detected}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <SeverityBadge s={f.severity} />
                  <EvidenceBadge kind={f.status === "Confirmed" ? "verified" : "ai"} />
                </div>
              </li>
            ))}
            {findings.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No open findings.</li>}
          </ul>
        </Panel>

        <Panel title="Licensing decisions" subtitle={`${decisionLog} {decisionLog === 1 ? "decision" : "decisions"} logged this week`} action={<Link to="/licensing" className="text-xs font-semibold text-primary hover:underline">Assessment</Link>}>
          <ul className="divide-y">
            {decisions.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex items-center gap-2.5"><ClubCrest short={c.short} /><span className="text-sm font-medium">{c.name}</span></span>
                <span className="flex items-center gap-2">
                  {c.licenseStatus === "Granted" ? <EvidenceBadge kind="official" /> : null}
                  <AuditStatusBadge status={c.licenseStatus === "Granted" ? "compliant" : c.licenseStatus === "Conditional" ? "minor" : "non-compliant"} />
                  <span className="hidden text-xs text-muted-foreground sm:inline">{c.licenseStatus}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Club sustainability ranking" subtitle="Calculated sustainability index, lowest first. Weighted from six dimensions; see the workbench above for each club's profile." action={<EvidenceBadge kind="calculated" />}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="pb-2 font-medium">Club</th>
                <th className="pb-2 text-right font-medium">Revenue</th>
                <th className="pb-2 text-right font-medium">Net position</th>
                <th className="pb-2 text-right font-medium">Wage ratio</th>
                <th className="pb-2 text-right font-medium">Liabilities</th>
                <th className="pb-2 pl-6 font-medium">Index</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((m) => (
                <tr key={m.clubId} className="border-b last:border-0">
                  <td className="py-2"><span className="flex items-center gap-2.5"><ClubCrest short={m.short} /><span className="font-medium">{m.name}</span></span></td>
                  <td className="tabular py-2 text-right">{rwf(m.revenue)}</td>
                  <td className={cn("tabular py-2 text-right font-medium", m.net < 0 && "text-destructive")}>{m.net < 0 ? "−" : "+"}{rwf(Math.abs(m.net))}</td>
                  <td className={cn("tabular py-2 text-right", m.wageRatio > 0.7 && "font-semibold text-destructive")}>{Math.round(m.wageRatio * 100)}%</td>
                  <td className="tabular py-2 text-right">{rwf(m.liabilities)}</td>
                  <td className="py-2 pl-6">
                    <span className="flex items-center gap-2"><span className="h-1.5 w-20 bg-muted"><span className="block h-full" style={{ width: `${m.sustainability}%`, background: m.sustainability >= 70 ? "#22966B" : m.sustainability >= 50 ? "#E9A23B" : "#DC4545" }} /></span><span className="tabular w-6 text-xs font-semibold">{m.sustainability}</span></span>
                  </td>
                  <td className="py-2"><AuditStatusBadge status={severityToAudit(m.severity)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
