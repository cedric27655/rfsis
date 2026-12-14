import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  FileText,
  FileSpreadsheet,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Printer,
  Download,
  Search,
  Plus,
  Eye,
  Filter,
  ShieldCheck,
  Building,
  UserCheck,
  Send,
  FileDown,
  ChevronRight,
  BrainCircuit,
  Scale,
  Sparkles,
} from "lucide-react";
import { PageHeader, Panel, SeverityBadge, StatusBadge, ReqBadge, ExportMenu, ClubCrest, AiChip, StatCard } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  clubs,
  clubById,
  riskFlags,
  reportHistory,
  fmtM,
  fmtRWF,
  type Club,
  type RiskFlag,
} from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { downloadCSV, downloadExcel, downloadPDFReport, exportReport } from "@/lib/export";
import { DateRangeFilter } from "@/components/app/DateRangeFilter";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/reports")({
  head: () => ({
    meta: [
      { title: "Review & Reporting — Rwanda Football Financial Sustainability" },
      { name: "description", content: "Review dashboard, report generator, decision records and licensing dossiers for Rwanda Premier League." },
      { property: "og:title", content: "Review & Reporting — Rwanda Football Financial Sustainability" },
      { property: "og:description", content: "Review dashboard, decision records, printable report preview, and export in PDF & Excel formats." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsModule,
});

type ReportType =
  | "League Financial Monitoring"
  | "Club Risk Dossier"
  | "Licensing Review List"
  | "Executive Summary";

interface GeneratedReport {
  id: string;
  title: string;
  type: string;
  by: string;
  date: string;
  format: "PDF" | "Excel";
  clubId?: string;
}

function ReportsModule() {
  const { visibleClubIds, clubScoped, perm, role } = useRole();
  const canApprove = perm("Review & reporting") === "approve" || perm("Review & reporting") === "edit";

  const [reports, setReports] = useState<GeneratedReport[]>(reportHistory as GeneratedReport[]);
  const defaultClubId = visibleClubIds[0] ?? "kcf";
  const [selectedClubId, setSelectedClubId] = useState<string>(clubScoped ? defaultClubId : "mus");
  const effectiveSelectedClubId = visibleClubIds.includes(selectedClubId) ? selectedClubId : defaultClubId;
  const [reportGenOpen, setReportGenOpen] = useState(false);

  useEffect(() => {
    if (!visibleClubIds.includes(selectedClubId)) {
      setSelectedClubId(defaultClubId);
    }
  }, [visibleClubIds, selectedClubId, defaultClubId]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<GeneratedReport | null>(null);

  // Date Range Picker state for filtering and exports
  const [dateRange, setDateRange] = useState({
    startDate: "2025-07-01",
    endDate: "2026-06-30",
  });
  const [reportSearch, setReportSearch] = useState("");
  const [reportTypeFilter, setReportTypeFilter] = useState("all");

  const handleExportScorecard = (format: "PDF" | "Excel" | "CSV") => {
    const rangeLabel = `${dateRange.startDate} to ${dateRange.endDate}`;
    const exportRows = availableClubs.map((c) => {
      const ratio = Math.round((c.salaries / c.revenue) * 100);
      const net = c.revenue - c.expenses;
      return {
        Club: c.name,
        City: c.city,
        Revenue_RWF_M: c.revenue,
        Expenses_RWF_M: c.expenses,
        Net_Margin_RWF_M: net,
        Wage_Ratio: `${ratio}%`,
        Overdue_RWF_M: c.overdue,
        Risk_Score: c.riskScore,
        Readiness: `${c.licenseReadiness}%`,
        License_Status: c.licenseStatus,
      };
    });

    if (format === "CSV") {
      downloadCSV(`league-financial-scorecard-${dateRange.startDate}-to-${dateRange.endDate}.csv`, exportRows);
    } else if (format === "Excel") {
      downloadExcel(`league-financial-scorecard-${dateRange.startDate}-to-${dateRange.endDate}.xls`, exportRows, {
        title: "Rwanda Premier League — Financial Sustainability & Licensing Scorecard",
        dateRange: rangeLabel,
        sheetName: "Financial Scorecard",
      });
    } else {
      downloadPDFReport(`league-financial-scorecard-${dateRange.startDate}-to-${dateRange.endDate}.pdf`, {
        title: "Rwanda Premier League — Financial Sustainability Scorecard",
        subtitle: "Official First Instance Body Compliance & Financial Discipline Dossier",
        dateRange: rangeLabel,
        club: selectedClubId ? clubById(selectedClubId).name : "League-Wide (Rwanda Premier League)",
        clubId: selectedClubId || undefined,
        headers: ["Club", "Revenue", "Expenses", "Net Margin", "Wage Ratio", "Overdue", "AI Risk", "Status"],
        rows: availableClubs.map((c) => [
          c.name,
          `${c.revenue}M`,
          `${c.expenses}M`,
          `${c.revenue - c.expenses}M`,
          `${Math.round((c.salaries / c.revenue) * 100)}%`,
          `${c.overdue}M`,
          `${c.riskScore}/100`,
          c.licenseStatus,
        ]),
        summaryCards: [
          { label: "Monitored Clubs", value: String(availableClubs.length), hint: "First Division" },
          { label: "Cycle", value: "2025/26", hint: "Statutory" },
          { label: "Date Range", value: rangeLabel, hint: "Audit Window" },
        ],
        notes: "Scorecard certified according to FERWAFA Club Licensing Regulations (Articles 12-25).",
      });
    }
  };

  const handleExportSingleReport = (title: string, format: string, specificClubId?: string) => {
    const targetClubId = specificClubId || previewReport?.clubId || selectedClubId;
    const targetClubName = targetClubId ? clubById(targetClubId).name : "Rwanda Premier League";
    exportReport(title, format, {
      dateRange: `${dateRange.startDate} to ${dateRange.endDate}`,
      club: targetClubName,
    });
  };

  // Report Generator Form State
  const [genType, setGenType] = useState<ReportType>("League Financial Monitoring");
  const [genClub, setGenClub] = useState<string>("all");
  const [genPeriod, setGenPeriod] = useState<string>("2025/26 (Q2)");
  const [includeAi, setIncludeAi] = useState(true);
  const [includeLedger, setIncludeLedger] = useState(true);
  const [includeRecommendations, setIncludeRecommendations] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // Reviewer Decision & Notes state
  const [reviewerNotes, setReviewerNotes] = useState(
    "Club submitted overdue clarification for player wage arrears. Current wage-to-revenue ratio remains concerning at 88%. Recommend conditional license pending 3-month bank escrow guarantee for Q3 payroll obligations."
  );
  const [decisionRecord, setDecisionRecord] = useState<string>("Conditional License Recommended");
  const [decisionHistoryList, setDecisionHistoryList] = useState([
    {
      date: "2026-11-08 14:30",
      officer: "Patrick Habimana",
      club: "Nyanza Royals",
      decision: "Hearing Referral (Art. 20b)",
      note: "Unresolved player arrears > 90 days contradictory to signed declaration.",
    },
    {
      date: "2026-11-05 11:15",
      officer: "Grace Ingabire",
      club: "Kigali City FC",
      decision: "Document Clarification Notice Sent",
      note: "Oct travel spike invoices requested under Art. 17.2.",
    },
  ]);

  const activeClub = clubById(effectiveSelectedClubId);

  // Filtered lists
  const availableClubs = clubs.filter((c) => visibleClubIds.includes(c.id));
  const activeFlags = riskFlags.filter((f) => visibleClubIds.includes(f.clubId));
  const clubFlags = riskFlags.filter((f) => f.clubId === effectiveSelectedClubId);

  const handleGenerateReport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setReportGenOpen(false);
      const newReport: GeneratedReport = {
        id: `RPT-${Math.floor(222 + Math.random() * 80)}`,
        title:
          genType === "Club Risk Dossier"
            ? `${clubById(genClub === "all" ? "mus" : genClub).name} — Risk & Licensing Dossier`
            : `${genType} — ${genPeriod}`,
        type: genType,
        by: role.user,
        date: "2026-11-09",
        format: "PDF",
        clubId: genClub !== "all" ? genClub : undefined,
      };
      setReports([newReport, ...reports]);
      toast.success("Report generated successfully", {
        description: `${newReport.title} is ready for preview and export.`,
      });
      setPreviewReport(newReport);
      setPreviewOpen(true);
    }, 1400);
  };

  const handleRecordDecision = () => {
    if (!reviewerNotes.trim()) {
      toast.error("Please provide reviewer notes before recording the decision.");
      return;
    }
    const record = {
      date: new Date().toISOString().slice(0, 16).replace("T", " "),
      officer: role.user,
      club: activeClub.name,
      decision: decisionRecord,
      note: reviewerNotes,
    };
    setDecisionHistoryList([record, ...decisionHistoryList]);
    toast.success(`Formal decision recorded for ${activeClub.name}`, {
      description: `Status: ${decisionRecord}. Audit entry stamped.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader image="lights"
        eyebrow="Module 5 · Review and Reporting"
        title="Review dashboard & regulatory reporting"
        description="Comprehensive review dashboard for authorized personnel: synthesize sustainability findings, inspect flagged items by article, record formal licensing recommendations, and compile official PDF/Excel reports."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const latest = reports[0];
                if (latest) {
                  setPreviewReport(latest);
                  setPreviewOpen(true);
                }
              }}
              className="gap-2"
            >
              <Eye className="h-4 w-4" /> Preview latest report
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => setReportGenOpen(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Generate new report
            </Button>
            <ExportMenu
              label="Export reviews"
              onCSV={() => handleExportScorecard("CSV")}
              onFormat={(fmt) => handleExportScorecard(fmt)}
              onExportAll={(fmt) => handleExportScorecard(fmt)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportScorecard("PDF")}
              className="text-xs gap-1 border-destructive/30 hover:bg-destructive/10 text-foreground"
            >
              <FileText className="h-3.5 w-3.5 text-destructive" /> Export All in PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportScorecard("Excel")}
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
        onExport={handleExportScorecard}
        onExportAll={(fmt) => handleExportScorecard(fmt)}
        exportLabel="Export Scorecard Data"
        title="Date Range Picker (Start Date – End Date)"
        description="Select date boundaries to filter report outputs, financial evaluations, and downloadable dossiers."
      />

      {/* Overview Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Generated Reports"
          value={reports.length}
          hint="Audit-ready documents"
          icon={<FileText className="h-4 w-4 text-primary" />}
        />
        <StatCard
          label="Pending Club Reviews"
          value={availableClubs.filter((c) => c.licenseStatus === "Under review" || c.licenseStatus === "At risk").length}
          hint="Requires officer sign-off"
          icon={<Clock className="h-4 w-4 text-warning" />}
        />
        <StatCard
          label="Flagged Issues Organized"
          value={activeFlags.length}
          hint="Categorized by licensing article"
          tone={activeFlags.length > 5 ? "ink" : "default"}
          icon={<AlertTriangle className="h-4 w-4 text-destructive" />}
        />
        <StatCard
          label="Decisions Recorded"
          value={decisionHistoryList.length}
          hint="FERWAFA First Instance log"
          tone="pitch"
          icon={<ShieldCheck className="h-4 w-4 text-primary-foreground" />}
        />
      </div>

      {/* Main Review Dashboard Tabs */}
      <Tabs defaultValue="findings" className="space-y-5">
        <TabsList className="bg-card border p-1 rounded-md">
          <TabsTrigger value="findings" className="gap-2 text-xs">
            <Building className="h-3.5 w-3.5" /> Club Analysis Results
          </TabsTrigger>
          <TabsTrigger value="flags" className="gap-2 text-xs">
            <AlertTriangle className="h-3.5 w-3.5" /> Flagged Items by Article
          </TabsTrigger>
          <TabsTrigger value="decision" className="gap-2 text-xs">
            <UserCheck className="h-3.5 w-3.5" /> Reviewer Notes & Decision Record
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2 text-xs">
            <Clock className="h-3.5 w-3.5" /> Report History Log
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Analysis Result Display (Club Scorecard) */}
        <TabsContent value="findings" className="space-y-4">
          <Panel
            title="Rwanda Premier League — Financial Sustainability & Licensing Assessment Results"
            subtitle="Authorised financial summaries, wage sustainability ratios and AI risk indices for all monitored clubs"
            action={
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExportScorecard("Excel")}
                  className="text-xs gap-1.5"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#176B4D]" /> Export Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExportScorecard("PDF")}
                  className="text-xs gap-1.5"
                >
                  <FileDown className="h-3.5 w-3.5 text-destructive" /> Download PDF
                </Button>
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-3 font-semibold">Club</th>
                    <th className="pb-3 font-semibold text-right">Revenue</th>
                    <th className="pb-3 font-semibold text-right">Expenses</th>
                    <th className="pb-3 font-semibold text-right">Net Margin</th>
                    <th className="pb-3 font-semibold text-right">Wage Ratio</th>
                    <th className="pb-3 font-semibold text-right">Overdue</th>
                    <th className="pb-3 font-semibold text-center">AI Risk</th>
                    <th className="pb-3 font-semibold text-center">Readiness</th>
                    <th className="pb-3 font-semibold text-right">Licensing Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {availableClubs.map((club) => {
                    const ratio = Math.round((club.salaries / club.revenue) * 100);
                    const net = club.revenue - club.expenses;
                    return (
                      <tr
                        key={club.id}
                        className={cn(
                          "hover:bg-muted/30 transition-colors",
                          club.id === selectedClubId && "bg-primary/5 font-medium"
                        )}
                        onClick={() => setSelectedClubId(club.id)}
                      >
                        <td className="py-3 flex items-center gap-2.5">
                          <ClubCrest short={club.short} className="h-7 w-7 text-[9px]" />
                          <div>
                            <p className="font-semibold text-foreground">{club.name}</p>
                            <p className="text-[10px] text-muted-foreground">{club.city}</p>
                          </div>
                        </td>
                        <td className="py-3 text-right tabular">{fmtRWF(club.revenue)}</td>
                        <td className="py-3 text-right tabular">{fmtRWF(club.expenses)}</td>
                        <td
                          className={cn(
                            "py-3 text-right tabular font-semibold",
                            net >= 0 ? "text-success" : "text-destructive"
                          )}
                        >
                          {net >= 0 ? "+" : ""}
                          {fmtRWF(net)}
                        </td>
                        <td
                          className={cn(
                            "py-3 text-right tabular font-semibold",
                            ratio > 70 ? "text-destructive" : ratio > 60 ? "text-warning" : "text-success"
                          )}
                        >
                          {ratio}%
                        </td>
                        <td
                          className={cn(
                            "py-3 text-right tabular",
                            club.overdue > 0 ? "font-bold text-destructive" : "text-muted-foreground"
                          )}
                        >
                          {club.overdue > 0 ? fmtRWF(club.overdue) : "—"}
                        </td>
                        <td className="py-3 text-center">
                          <span
                            className={cn(
                              "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold tabular",
                              club.riskScore >= 75
                                ? "bg-destructive/15 text-destructive"
                                : club.riskScore >= 55
                                ? "bg-orange/15 text-orange"
                                : "bg-success/15 text-success"
                            )}
                          >
                            {club.riskScore}/100
                          </span>
                        </td>
                        <td className="py-3 text-center tabular font-medium">{club.licenseReadiness}%</td>
                        <td className="py-3 text-right">
                          <span
                            className={cn(
                              "inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold",
                              club.licenseStatus === "Granted" && "bg-success/10 text-success border-success/30",
                              club.licenseStatus === "Conditional" && "bg-warning/10 text-gold-foreground border-warning/30",
                              club.licenseStatus === "Under review" && "bg-sky/10 text-sky border-sky/30",
                              club.licenseStatus === "At risk" && "bg-destructive/10 text-destructive border-destructive/30"
                            )}
                          >
                            {club.licenseStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        {/* Tab 2: Flagged Item Organization View */}
        <TabsContent value="flags" className="space-y-4">
          <Panel
            title="Flagged Regulatory & Financial Items"
            subtitle="Grouped by FERWAFA Men's Club Licensing Regulation 2025 articles with review workflow status"
          >
            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  article: "Art. 17.5 · Overdue Payables to Employees",
                  count: activeFlags.filter((f) => f.article.includes("17.5")).length,
                  desc: "Zero overdue wages, salaries, image rights, or bonuses to current or former players/staff.",
                  severity: "critical" as const,
                },
                {
                  article: "Art. 17.2 · Audited Statements & Invoices",
                  count: activeFlags.filter((f) => f.article.includes("17.2")).length,
                  desc: "Independent audit reports, balance sheet, P&L, cash flow notes, and verified expenditure receipts.",
                  severity: "high" as const,
                },
                {
                  article: "Art. 17.3 · Annual Budget & Variance",
                  count: activeFlags.filter((f) => f.article.includes("17.3")).length,
                  desc: "Projected income and expenditure. Variances >25% require ordinary meeting re-approval.",
                  severity: "medium" as const,
                },
              ].map((grp, i) => (
                <div key={i} className="rounded-md border p-4 bg-muted/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-primary">{grp.article}</span>
                    <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive">
                      {grp.count} flags
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{grp.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              {activeFlags.map((flag) => {
                const c = clubById(flag.clubId);
                return (
                  <div
                    key={flag.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-md border p-4 bg-card hover:bg-muted/30 transition"
                  >
                    <div className="flex items-start gap-3">
                      <ClubCrest short={c.short} className="mt-1" />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold">{flag.id}</span>
                          <SeverityBadge s={flag.severity} />
                          <span className="text-xs font-bold text-foreground">{c.name}</span>
                          <span className="font-mono text-[11px] text-primary">({flag.article})</span>
                        </div>
                        <p className="text-xs font-medium text-foreground mt-0.5">{flag.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{flag.recommendation}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                      <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground">
                        {flag.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </TabsContent>

        {/* Tab 3: Reviewer Notes Field & Decision Record Controls */}
        <TabsContent value="decision" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-12">
            <Panel
              className="lg:col-span-7"
              title="Official Reviewer Decision & Findings Sign-off"
              subtitle="Formulate formal review notes, attach conditions, and record licensing recommendations"
            >
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold">Select Club for Review</Label>
                    <Select value={selectedClubId} onValueChange={setSelectedClubId}>
                      <SelectTrigger className="h-9 mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableClubs.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name} ({c.short})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Formal Regulatory Decision</Label>
                    <Select value={decisionRecord} onValueChange={setDecisionRecord}>
                      <SelectTrigger className="h-9 mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="License Granted (Full Compliance)">License Granted (Full Compliance)</SelectItem>
                        <SelectItem value="Conditional License Recommended">Conditional License Recommended</SelectItem>
                        <SelectItem value="Clarification Notice Required (15-day window)">Clarification Notice Required (15-day window)</SelectItem>
                        <SelectItem value="Hearing Referral (First Instance Body)">Hearing Referral (First Instance Body)</SelectItem>
                        <SelectItem value="License Refusal Recommended (Art. 20)">License Refusal Recommended (Art. 20)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Club Health Summary for Context */}
                <div className="rounded-md border bg-muted/30 p-3.5 text-xs grid grid-cols-4 gap-2">
                  <div>
                    <span className="text-muted-foreground">Club Revenue:</span>
                    <p className="font-bold text-foreground mt-0.5">{fmtRWF(activeClub.revenue)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Wage Ratio:</span>
                    <p className="font-bold text-destructive mt-0.5">
                      {Math.round((activeClub.salaries / activeClub.revenue) * 100)}%
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Overdue Payables:</span>
                    <p className="font-bold text-foreground mt-0.5">
                      {activeClub.overdue > 0 ? fmtRWF(activeClub.overdue) : "None"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">AI Risk Index:</span>
                    <p className="font-bold text-primary mt-0.5">{activeClub.riskScore}/100</p>
                  </div>
                </div>

                {/* Reviewer Notes Field */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-semibold">Official Reviewer Notes & Explanations</Label>
                    <span className="text-[11px] text-muted-foreground">Stamps digital signature of {role.user}</span>
                  </div>
                  <Textarea
                    rows={4}
                    value={reviewerNotes}
                    onChange={(e) => setReviewerNotes(e.target.value)}
                    placeholder="Enter analytical findings, statutory justifications, and specific conditions for First Instance Body review…"
                    className="text-xs leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-between border-t pt-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span>Logged to immutable audit trail</span>
                  </div>
                  <Button
                    onClick={handleRecordDecision}
                    disabled={!canApprove}
                    size="sm"
                    className="gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Save Decision Record
                  </Button>
                </div>
              </div>
            </Panel>

            <Panel
              className="lg:col-span-5"
              title="Recent Licensing Decision Records"
              subtitle="Logged regulatory determinations for 2025/26 cycle"
            >
              <div className="space-y-3">
                {decisionHistoryList.map((item, idx) => (
                  <div key={idx} className="rounded-md border bg-card p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-foreground">{item.club}</span>
                      <span className="text-[10px] text-muted-foreground">{item.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Scale className="h-3 w-3 text-primary" />
                      <span className="font-semibold text-xs text-primary">{item.decision}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{item.note}</p>
                    <p className="text-[10px] text-muted-foreground/75 italic">Recorded by: {item.officer}</p>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </TabsContent>

        {/* Tab 4: Report History Log */}
        <TabsContent value="history" className="space-y-4">
          <Panel
            title="Generated Financial Monitoring Reports Log"
            subtitle="Archive of published league reports, club dossiers, and executive summaries with format download options"
          >
            {/* Search & Filter Controls for Report Archive */}
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 max-w-md flex-1">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search report title, ID, or officer…"
                    value={reportSearch}
                    onChange={(e) => setReportSearch(e.target.value)}
                    className="h-8 pl-8 pr-7 text-xs bg-background"
                  />
                  {reportSearch && (
                    <button type="button" onClick={() => setReportSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs font-bold">×</button>
                  )}
                </div>
                <Button type="button" size="sm" className="h-8 px-2.5 text-xs gap-1 font-semibold shrink-0">
                  <Search className="h-3 w-3" /> Search
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Select value={reportTypeFilter} onValueChange={setReportTypeFilter}>
                  <SelectTrigger className="h-8 w-48 text-xs">
                    <SelectValue placeholder="All Report Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Report Types</SelectItem>
                    <SelectItem value="League Financial Monitoring">League Financial Monitoring</SelectItem>
                    <SelectItem value="Club Risk Dossier">Club Risk Dossier</SelectItem>
                    <SelectItem value="Licensing Review List">Licensing Review List</SelectItem>
                    <SelectItem value="Executive Summary">Executive Summary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-3 font-semibold">Report ID</th>
                    <th className="pb-3 font-semibold">Report Title</th>
                    <th className="pb-3 font-semibold">Report Type</th>
                    <th className="pb-3 font-semibold">Author / Role</th>
                    <th className="pb-3 font-semibold">Generated Date</th>
                    <th className="pb-3 font-semibold">Format</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {reports
                    .filter((rpt) => {
                      if (clubScoped) {
                        const ownName = activeClub.name.toLowerCase();
                        const otherClubMentioned = clubs.some(
                          (c) => !visibleClubIds.includes(c.id) && rpt.title.toLowerCase().includes(c.name.toLowerCase().split(" ")[0])
                        );
                        if (otherClubMentioned && !rpt.title.toLowerCase().includes(ownName)) return false;
                      }
                      if (reportTypeFilter !== "all" && rpt.type !== reportTypeFilter) return false;
                      if (reportSearch.trim()) {
                        const q = reportSearch.toLowerCase();
                        const match =
                          rpt.id.toLowerCase().includes(q) ||
                          rpt.title.toLowerCase().includes(q) ||
                          rpt.by.toLowerCase().includes(q) ||
                          rpt.type.toLowerCase().includes(q);
                        if (!match) return false;
                      }
                      return true;
                    })
                    .map((rpt) => (
                    <tr key={rpt.id} className="hover:bg-muted/30 transition">
                      <td className="py-3 font-mono font-semibold text-muted-foreground">{rpt.id}</td>
                      <td className="py-3 font-medium text-foreground">{rpt.title}</td>
                      <td className="py-3 text-muted-foreground">{rpt.type}</td>
                      <td className="py-3 text-muted-foreground">{rpt.by}</td>
                      <td className="py-3 text-muted-foreground">{rpt.date}</td>
                      <td className="py-3">
                        <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[10px] font-bold">
                          {rpt.format}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => {
                              setPreviewReport(rpt);
                              setPreviewOpen(true);
                            }}
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => handleExportSingleReport(rpt.title, rpt.format, rpt.clubId)}
                          >
                            <Download className="h-3.5 w-3.5 mr-1" /> Download
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      {/* Report Generator Interface Dialog */}
      <Dialog open={reportGenOpen} onOpenChange={setReportGenOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Report Generator Interface
            </DialogTitle>
            <DialogDescription>
              Select report scope, analytical modules, and export formats to compile a standardized regulatory document.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs font-semibold">Report Specification</Label>
              <Select value={genType} onValueChange={(v) => setGenType(v as ReportType)}>
                <SelectTrigger className="h-9 mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="League Financial Monitoring">League Financial Monitoring Report</SelectItem>
                  <SelectItem value="Club Risk Dossier">Club Risk & Licensing Dossier</SelectItem>
                  <SelectItem value="Licensing Review List">Licensing Review List (Financial Criteria)</SelectItem>
                  <SelectItem value="Executive Summary">Executive Management Sustainability Summary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Club Scope</Label>
                <Select value={genClub} onValueChange={setGenClub}>
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Premier League Clubs (16)</SelectItem>
                    {clubs.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-semibold">Reporting Period</Label>
                <Select value={genPeriod} onValueChange={setGenPeriod}>
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2025/26 (Q2)">Season 2025/26 (Q2)</SelectItem>
                    <SelectItem value="2025/26 (Full Season)">Season 2025/26 (Full Season)</SelectItem>
                    <SelectItem value="2024/25 (Audited)">Season 2024/25 (Audited)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 rounded-md border p-3 bg-muted/20">
              <p className="text-xs font-semibold">Include Sections & Findings</p>
              <div className="flex items-center justify-between text-xs">
                <span>AI Risk Flags & Anomaly Explanations</span>
                <Switch checked={includeAi} onCheckedChange={setIncludeAi} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span>Financial Ledger & Category Breakdowns</span>
                <Switch checked={includeLedger} onCheckedChange={setIncludeLedger} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span>FERWAFA Article 13–17 Compliance Checklist</span>
                <Switch checked={includeRecommendations} onCheckedChange={setIncludeRecommendations} />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setReportGenOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleGenerateReport} disabled={isGenerating} className="gap-2">
              {isGenerating ? <Clock className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {isGenerating ? "Compiling Document…" : "Generate Document"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report Preview Window Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto p-8">
          <DialogHeader className="border-b pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-gradient-gold font-display text-sm font-bold text-gold-foreground">
                  RF
                </span>
                <div>
                  <DialogTitle className="text-lg font-bold">
                    {previewReport?.title || "League Financial Sustainability Report"}
                  </DialogTitle>
                  <p className="text-xs text-muted-foreground">
                    Rwanda Football Federation (FERWAFA) · Club Licensing Department
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExportSingleReport(previewReport?.title || "Report", "Excel", previewReport?.clubId)}
                  className="text-xs gap-1"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleExportSingleReport(previewReport?.title || "Report", "PDF", previewReport?.clubId)}
                  className="text-xs gap-1"
                >
                  <Printer className="h-3.5 w-3.5" /> Print / PDF
                </Button>
              </div>
            </div>
          </DialogHeader>

          {/* Printable Report Document Body */}
          <div className="space-y-6 pt-4 text-xs leading-relaxed text-foreground">
            {/* Header metadata block */}
            <div className="grid grid-cols-3 gap-3 rounded-md border bg-muted/20 p-3.5 text-xs">
              <div>
                <span className="text-muted-foreground">Reference:</span>
                <p className="font-mono font-bold">{previewReport?.id || "RPT-221"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Compilation Date:</span>
                <p className="font-bold">{previewReport?.date || "2026-11-09"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Prepared By:</span>
                <p className="font-bold">{previewReport?.by || role.user}</p>
              </div>
            </div>

            {/* Academic & System Attribution */}
            <div className="rounded-lg border-l-4 border-primary bg-primary/5 p-3 text-[11px]">
              <span className="font-bold text-primary">System Notice: </span>
              Compiled via Rwanda Football Financial Sustainability Intelligence System (RFSIS) · NDAGIJIMANA Cedric (ID 27655), Adventist University of Central Africa (AUCA).
            </div>

            {/* Executive Summary */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-primary">1. Executive Summary</h4>
              <p className="text-muted-foreground">
                This monitoring review evaluates the financial sustainability of the 16 clubs competing in the Rwanda Premier League for the 2025/26 season, benchmarked against the FERWAFA Men's Club Licensing Regulation 2025 and UEFA Financial Fair Play principles. Overall league revenue reached 17,850M RWF against operating expenses of 18,900M RWF. 4 clubs currently exhibit heightened financial vulnerability due to wage inflation and delayed receivables.
              </p>
            </div>

            {/* Key Indicators Table */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-primary">2. Key Sustainability Metrics</h4>
              <table className="w-full border text-left text-[11px]">
                <thead className="bg-muted/60 border-b">
                  <tr>
                    <th className="p-2">Metric</th>
                    <th className="p-2">Regulatory Threshold</th>
                    <th className="p-2">League Mean</th>
                    <th className="p-2">Compliance Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  <tr>
                    <td className="p-2 font-medium">Wage-to-Revenue Ratio</td>
                    <td className="p-2">≤ 70% (FFP / Art. 17.5)</td>
                    <td className="p-2 tabular">64.2%</td>
                    <td className="p-2 text-warning font-semibold">Elevated (3 clubs &gt; 70%)</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-medium">Overdue Employee Arrears</td>
                    <td className="p-2">0 RWF (Art. 17.5)</td>
                    <td className="p-2 tabular">64M RWF</td>
                    <td className="p-2 text-destructive font-semibold">1 Confirmed Violation</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-medium">Audited Annual Accounts</td>
                    <td className="p-2">IFAC-compliant (Art. 17.2)</td>
                    <td className="p-2 tabular">93.8% completed</td>
                    <td className="p-2 text-success font-semibold">15 of 16 Clubs Compliant</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-medium">Operating Cash Runway</td>
                    <td className="p-2">≥ 3 Months</td>
                    <td className="p-2 tabular">3.4 Months</td>
                    <td className="p-2 text-success font-semibold">Satisfactory</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* AI Risk & Anomaly Summary */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-primary">3. AI Anomaly & Pattern Findings</h4>
              <div className="space-y-2">
                <div className="rounded-lg border p-2.5 bg-muted/10">
                  <span className="font-bold text-destructive">FLG-1042 (Musanze Lions): </span>
                  Wage bill reached 88% of revenue. Inama AI flagged immediate sustainability stress. Recommended conditional license subject to player guarantee escrow.
                </div>
                <div className="rounded-lg border p-2.5 bg-muted/10">
                  <span className="font-bold text-orange">FLG-1039 (Kigali City FC): </span>
                  3.4σ travel expense spike (+41M RWF) flagged without supporting invoices. Art. 17.2 clarification notice issued.
                </div>
              </div>
            </div>

            {/* Reviewer Sign-off Block */}
            <div className="space-y-3 border-t pt-4">
              <h4 className="text-sm font-bold text-primary">4. Regulatory Sign-Off & Recommendation</h4>
              <div className="grid grid-cols-2 gap-6 pt-2">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground">First Instance Body Reviewer</p>
                  <p className="font-semibold text-foreground">{role.user}</p>
                  <p className="text-[10px] text-muted-foreground">{role.name}</p>
                  <div className="mt-4 border-b border-dashed w-44" />
                  <p className="text-[9px] text-muted-foreground mt-1">Signature & Date</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground">FERWAFA Licensing Director</p>
                  <p className="font-semibold text-foreground">Jules KARANGWA</p>
                  <p className="text-[10px] text-muted-foreground">Chief Executive Officer</p>
                  <div className="mt-4 border-b border-dashed w-44" />
                  <p className="text-[9px] text-muted-foreground mt-1">Signature & Seal</p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
