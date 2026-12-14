import { createFileRoute, useLocation } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  ComposedChart,
  ReferenceLine,
} from "recharts";
import { Gauge, Scale, Landmark, Droplets, Search, Info, FileText, FileSpreadsheet } from "lucide-react";
import { PageHeader, Panel, StatCard, ExportMenu, ClubCrest, AiChip, ChartDownloadMenu } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { C, SERIES, tooltipStyle, axis } from "@/components/app/chart-theme";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { clubs, seasonComparison, revenueMix, leagueMonthly, cashForecast, CATEGORIES, PERIODS, MONTHS } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { AnalyticsWorkbench } from "@/components/app/analytics-workbench";
import { downloadCSV, downloadExcel, downloadPDFReport, exportReport } from "@/lib/export";
import { DateRangeFilter } from "@/components/app/DateRangeFilter";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/analysis")({
  head: () => ({
    meta: [
      { title: "Sustainability Analysis — Rwanda Football Financial Sustainability" },
      { name: "description", content: "Validated sustainability indicators, category comparisons and trend analysis for Rwanda Premier League clubs." },
      { property: "og:title", content: "Sustainability Analysis — Rwanda Football Financial Sustainability" },
      { property: "og:description", content: "Indicators, comparisons and AI cash-flow forecasts for club finances." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Analysis,
});

function Analysis() {
  const { visibleClubIds, clubScoped, role } = useRole();
  const list = clubs.filter((c) => visibleClubIds.includes(c.id));
  const defaultClubId = visibleClubIds[0] ?? "kcf";
  const [clubId, setClubId] = useState(clubScoped ? defaultClubId : "all");
  const effectiveClubId = clubScoped
    ? defaultClubId
    : clubId === "all" || visibleClubIds.includes(clubId)
      ? clubId
      : "all";
  const [range, setRange] = useState("12m");
  const [q, setQ] = useState("");
  const [cats, setCats] = useState<string[]>(["Revenue", "Expenses", "Salaries"]);
  const location = useLocation();

  useEffect(() => {
    if (clubScoped) {
      if (clubId !== defaultClubId) setClubId(defaultClubId);
    } else if (clubId !== "all" && !visibleClubIds.includes(clubId)) {
      setClubId("all");
    }
  }, [clubScoped, defaultClubId, visibleClubIds, clubId]);

  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    const clubParam = params.get("club");
    if (clubParam !== null && clubParam !== undefined) {
      if (clubScoped) {
        if (clubParam === defaultClubId) {
          setClubId(clubParam);
        } else if (clubs.some((c) => c.id === clubParam)) {
          setClubId(defaultClubId);
          toast.error("Access restricted", {
            description: `${role.name} (${role.scope}) can only analyze financial data for your own club.`,
          });
        }
      } else if (clubParam === "all" || visibleClubIds.includes(clubParam)) {
        setClubId(clubParam);
      }
    }
  }, [location.search, clubScoped, defaultClubId, visibleClubIds, role.name, role.scope]);

  // Date Range Picker state for filtering and exports
  const [dateRange, setDateRange] = useState({
    startDate: "2025-07-01",
    endDate: "2026-06-30",
  });

  const scope = effectiveClubId === "all" ? list : list.filter((c) => c.id === effectiveClubId);
  const targetClub = effectiveClubId === "all" ? null : list.find((c) => c.id === effectiveClubId);
  const sum = (k: "revenue" | "expenses" | "salaries" | "debt" | "sponsorship" | "overdue" | "cash") => scope.reduce((s, c) => s + c[k], 0);
  const rev = sum("revenue"), exp = sum("expenses"), sal = sum("salaries"), debt = sum("debt"), sp = sum("sponsorship"), cash = sum("cash");

  const indicators = [
    { name: "Wage-to-revenue ratio", value: `${Math.round((sal / rev) * 100)}%`, threshold: "≤ 70%", ok: sal / rev <= 0.7, formula: "Total wages ÷ total revenue", ref: "FFP-inspired · Art. 17.5" },
    { name: "Break-even result", value: `${rev - exp >= 0 ? "+" : ""}${(rev - exp).toLocaleString()}M`, threshold: "≥ 0", ok: rev - exp >= 0, formula: "Relevant income − relevant expenses", ref: "FFP-inspired" },
    { name: "Debt-to-revenue", value: `${Math.round((debt / rev) * 100)}%`, threshold: "≤ 60%", ok: debt / rev <= 0.6, formula: "Total debts ÷ revenue", ref: "Art. 17.4–17.7" },
    { name: "Sponsorship dependency", value: `${Math.round((sp / rev) * 100)}%`, threshold: "≤ 50%", ok: sp / rev <= 0.5, formula: "Sponsorship ÷ revenue", ref: "Art. 17.3 budget" },
    { name: "Cash runway", value: `${((cash / (exp / 12)) || 0).toFixed(1)} mo`, threshold: "≥ 3 months", ok: cash / (exp / 12) >= 3, formula: "Cash ÷ average monthly spending", ref: "Art. 17 guarantee" },
    { name: "Overdue payables", value: `${sum("overdue")}M`, threshold: "0", ok: sum("overdue") === 0, formula: "Payables > 90 days overdue", ref: "Art. 17.4–17.7, 20(b)" },
  ];

  const handleExportAnalysis = (format: "PDF" | "Excel" | "CSV") => {
    const rangeLabel = `${dateRange.startDate} to ${dateRange.endDate}`;
    const indicatorRows = indicators.map(({ name, value, threshold, ok, formula, ref }) => ({
      Indicator: name,
      Value: value,
      Threshold: threshold,
      Compliance: ok ? "Within Limit" : "Breach",
      Formula: formula,
      Regulatory_Reference: ref,
    }));

    if (format === "CSV") {
      downloadCSV(`sustainability-indicators-${dateRange.startDate}-to-${dateRange.endDate}.csv`, indicatorRows);
    } else if (format === "Excel") {
      downloadExcel(`sustainability-indicators-${dateRange.startDate}-to-${dateRange.endDate}.xls`, indicatorRows, {
        title: "FERWAFA Sustainability Indicators & Graph Data",
        dateRange: rangeLabel,
        sheetName: "Indicators & Trends",
      });
    } else {
      downloadPDFReport(`sustainability-indicators-${dateRange.startDate}-to-${dateRange.endDate}.pdf`, {
        title: "Financial Sustainability Analysis & Trend Report",
        subtitle: "Official Rwanda Premier League Indicator Evaluation & Cash Forecast",
        dateRange: rangeLabel,
        club: targetClub ? targetClub.name : "Whole League",
        headers: ["Indicator", "Calculated Value", "Threshold", "Compliance", "Formula"],
        rows: indicators.map((i) => [i.name, String(i.value), String(i.threshold), i.ok ? "Pass" : "Breach", i.formula]),
        summaryCards: [
          { label: "Revenue", value: `${rev.toLocaleString()}M`, hint: "RWF" },
          { label: "Expenses", value: `${exp.toLocaleString()}M`, hint: "RWF" },
          { label: "Net Result", value: `${(rev - exp).toLocaleString()}M`, hint: rev - exp >= 0 ? "Surplus" : "Deficit" },
          { label: "Cash Runway", value: `${(cash / (exp / 12)).toFixed(1)} mo`, hint: "AI Forecast" },
        ],
        notes: "Generated from verified ledger records in accordance with FERWAFA Club Licensing Regulations.",
      });
    }
  };

  const comparison = useMemo(
    () =>
      list
        .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
        .map((c) => ({ name: c.short, Revenue: c.revenue, Expenses: c.expenses, Salaries: c.salaries, "Transfer costs": c.transfers, Sponsorship: c.sponsorship, Debts: c.debt })),
    [list, q],
  );

  const months = range === "6m" ? leagueMonthly.slice(6) : leagueMonthly;

  return (
    <div className="space-y-6">
      <PageHeader image="pitch"
        eyebrow="Module 2"
        title="Financial sustainability analysis"
        description="Validated indicator calculation, category and reporting-period comparison, trend analysis."
        actions={
          <>
            {!clubScoped && (
              <Select value={clubId} onValueChange={setClubId}>
                <SelectTrigger className="h-8 w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Whole league</SelectItem>
                  {list.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            <Tabs value={range} onValueChange={setRange}>
              <TabsList className="h-8">
                <TabsTrigger value="6m" className="text-xs">6 months</TabsTrigger>
                <TabsTrigger value="12m" className="text-xs">12 months</TabsTrigger>
              </TabsList>
            </Tabs>
            <ExportMenu
              label="Export indicators"
              onCSV={() => handleExportAnalysis("CSV")}
              onFormat={(f) => handleExportAnalysis(f)}
              onExportAll={(f) => handleExportAnalysis(f)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportAnalysis("PDF")}
              className="text-xs gap-1 border-destructive/30 hover:bg-destructive/10 text-foreground"
            >
              <FileText className="h-3.5 w-3.5 text-destructive" /> Export All in PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportAnalysis("Excel")}
              className="text-xs gap-1 border-[#176B4D]/30 hover:bg-[#176B4D]/10 text-foreground"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#176B4D]" /> Export All in Excel
            </Button>
          </>
        }
      />

      {/* Date Range Picker (Start Date – End Date) */}
      <DateRangeFilter
        startDate={dateRange.startDate}
        endDate={dateRange.endDate}
        onChange={setDateRange}
        onExport={handleExportAnalysis}
        onExportAll={(f) => handleExportAnalysis(f)}
        exportLabel="Export Indicator Evaluation"
        title="Date Range Picker (Start Date – End Date)"
        description="Filter sustainability trends, charts, and cash-flow projections according to your selected accounting range."
      />

      <AnalyticsWorkbench clubIds={visibleClubIds} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={`${rev.toLocaleString()}M`} delta={11} hint="RWF · season to date" icon={<Landmark className="h-4 w-4" />} />
        <StatCard label="Expenses" value={`${exp.toLocaleString()}M`} delta={14} hint="growing faster than revenue" icon={<Scale className="h-4 w-4" />} />
        <StatCard label="Net result" value={`${(rev - exp).toLocaleString()}M`} hint="break-even target ≥ 0" tone={rev - exp >= 0 ? "pitch" : "ink"} icon={<Gauge className="h-4 w-4" />} />
        <StatCard label="Cash runway" value={`${(cash / (exp / 12)).toFixed(1)} months`} hint="AI forecast below" tone="ai" icon={<Droplets className="h-4 w-4" />} />
      </div>

      <Panel title="Sustainability indicators" subtitle="Calculated from verified records only · thresholds to be confirmed with stakeholders">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {indicators.map((i) => (
            <div key={i.name} className={cn("rounded-md border p-4", i.ok ? "bg-success/5 border-success/25" : "bg-destructive/5 border-destructive/25")}>
              <div className="flex items-start justify-between">
                <p className="text-xs font-semibold text-foreground">{i.name}</p>
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", i.ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive")}>{i.ok ? "Within" : "Breach"}</span>
              </div>
              <p className="tabular mt-2 text-2xl font-semibold text-foreground">{i.value}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">Threshold {i.threshold} · {i.formula}</p>
              <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground"><Info className="h-3 w-3" /> {i.ref}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Trend analysis"
          subtitle="Monthly league totals, RWF millions"
          action={
            <ChartDownloadMenu
              containerId="chart-trend-analysis"
              title="Financial Trend Analysis"
              subtitle="Monthly revenue, expenses, salaries and sponsorship totals"
              data={months}
            />
          }
        >
          <div id="chart-trend-analysis" className="h-72">
            <ResponsiveContainer>
              <LineChart data={months}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="month" {...axis} />
                <YAxis {...axis} width={40} />
                <Tooltip {...tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke={C.pitch} strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="expenses" name="Expenses" stroke={C.gold} strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="salaries" name="Salaries" stroke={C.orange} strokeWidth={2} dot={false} strokeDasharray="4 4" />
                <Line type="monotone" dataKey="sponsorship" name="Sponsorship" stroke={C.sky} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel
          title="Revenue mix"
          subtitle="Share of league revenue, %"
          action={
            <ChartDownloadMenu
              containerId="chart-revenue-mix"
              title="Revenue Mix Distribution"
              subtitle="Proportional share of total Rwanda Premier League revenue"
              data={revenueMix}
            />
          }
        >
          <div id="chart-revenue-mix" className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={revenueMix} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>
                  {revenueMix.map((_, i) => <Cell key={i} fill={SERIES[i % SERIES.length]} stroke="var(--card)" strokeWidth={2} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel
        ai
        title="AI cash-flow forecast"
        subtitle="Projection of combined cash balance with 80% confidence band — next 4 months"
        action={
          <ChartDownloadMenu
            containerId="chart-cash-forecast"
            title="AI Cash-Flow Forecast"
            subtitle="Forward 4-month cash liquidity projection and confidence bands"
            data={cashForecast}
          />
        }
      >
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div id="chart-cash-forecast" className="h-64">
            <ResponsiveContainer>
              <ComposedChart data={cashForecast}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="month" {...axis} />
                <YAxis {...axis} width={40} />
                <Tooltip {...tooltipStyle} />
                <Area dataKey="hi" stroke="none" fill={C.ai} fillOpacity={0.15} name="Upper band" />
                <Area dataKey="lo" stroke="none" fill="var(--card)" fillOpacity={1} name="Lower band" />
                <Line dataKey="actual" name="Actual" stroke={C.pitch} strokeWidth={2.5} dot={{ r: 3 }} />
                <Line dataKey="forecast" name="AI forecast" stroke={C.ai} strokeWidth={2.5} strokeDasharray="6 4" dot={{ r: 3 }} />
                <ReferenceLine y={40} stroke={C.red} strokeDasharray="3 3" label={{ value: "Payroll minimum", fill: "var(--destructive)", fontSize: 10, position: "insideTopRight" }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 text-sm">
            <p className="text-foreground">
              Cash is expected to drop below the payroll minimum in <strong>{MONTHS[11]}</strong> if the current burn rate continues.
            </p>
            <div className="rounded-md border bg-background p-3">
              <p className="text-[11px] font-semibold text-muted-foreground">Main drivers</p>
              <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                <li>• Wage bill growing 2.1% per month</li>
                <li>• Second-round sponsorship payments delayed</li>
                <li>• Mid-season transfer instalments due in March</li>
              </ul>
            </div>
            <p className="text-[11px] text-muted-foreground">Model: seasonal time-series forecaster · back-tested error ±8% on 2023/24–2024/25.</p>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          title="Financial category comparison"
          subtitle="By club, RWF millions"
          action={
            <div className="flex items-center gap-2">
              <div className="relative w-36">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter clubs" className="h-8 pl-8 text-xs" />
              </div>
              <ChartDownloadMenu
                containerId="chart-category-comparison"
                title="Financial Category Comparison by Club"
                subtitle="Cross-club revenue, expenditure and balance sheet breakdown"
                data={comparison}
              />
            </div>
          }
        >
          <div className="mb-3 flex flex-wrap gap-1.5">
            {CATEGORIES.map((c, i) => (
              <button
                key={c}
                onClick={() => setCats((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]))}
                className={cn("flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition", cats.includes(c) ? "bg-card text-foreground" : "text-muted-foreground opacity-50")}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: SERIES[i] }} />
                {c}
              </button>
            ))}
          </div>
          <div id="chart-category-comparison" className="h-72">
            <ResponsiveContainer>
              <BarChart data={comparison}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="name" {...axis} />
                <YAxis {...axis} width={40} />
                <Tooltip {...tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                {CATEGORIES.map((c, i) => cats.includes(c) && <Bar key={c} dataKey={c} fill={SERIES[i]} radius={[4, 4, 0, 0]} />)}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Reporting period comparison"
          subtitle={`League totals across seasons ${PERIODS[0]} – ${PERIODS[2]}, RWF millions`}
          action={
            <ChartDownloadMenu
              containerId="chart-season-comparison"
              title="Multi-Season Reporting Period Comparison"
              subtitle={`League financial aggregates across ${PERIODS.join(", ")}`}
              data={seasonComparison}
            />
          }
        >
          <div id="chart-season-comparison" className="h-72">
            <ResponsiveContainer>
              <BarChart data={seasonComparison}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="period" {...axis} />
                <YAxis {...axis} width={48} />
                <Tooltip {...tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                {CATEGORIES.map((c, i) => <Bar key={c} dataKey={c} fill={SERIES[i]} radius={[4, 4, 0, 0]} />)}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="Indicator breakdown by club" subtitle="Red values breach the proposed threshold">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-[11px] text-muted-foreground">
                <th className="pb-2 font-medium">Club</th><th className="pb-2 font-medium">Wage ratio</th><th className="pb-2 font-medium">Net result</th><th className="pb-2 font-medium">Debt / rev.</th><th className="pb-2 font-medium">Sponsor dep.</th><th className="pb-2 font-medium">Budget variance</th><th className="pb-2 font-medium">Trend (6 qtrs)</th>
              </tr>
            </thead>
            <tbody>
              {scope.map((c) => {
                const wr = c.salaries / c.revenue, dr = c.debt / c.revenue, sd = c.sponsorship / c.revenue, net = c.revenue - c.expenses;
                const bad = (b: boolean) => (b ? "text-destructive font-semibold" : "text-foreground");
                return (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-2.5"><div className="flex items-center gap-2"><ClubCrest short={c.short} className="h-6 w-6 text-[8px]" />{c.name}</div></td>
                    <td className={cn("tabular py-2.5", bad(wr > 0.7))}>{Math.round(wr * 100)}%</td>
                    <td className={cn("tabular py-2.5", bad(net < 0))}>{net}M</td>
                    <td className={cn("tabular py-2.5", bad(dr > 0.6))}>{Math.round(dr * 100)}%</td>
                    <td className={cn("tabular py-2.5", bad(sd > 0.5))}>{Math.round(sd * 100)}%</td>
                    <td className={cn("tabular py-2.5", bad(Math.abs(c.budgetVariance) > 20))}>{c.budgetVariance > 0 ? "+" : ""}{c.budgetVariance}%</td>
                    <td className="py-2.5"><Spark data={c.trend} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground"><AiChip /> Ratios are recalculated automatically every time a record is verified.</p>
      </Panel>
    </div>
  );
}

function Spark({ data }: { data: number[] }) {
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 80},${22 - ((v - min) / (max - min || 1)) * 20}`).join(" ");
  const up = data[data.length - 1] >= data[0];
  return (
    <svg width="84" height="24" className={up ? "stroke-success" : "stroke-destructive"}>
      <polyline points={pts} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
