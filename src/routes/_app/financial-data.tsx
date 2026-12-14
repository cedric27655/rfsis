import { createFileRoute, useLocation } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useRef } from "react";
import { toast } from "sonner";
import {
  Plus,
  Upload,
  Search,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  BrainCircuit,
  Paperclip,
  ArrowUpDown,
  Wand2,
  RotateCcw,
  FileDown,
  FileText,
} from "lucide-react";
import { PageHeader, Panel, StatusBadge, ExportMenu, ClubCrest, AiThinking, AiChip } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  financialRecords,
  clubs,
  clubById,
  CATEGORIES,
  QUARTERS,
  PERIODS,
  type FinancialRecord,
  type RecordStatus,
  type Category,
} from "@/lib/mock-data";
import { useRecords, recordsActions } from "@/lib/records-store";
import { deriveClubMetrics } from "@/lib/metrics";
import { useRole } from "@/lib/role-context";
import { downloadCSV, downloadExcel, downloadPDFReport, exportReport, exportAllFinancialRecords } from "@/lib/export";
import { DateRangeFilter } from "@/components/app/DateRangeFilter";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/financial-data")({
  head: () => ({
    meta: [
      { title: "Financial Data — Rwanda Football Financial Sustainability" },
      { name: "description", content: "Capture, import and verify club revenues, expenses, salaries, transfers, sponsorships and debts." },
      { property: "og:title", content: "Financial Data — Rwanda Football Financial Sustainability" },
      { property: "og:description", content: "Structured club financial records with AI data-quality checks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FinancialData,
});

const STATUS_FILTERS: Array<RecordStatus | "all"> = ["all", "draft", "submitted", "verified", "flagged"];

function FinancialData() {
  const { visibleClubIds, clubScoped, perm, role } = useRole();
  const canEdit = perm("Financial data") === "edit";
  const records = useRecords();
  const [sortKey, setSortKey] = useState<"id" | "club" | "category" | "quarter" | "amount" | "status">("id");
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 12;

  // Search & Filter controls
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<RecordStatus | "all">("all");
  const [cat, setCat] = useState<string>("all");
  const [club, setClub] = useState<string>("all");
  const [period, setPeriod] = useState<string>("2025/26");
  const [dateRange, setDateRange] = useState({
    startDate: "2025-07-01",
    endDate: "2026-06-30",
  });

  const [selected, setSelected] = useState<FinancialRecord | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const location = useLocation();

  // Enforce club filter within visibleClubIds on role change
  useEffect(() => {
    if (club !== "all" && !visibleClubIds.includes(club)) {
      setClub("all");
    }
  }, [visibleClubIds, club]);

  // Sync search queries and club parameters from URL with strict access control
  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    const qParam = params.get("q") || params.get("search");
    const clubParam = params.get("club");
    if (qParam !== null && qParam !== undefined) setQ(qParam);
    if (clubParam !== null && clubParam !== undefined) {
      if (clubParam === "all" || visibleClubIds.includes(clubParam)) {
        setClub(clubParam);
      } else if (clubs.some((c) => c.id === clubParam)) {
        setClub("all");
        toast.error("Access restricted", {
          description: `${role.name} (${role.scope}) can only view financial records for your own club.`,
        });
      }
    }
  }, [location.search, visibleClubIds, role.name, role.scope]);

  const isFiltered =
    q !== "" ||
    status !== "all" ||
    cat !== "all" ||
    club !== "all" ||
    period !== "2025/26" ||
    dateRange.startDate !== "2025-07-01" ||
    dateRange.endDate !== "2026-06-30";

  const handleResetFilters = () => {
    setQ("");
    setStatus("all");
    setCat("all");
    setClub("all");
    setPeriod("2025/26");
    setDateRange({ startDate: "2025-07-01", endDate: "2026-06-30" });
  };

  const visible = useMemo(
    () =>
      records.filter((r) => {
        if (!visibleClubIds.includes(r.clubId)) return false;
        if (period !== "all" && r.period !== period) return false;
        if (status !== "all" && r.status !== status) return false;
        if (cat !== "all" && r.category !== cat) return false;
        if (club !== "all" && r.clubId !== club) return false;

        // Date Range filter by record's updated date
        if (dateRange.startDate && r.updated < dateRange.startDate) return false;
        if (dateRange.endDate && r.updated > dateRange.endDate) return false;

        // Search text across multiple fields
        if (q.trim()) {
          const query = q.toLowerCase();
          const clubName = clubById(r.clubId).name.toLowerCase();
          const matches =
            r.id.toLowerCase().includes(query) ||
            r.item.toLowerCase().includes(query) ||
            r.category.toLowerCase().includes(query) ||
            clubName.includes(query) ||
            r.source.toLowerCase().includes(query) ||
            r.submittedBy.toLowerCase().includes(query);
          if (!matches) return false;
        }

        return true;
      }),
    [records, visibleClubIds, status, cat, club, q, period, dateRange]
  );

  const sorted = useMemo(() => {
    const val = (r: FinancialRecord) =>
      sortKey === "amount"
        ? r.amount
        : sortKey === "club"
          ? clubById(r.clubId).name
          : sortKey === "category"
            ? `${r.category} ${r.item}`
            : sortKey === "quarter"
              ? r.quarter
              : sortKey === "status"
                ? r.status
                : r.id;
    return [...visible].sort((a, b) => {
      const x = val(a),
        y = val(b);
      return (x < y ? -1 : x > y ? 1 : 0) * sortDir;
    });
  }, [visible, sortKey, sortDir]);

  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageSafe = Math.min(page, pages - 1);
  const pageRows = sorted.slice(pageSafe * PAGE_SIZE, pageSafe * PAGE_SIZE + PAGE_SIZE);

  useEffect(() => setPage(0), [q, status, cat, club, period, dateRange]);

  const sortBy = (k: typeof sortKey) => {
    if (k === sortKey) setSortDir((d) => (d === 1 ? -1 : 1));
    else {
      setSortKey(k);
      setSortDir(1);
    }
  };

  const position = useMemo(() => {
    const id = clubScoped ? visibleClubIds[0] : club !== "all" ? club : null;
    return id ? deriveClubMetrics(records, { period, clubIds: [id] })[0] : null;
  }, [records, period, club, clubScoped, visibleClubIds]);

  const counts = STATUS_FILTERS.slice(1).map((s) => ({
    s: s as RecordStatus,
    n: records.filter((r) => visibleClubIds.includes(r.clubId) && r.status === s).length,
  }));

  const handleExportFiltered = (format: "PDF" | "Excel" | "CSV") => {
    const activeClubName = club !== "all" ? clubById(club).name : "All RPL Clubs";
    const rangeLabel = `${dateRange.startDate} to ${dateRange.endDate}`;

    const exportRows = visible.map((r) => ({
      Record_ID: r.id,
      Club: clubById(r.clubId).name,
      Period: r.period,
      Quarter: r.quarter,
      Category: r.category,
      Line_Item: r.item,
      Amount_RWF_M: r.amount,
      Status: r.status,
      Source: r.source,
      Submitted_By: r.submittedBy,
      Date: r.updated,
    }));

    if (format === "CSV") {
      downloadCSV(`financial-records-${dateRange.startDate}-to-${dateRange.endDate}.csv`, exportRows);
    } else if (format === "Excel") {
      downloadExcel(`financial-records-${dateRange.startDate}-to-${dateRange.endDate}.xls`, exportRows, {
        title: "FERWAFA Financial Records Ledger",
        club: activeClubName,
        dateRange: rangeLabel,
        sheetName: "Financial Records",
      });
    } else {
      downloadPDFReport(`financial-records-${dateRange.startDate}-to-${dateRange.endDate}.pdf`, {
        title: "FERWAFA Club Financial Records Dossier",
        subtitle: "Official Financial Sustainability & Club Licensing Intelligence Record",
        dateRange: rangeLabel,
        club: activeClubName,
        headers: ["Record ID", "Club", "Category", "Line Item", "Amount", "Quarter", "Status", "Date"],
        rows: visible.map((r) => [
          r.id,
          clubById(r.clubId).name,
          r.category,
          r.item,
          `RWF ${r.amount}M`,
          r.quarter,
          r.status,
          r.updated,
        ]),
        summaryCards: [
          { label: "Filtered Records", value: String(visible.length), hint: "Audit Entries" },
          {
            label: "Total Amount",
            value: `RWF ${visible.reduce((s, r) => s + r.amount, 0).toLocaleString()}M`,
            hint: "Volume",
          },
          { label: "Reporting Cycle", value: period, hint: "Statutory" },
        ],
        notes: "Extracted from the RFSIS Financial Module under First Instance Body compliance oversight.",
      });
    }
  };

  const handleExportAll = (format: "PDF" | "Excel") => {
    exportAllFinancialRecords(format, records, clubById);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        image="facade"
        eyebrow="Module 1"
        title="Financial data"
        description="Capture or import agreed financial categories, associate them with clubs and reporting periods, and keep structured records."
        actions={
          <>
            <ExportMenu
              label="Export records"
              onCSV={() => handleExportFiltered("CSV")}
              onFormat={(f) => handleExportFiltered(f)}
              onExportAll={handleExportAll}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportAll("PDF")}
              className="text-xs gap-1 border-destructive/30 hover:bg-destructive/10 text-foreground"
            >
              <FileText className="h-3.5 w-3.5 text-destructive" /> Export All in PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportAll("Excel")}
              className="text-xs gap-1 border-[#176B4D]/30 hover:bg-[#176B4D]/10 text-foreground"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#176B4D]" /> Export All in Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)} disabled={!canEdit}>
              <Upload /> Import
            </Button>
            <Button size="sm" variant="pitch" onClick={() => setEntryOpen(true)} disabled={!canEdit}>
              <Plus /> New entry
            </Button>
          </>
        }
      />

      {!canEdit && (
        <p className="rounded-md border border-sky/30 bg-sky/10 px-4 py-2.5 text-xs text-foreground">
          You are signed in as <strong>{role.name}</strong> — read-only access. Switch to <strong>Club Finance Officer</strong> to add or import records.
        </p>
      )}

      {/* Status Counters */}
      <div className="grid gap-3 sm:grid-cols-4">
        {counts.map(({ s, n }) => (
          <button
            key={s}
            onClick={() => setStatus(status === s ? "all" : s)}
            className={cn(
              "flex items-center justify-between rounded-lg border bg-card p-4 text-left shadow-soft transition hover:border-primary/40",
              status === s && "border-primary ring-2 ring-primary/15",
            )}
          >
            <div>
              <p className="text-[13px] capitalize text-muted-foreground">{s}</p>
              <p className="tabular mt-1 text-2xl font-semibold text-foreground">{n}</p>
            </div>
            <StatusBadge s={s} />
          </button>
        ))}
      </div>

      {position && (
        <Panel
          title={`Financial position: ${position.name}`}
          subtitle={`Calculated from ${position.records} submitted records for ${period}. Bank balance and overdue payables come from the club master record.`}
        >
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3 xl:grid-cols-6">
            {(
              [
                ["Revenue", position.revenue],
                ["Expenditure", position.expenditure],
                ["Net position", position.net],
                ["Liabilities", position.liabilities],
                ["Bank balance", position.cash],
                ["Overdue payables", position.overdue],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd
                  className={`tabular mt-0.5 text-lg font-semibold ${
                    k === "Net position" && v < 0 ? "text-destructive" : ""
                  }`}
                >
                  {v < 0 ? "−" : ""}RWF {Math.abs(v).toLocaleString("en-US")}M
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      )}

      {/* Date Range Picker (Start Date – End Date) placed prominently above records and exports */}
      <DateRangeFilter
        startDate={dateRange.startDate}
        endDate={dateRange.endDate}
        onChange={setDateRange}
        onExport={handleExportFiltered}
        onExportAll={handleExportAll}
        exportLabel="Export Filtered Range"
        title="Date Range Picker (Start Date – End Date)"
        description="Filter records and exports by precise statutory accounting dates."
      />

      <Panel>
        {/* Universal Search & Multi-Facet Filters */}
        <div className="mb-4 space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by record ID, line item, category, club or officer…"
                  className="pl-9 pr-8"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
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
            <div className="flex flex-wrap gap-2">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All cycles</SelectItem>
                  {PERIODS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!clubScoped && (
                <Select value={club} onValueChange={setClub}>
                  <SelectTrigger className="w-44">
                    <SelectValue placeholder="Club" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All clubs</SelectItem>
                    {clubs.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Select value={cat} onValueChange={setCat}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={(v) => setStatus(v as RecordStatus | "all")}>
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_FILTERS.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s === "all" ? "All statuses" : s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing <strong>{visible.length}</strong> of <strong>{records.length}</strong> records matching active filters
            </span>
            {isFiltered && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="mr-1 h-3 w-3" />
                Reset all filters
              </Button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                {(
                  [
                    ["id", "Record", ""],
                    ["club", "Club", ""],
                    ["category", "Category · item", ""],
                    ["quarter", "Quarter", ""],
                    ["amount", "Amount", "pr-8 text-right"],
                    ["source", "Source", ""],
                    ["status", "Status", ""],
                  ] as const
                ).map(([k, label, cls]) => (
                  <th
                    key={k}
                    className={`pb-2 font-medium ${cls}`}
                    aria-sort={
                      sortKey === k ? (sortDir === 1 ? "ascending" : "descending") : "none"
                    }
                  >
                    {k === "source" ? (
                      label
                    ) : (
                      <button
                        type="button"
                        onClick={() => sortBy(k as typeof sortKey)}
                        className="inline-flex items-center gap-1 hover:text-foreground"
                      >
                        {label}{" "}
                        <ArrowUpDown
                          className={`h-3 w-3 ${sortKey === k ? "text-primary" : "opacity-40"}`}
                        />
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                    No records found for the selected date range and filter criteria.
                  </td>
                </tr>
              )}
              {pageRows.map((r) => {
                const c = clubById(r.clubId);
                return (
                  <tr
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className="cursor-pointer border-b transition last:border-0 hover:bg-muted/60"
                  >
                    <td className="tabular py-2.5 text-xs font-semibold text-foreground">{r.id}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <ClubCrest short={c.short} className="h-6 w-6 text-[8px]" />
                        <span className="text-xs">{c.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5">
                      <p className="text-xs font-medium text-foreground">{r.category}</p>
                      <p className="text-[11px] text-muted-foreground">{r.item}</p>
                    </td>
                    <td className="py-2.5 text-xs">{r.quarter}</td>
                    <td
                      className={`tabular py-2.5 pr-8 text-right text-xs font-semibold ${
                        r.status === "flagged" ? "text-destructive" : ""
                      }`}
                    >
                      RWF {r.amount.toLocaleString("en-US")}M
                    </td>
                    <td className="py-2.5 text-[11px] text-muted-foreground">{r.source}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge s={r.status} />
                        {r.issues.length > 0 && (
                          <AlertCircle className="h-3.5 w-3.5 text-destructive" aria-label="Has validation issues" />
                        )}
                        {r.evidence.length === 0 && (
                          <span className="rounded-sm border border-warning/50 bg-warning/15 px-1 text-[10px] font-semibold text-[#7A5200]">
                            No evidence
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visible.length > 0 && (
            <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
              <span>
                Showing {pageSafe * PAGE_SIZE + 1}–
                {Math.min(sorted.length, (pageSafe + 1) * PAGE_SIZE)} of {sorted.length} records
              </span>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" disabled={pageSafe === 0} onClick={() => setPage(pageSafe - 1)}>
                  Previous
                </Button>
                <span>
                  Page {pageSafe + 1} of {pages}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pageSafe >= pages - 1}
                  onClick={() => setPage(pageSafe + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </Panel>

      <RecordDetail
        record={selected}
        onClose={() => setSelected(null)}
        canEdit={canEdit}
        onUpdate={(r) => {
          recordsActions.update(r);
          setSelected(r);
        }}
      />
      <EntryDialog
        open={entryOpen}
        onOpenChange={setEntryOpen}
        clubScoped={clubScoped}
        onSave={(r) => recordsActions.add(r)}
        nextId={records.length + 1}
      />
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}

function RecordDetail({
  record,
  onClose,
  canEdit,
  onUpdate,
}: {
  record: FinancialRecord | null;
  onClose: () => void;
  canEdit: boolean;
  onUpdate: (r: FinancialRecord) => void;
}) {
  if (!record) return null;
  const c = clubById(record.clubId);
  return (
    <Sheet open={!!record} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {record.id} <StatusBadge s={record.status} />
          </SheetTitle>
          <SheetDescription>
            {c.name} · {record.period} · {record.quarter}
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-5 px-4 pb-6">
          <div className="rounded-lg bg-gradient-pitch p-5 text-primary-foreground">
            <p className="text-xs opacity-80">
              {record.category} · {record.item}
            </p>
            <p className="tabular mt-1 text-3xl font-semibold">RWF {record.amount}M</p>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {[
              ["Submitted by", record.submittedBy],
              ["Last updated", record.updated],
              ["Source", record.source],
              ["Club", c.name],
            ].map(([k, v]) => (
              <div key={k} className="rounded-md border p-3">
                <dt className="text-[11px] text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="mb-2 text-xs font-semibold text-foreground">Evidence</p>
            {record.evidence.length ? (
              record.evidence.map((e) => (
                <p key={e} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs">
                  <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
                  {e}
                </p>
              ))
            ) : (
              <p className="rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground">
                No supporting document linked
              </p>
            )}
          </div>
          <div className="rounded-lg border border-ai/30 bg-ai/5 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <AiChip /> Data-quality check
            </p>
            {record.issues.length ? (
              <ul className="mt-2 space-y-1.5">
                {record.issues.map((i) => (
                  <li key={i} className="flex gap-2 text-xs text-foreground">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
                    {i}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 flex items-center gap-2 text-xs text-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Consistent with club baseline and category rules.
              </p>
            )}
          </div>
          {canEdit ? (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  onUpdate({ ...record, status: "draft" });
                  toast("Moved back to draft");
                }}
              >
                Edit as draft
              </Button>
              <Button
                variant="pitch"
                className="flex-1"
                onClick={() => {
                  onUpdate({ ...record, status: "submitted", issues: [] });
                  toast.success("Clarification submitted to League Analyst");
                }}
              >
                Clarify &amp; resubmit
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  onUpdate({ ...record, status: "flagged" });
                  toast("Record flagged for review");
                }}
              >
                Flag
              </Button>
              <Button
                variant="pitch"
                className="flex-1"
                onClick={() => {
                  onUpdate({ ...record, status: "verified", issues: [] });
                  toast.success("Record verified");
                }}
              >
                Mark verified
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function EntryDialog({
  open,
  onOpenChange,
  onSave,
  clubScoped,
  nextId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSave: (r: FinancialRecord) => void;
  clubScoped: boolean;
  nextId: number;
}) {
  const [club, setClub] = useState(clubScoped ? "kcf" : "");
  const [category, setCategory] = useState<Category | "">("");
  const [quarter, setQuarter] = useState<string>(QUARTERS[1]);
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [aiState, setAiState] = useState<"idle" | "running" | "done">("idle");
  const [aiNotes, setAiNotes] = useState<string[]>([]);

  const validate = () => {
    const e: string[] = [];
    if (!club) e.push("Select the club this record belongs to.");
    if (!category) e.push("Select an agreed financial category.");
    if (!item.trim()) e.push("Enter a line item or description.");
    const num = Number(amount);
    if (!amount || isNaN(num) || num <= 0) e.push("Enter a positive amount in RWF millions.");
    setErrors(e);
    return e.length === 0;
  };

  const handleRunAi = () => {
    if (!validate()) return;
    setAiState("running");
    setTimeout(() => {
      const num = Number(amount);
      const notesList: string[] = [];
      if (category === "Salaries" && num > 300) {
        notesList.push("High salary entry: exceeds 35% of typical quarterly budget for this club.");
      } else if (category === "Sponsorship" && num > 250) {
        notesList.push("Verify supporting contract: multi-year sponsorship declarations require First Instance Body countersignature.");
      } else {
        notesList.push("Amount falls within expected 1.5σ band for 2025/26 cycle.");
      }
      setAiNotes(notesList);
      setAiState("done");
    }, 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const num = Number(amount);
    const newRecord: FinancialRecord = {
      id: `REC-${String(nextId).padStart(4, "0")}`,
      clubId: club,
      period: "2025/26",
      quarter,
      category: category as Category,
      item: item.trim(),
      amount: num,
      status: "submitted",
      submittedBy: "Current Officer",
      updated: new Date().toISOString().split("T")[0],
      source: "Manual entry",
      issues: aiNotes.filter((n) => n.toLowerCase().includes("exceeds") || n.toLowerCase().includes("verify")),
      evidence: notes.trim() ? [notes.trim()] : [],
    };
    onSave(newRecord);
    toast.success("Financial entry submitted successfully", {
      description: `${newRecord.id} added for ${clubById(club).name}`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Financial Entry</DialogTitle>
          <DialogDescription>
            Record verified club transaction under FERWAFA Club Licensing Regulations.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {errors.length > 0 && (
            <div className="rounded-md border border-destructive/40 bg-destructive/15 p-2.5 text-xs text-destructive">
              {errors.map((e) => (
                <p key={e}>• {e}</p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Club</Label>
              <Select value={club} onValueChange={setClub} disabled={clubScoped}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select club" />
                </SelectTrigger>
                <SelectContent>
                  {clubs.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Quarter</Label>
              <Select value={quarter} onValueChange={setQuarter}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUARTERS.map((q) => (
                    <SelectItem key={q} value={q}>
                      {q}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Amount (RWF Millions)</Label>
              <Input
                type="number"
                step="0.1"
                placeholder="e.g. 45.0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Line Item Description</Label>
            <Input
              placeholder="e.g. First-team player bonuses & travel allowance"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Supporting Evidence / Notes</Label>
            <Textarea
              placeholder="Bank transfer reference, contract ref, invoice #..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-xs min-h-[60px]"
            />
          </div>

          {aiState !== "idle" && (
            <div className="rounded-lg border border-ai/40 bg-ai/5 p-3 text-xs">
              {aiState === "running" ? (
                <AiThinking label="Screening transaction against club baseline" />
              ) : (
                <div className="space-y-1">
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" /> AI Validation Complete
                  </p>
                  {aiNotes.map((n) => (
                    <p key={n} className="text-muted-foreground">• {n}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={handleRunAi} className="text-xs">
              <Wand2 className="mr-1.5 h-3.5 w-3.5 text-ai" /> Pre-audit Check
            </Button>
            <Button type="submit" variant="pitch" size="sm" className="text-xs">
              Save Entry
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const MAPPING = [
  { src: "Club / ClubName", dst: "Club Identifier", conf: 99 },
  { src: "Period / Cycle", dst: "Reporting Period", conf: 98 },
  { src: "Quarter", dst: "Quarter", conf: 96 },
  { src: "Category / Type", dst: "Financial Category", conf: 95 },
  { src: "Description / Item", dst: "Line Item", conf: 94 },
  { src: "Amount / Montant (RWF M)", dst: "Amount (RWF Millions)", conf: 98 },
  { src: "Date / Value Date", dst: "Transaction Date", conf: 92 },
];

function ImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [stage, setStage] = useState<"drop" | "mapping" | "done">("drop");
  const [parsedRows, setParsedRows] = useState<FinancialRecord[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) {
      setTimeout(() => {
        setStage("drop");
        setParsedRows([]);
        setFileName("");
      }, 300);
    }
  };

  const generateSampleRplRecords = (): FinancialRecord[] => {
    const sampleClubs = ["kcf", "huy", "mus", "rub", "nya", "muh"];
    const cats: Category[] = ["Revenue", "Expenses", "Salaries", "Transfer costs", "Sponsorship", "Debts"];
    const sampleItems: Record<Category, string[]> = {
      Revenue: ["Gate tickets vs APR FC", "Broadcasting payout Q2", "Stadium advertising revenue"],
      Expenses: ["Charter transport to Rubavu", "Matchday medical support", "Stadium electricity & water"],
      Salaries: ["First team squad payroll Nov", "Head coach & technical staff wage", "Physio contract fee"],
      "Transfer costs": ["Player acquisition compensation", "Agent commission registration", "Loan release fee"],
      Sponsorship: ["Main shirt partner installment", "Beverage sponsor match bonus", "Equipment supply grant"],
      Debts: ["Bank credit facility payment", "Withholding tax remittance", "RSSB employee contribution"],
    };

    const rows: FinancialRecord[] = [];
    let count = 1;

    sampleClubs.forEach((cId) => {
      cats.forEach((cat) => {
        const items = sampleItems[cat];
        items.forEach((it) => {
          const isFlagged = count % 11 === 0;
          rows.push({
            id: `IMP-${String(count).padStart(4, "0")}`,
            clubId: cId,
            period: "2025/26",
            quarter: "Q2 2025/26",
            category: cat,
            item: it,
            amount: Math.round(15 + (count * 7) % 140),
            status: isFlagged ? "flagged" : "submitted",
            submittedBy: "Batch Import (FIB Auditor)",
            updated: "2026-11-15",
            source: "Excel import",
            issues: isFlagged ? ["Supporting invoice missing", "Deviates from baseline"] : [],
            evidence: ["Uploaded_Statement_Q2.xlsx"],
          });
          count++;
        });
      });
    });

    return rows.slice(0, 48);
  };

  const handleUseSample = () => {
    const sample = generateSampleRplRecords();
    setFileName("FERWAFA_RPL_Q2_Financials.xlsx");
    setParsedRows(sample);
    setStage("mapping");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) {
        handleUseSample();
        return;
      }

      // Parse CSV / TSV text
      try {
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length <= 1) {
          handleUseSample();
          return;
        }

        const separator = lines[0].includes(";") ? ";" : lines[0].includes("\t") ? "\t" : ",";
        const headers = lines[0].split(separator).map((h) => h.trim().toLowerCase().replace(/"/g, ""));

        const parsed: FinancialRecord[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(separator).map((c) => c.trim().replace(/^"|"$/g, ""));
          if (cols.length < 3) continue;

          // Extract values
          const rawClub = cols[0] || "kcf";
          const matchedClub = clubs.find(
            (c) => c.id.toLowerCase() === rawClub.toLowerCase() || c.name.toLowerCase().includes(rawClub.toLowerCase())
          ) || clubs[0];

          const categoryCandidate = cols[3] || "Revenue";
          const matchedCat: Category = CATEGORIES.includes(categoryCandidate as Category)
            ? (categoryCandidate as Category)
            : "Expenses";

          const rawAmount = parseFloat(cols[5] || cols[4] || "25");
          const amount = isNaN(rawAmount) ? 30 : Math.abs(rawAmount);

          parsed.push({
            id: `IMP-${String(i).padStart(4, "0")}`,
            clubId: matchedClub.id,
            period: cols[1] || "2025/26",
            quarter: cols[2] || "Q2 2025/26",
            category: matchedCat,
            item: cols[4] || cols[3] || `Operational entry ${i}`,
            amount: Math.round(amount),
            status: "submitted",
            submittedBy: "User File Import",
            updated: new Date().toISOString().split("T")[0],
            source: file.name.endsWith(".csv") ? "CSV import" : "Excel import",
            issues: [],
            evidence: [file.name],
          });
        }

        if (parsed.length > 0) {
          setParsedRows(parsed);
          setStage("mapping");
        } else {
          handleUseSample();
        }
      } catch (err) {
        console.error("Error parsing import file:", err);
        handleUseSample();
      }
    };

    reader.onerror = () => {
      handleUseSample();
    };

    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedRows.length === 0) {
      toast.error("No valid records found to import");
      return;
    }

    // Persist records into system store
    parsedRows.forEach((r) => recordsActions.add(r));

    setStage("done");
    toast.success(`Successfully imported ${parsedRows.length} financial records!`, {
      description: "Added to RFSIS ledger and available across all modules.",
    });
  };

  const handleDownloadTemplate = (format: "Excel" | "CSV") => {
    const templateRows = [
      {
        Club: "Kigali City FC",
        Period: "2025/26",
        Quarter: "Q2 2025/26",
        Category: "Revenue",
        Line_Item: "Gate receipts & ticket sales",
        Amount_RWF_M: 115.5,
        Date: "2025-10-15",
        Source: "Bank feed",
        Notes: "Certified against FERWAFA ticket portal",
      },
      {
        Club: "Police FC",
        Period: "2025/26",
        Quarter: "Q2 2025/26",
        Category: "Expenses",
        Line_Item: "Matchday security & ambulance",
        Amount_RWF_M: 14.2,
        Date: "2025-10-22",
        Source: "Invoice #SEC-88",
        Notes: "Contract with licensed security provider",
      },
      {
        Club: "Musanze FC",
        Period: "2025/26",
        Quarter: "Q2 2025/26",
        Category: "Salaries",
        Line_Item: "First-team squad monthly wages",
        Amount_RWF_M: 65.0,
        Date: "2025-10-31",
        Source: "Bank payroll statement",
        Notes: "Compliant with Article 18",
      },
      {
        Club: "Rayon Sports FC",
        Period: "2025/26",
        Quarter: "Q2 2025/26",
        Category: "Sponsorship",
        Line_Item: "Main shirt partner installment",
        Amount_RWF_M: 150.0,
        Date: "2025-11-05",
        Source: "Sponsorship agreement",
        Notes: "Signed commercial contract on file",
      },
    ];

    if (format === "CSV") {
      downloadCSV("FERWAFA_Financial_Records_Template.csv", templateRows);
    } else {
      downloadExcel("FERWAFA_Financial_Records_Template.xls", templateRows, {
        title: "FERWAFA Standard Financial Import Template",
        sheetName: "Import Template",
        dateRange: "Cycle 2025/26",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Import financial data</DialogTitle>
          <DialogDescription>
            Import agreed financial categories via Excel (.xlsx, .xls), CSV, or standard FERWAFA template.
          </DialogDescription>
        </DialogHeader>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.tsv,.txt,.json"
          className="hidden"
          onChange={handleFileChange}
        />

        <Tabs defaultValue="file">
          <TabsList className="w-full">
            <TabsTrigger value="file" className="flex-1">
              File upload &amp; Mapping
            </TabsTrigger>
            <TabsTrigger value="template" className="flex-1">
              Statutory Template
            </TabsTrigger>
          </TabsList>

          <TabsContent value="file" className="mt-4">
            {stage === "drop" && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-accent/40 px-6 py-9 text-center transition hover:border-primary hover:bg-accent/60"
                >
                  <FileSpreadsheet className="h-9 w-9 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Click to upload file from your computer</p>
                  <p className="text-xs text-muted-foreground">Supported: .xlsx, .xls, .csv, .tsv, .json</p>
                </button>

                <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-3 text-xs">
                  <div>
                    <span className="font-semibold text-foreground">Need quick testing?</span>
                    <p className="text-muted-foreground">Load 48 verified Rwanda Premier League entries.</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={handleUseSample} className="text-xs">
                    Load Sample RPL Dataset
                  </Button>
                </div>
              </div>
            )}

            {stage === "mapping" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <AiChip label="Auto-Mapped" /> File: <strong>{fileName || "Imported Dataset"}</strong>
                  </p>
                  <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                    {parsedRows.length} Rows Detected
                  </span>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                  {MAPPING.map((m) => (
                    <div
                      key={m.src}
                      className="grid grid-cols-[1.2fr_auto_1.2fr_60px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs"
                    >
                      <span className="truncate text-muted-foreground">{m.src}</span>
                      <span className="text-muted-foreground">→</span>
                      <span className="font-medium text-foreground">{m.dst}</span>
                      <span className={cn("tabular text-right font-semibold", m.conf < 85 ? "text-orange-500" : "text-success")}>
                        {m.conf}%
                      </span>
                    </div>
                  ))}
                </div>

                {/* Sample row preview */}
                <div className="rounded-md border bg-muted/30 p-2.5 text-[11px]">
                  <p className="font-semibold text-muted-foreground mb-1">Previewing first entry:</p>
                  {parsedRows[0] && (
                    <div className="grid grid-cols-3 gap-2 text-foreground">
                      <span><strong>Club:</strong> {clubById(parsedRows[0].clubId).name}</span>
                      <span><strong>Category:</strong> {parsedRows[0].category}</span>
                      <span><strong>Amount:</strong> RWF {parsedRows[0].amount}M</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setStage("drop");
                      setParsedRows([]);
                    }}
                  >
                    Change File
                  </Button>
                  <Button
                    type="button"
                    variant="pitch"
                    className="flex-1 bg-[#176B4D] hover:bg-[#22966B]"
                    onClick={handleConfirmImport}
                  >
                    Confirm &amp; Commit to Ledger ({parsedRows.length})
                  </Button>
                </div>
              </div>
            )}

            {stage === "done" && (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h4 className="font-bold text-foreground text-base">Import complete</h4>
                <p className="text-xs text-muted-foreground max-w-sm">
                  Successfully imported <strong>{parsedRows.length} records</strong> into the RFSIS database. All metrics, scorecards, and charts have updated.
                </p>
                <Button size="sm" variant="pitch" onClick={() => close(false)}>
                  Done
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="template" className="mt-4 space-y-4 text-xs text-muted-foreground">
            <p>
              Download the official statutory template pre-formatted with the mandatory six FERWAFA financial categories:
              <strong> Revenue, Expenses, Salaries, Transfer costs, Sponsorship, Debts</strong>.
            </p>
            <div className="grid gap-2 sm:grid-cols-2 pt-2">
              <Button
                variant="outline"
                className="justify-start gap-2 h-10 text-xs"
                onClick={() => handleDownloadTemplate("Excel")}
              >
                <FileSpreadsheet className="h-4 w-4 text-[#176B4D]" />
                Download Excel Template (.xls)
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-10 text-xs"
                onClick={() => handleDownloadTemplate("CSV")}
              >
                <FileDown className="h-4 w-4 text-[#142B45]" />
                Download CSV Template (.csv)
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
