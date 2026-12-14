import { createFileRoute, useLocation } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Radar,
  BrainCircuit,
  Filter,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ArrowUpRight,
  TrendingUp,
  RotateCw,
  Sparkles,
  ShieldAlert,
  ThumbsUp,
  ThumbsDown,
  Info,
  Clock,
  Layers,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  LineChart,
  BarChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Legend,
} from "recharts";
import { EvidenceLegend, EvidenceBadge, PageHeader, Panel, SeverityBadge, ConfidenceBar, ExportMenu, ClubCrest, AiChip, AiThinking, StatCard, ChartDownloadMenu } from "@/components/app/ui-bits";
import { C, tooltipStyle, axis } from "@/components/app/chart-theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  riskFlags,
  detectionHistory,
  anomalySeries,
  clubs,
  clubById,
  type RiskFlag,
  type Severity,
} from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { downloadCSV, exportReport } from "@/lib/export";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/ai-risk")({
  head: () => ({
    meta: [
      { title: "AI Risk & Pattern Detection — Rwanda Football Financial Sustainability" },
      { name: "description", content: "AI risk flags, unusual financial pattern detection and explainable findings for Rwanda Premier League clubs." },
      { property: "og:title", content: "AI Risk & Pattern Detection — Rwanda Football Financial Sustainability" },
      { property: "og:description", content: "Explainable AI detections, severity breakdown, anomaly curves and reviewer feedback loop." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AiRiskModule,
});

const SEVERITIES: Array<Severity | "all"> = ["all", "critical", "high", "medium", "low"];
const STATUSES: Array<RiskFlag["status"] | "all"> = ["all", "Open", "Under review", "Confirmed", "Dismissed"];

function AiRiskModule() {
  const { visibleClubIds, clubScoped, perm, role } = useRole();
  const canEdit = perm("AI risk detection") === "edit" || perm("AI risk detection") === "approve";

  const [flags, setFlags] = useState<RiskFlag[]>(riskFlags);
  const [selectedFlag, setSelectedFlag] = useState<RiskFlag | null>(null);
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [statusFilter, setStatusFilter] = useState<RiskFlag["status"] | "all">("all");
  const [clubFilter, setClubFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();

  // Keep clubFilter within visibleClubIds when role changes
  useEffect(() => {
    if (clubFilter !== "all" && !visibleClubIds.includes(clubFilter)) {
      setClubFilter("all");
    }
  }, [visibleClubIds, clubFilter]);

  // Sync search query and club filter from URL with strict access control
  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    const qParam = params.get("q") || params.get("search");
    const clubParam = params.get("club");
    if (qParam !== null && qParam !== undefined) setSearchQuery(qParam);
    if (clubParam !== null && clubParam !== undefined) {
      if (clubParam === "all" || visibleClubIds.includes(clubParam)) {
        setClubFilter(clubParam);
      } else if (clubs.some((c) => c.id === clubParam)) {
        setClubFilter("all");
        toast.error("Access restricted", {
          description: `${role.name} (${role.scope}) can only view AI risk detections for your own club.`,
        });
      }
    }
  }, [location.search, visibleClubIds, role.name, role.scope]);
  const [configOpen, setConfigOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [feedbackNotes, setFeedbackNotes] = useState("");
  const [feedbackSent, setFeedbackSent] = useState<Record<string, "positive" | "negative">>({});

  // Detection criteria state
  const [wageRatioThreshold, setWageRatioThreshold] = useState(70);
  const [anomalySensitivity, setAnomalySensitivity] = useState(3.0);
  const [minConfidence, setMinConfidence] = useState(70);
  const [autoEscalate, setAutoEscalate] = useState(true);

  const filteredFlags = useMemo(() => {
    return flags.filter((f) => {
      if (!visibleClubIds.includes(f.clubId)) return false;
      if (severityFilter !== "all" && f.severity !== severityFilter) return false;
      if (statusFilter !== "all" && f.status !== statusFilter) return false;
      if (clubFilter !== "all" && f.clubId !== clubFilter) return false;
      if (searchQuery.trim() !== "") {
        const club = clubById(f.clubId);
        const term = searchQuery.toLowerCase();
        const haystack = `${f.id} ${f.title} ${f.type} ${f.article} ${f.explanation} ${club.name} ${club.short}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [flags, visibleClubIds, severityFilter, statusFilter, clubFilter, searchQuery]);

  const stats = useMemo(() => {
    const scoped = flags.filter((f) => visibleClubIds.includes(f.clubId));
    const open = scoped.filter((f) => f.status === "Open" || f.status === "Under review");
    const critical = scoped.filter((f) => f.severity === "critical" && f.status !== "Dismissed");
    const high = scoped.filter((f) => f.severity === "high" && f.status !== "Dismissed");
    const avgConfidence = scoped.length
      ? Math.round(scoped.reduce((acc, f) => acc + f.confidence, 0) / scoped.length)
      : 0;

    return { total: scoped.length, open: open.length, critical: critical.length, high: high.length, avgConfidence };
  }, [flags, visibleClubIds]);

  const handleRunScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      toast.success("AI pattern detection completed", {
        description: clubScoped
          ? `Scanned ${clubById(visibleClubIds[0] ?? "kcf").name} financial records. ${stats.open} active risk pattern(s) verified.`
          : `Scanned ${visibleClubIds.length} clubs, 412 financial records. ${stats.total} active risk patterns verified.`,
      });
    }, 1700);
  };

  const handleUpdateStatus = (flagId: string, newStatus: RiskFlag["status"]) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === flagId ? { ...f, status: newStatus } : f))
    );
    if (selectedFlag && selectedFlag.id === flagId) {
      setSelectedFlag((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    toast.success(`Flag ${flagId} status updated to ${newStatus}`);
  };

  const handleProvideFeedback = (flagId: string, type: "positive" | "negative") => {
    setFeedbackSent((prev) => ({ ...prev, [flagId]: type }));
    toast.success(
      type === "positive" ? "Feedback recorded: Flag confirmed accurate" : "Feedback recorded: Flag flagged as false positive / adjusted",
      {
        description: "Your expert review updates the continuous learning weights for future scans.",
      }
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader image="city"
        eyebrow="Module 4 · AI Risk and Pattern Detection"
        title="AI financial risk and unusual pattern detection"
        description="Machine-learning models scan authorized club financial records to surface unusual variances, wage pressure, liquidity deficits, and regulatory conflicts with explainable justifications."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfigOpen(true)}
              className="gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Criteria configuration
            </Button>
            <Button
              variant="ai"
              size="sm"
              onClick={handleRunScan}
              disabled={scanning}
              className="gap-2"
            >
              <RotateCw className={cn("h-4 w-4", scanning && "animate-spin")} />
              {scanning ? "Scanning records…" : "Run AI scan"}
            </Button>
            <ExportMenu
              label="Export findings"
              onCSV={() =>
                downloadCSV(
                  "rfsis-ai-risk-findings.csv",
                  filteredFlags.map((f) => ({
                    id: f.id,
                    club: clubById(f.clubId).name,
                    title: f.title,
                    type: f.type,
                    severity: f.severity,
                    confidence: `${f.confidence}%`,
                    status: f.status,
                    article: f.article,
                    model: f.model,
                    detected: f.detected,
                  }))
                )
              }
              onFormat={(f) => exportReport("AI-Risk-Findings-Dossier", f, {
                club: clubScoped ? clubById(visibleClubIds[0] ?? "kcf").name : undefined,
                clubId: clubScoped ? visibleClubIds[0] : undefined,
                rows: filteredFlags.map((fl) => ({
                  Club: clubById(fl.clubId).name,
                  Type: fl.type,
                  Severity: fl.severity,
                  Title: fl.title,
                  Confidence: `${fl.confidence}%`,
                  Status: fl.status,
                  Article: fl.article,
                  Detected_Date: fl.detected,
                })),
              })}
            />
          </>
        }
      />

      <EvidenceLegend />

      {scanning && <AiThinking label="Neural anomaly detector & ratio stress models analyzing 412 general ledger records" />}

      {/* Overview Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active AI Flags"
          value={stats.open}
          hint={`${stats.total} total detections`}
          icon={<Radar className="h-4 w-4 text-primary" />}
        />
        <StatCard
          label="Critical Severity"
          value={stats.critical}
          hint="Immediate licensing impact"
          tone={stats.critical > 0 ? "ink" : "default"}
          icon={<ShieldAlert className="h-4 w-4 text-destructive" />}
        />
        <StatCard
          label="High Risk Flags"
          value={stats.high}
          hint="Requires audit clarification"
          icon={<AlertTriangle className="h-4 w-4 text-warning" />}
        />
        <StatCard
          label="Model Confidence Avg"
          value={`${stats.avgConfidence}%`}
          hint="Calibrated against 2024/25 baseline"
          tone="ai"
          icon={<BrainCircuit className="h-4 w-4 text-ai-foreground" />}
        />
      </div>

      {/* Visualizations: Unusual Pattern Anomaly Detector & Weekly Detection Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Panel
          className="lg:col-span-7"
          title="Unusual Expense Pattern Detection — Kigali City FC"
          subtitle="Actual monthly expenses compared to 2.5σ expected normal confidence band (Isolation-Forest model)"
          ai
          action={
            <ChartDownloadMenu
              containerId="chart-ai-expense-pattern"
              title="AI Unusual Expense Pattern Detection — Kigali City FC"
              subtitle="Actual monthly expenses compared to 2.5σ expected normal band"
              data={anomalySeries}
              club="AS Kigali FC"
            />
          }
        >
          <div id="chart-ai-expense-pattern" className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={anomalySeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />
                <XAxis dataKey="month" stroke={C.muted} {...axis} />
                <YAxis unit="M" stroke={C.muted} {...axis} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: any, name: any) => [
                    `${val}M RWF`,
                    name === "actual" ? "Actual expense" : name === "expected" ? "Model expected baseline" : name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                {/* Confidence band */}
                <Area type="monotone" dataKey="lower" stackId="band" stroke="none" fill="none" legendType="none" tooltipType="none" />
                <Area
                  type="monotone"
                  dataKey="band"
                  stackId="band"
                  stroke="none"
                  fill="var(--chart-3)"
                  fillOpacity={0.16}
                  name="Expected normal band (±2.5σ)"
                />
                <Line
                  type="monotone"
                  dataKey="expected"
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  dot={false}
                  name="Expected baseline"
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "var(--chart-1)" }}
                  name="Actual expense"
                />
                <ReferenceLine x="Oct" stroke="var(--destructive)" strokeDasharray="3 3" label={{ value: "Oct Spike (+41M)", fill: "var(--destructive)", fontSize: 11 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-md bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 text-foreground font-medium">
              <Sparkles className="h-3.5 w-3.5 text-ai" /> Detected Anomaly in October:
            </span>
            <span>+41M RWF travel spike exceeds normal variance (3.4σ) · Missing flight manifests & hotel receipts</span>
          </div>
        </Panel>

        <Panel
          className="lg:col-span-5"
          title="Detection History Timeline"
          subtitle="Weekly AI risk flags generated across Rwanda Premier League clubs (W36–W43)"
          action={
            <ChartDownloadMenu
              containerId="chart-ai-detection-history"
              title="AI Detection History Timeline"
              subtitle="Weekly AI risk flags across Rwanda Premier League clubs (W36–W43)"
              data={detectionHistory}
            />
          }
        >
          <div id="chart-ai-detection-history" className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={detectionHistory} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.grid} vertical={false} />
                <XAxis dataKey="week" stroke={C.muted} {...axis} />
                <YAxis stroke={C.muted} {...axis} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar dataKey="critical" name="Critical" fill="var(--destructive)" stackId="a" />
                <Bar dataKey="high" name="High" fill="var(--chart-5)" stackId="a" />
                <Bar dataKey="medium" name="Medium" fill="var(--chart-2)" stackId="a" />
                <Bar dataKey="low" name="Low" fill="var(--chart-4)" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Spike in W41–W43 coincides with mid-season transfer window payables and quarterly payroll reconciliations.
          </p>
        </Panel>
      </div>

      {/* Filter and Search Bar */}
      <Panel>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 min-w-[240px] flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by club, flag ID, title, article, or rule…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 pr-8"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-sm font-bold"
                  >
                    ×
                  </button>
                )}
              </div>
              <Button
                type="button"
                size="sm"
                className="h-9 gap-1.5 px-3.5 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shrink-0 shadow-xs"
              >
                <Search className="h-3.5 w-3.5" /> Search
              </Button>
            </div>
            {!clubScoped && (
              <Select value={clubFilter} onValueChange={setClubFilter}>
                <SelectTrigger className="h-9 w-44">
                  <SelectValue placeholder="All clubs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All clubs (16)</SelectItem>
                  {clubs
                    .filter((c) => visibleClubIds.includes(c.id))
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
            <Select
              value={severityFilter}
              onValueChange={(val) => setSeverityFilter(val as Severity | "all")}
            >
              <SelectTrigger className="h-9 w-36">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={statusFilter}
              onValueChange={(val) => setStatusFilter(val as RiskFlag["status"] | "all")}
            >
              <SelectTrigger className="h-9 w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Under review">Under review</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="text-xs text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{filteredFlags.length}</span> of {flags.length} findings
          </div>
        </div>
      </Panel>

      {/* Risk Flag Display (List/Cards View) */}
      <div className="space-y-3">
        {filteredFlags.length === 0 ? (
          <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
            <CheckCircle2 className="mx-auto h-8 w-8 text-success" />
            <p className="mt-2 text-base font-medium text-foreground">No risk flags found</p>
            <p className="mt-1 text-xs">No items match your active filters or search terms.</p>
          </div>
        ) : (
          filteredFlags.map((flag) => {
            const club = clubById(flag.clubId);
            return (
              <div
                key={flag.id}
                onClick={() => setSelectedFlag(flag)}
                className={cn(
                  "group relative cursor-pointer rounded-lg border bg-card p-5 shadow-soft transition-all hover:border-primary/40 hover:",
                  flag.severity === "critical" && "border-destructive/30 bg-destructive/[0.015]",
                  flag.status === "Dismissed" && "opacity-60"
                )}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <ClubCrest short={club.short} className="mt-0.5" />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">{flag.id}</span>
                        <SeverityBadge s={flag.severity} />
                        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {flag.type}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            flag.status === "Open" && "bg-sky/15 text-sky",
                            flag.status === "Under review" && "bg-warning/15 text-gold-foreground",
                            flag.status === "Confirmed" && "bg-destructive/15 text-destructive",
                            flag.status === "Dismissed" && "bg-muted text-muted-foreground line-through"
                          )}
                        >
                          {flag.status}
                        </span>
                      </div>
                      <h4 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                        {flag.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2">{flag.explanation}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-row items-center justify-between gap-6 border-t pt-3 md:flex-col md:items-end md:border-t-0 md:pt-0">
                    <div className="text-right">
                      <p className="text-[11px] text-muted-foreground">AI Confidence</p>
                      <ConfidenceBar value={flag.confidence} className="w-28 mt-0.5" />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{flag.detected}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/60 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{club.name}</span>
                    <span>•</span>
                    <span className="font-mono text-[11px] text-primary">{flag.article}</span>
                    <span>•</span>
                    <span className="italic">{flag.model}</span>
                  </div>
                  <span className="font-medium text-primary hover:underline">View explainable rationale & factors →</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Supporting Explanation Sheet / Detail Drawer */}
      <Sheet open={!!selectedFlag} onOpenChange={(open) => !open && setSelectedFlag(null)}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto p-6">
          {selectedFlag && (
            <div className="space-y-6">
              <SheetHeader className="text-left space-y-2 border-b pb-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-muted-foreground">{selectedFlag.id}</span>
                  <SeverityBadge s={selectedFlag.severity} />
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">{selectedFlag.type}</span>
                </div>
                <SheetTitle className="text-xl font-semibold leading-tight">{selectedFlag.title}</SheetTitle>
                <SheetDescription className="flex items-center gap-2 text-xs text-muted-foreground">
                  Detected on {selectedFlag.detected} for <span className="font-semibold text-foreground">{clubById(selectedFlag.clubId).name}</span>
                </SheetDescription>
              </SheetHeader>

              {/* AI Confidence & Model info */}
              <div className="rounded-md border bg-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">AI Detection Model <EvidenceBadge kind={selectedFlag.status === "Confirmed" ? "verified" : "ai"} /></span>
                  <AiChip label={selectedFlag.model} />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span>Model Confidence Score</span>
                    <span className="font-bold text-foreground">{selectedFlag.confidence}%</span>
                  </div>
                  <ConfidenceBar value={selectedFlag.confidence} />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Calculated against 8-quarter financial variance baseline and validated FERWAFA Article 17 benchmarks.
                </p>
              </div>

              {/* Full Explainable Narrative */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground">Explainable AI Narrative</h4>
                <div className="rounded-md border border-ai/20 bg-ai/5 p-4 text-sm leading-relaxed text-foreground">
                  {selectedFlag.explanation}
                </div>
              </div>

              {/* Factor Breakdown Panel */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground">Contributing Risk Factors</h4>
                <div className="space-y-2.5">
                  {selectedFlag.factors.map((f, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-foreground">{f.label}</span>
                        <span className="font-semibold text-primary">{f.impact}% weight</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${f.impact}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Regulatory Alignment */}
              <div className="space-y-2 rounded-md border bg-muted/40 p-4">
                <p className="text-xs font-semibold text-muted-foreground">Regulatory Alignment</p>
                <p className="font-mono text-sm font-semibold text-primary">{selectedFlag.article}</p>
                <p className="text-xs text-muted-foreground">
                  FERWAFA Men's Club Licensing Regulation 2025 (inspired by UEFA Financial Fair Play principles).
                </p>
              </div>

              {/* AI Recommendation */}
              <div className="space-y-2 rounded-md border border-warning/30 bg-warning/5 p-4">
                <p className="text-xs font-semibold text-gold-foreground flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> AI Recommended Action
                </p>
                <p className="text-xs leading-relaxed text-foreground">{selectedFlag.recommendation}</p>
              </div>

              {/* Decision and Status Actions */}
              {canEdit && (
                <div className="space-y-3 border-t pt-4">
                  <p className="text-xs font-semibold text-muted-foreground">Update Finding Status</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant={selectedFlag.status === "Confirmed" ? "destructive" : "outline"}
                      onClick={() => handleUpdateStatus(selectedFlag.id, "Confirmed")}
                      className="text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Confirm Risk
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedFlag.status === "Under review" ? "default" : "outline"}
                      onClick={() => handleUpdateStatus(selectedFlag.id, "Under review")}
                      className="text-xs"
                    >
                      <Clock className="h-3.5 w-3.5 mr-1" /> Mark In Review
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedFlag.status === "Open" ? "secondary" : "outline"}
                      onClick={() => handleUpdateStatus(selectedFlag.id, "Open")}
                      className="text-xs"
                    >
                      Reopen
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedFlag.status === "Dismissed" ? "secondary" : "outline"}
                      onClick={() => handleUpdateStatus(selectedFlag.id, "Dismissed")}
                      className="text-xs text-muted-foreground"
                    >
                      <XCircle className="h-3.5 w-3.5 mr-1" /> Dismiss Finding
                    </Button>
                  </div>
                </div>
              )}

              {/* Feedback Loop on AI Findings */}
              <div className="space-y-3 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground">Feedback on AI Finding</p>
                <p className="text-xs text-muted-foreground">Help calibrate the model by rating this detection:</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={feedbackSent[selectedFlag.id] === "positive" ? "default" : "outline"}
                    onClick={() => handleProvideFeedback(selectedFlag.id, "positive")}
                    className="flex-1 text-xs gap-1.5"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> Accurate & Actionable
                  </Button>
                  <Button
                    size="sm"
                    variant={feedbackSent[selectedFlag.id] === "negative" ? "destructive" : "outline"}
                    onClick={() => handleProvideFeedback(selectedFlag.id, "negative")}
                    className="flex-1 text-xs gap-1.5"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" /> False Positive / Adjust
                  </Button>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Reviewer notes / rationale for feedback</Label>
                  <Textarea
                    placeholder="Add qualitative notes on why this flag is valid or invalid…"
                    value={feedbackNotes}
                    onChange={(e) => setFeedbackNotes(e.target.value)}
                    className="h-20 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-full text-xs text-primary"
                    onClick={() => {
                      if (!feedbackNotes.trim()) {
                        toast.error("Please enter a note before submitting.");
                        return;
                      }
                      toast.success("Reviewer note attached to AI audit feedback log");
                      setFeedbackNotes("");
                    }}
                  >
                    Save reviewer note to training buffer
                  </Button>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Detection Criteria Configuration Dialog */}
      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-primary" /> Detection Criteria Configuration
            </DialogTitle>
            <DialogDescription>
              Adjust statistical anomaly bands, regulatory thresholds, and AI sensitivity for pattern scanning.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-3">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <Label>Wage-to-Revenue Cap Threshold</Label>
                <span className="font-bold text-primary">{wageRatioThreshold}%</span>
              </div>
              <Slider
                value={[wageRatioThreshold]}
                onValueChange={(v) => setWageRatioThreshold(v[0])}
                min={50}
                max={90}
                step={1}
              />
              <p className="text-[11px] text-muted-foreground">
                Flags clubs exceeding this threshold based on Art. 17.5 & UEFA FFP benchmark (standard is 70%).
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <Label>Anomaly Detection Sensitivity (Sigma σ)</Label>
                <span className="font-bold text-primary">{anomalySensitivity.toFixed(1)}σ</span>
              </div>
              <Slider
                value={[anomalySensitivity * 10]}
                onValueChange={(v) => setAnomalySensitivity(v[0] / 10)}
                min={15}
                max={45}
                step={1}
              />
              <p className="text-[11px] text-muted-foreground">
                Lower sigma values catch more minor variance fluctuations; higher values focus on extreme outliers.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <Label>Minimum AI Confidence Display Threshold</Label>
                <span className="font-bold text-primary">{minConfidence}%</span>
              </div>
              <Slider
                value={[minConfidence]}
                onValueChange={(v) => setMinConfidence(v[0])}
                min={50}
                max={95}
                step={5}
              />
              <p className="text-[11px] text-muted-foreground">
                Suppresses low-confidence statistical correlations to reduce reviewer alert fatigue.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <Label className="text-sm font-semibold">Auto-escalate Critical Findings</Label>
                <p className="text-xs text-muted-foreground">Notify Compliance Officer and First Instance Body immediately.</p>
              </div>
              <Switch checked={autoEscalate} onCheckedChange={setAutoEscalate} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfigOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setConfigOpen(false);
                toast.success("Detection criteria updated", {
                  description: "Criteria saved. Next scan will evaluate records with new parameters.",
                });
              }}
            >
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
