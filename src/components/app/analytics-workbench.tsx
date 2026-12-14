import { Component, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  Radar, RadarChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from "recharts";
import { Box, ChartColumn, Table2, TriangleAlert } from "lucide-react";
import { EvidenceBadge, AuditStatusBadge, severityToAudit, Panel, ChartDownloadMenu } from "@/components/app/ui-bits";
import { tooltipStyle, axis } from "@/components/app/chart-theme";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES, PERIODS, QUARTERS, requirements, reqStatusFor, clubs } from "@/lib/mock-data";
import { deriveClubMetrics, DIMENSION_LABELS, SEVERITY_COLOUR, type ClubMetrics } from "@/lib/metrics";
import { useRecords } from "@/lib/records-store";
import { cn } from "@/lib/utils";

const ClubColumns3D = lazy(() => import("./viz3d-scenes").then((m) => ({ default: m.ClubColumns3D })));
const DimensionRing3D = lazy(() => import("./viz3d-scenes").then((m) => ({ default: m.DimensionRing3D })));
const RiskLandscape3D = lazy(() => import("./viz3d-scenes").then((m) => ({ default: m.RiskLandscape3D })));

const rwf = (n: number) => `RWF ${Math.round(n).toLocaleString("en-US")}M`;
type Tab = "compare" | "profile" | "risk" | "time" | "licensing";
type View = "3d" | "2d" | "table";

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const TAB_INFO: Record<Tab, { title: string; text: string }> = {
  compare: { title: "Club financial comparison", text: "Each cluster shows revenue, expenditure and liabilities for one club. The platform colour is its risk level. Click a cluster to inspect the club." },
  profile: { title: "Sustainability profile", text: "Six dimensions of one club scored 0–100 and compared with the 70-point benchmark ring. Select a club to change the profile." },
  risk: { title: "Financial risk landscape", text: "Position shows financial risk (across) and compliance risk (depth). Height is outstanding obligations. Larger markers have more irregularities. The red zone is high on both." },
  time: { title: "Financial performance over time", text: "Quarterly totals from submitted records for the club and category you choose." },
  licensing: { title: "Licensing compliance distribution", text: "How many clubs sit in each status for every licensing criterion, from the latest assessments." },
};

export function AnalyticsWorkbench({ clubIds }: { clubIds: string[] }) {
  const records = useRecords();
  const [mounted, setMounted] = useState(false);
  const [gl, setGl] = useState(true);
  const [tab, setTab] = useState<Tab>("compare");
  const [view, setView] = useState<View>("3d");
  const [period, setPeriod] = useState<string>("2025/26");
  const [quarter, setQuarter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(clubIds.length === 1 ? (clubIds[0] ?? null) : null);
  const [category, setCategory] = useState<string>("Revenue");
  const [hoverId, setHoverId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setGl(webglAvailable());
  }, []);

  const metrics = useMemo(() => deriveClubMetrics(records, { period, quarter, clubIds }), [records, period, quarter, clubIds]);
  const hasData = metrics.some((m) => m.records > 0);
  const selected = metrics.find((m) => m.clubId === selectedId) ?? null;
  const profileClub = selected ?? metrics.find((m) => m.records > 0) ?? metrics[0];
  const effectiveView: View = (tab === "time" || tab === "licensing") ? "2d" : view === "3d" && !gl ? "2d" : view;
  const show3dToggle = tab === "compare" || tab === "profile" || tab === "risk";

  const fallback = (
    <div role="alert" className="flex h-full items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
      <TriangleAlert className="h-4 w-4 text-warning" /> The 3D view could not start on this device. Switch to the 2D chart or table.
    </div>
  );

  const body = !hasData && tab !== "licensing" ? (
    <div className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center">
      <p className="text-sm font-semibold text-foreground">No financial records for {period}{quarter !== "all" ? `, ${quarter}` : ""}</p>
      <p className="max-w-sm text-xs text-muted-foreground">Records submitted in the Financial Data module appear here automatically. Choose another period or quarter.</p>
    </div>
  ) : effectiveView === "table" ? (
    <MetricsTable metrics={metrics} selectedId={selectedId} onSelect={setSelectedId} />
  ) : effectiveView === "2d" ? (
    <TwoD tab={tab} metrics={metrics} profileClub={profileClub} selectedId={selectedId} onSelect={setSelectedId} category={category} period={period} clubIds={clubIds} records={records} />
  ) : !mounted ? (
    <Skeleton className="h-full w-full" />
  ) : (
    <Boundary fallback={fallback}>
      <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading 3D view…</div>}>
        {tab === "compare" && <ClubColumns3D metrics={metrics} selectedId={selectedId} onSelect={setSelectedId} onHover={setHoverId} />}
        {tab === "profile" && profileClub && <DimensionRing3D metric={profileClub} />}
        {tab === "risk" && <RiskLandscape3D metrics={metrics} selectedId={selectedId} onSelect={setSelectedId} onHover={setHoverId} />}
      </Suspense>
    </Boundary>
  );

  return (
    <Panel
      title="Financial analytics workbench"
      subtitle="Calculated from submitted financial records. Demonstration data until a backend is connected."
      action={
        <div className="flex items-center gap-2">
          <EvidenceBadge kind="calculated" />
          <ChartDownloadMenu
            containerId="workbench-viz-container"
            title={`Workbench — ${TAB_INFO[tab].title}`}
            subtitle={`Calculated from submitted records for ${period}${quarter !== "all" ? `, ${quarter}` : ""}`}
            data={metrics.map((m) => ({
              Club: m.name,
              Revenue_M: m.revenue,
              Expenditure_M: m.expenditure,
              Net_Position_M: m.net,
              Liabilities_M: m.liabilities,
              Sustainability_Score: m.sustainability,
              Risk_Severity: m.severity,
            }))}
            dateRange={`${period}${quarter !== "all" ? ` ${quarter}` : ""}`}
          />
        </div>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList className="h-auto flex-wrap">
            <TabsTrigger value="compare">Club comparison</TabsTrigger>
            <TabsTrigger value="profile">Sustainability</TabsTrigger>
            <TabsTrigger value="risk">Risk landscape</TabsTrigger>
            <TabsTrigger value="time">Over time</TabsTrigger>
            <TabsTrigger value="licensing">Licensing</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-9 w-28" aria-label="Reporting year"><SelectValue /></SelectTrigger>
            <SelectContent>{PERIODS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
          {tab !== "time" && tab !== "licensing" && (
            <Select value={quarter} onValueChange={setQuarter}>
              <SelectTrigger className="h-9 w-36" aria-label="Reporting quarter"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Whole season</SelectItem>
                {QUARTERS.map((q) => <SelectItem key={q} value={q}>{q}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          {tab === "profile" && profileClub && (
            <Select value={profileClub.clubId} onValueChange={setSelectedId}>
              <SelectTrigger className="h-9 w-48" aria-label="Club profile"><SelectValue /></SelectTrigger>
              <SelectContent>{metrics.map((m) => <SelectItem key={m.clubId} value={m.clubId}>{m.name}</SelectItem>)}</SelectContent>
            </Select>
          )}
          {tab === "time" && (
            <Select value={selectedId ?? "all"} onValueChange={(v) => setSelectedId(v === "all" ? null : v)}>
              <SelectTrigger className="h-9 w-48" aria-label="Club"><SelectValue /></SelectTrigger>
              <SelectContent>
                {clubIds.length > 1 && <SelectItem value="all">All clubs</SelectItem>}
                {metrics.map((m) => <SelectItem key={m.clubId} value={m.clubId}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          {tab === "time" && (
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-9 w-40" aria-label="Financial category"><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          )}
          {show3dToggle && (
            <div className="flex overflow-hidden rounded-md border" role="group" aria-label="Chart view">
              {([["3d", Box, "3D"], ["2d", ChartColumn, "2D"], ["table", Table2, "Table"]] as const).map(([v, Icon, l]) => (
                <button
                  key={v}
                  type="button"
                  disabled={v === "3d" && !gl}
                  aria-pressed={effectiveView === v}
                  onClick={() => setView(v)}
                  className={cn("flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium disabled:opacity-40", effectiveView === v ? "bg-ink text-ink-foreground" : "bg-card hover:bg-accent")}
                >
                  <Icon className="h-3.5 w-3.5" /> {l}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-muted-foreground"><b className="text-foreground">{TAB_INFO[tab].title}.</b> {TAB_INFO[tab].text}</p>
      {!gl && <p className="mt-1 text-xs text-warning">3D graphics are not available in this browser, so 2D charts are shown.</p>}

      <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_300px]">
        <div id="workbench-viz-container" className="relative h-[440px] overflow-hidden rounded-md border bg-[#EEF2F5]">{body}
          {effectiveView === "3d" && hasData && <Legend3D tab={tab} />}
          {effectiveView === "3d" && hoverId && <HoverCard m={metrics.find((x) => x.clubId === hoverId)} tab={tab} />}
        </div>
        <ClubPanel m={tab === "profile" ? profileClub ?? null : selected} />
      </div>
    </Panel>
  );
}

function HoverCard({ m, tab }: { m: ClubMetrics | undefined; tab: Tab }) {
  if (!m) return null;
  return (
    <div className="pointer-events-none absolute right-2 top-2 w-60 rounded border bg-white p-2.5 text-[11px] leading-snug text-[#142B45] shadow-md" role="status">
      <p className="text-xs font-semibold">{m.name}</p>
      {tab === "risk" ? (
        <>
          <p>Financial risk {m.financialRisk} · Compliance risk {m.complianceRisk}</p>
          <p>Overdue {rwf(m.overdue)}</p>
          <p>{m.irregularities} irregularities: {m.flaggedRecords} flagged records, {m.missingEvidence} without evidence, {m.aiFlags} AI observations</p>
        </>
      ) : (
        <>
          <p>Revenue {rwf(m.revenue)} · Expenditure {rwf(m.expenditure)}</p>
          <p>Net {m.net >= 0 ? "+" : "−"}{rwf(Math.abs(m.net))} · Liabilities {rwf(m.liabilities)}</p>
          <p>Sustainability index {m.sustainability}/100</p>
        </>
      )}
    </div>
  );
}

function Legend3D({ tab }: { tab: Tab }) {
  const items: [string, string][] =
    tab === "compare" ? [["Revenue", "#22966B"], ["Expenditure", "#1D3A59"], ["Liabilities", "#E9A23B"]]
    : tab === "risk" ? [["Low", SEVERITY_COLOUR.low], ["Medium", SEVERITY_COLOUR.medium], ["High", SEVERITY_COLOUR.high], ["Critical", SEVERITY_COLOUR.critical]]
    : [["70 or more", "#22966B"], ["50–69", "#E9A23B"], ["Below 50", "#DC4545"]];
  return (
    <div className="pointer-events-none absolute bottom-2 left-2 flex flex-wrap gap-x-3 gap-y-1 rounded bg-white/90 px-2 py-1 text-[11px] text-[#142B45]">
      {items.map(([l, c]) => (
        <span key={l} className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: c }} />{l}</span>
      ))}
      {tab === "compare" && <span className="text-muted-foreground">Platform colour = risk level</span>}
    </div>
  );
}

function ClubPanel({ m }: { m: ClubMetrics | null }) {
  if (!m)
    return (
      <div className="flex h-full min-h-40 items-center justify-center rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
        Select a club in the chart or table to see its calculated indicators.
      </div>
    );
  return (
    <div className="rounded-md border p-4 text-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-lg font-semibold leading-tight">{m.name}</p>
          <p className="text-xs text-muted-foreground">{m.records} records in view</p>
        </div>
        <AuditStatusBadge status={severityToAudit(m.severity)} />
      </div>
      <dl className="mt-3 divide-y text-[13px]">
        {([
          ["Revenue", rwf(m.revenue)],
          ["Expenditure", rwf(m.expenditure)],
          ["Net position", `${m.net >= 0 ? "+" : "−"}${rwf(Math.abs(m.net))}`],
          ["Liabilities", rwf(m.liabilities)],
          ["Overdue payables", m.overdue ? rwf(m.overdue) : "None"],
          ["Wage ratio", `${Math.round(m.wageRatio * 100)}%`],
        ] as const).map(([k, v]) => (
          <div key={k} className="flex justify-between py-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="tabular font-medium">{v}</dd></div>
        ))}
      </dl>
      <p className="mb-1.5 mt-3 text-xs font-semibold">Sustainability index: {m.sustainability}/100</p>
      <ul className="space-y-1.5">
        {(Object.entries(m.dims) as [keyof ClubMetrics["dims"], number][]).map(([k, v]) => (
          <li key={k} className="text-[11px]">
            <div className="flex justify-between"><span>{DIMENSION_LABELS[k]}</span><span className="tabular">{v}</span></div>
            <div className="mt-0.5 h-1.5 bg-muted"><div className="h-full" style={{ width: `${v}%`, background: v >= 70 ? "#22966B" : v >= 50 ? "#E9A23B" : "#DC4545" }} /></div>
          </li>
        ))}
      </ul>
      <Link to="/licensing" className="mt-3 inline-block text-xs font-semibold text-primary underline-offset-2 hover:underline">Open licensing assessment</Link>
    </div>
  );
}

function MetricsTable({ metrics, selectedId, onSelect }: { metrics: ClubMetrics[]; selectedId: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="h-full overflow-auto bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">Calculated club financial indicators</caption>
        <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
          <tr className="border-b">
            <th className="px-3 py-2 text-left font-medium">Club</th>
            {["Revenue", "Expenditure", "Net", "Liabilities", "Index", "Risk"].map((h, i) => <th key={h} className={cn("px-3 py-2 font-medium", i < 5 ? "text-right" : "text-left")}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {metrics.map((m) => (
            <tr key={m.clubId} onClick={() => onSelect(m.clubId)} className={cn("cursor-pointer border-b hover:bg-accent/60", selectedId === m.clubId && "bg-accent")}>
              <td className="px-3 py-2 font-medium">{m.name}</td>
              <td className="tabular px-3 py-2 text-right">{rwf(m.revenue)}</td>
              <td className="tabular px-3 py-2 text-right">{rwf(m.expenditure)}</td>
              <td className={cn("tabular px-3 py-2 text-right font-medium", m.net < 0 && "text-destructive")}>{m.net >= 0 ? "" : "−"}{rwf(Math.abs(m.net))}</td>
              <td className="tabular px-3 py-2 text-right">{rwf(m.liabilities)}</td>
              <td className="tabular px-3 py-2 text-right">{m.sustainability}</td>
              <td className="px-3 py-2"><AuditStatusBadge status={severityToAudit(m.severity)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TwoD({ tab, metrics, profileClub, selectedId, onSelect, category, period, clubIds, records }: {
  tab: Tab; metrics: ClubMetrics[]; profileClub?: ClubMetrics | undefined; selectedId: string | null; onSelect: (id: string) => void;
  category: string; period: string; clubIds: string[]; records: ReturnType<typeof useRecords>;
}) {
  const pad = "h-full w-full p-3";
  if (tab === "compare")
    return (
      <div className={pad}>
        <ResponsiveContainer>
          <BarChart data={metrics} onClick={(s) => s?.activeLabel && onSelect(metrics.find((m) => m.short === s.activeLabel)?.clubId ?? "")}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="short" {...axis} />
            <YAxis {...axis} tickFormatter={(v) => `${v}M`} />
            <Tooltip {...tooltipStyle} formatter={(v: number) => rwf(v)} />
            <Legend />
            <Bar dataKey="revenue" name="Revenue" fill="#22966B" />
            <Bar dataKey="expenditure" name="Expenditure" fill="#1D3A59" />
            <Bar dataKey="liabilities" name="Liabilities" fill="#E9A23B" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  if (tab === "profile" && profileClub) {
    const data = (Object.entries(profileClub.dims) as [keyof ClubMetrics["dims"], number][]).map(([k, v]) => ({ dim: DIMENSION_LABELS[k], score: v, benchmark: 70 }));
    return (
      <div className={pad}>
        <p className="text-center text-xs font-semibold">{profileClub.name}</p>
        <ResponsiveContainer height="94%">
          <RadarChart data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="dim" tick={{ fontSize: 11 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
            <Radar name="Benchmark" dataKey="benchmark" stroke="#D5A441" fill="none" strokeDasharray="4 3" />
            <Radar name="Score" dataKey="score" stroke="#176B4D" fill="#176B4D" fillOpacity={0.3} />
            <Legend />
            <Tooltip {...tooltipStyle} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    );
  }
  if (tab === "risk")
    return (
      <div className={pad}>
        <ResponsiveContainer>
          <ScatterChart margin={{ left: 4, right: 16, top: 8, bottom: 16 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="financialRisk" name="Financial risk" domain={[0, 100]} {...axis} label={{ value: "Financial risk", position: "insideBottom", offset: -8, fontSize: 11 }} />
            <YAxis type="number" dataKey="complianceRisk" name="Compliance risk" domain={[0, 100]} {...axis} label={{ value: "Compliance risk", angle: -90, position: "insideLeft", fontSize: 11 }} />
            <ZAxis type="number" dataKey="irregularities" range={[60, 360]} name="Irregularities" />
            <Tooltip {...tooltipStyle} cursor={{ strokeDasharray: "3 3" }} formatter={(v, n) => [v, n]} labelFormatter={() => ""} />
            <Scatter data={metrics} onClick={(d) => onSelect((d as unknown as ClubMetrics).clubId)}>
              {metrics.map((m) => <Cell key={m.clubId} fill={SEVERITY_COLOUR[m.severity]} stroke={selectedId === m.clubId ? "#142B45" : "none"} strokeWidth={2} />)}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    );
  if (tab === "time") {
    const scope = records.filter((r) => r.period === period && r.category === category && (clubIds.length === 0 || clubIds.includes(r.clubId)) && (!selectedId || r.clubId === selectedId));
    const data = QUARTERS.map((q) => ({ quarter: q.replace(" 2025/26", ""), total: scope.some((r) => r.quarter === q) ? scope.filter((r) => r.quarter === q).reduce((s, r) => s + r.amount, 0) : null, n: scope.filter((r) => r.quarter === q).length }));
    const label = selectedId ? clubs.find((c) => c.id === selectedId)?.name : "All clubs in scope";
    return (
      <div className={pad}>
        <p className="text-center text-xs font-semibold">{category} · {label} · {period}</p>
        {data.every((d) => d.n === 0) ? (
          <p className="pt-24 text-center text-sm text-muted-foreground">No {category.toLowerCase()} records for this selection.</p>
        ) : (
          <ResponsiveContainer height="94%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="quarter" {...axis} />
              <YAxis {...axis} tickFormatter={(v) => `${v}M`} />
              <Tooltip {...tooltipStyle} formatter={(v: number, _n, p) => [`${rwf(v)} (${p.payload.n} records)`, category]} />
              <Line type="monotone" dataKey="total" stroke="#176B4D" strokeWidth={2.5} dot={{ r: 4 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
        <p className="text-center text-[11px] text-muted-foreground">Quarters without submitted records are left blank, not plotted as zero.</p>
      </div>
    );
  }
  // licensing distribution
  const criteria = [...new Set(requirements.map((r) => r.criterion))];
  const ids = clubIds.length ? clubIds : clubs.map((c) => c.id);
  const data = criteria.map((cr) => {
    const row = { criterion: cr, met: 0, partial: 0, review: 0, missing: 0 };
    requirements.filter((r) => r.criterion === cr).forEach((r) => ids.forEach((id) => { row[reqStatusFor(id, r.code)]++; }));
    return row;
  });
  return (
    <div className={pad}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" {...axis} />
          <YAxis type="category" dataKey="criterion" width={110} {...axis} />
          <Tooltip {...tooltipStyle} />
          <Legend />
          <Bar dataKey="met" name="Compliant" stackId="a" fill="#176B4D" />
          <Bar dataKey="partial" name="Minor issues" stackId="a" fill="#E9A23B" />
          <Bar dataKey="review" name="Under review" stackId="a" fill="#1D3A59" />
          <Bar dataKey="missing" name="Non-compliant" stackId="a" fill="#DC4545" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
