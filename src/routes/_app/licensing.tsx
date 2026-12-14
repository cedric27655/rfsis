import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { useMemo, useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  FileCheck2,
  FileX2,
  Link2,
  Search,
  CircleDot,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ScanSearch,
  Lock,
  BookOpen,
  Upload,
  Download,
  Eye,
  History,
} from "lucide-react";
import {
  PageHeader,
  Panel,
  ExportMenu,
  AiChip,
  AiThinking,
  ClubCrest,
} from "@/components/app/ui-bits";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { clubs, clubById } from "@/lib/mock-data";
import {
  buildEvidenceSummaryPdfBlob,
  buildOfficialRegulationPdfBlob,
  createPdfPreviewUrl,
  type AssessmentStatus,
  type LicensingRequirement,
  type OfficialRegulationDocument,
} from "@/lib/ferwafa-2025-requirements";
import {
  licensingActions,
  useLicensingStore,
  type ClubEvidenceItem,
  type RequirementAssessmentRecord,
} from "@/lib/licensing-store";
import { useRole } from "@/lib/role-context";
import { downloadCSV, exportReport } from "@/lib/export";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/licensing")({
  head: () => ({
    meta: [
      { title: "Licensing Assessment — Rwanda Football Financial Sustainability" },
      {
        name: "description",
        content:
          "Assess club evidence against official FERWAFA Men's Club Licensing Regulation Edition 2025 requirements.",
      },
      {
        property: "og:title",
        content: "Licensing Assessment — Rwanda Football Financial Sustainability",
      },
      {
        property: "og:description",
        content:
          "FERWAFA licensing checklist linked to authoritative PDF articles, evidence tracking, and audit history.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Licensing,
});

const CRITERIA = [
  "All",
  "Financial",
  "Legal",
  "Administration & Personnel",
  "Sporting",
  "Infrastructure",
  "General Information",
  "Governance & Final Provisions",
] as const;

type CombinedItem = {
  requirement: LicensingRequirement;
  assessment: RequirementAssessmentRecord | null;
  status: AssessmentStatus;
  evidences: ClubEvidenceItem[];
  missingEvidence: boolean;
};

function AssessmentStatusBadge({ status }: { status: string }) {
  const cls =
    status === "Met"
      ? "bg-[#176B4D]/15 text-[#176B4D] border-[#176B4D]/30"
      : status === "Not Met"
        ? "bg-destructive/15 text-destructive border-destructive/30"
        : status === "Requires Human Verification"
          ? "bg-[#D5A441]/20 text-[#9E731B] border-[#D5A441]/40"
          : status === "Needs Review" || status === "Partial"
            ? "bg-amber-500/15 text-amber-700 border-amber-500/30"
            : "bg-muted text-muted-foreground border-border";
  return (
    <Badge variant="outline" className={cn("text-[10px] font-semibold shrink-0", cls)}>
      {status}
    </Badge>
  );
}

function triggerDownload(urlOrBlob: string | Blob, fileName: string) {
  const url = typeof urlOrBlob === "string" ? urlOrBlob : URL.createObjectURL(urlOrBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  if (typeof urlOrBlob !== "string") setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function Licensing() {
  const { visibleClubIds, clubScoped, roleId, perm, role } = useRole();
  const isCompliance = roleId === "compliance" || perm("Licensing assessment") === "approve";
  const isOwnFinance = roleId === "finance";
  const defaultClubId = visibleClubIds[0] ?? "kcf";
  const [clubId, setClubId] = useState(clubScoped ? defaultClubId : "kcf");
  const effectiveClubId = visibleClubIds.includes(clubId) ? clubId : defaultClubId;

  const { officialDocuments, requirements, clubEvidence, assessments, history } =
    useLicensingStore();

  const [crit, setCrit] = useState<(typeof CRITERIA)[number]>("Financial");
  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState<string>("all");
  const [openReqId, setOpenReqId] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  // Source PDF Viewer Drawer
  const [pdfPreviewTitle, setPdfPreviewTitle] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isObjectBlob, setIsObjectBlob] = useState(false);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);

  const location = useLocation();

  useEffect(() => {
    if (!visibleClubIds.includes(clubId)) {
      setClubId(defaultClubId);
    }
  }, [visibleClubIds, clubId, defaultClubId]);

  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    const qParam = params.get("q") || params.get("search");
    const clubParam = params.get("club");
    if (qParam !== null) setQ(qParam);
    if (clubParam !== null) {
      if (visibleClubIds.includes(clubParam)) {
        setClubId(clubParam);
      } else if (clubs.some((c) => c.id === clubParam)) {
        setClubId(defaultClubId);
        toast.error("Access restricted", {
          description: `${role.name} (${role.scope}) can only view licensing requirements for ${clubById(defaultClubId).name}.`,
        });
      }
    }
  }, [location.search, visibleClubIds, defaultClubId, role.name, role.scope]);

  useEffect(() => {
    return () => {
      if (pdfUrl && isObjectBlob) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl, isObjectBlob]);

  const club = clubById(effectiveClubId);

  const items: CombinedItem[] = useMemo(() => {
    return requirements.map((req) => {
      const evs = clubEvidence.filter(
        (e) => e.clubId === effectiveClubId && e.requirementId === req.id,
      );
      const asmt =
        assessments.find((a) => a.clubId === effectiveClubId && a.requirementId === req.id) ?? null;
      return {
        requirement: req,
        assessment: asmt,
        status:
          asmt?.status ??
          (req.requiresHumanVerification ? "Requires Human Verification" : "Not Assessed"),
        evidences: evs,
        missingEvidence: evs.length === 0,
      };
    });
  }, [requirements, clubEvidence, assessments, effectiveClubId]);

  const clubHistory = useMemo(
    () => history.filter((h) => h.clubId === effectiveClubId),
    [history, effectiveClubId],
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const r = item.requirement;
      if (crit !== "All" && r.category !== crit) return false;
      if (statusF !== "all" && item.status !== statusF) return false;
      if (q.trim()) {
        const hay =
          `${r.code} ${r.title} ${r.article} ${r.description} ${r.pageNumber}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [items, crit, statusF, q]);

  const metCount = items.filter((i) => i.status === "Met").length;
  const missingEvidenceItems = items.filter((i) => i.missingEvidence);
  const reviewItems = items.filter(
    (i) =>
      i.status === "Needs Review" ||
      i.status === "Partial" ||
      i.status === "Requires Human Verification" ||
      i.requirement.requiresHumanVerification,
  );
  const activeItem = openReqId ? items.find((i) => i.requirement.id === openReqId) || null : null;

  const openSourceDocumentPdf = (docId: string) => {
    const doc: OfficialRegulationDocument | undefined = officialDocuments.find(
      (d) => d.id === docId,
    );
    if (!doc) {
      toast.error("Source document not found.");
      return;
    }
    if (pdfUrl && isObjectBlob) URL.revokeObjectURL(pdfUrl);
    const ver = doc.versions.find((v) => v.id === doc.currentVersionId) || doc.versions[0];
    setPdfPreviewTitle(doc.title);
    const source = ver?.fileDataUrl ? ver.fileDataUrl : buildOfficialRegulationPdfBlob(doc);
    const preview = createPdfPreviewUrl(source);
    setPdfUrl(preview.url);
    setIsObjectBlob(preview.isObjectUrl);
    setPdfPreviewOpen(true);
  };

  const runAdvisoryScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      toast.success("Advisory evidence check complete", {
        description: `Identified ${missingEvidenceItems.length} requirements without submitted evidence. Final compliance determinations require human sign-off.`,
      });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        image="stadium"
        eyebrow="FERWAFA Men's Club Licensing Regulation Edition 2025 · Authoritative Assessment"
        title="Licensing requirements assessment"
        description="Requirements originate directly from official uploaded FERWAFA PDF documents. AI signals provide advisory highlights only; compliance decisions require authorized human review."
        actions={
          <>
            {clubScoped ? (
              <Badge variant="secondary" className="h-8 px-3 gap-1.5 text-xs font-semibold">
                <Lock className="h-3.5 w-3.5 text-primary" />
                <span>{club.name} (Own club only)</span>
              </Badge>
            ) : (
              <Select value={effectiveClubId} onValueChange={setClubId}>
                <SelectTrigger className="h-8 w-52">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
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
            <Button asChild variant="outline" size="sm" className="text-xs gap-1.5">
              <Link to="/documents">
                <BookOpen className="h-3.5 w-3.5" /> Official Documents
              </Link>
            </Button>
            <ExportMenu
              label="Export findings"
              onCSV={() =>
                downloadCSV(
                  `licensing-findings-${club.short}.csv`,
                  items.map((i) => ({
                    Club: club.name,
                    Code: i.requirement.code,
                    Article: i.requirement.article,
                    Page: i.requirement.pageNumber,
                    Category: i.requirement.category,
                    Requirement: i.requirement.title,
                    Source_Document: i.requirement.sourceDocumentTitle,
                    Status: i.status,
                    Submitted_Evidence: i.evidences.length,
                  })),
                )
              }
              onFormat={(f) =>
                exportReport(`Licensing-Findings-${club.short}`, f, {
                  club: club.name,
                  clubId: club.id,
                  rows: items.map((i) => ({
                    Club: club.name,
                    Code: i.requirement.code,
                    Article: i.requirement.article,
                    Page: i.requirement.pageNumber,
                    Category: i.requirement.category,
                    Requirement: i.requirement.title,
                    Status: i.status,
                    Evidence_Count: i.evidences.length,
                  })),
                })
              }
            />
            <Button variant="ai" size="sm" onClick={runAdvisoryScan} disabled={scanning}>
              <ScanSearch /> Advisory gap check
            </Button>
          </>
        }
      />

      {scanning && (
        <AiThinking
          label={`Checking ${club.name}'s submitted evidence against official FERWAFA 2025 criteria (advisory only)`}
        />
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div className="relative overflow-hidden rounded-lg bg-gradient-pitch p-5 text-primary-foreground">
          <div className="pitch-lines absolute inset-0" />
          <div className="relative flex items-center gap-4">
            <ClubCrest short={club.short} className="h-14 w-14 bg-none bg-background/15 text-sm" />
            <div className="flex-1">
              <p className="text-xs opacity-80">Licence applicant · Rwanda Premier League</p>
              <p className="font-display text-xl font-semibold">{club.name}</p>
              <p className="mt-1 text-xs opacity-80">
                Verified Met:{" "}
                <strong>
                  {metCount} / {items.length || 0}
                </strong>{" "}
                official requirements
              </p>
            </div>
          </div>
          <div className="relative mt-4">
            <div className="flex justify-between text-xs">
              <span>Verified requirements progress</span>
              <span className="tabular font-semibold">
                {items.length ? Math.round((metCount / items.length) * 100) : 0}%
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-background/20">
              <div
                className="h-full rounded-full bg-gold"
                style={{ width: `${items.length ? (metCount / items.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-5 shadow-soft">
          <p className="flex items-center gap-2 text-xs font-semibold text-destructive">
            <FileX2 className="h-4 w-4" /> Missing club evidence · {missingEvidenceItems.length}
          </p>
          <ul className="mt-3 space-y-1.5">
            {missingEvidenceItems.slice(0, 4).map((i) => (
              <li key={i.requirement.id} className="truncate text-xs text-foreground">
                <button
                  type="button"
                  onClick={() => setOpenReqId(i.requirement.id)}
                  className="hover:underline text-left truncate w-full"
                >
                  <span className="tabular font-semibold">{i.requirement.code}</span> (
                  {i.requirement.article}) {i.requirement.title}
                </button>
              </li>
            ))}
            {missingEvidenceItems.length === 0 && (
              <li className="text-xs text-muted-foreground">
                All requirements have linked evidence files.
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-lg border bg-card p-5 shadow-soft">
          <p className="flex items-center gap-2 text-xs font-semibold text-orange">
            <AlertTriangle className="h-4 w-4" /> Requiring human verification / review ·{" "}
            {reviewItems.length}
          </p>
          <ul className="mt-3 space-y-1.5">
            {reviewItems.slice(0, 4).map((i) => (
              <li key={i.requirement.id} className="truncate text-xs text-foreground">
                <button
                  type="button"
                  onClick={() => setOpenReqId(i.requirement.id)}
                  className="hover:underline text-left truncate w-full"
                >
                  <span className="tabular font-semibold">{i.requirement.code}</span>{" "}
                  {i.requirement.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Requirements Matrix & Assessment History */}
      <div className="grid gap-6 xl:grid-cols-[1.75fr_1fr]">
        <Panel>
          <div className="mb-4 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CRITERIA.map((c) => (
                <button
                  key={c}
                  onClick={() => setCrit(c)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    crit === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "hover:bg-muted",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-between">
              <div className="flex items-center gap-1.5 flex-1 min-w-[220px] max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search requirements, article, page…"
                    className="h-8 pl-8 pr-7 text-xs"
                  />
                  {q && (
                    <button
                      type="button"
                      onClick={() => setQ("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="h-8 px-2.5 text-xs gap-1 font-semibold shrink-0"
                >
                  <Search className="h-3 w-3" /> Search
                </Button>
              </div>

              <Select value={statusF} onValueChange={setStatusF}>
                <SelectTrigger className="h-8 w-48 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Not Assessed">Not Assessed</SelectItem>
                  <SelectItem value="Met">Met</SelectItem>
                  <SelectItem value="Partial">Partial</SelectItem>
                  <SelectItem value="Needs Review">Needs Review</SelectItem>
                  <SelectItem value="Not Met">Not Met</SelectItem>
                  <SelectItem value="Requires Human Verification">
                    Requires Human Verification
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            {filtered.map((item) => {
              const r = item.requirement;
              return (
                <button
                  key={r.id}
                  onClick={() => setOpenReqId(r.id)}
                  className="flex w-full items-center gap-4 rounded-md border bg-background p-3.5 text-left transition hover:border-primary/40 hover:shadow-soft"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      item.status === "Met"
                        ? "bg-[#176B4D]/15 text-[#176B4D]"
                        : item.status === "Not Met" || item.missingEvidence
                          ? "bg-destructive/12 text-destructive"
                          : "bg-[#D5A441]/15 text-[#9E731B]",
                    )}
                  >
                    {item.status === "Met" ? (
                      <FileCheck2 className="h-4 w-4" />
                    ) : item.missingEvidence ? (
                      <FileX2 className="h-4 w-4" />
                    ) : (
                      <CircleDot className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="tabular font-semibold text-foreground">{r.code}</span>
                      <span>{r.article}</span>
                      <span>· {r.pageNumber}</span>
                      <span
                        className={cn(
                          "rounded px-1.5 py-px text-[10px] font-semibold",
                          r.grade === "Mandatory"
                            ? "bg-[#142B45] text-white"
                            : "bg-muted text-foreground",
                        )}
                      >
                        {r.grade}
                      </span>
                      {r.requiresHumanVerification && (
                        <span className="rounded bg-[#D5A441]/20 px-1.5 py-px text-[10px] font-semibold text-[#9E731B]">
                          Human verification needed
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                      {r.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Link2 className="h-3 w-3" /> {item.evidences.length} club evidence file(s)
                      </span>
                      <span>· Source: {r.sourceDocumentTitle}</span>
                    </p>
                  </div>
                  <AssessmentStatusBadge status={item.status} />
                </button>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel
            ai
            title="AI advisory & human verification policy"
            subtitle="Automated checks highlight discrepancies without deciding compliance"
          >
            <div className="space-y-2.5 text-xs">
              <p className="rounded-md bg-muted/40 p-3 text-foreground leading-relaxed">
                <AiChip /> RFSIS does <strong>not</strong> automatically declare a club compliant or
                non-compliant based solely on AI findings. Authorized Compliance Officers record
                every official finding.
              </p>
              {club.overdue > 0 && (
                <p className="rounded-md bg-destructive/10 p-3 text-foreground">
                  <strong>Advisory (Art. 17.4–17.5):</strong> Ledger indicates {club.overdue}M RWF
                  overdue payables. Verify signed declaration and settlement receipts manually.
                </p>
              )}
            </div>
          </Panel>

          <Panel title="Assessment & Evidence History" subtitle={`Audit trail for ${club.name}`}>
            {clubHistory.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4">
                No assessment events recorded yet.
              </p>
            ) : (
              <ol className="relative space-y-4 border-l pl-5 max-h-[420px] overflow-y-auto pr-1">
                {clubHistory.map((h) => (
                  <li key={h.id} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[27px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-card",
                        h.actionType === "Clarification Requested"
                          ? "bg-destructive"
                          : h.actionType === "Evidence Submitted" ||
                              h.actionType === "Clarification Responded"
                            ? "bg-[#176B4D]"
                            : "bg-[#142B45]",
                      )}
                    >
                      {h.actionType === "Assessment Finding" ? (
                        <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                      ) : (
                        <Clock className="h-2.5 w-2.5 text-white" />
                      )}
                    </span>
                    <p className="tabular text-[10px] text-muted-foreground">
                      {h.occurredAt} · {h.requirementCode}
                    </p>
                    <p className="text-xs font-semibold text-foreground">
                      {h.actionType} → {h.newStatus}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{h.notes}</p>
                    <p className="text-[10px] text-muted-foreground/80 mt-0.5">
                      By {h.actorName} ({h.actorRole})
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      </div>

      {/* Requirement Inspection, Club Evidence Submission & Reviewer Findings Dialog */}
      <RequirementAssessmentModal
        item={activeItem}
        clubId={effectiveClubId}
        clubName={club.name}
        isCompliance={isCompliance}
        isOwnFinance={isOwnFinance}
        actorName={role.user}
        actorRole={role.name}
        history={clubHistory.filter((h) => h.requirementId === activeItem?.requirement.id)}
        onOpenSourcePdf={openSourceDocumentPdf}
        onClose={() => setOpenReqId(null)}
      />

      {/* Source Document PDF Viewer Drawer */}
      <Sheet open={pdfPreviewOpen} onOpenChange={setPdfPreviewOpen}>
        <SheetContent side="right" className="w-full sm:max-w-2xl flex flex-col p-0">
          <SheetHeader className="border-b p-5">
            <SheetTitle className="text-base font-bold">{pdfPreviewTitle}</SheetTitle>
            <SheetDescription className="text-xs">
              Authoritative Official Licensing Regulation (PDF)
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 p-4 bg-muted/20 flex flex-col">
            {pdfUrl ? (
              <iframe
                src={pdfUrl}
                title={pdfPreviewTitle}
                className="w-full flex-1 rounded border bg-card"
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground">
                PDF preview unavailable.
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function RequirementAssessmentModal({
  item,
  clubId,
  clubName,
  isCompliance,
  isOwnFinance,
  actorName,
  actorRole,
  history,
  onOpenSourcePdf,
  onClose,
}: {
  item: CombinedItem | null;
  clubId: string;
  clubName: string;
  isCompliance: boolean;
  isOwnFinance: boolean;
  actorName: string;
  actorRole: string;
  history: ReturnType<typeof useLicensingStore>["history"];
  onOpenSourcePdf: (docId: string) => void;
  onClose: () => void;
}) {
  const [findingStatus, setFindingStatus] = useState<AssessmentStatus>("Needs Review");
  const [findingNotes, setFindingNotes] = useState("");
  const [requestClarification, setRequestClarification] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [evidenceTitle, setEvidenceTitle] = useState("");
  const [clarificationNote, setClarificationNote] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (item) {
      setFindingStatus(item.assessment?.status || "Needs Review");
      setFindingNotes(item.assessment?.findingNotes || "");
      setRequestClarification(false);
      setEvidenceTitle("");
      setClarificationNote("");
    }
  }, [item]);

  if (!item) return null;
  const req = item.requirement;

  const handleRecordFinding = () => {
    if (findingNotes.trim().length < 3) {
      toast.error("Please enter detailed assessment finding notes.");
      return;
    }
    licensingActions.recordAssessmentFinding({
      clubId,
      requirementId: req.id,
      status: findingStatus,
      findingNotes,
      requestClarification,
      evidenceId: item.evidences[0]?.id,
      actorName,
      actorRole,
    });
    toast.success(`Assessment finding saved: ${req.code} → ${findingStatus}`);
    onClose();
  };

  const handleUploadEvidence = async (file: File) => {
    setUploading(true);
    try {
      await licensingActions.submitClubEvidence({
        clubId,
        requirementId: req.id,
        documentName: evidenceTitle.trim() || file.name.replace(/\.[^/.]+$/, ""),
        file,
        responseNote: clarificationNote,
        submittedBy: actorName,
        actorRole,
      });
      toast.success(`Evidence submitted for ${req.code}.`);
      setEvidenceTitle("");
      setClarificationNote("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload evidence.");
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadEvidence = (ev: ClubEvidenceItem) => {
    if (ev.fileDataUrl) {
      triggerDownload(ev.fileDataUrl, ev.fileName);
    } else {
      const blob = buildEvidenceSummaryPdfBlob({
        clubName: ev.clubName,
        requirementCode: ev.requirementCode,
        documentName: ev.documentName,
        status: ev.status,
        submittedBy: ev.submittedBy,
        submittedAt: ev.submittedAt,
        notes: ev.reviewerNotes || ev.clubResponseNote,
      });
      triggerDownload(blob, ev.fileName);
    }
  };

  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#176B4D]">
            <span>{req.code}</span>
            <span>· {req.article}</span>
            <span>· {req.category}</span>
            <span>· {req.pageNumber}</span>
          </div>
          <DialogTitle>{req.title}</DialogTitle>
          <DialogDescription className="leading-relaxed">{req.description}</DialogDescription>
        </DialogHeader>

        {/* 1. Source Official Document Reference */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-[#F4F6F8] p-3 text-xs">
          <div>
            <p className="font-semibold text-[#142B45]">
              Source Regulation: {req.sourceDocumentTitle}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Version: {req.sourceDocumentVersion} · Section: {req.section} · {req.pageNumber}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onOpenSourcePdf(req.sourceDocumentId)}
            className="h-7 px-2.5 text-xs gap-1"
          >
            <Eye className="h-3.5 w-3.5" /> View Source PDF
          </Button>
        </div>

        {req.requiresHumanVerification && (
          <div className="rounded-md border border-[#D5A441]/40 bg-[#D5A441]/10 p-3 text-xs space-y-1">
            <p className="font-semibold text-[#9E731B] flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" /> Regulatory Clause Flagged for Human Verification
            </p>
            <p className="text-foreground">{req.verificationNote}</p>
          </div>
        )}

        <div className="flex items-center justify-between rounded-md border px-3 py-2 text-xs">
          <span className="font-semibold">{clubName} Assessment Status:</span>
          <AssessmentStatusBadge status={item.status} />
        </div>

        {/* 2. Club Financial Evidence Section (Separate from Official Regulation) */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-foreground">
            Submitted Club Evidence ({item.evidences.length})
          </p>
          {item.evidences.length === 0 ? (
            <div className="rounded-md border border-dashed border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
              Missing evidence. Required items:{" "}
              {req.requiredEvidence.join(", ") || "See source clause"}.
            </div>
          ) : (
            <div className="space-y-2">
              {item.evidences.map((ev) => (
                <div key={ev.id} className="rounded-md border p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">{ev.documentName}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        {ev.status}
                      </Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDownloadEvidence(ev)}
                        className="h-6 px-2 text-[11px]"
                      >
                        <Download className="h-3 w-3 mr-1" /> Download
                      </Button>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Submitted by {ev.submittedBy} on {ev.submittedAt}
                  </p>
                  {ev.reviewerNotes && (
                    <p className="rounded bg-muted/40 px-2 py-1 text-[11px] text-foreground">
                      <strong>Reviewer note:</strong> {ev.reviewerNotes}
                    </p>
                  )}
                  {ev.clubResponseNote && (
                    <p className="rounded bg-[#176B4D]/10 px-2 py-1 text-[11px] text-[#176B4D]">
                      <strong>Club response:</strong> {ev.clubResponseNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Club Finance Officer: Submit Supporting Evidence / Respond to Clarification */}
        {(isOwnFinance || isCompliance) && (
          <div className="rounded-md border p-3.5 space-y-2.5 bg-muted/20 text-xs">
            <p className="font-semibold text-[#142B45]">
              Submit Supporting Evidence / Clarification Response
            </p>
            <Input
              value={evidenceTitle}
              onChange={(e) => setEvidenceTitle(e.target.value)}
              placeholder="Evidence document title (e.g. Q2 Payroll Clearance Proof)"
              className="h-8 text-xs"
            />
            <Input
              value={clarificationNote}
              onChange={(e) => setClarificationNote(e.target.value)}
              placeholder="Written clarification or note (optional)"
              className="h-8 text-xs"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.xlsx,.xls,.docx,.doc"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUploadEvidence(f);
              }}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="h-8 bg-[#176B4D] hover:bg-[#22966B] text-white text-xs gap-1.5"
              >
                <Upload className="h-3.5 w-3.5" />{" "}
                {uploading ? "Uploading…" : "Upload Evidence File"}
              </Button>
              {clarificationNote.trim() && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={uploading}
                  onClick={async () => {
                    await licensingActions.submitClubEvidence({
                      clubId,
                      requirementId: req.id,
                      documentName: evidenceTitle.trim() || `Clarification Response (${req.code})`,
                      responseNote: clarificationNote.trim(),
                      submittedBy: actorName,
                      actorRole,
                    });
                    toast.success(`Clarification response recorded for ${req.code}.`);
                    setEvidenceTitle("");
                    setClarificationNote("");
                  }}
                  className="h-8 text-xs"
                >
                  Submit Written Response Only
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Compliance Officer: Record Official Assessment Finding */}
        {isCompliance ? (
          <div className="rounded-md border p-3.5 space-y-3 text-xs">
            <p className="font-semibold text-[#142B45]">Record Official Compliance Finding</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Assessment Decision</Label>
                <Select
                  value={findingStatus}
                  onValueChange={(v) => setFindingStatus(v as AssessmentStatus)}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Met">Met</SelectItem>
                    <SelectItem value="Partial">Partial</SelectItem>
                    <SelectItem value="Needs Review">Needs Review</SelectItem>
                    <SelectItem value="Not Met">Not Met</SelectItem>
                    <SelectItem value="Requires Human Verification">
                      Requires Human Verification
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <label className="flex items-center gap-2 pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestClarification}
                  onChange={(e) => setRequestClarification(e.target.checked)}
                />
                <span>Request clarification from Club Finance Officer</span>
              </label>
            </div>
            <Textarea
              rows={3}
              value={findingNotes}
              onChange={(e) => setFindingNotes(e.target.value)}
              placeholder="Document official First Instance Body assessment finding…"
              className="text-xs"
            />
            <Button
              type="button"
              onClick={handleRecordFinding}
              className="bg-[#142B45] hover:bg-[#1D3A59] text-white text-xs"
            >
              Save Official Finding
            </Button>
          </div>
        ) : (
          <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
            Only a Licensing / Compliance Officer can record official requirement assessment
            decisions.
          </p>
        )}

        {history.length > 0 && (
          <div className="space-y-2 border-t pt-3">
            <p className="text-xs font-semibold flex items-center gap-1.5">
              <History className="h-3.5 w-3.5" /> Assessment History ({req.code})
            </p>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {history.map((h) => (
                <div key={h.id} className="rounded border bg-muted/20 px-2.5 py-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <strong>
                      {h.actionType} → {h.newStatus}
                    </strong>
                    <span className="text-muted-foreground">{h.occurredAt}</span>
                  </div>
                  <p className="text-muted-foreground">
                    {h.notes} — <em>{h.actorName}</em>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <Progress
          value={item.status === "Met" ? 100 : item.status === "Not Met" ? 10 : 55}
          className="h-1"
        />
      </DialogContent>
    </Dialog>
  );
}
