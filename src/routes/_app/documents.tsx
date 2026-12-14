import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { useState, useMemo, useRef, useEffect } from "react";
import {
  FileText,
  Download,
  Eye,
  Upload,
  Search,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  ShieldCheck,
  FileCheck,
  AlertTriangle,
  History,
  Plus,
  Layers,
  BookOpen,
  Archive,
  Check,
  Pencil,
  Trash2,
} from "lucide-react";
import { PageHeader, Panel } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  buildEvidenceSummaryPdfBlob,
  buildOfficialRegulationPdfBlob,
  createPdfPreviewUrl,
  type DocumentCategory,
  type LicensingRequirement,
  type OfficialDocumentStatus,
  type OfficialDocumentVersion,
  type OfficialRegulationDocument,
  type RequirementCategory,
  type RequirementGrade,
} from "@/lib/ferwafa-2025-requirements";
import { licensingActions, useLicensingStore, type ClubEvidenceItem } from "@/lib/licensing-store";
import { useRole } from "@/lib/role-context";
import { clubs } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { downloadCSV, downloadExcel, downloadPDFReport } from "@/lib/export";
import { DateRangeFilter } from "@/components/app/DateRangeFilter";

export const Route = createFileRoute("/_app/documents")({
  head: () => ({
    meta: [
      { title: "Licensing Document Centre — Rwanda Football Financial Sustainability" },
      {
        name: "description",
        content:
          "Authoritative FERWAFA licensing regulations (PDF), extracted licensing requirements, and club financial evidence dossiers.",
      },
      {
        property: "og:title",
        content: "Licensing Document Centre — Rwanda Football Financial Sustainability",
      },
    ],
  }),
  component: DocumentsPage,
});

const DOC_CATEGORIES: DocumentCategory[] = [
  "Regulations",
  "Manuals",
  "Templates",
  "Guidelines",
  "Declarations",
  "Circulars",
];

const REQ_CATEGORIES: RequirementCategory[] = [
  "General Information",
  "Sporting",
  "Infrastructure",
  "Administration & Personnel",
  "Legal",
  "Financial",
  "Governance & Final Provisions",
];

function triggerDownload(urlOrBlob: string | Blob, fileName: string) {
  const url = typeof urlOrBlob === "string" ? urlOrBlob : URL.createObjectURL(urlOrBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  if (typeof urlOrBlob !== "string") {
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}

export function DocumentsPage() {
  const { role, roleId, visibleClubIds, clubScoped } = useRole();
  const isCompliance = roleId === "compliance";
  const canUploadEvidence = roleId === "finance" || roleId === "compliance";

  const { officialDocuments, requirements, clubEvidence } = useLicensingStore();

  // Separate tabs enforcing the 3-concept boundary:
  // 1. Official Licensing Regulations (PDF)
  // 2. Individual Licensing Requirements
  // 3. Club Financial Evidence
  const [activeTab, setActiveTab] = useState<"official" | "requirements" | "evidence">("official");

  // Search & Filter State (reusing existing search & filter controls)
  const [searchQuery, setSearchQuery] = useState("");
  const [docCategoryFilter, setDocCategoryFilter] = useState<string>("All");
  const [docStatusFilter, setDocStatusFilter] = useState<string>("All");
  const [reqCategoryFilter, setReqCategoryFilter] = useState<string>("All");
  const [reqSourceFilter, setReqSourceFilter] = useState<string>("All");
  const [verificationOnly, setVerificationOnly] = useState(false);

  const defaultClubId = visibleClubIds[0] || "kcf";
  const [selectedEvidenceClubId, setSelectedEvidenceClubId] = useState<string>(defaultClubId);
  const [evidenceStatusFilter, setEvidenceStatusFilter] = useState<string>("All");
  const [dateRange, setDateRange] = useState({ startDate: "2024-01-01", endDate: "2027-12-31" });
  const location = useLocation();

  // Preview & Details Drawer State
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTitle, setPreviewTitle] = useState("");
  const [previewSubtitle, setPreviewSubtitle] = useState("");
  const [previewDoc, setPreviewDoc] = useState<OfficialRegulationDocument | null>(null);
  const [previewEvidence, setPreviewEvidence] = useState<ClubEvidenceItem | null>(null);
  const [previewVersionId, setPreviewVersionId] = useState<string | undefined>(undefined);
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null);
  const [isObjectBlobUrl, setIsObjectBlobUrl] = useState(false);

  // Upload Official PDF Modal (Compliance Officer Only)
  const [uploadOfficialOpen, setUploadOfficialOpen] = useState(false);
  const officialFileRef = useRef<HTMLInputElement>(null);
  const [officialFile, setOfficialFile] = useState<File | null>(null);
  const [newDocTitle, setNewDocTitle] = useState("");
  const [newDocDesc, setNewDocDesc] = useState("");
  const [newDocCategory, setNewDocCategory] = useState<DocumentCategory>("Regulations");
  const [newDocStatus, setNewDocStatus] = useState<OfficialDocumentStatus>("Active");
  const [newDocVersion, setNewDocVersion] = useState("Edition 2025");
  const [newDocEffectiveDate, setNewDocEffectiveDate] = useState("");
  const [uploadingOfficial, setUploadingOfficial] = useState(false);

  // Edit Document Metadata Modal (Compliance Officer Only)
  const [editDoc, setEditDoc] = useState<OfficialRegulationDocument | null>(null);
  const [editDocTitle, setEditDocTitle] = useState("");
  const [editDocDesc, setEditDocDesc] = useState("");
  const [editDocCat, setEditDocCat] = useState<DocumentCategory>("Regulations");
  const [editDocStatus, setEditDocStatus] = useState<OfficialDocumentStatus>("Active");
  const [editDocEffective, setEditDocEffective] = useState("");

  // New Version Upload Modal (Compliance Officer Only)
  const [versionDoc, setVersionDoc] = useState<OfficialRegulationDocument | null>(null);
  const [versionFile, setVersionFile] = useState<File | null>(null);
  const [versionNumberInput, setVersionNumberInput] = useState("");
  const [versionChangelog, setVersionChangelog] = useState("");
  const [versionEffectiveDate, setVersionEffectiveDate] = useState("");
  const [uploadingVersion, setUploadingVersion] = useState(false);

  // Archive / Delete Confirmation Dialog (Compliance Officer Only)
  const [confirmDocAction, setConfirmDocAction] = useState<
    | { kind: "status"; doc: OfficialRegulationDocument; targetStatus: OfficialDocumentStatus }
    | { kind: "delete"; doc: OfficialRegulationDocument }
    | null
  >(null);

  // Add / Edit Requirement Modal (Compliance Officer Only)
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState<LicensingRequirement | null>(null);
  const [reqCode, setReqCode] = useState("");
  const [reqArticle, setReqArticle] = useState("");
  const [reqSection, setReqSection] = useState("");
  const [reqPage, setReqPage] = useState("");
  const [reqCat, setReqCat] = useState<RequirementCategory>("Financial");
  const [reqTitle, setReqTitle] = useState("");
  const [reqDesc, setReqDesc] = useState("");
  const [reqGrade, setReqGrade] = useState<RequirementGrade>("Mandatory");
  const [reqSourceDocId, setReqSourceDocId] = useState(officialDocuments[0]?.id || "");
  const [reqEvidenceItems, setReqEvidenceItems] = useState("");
  const [reqNeedsVerify, setReqNeedsVerify] = useState(false);
  const [reqVerifyNote, setReqVerifyNote] = useState("");

  // Club Evidence Upload Form
  const evidenceFileRef = useRef<HTMLInputElement>(null);
  const [selectedReqIdForUpload, setSelectedReqIdForUpload] = useState<string>(
    requirements[0]?.id || "",
  );
  const [evidenceTitle, setEvidenceTitle] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [uploadingEvidence, setUploadingEvidence] = useState(false);

  // Sync URL params with strict RBAC
  useEffect(() => {
    const params = new URLSearchParams(location.search || "");
    const qParam = params.get("q") || params.get("search");
    const clubParam = params.get("club");
    if (qParam !== null) setSearchQuery(qParam);
    if (clubParam !== null) {
      if (visibleClubIds.includes(clubParam)) {
        setSelectedEvidenceClubId(clubParam);
      } else if (clubs.some((c) => c.id === clubParam)) {
        setSelectedEvidenceClubId(defaultClubId);
        toast.error("Access restricted", {
          description: `${role.name} (${role.scope}) can only access documents for your own club.`,
        });
      }
    }
  }, [location.search, visibleClubIds, defaultClubId, role.name, role.scope]);

  useEffect(() => {
    if (!visibleClubIds.includes(selectedEvidenceClubId)) {
      setSelectedEvidenceClubId(defaultClubId);
    }
  }, [visibleClubIds, selectedEvidenceClubId, defaultClubId]);

  useEffect(() => {
    if (!reqSourceDocId && officialDocuments[0]) {
      setReqSourceDocId(officialDocuments[0].id);
    }
  }, [officialDocuments, reqSourceDocId]);

  useEffect(() => {
    if (!selectedReqIdForUpload && requirements[0]) {
      setSelectedReqIdForUpload(requirements[0].id);
    }
  }, [requirements, selectedReqIdForUpload]);

  useEffect(() => {
    return () => {
      if (previewPdfUrl && isObjectBlobUrl) {
        URL.revokeObjectURL(previewPdfUrl);
      }
    };
  }, [previewPdfUrl, isObjectBlobUrl]);

  const openOfficialPdfPreview = (doc: OfficialRegulationDocument, versionId?: string) => {
    if (previewPdfUrl && isObjectBlobUrl) URL.revokeObjectURL(previewPdfUrl);

    const ver =
      doc.versions.find((v) => v.id === (versionId || doc.currentVersionId)) || doc.versions[0];
    setPreviewDoc(doc);
    setPreviewEvidence(null);
    setPreviewVersionId(ver?.id);
    setPreviewTitle(doc.title);
    setPreviewSubtitle(
      `Official ${doc.category} · Version ${ver?.versionNumber || doc.currentVersion} · Status: ${doc.status}`,
    );

    const source = ver?.fileDataUrl ? ver.fileDataUrl : buildOfficialRegulationPdfBlob(doc);
    const preview = createPdfPreviewUrl(source);
    setPreviewPdfUrl(preview.url);
    setIsObjectBlobUrl(preview.isObjectUrl);
    setPreviewOpen(true);
  };

  const openEvidencePreview = (ev: ClubEvidenceItem) => {
    if (previewPdfUrl && isObjectBlobUrl) URL.revokeObjectURL(previewPdfUrl);

    setPreviewDoc(null);
    setPreviewEvidence(ev);
    setPreviewTitle(ev.documentName);
    setPreviewSubtitle(
      `Club Evidence (${ev.clubName}) · Requirement ${ev.requirementCode} · ${ev.status}`,
    );

    const source =
      ev.fileDataUrl && ev.fileType === "PDF"
        ? ev.fileDataUrl
        : buildEvidenceSummaryPdfBlob({
            clubName: ev.clubName,
            requirementCode: ev.requirementCode,
            documentName: ev.documentName,
            status: ev.status,
            submittedBy: ev.submittedBy,
            submittedAt: ev.submittedAt,
            notes: ev.reviewerNotes || ev.clubResponseNote,
          });
    const preview = createPdfPreviewUrl(source);
    setPreviewPdfUrl(preview.url);
    setIsObjectBlobUrl(preview.isObjectUrl);
    setPreviewOpen(true);
  };

  const handleDownloadOfficialVersion = (
    doc: OfficialRegulationDocument,
    ver?: OfficialDocumentVersion,
  ) => {
    const targetVer =
      ver || doc.versions.find((v) => v.id === doc.currentVersionId) || doc.versions[0];
    if (targetVer?.fileDataUrl) {
      triggerDownload(targetVer.fileDataUrl, targetVer.fileName);
    } else {
      const blob = buildOfficialRegulationPdfBlob(doc);
      triggerDownload(blob, targetVer?.fileName || `${doc.title}.pdf`);
    }
    toast.success(`Downloading ${targetVer?.fileName || doc.title}`);
  };

  const handleDownloadEvidenceItem = (ev: ClubEvidenceItem) => {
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
    toast.success(`Downloading ${ev.fileName}`);
  };

  const handleUploadOfficialPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!officialFile) {
      toast.error("Please select a PDF file to upload.");
      return;
    }
    if (!officialFile.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Only PDF (.pdf) documents are allowed.");
      return;
    }
    if (officialFile.size <= 0 || officialFile.size > 25 * 1024 * 1024) {
      toast.error("PDF file size must be between 1 byte and 25 MB.");
      return;
    }

    setUploadingOfficial(true);
    try {
      const created = await licensingActions.uploadOfficialDocument({
        file: officialFile,
        title: newDocTitle.trim() || officialFile.name.replace(/\.pdf$/i, ""),
        description: newDocDesc.trim() || "Official FERWAFA Club Licensing PDF document.",
        category: newDocCategory,
        status: newDocStatus,
        versionNumber: newDocVersion.trim() || "v1.0",
        effectiveDate: newDocEffectiveDate || undefined,
        uploadedBy: `${role.user} (${role.name})`,
      });
      toast.success(`Official PDF "${created.title}" uploaded (${created.currentVersion}).`);
      setUploadOfficialOpen(false);
      setOfficialFile(null);
      setNewDocTitle("");
      setNewDocDesc("");
      setNewDocEffectiveDate("");
      if (officialFileRef.current) officialFileRef.current.value = "";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to read PDF file.");
    } finally {
      setUploadingOfficial(false);
    }
  };

  const handleSaveEditDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDoc) return;
    licensingActions.updateOfficialDocumentMeta(editDoc.id, {
      title: editDocTitle.trim(),
      description: editDocDesc.trim(),
      category: editDocCat,
      status: editDocStatus,
      effectiveDate: editDocEffective.trim() || undefined,
    });
    toast.success(`Updated details for "${editDocTitle.trim()}".`);
    setEditDoc(null);
  };

  const handleUploadNewVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionDoc || !versionFile) {
      toast.error("Please select a PDF file for the new version.");
      return;
    }
    if (!versionFile.name.toLowerCase().endsWith(".pdf")) {
      toast.error("New version must be a PDF file.");
      return;
    }
    if (!versionNumberInput.trim()) {
      toast.error("Version number is required.");
      return;
    }

    setUploadingVersion(true);
    try {
      await licensingActions.addOfficialDocumentVersion({
        docId: versionDoc.id,
        file: versionFile,
        versionNumber: versionNumberInput.trim(),
        changelog: versionChangelog.trim() || "Updated PDF revision",
        effectiveDate: versionEffectiveDate || undefined,
        uploadedBy: `${role.user} (${role.name})`,
      });
      toast.success(`Uploaded version ${versionNumberInput.trim()} for "${versionDoc.title}".`);
      setVersionDoc(null);
      setVersionFile(null);
      setVersionNumberInput("");
      setVersionChangelog("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add document version.");
    } finally {
      setUploadingVersion(false);
    }
  };

  const handleConfirmedDocAction = () => {
    if (!confirmDocAction) return;
    if (confirmDocAction.kind === "status") {
      licensingActions.updateOfficialDocumentMeta(confirmDocAction.doc.id, {
        status: confirmDocAction.targetStatus,
      });
      toast.success(`"${confirmDocAction.doc.title}" marked as ${confirmDocAction.targetStatus}.`);
    } else {
      const res = licensingActions.deleteOfficialDocument(confirmDocAction.doc.id);
      if (!res.ok) {
        toast.error(res.error);
      } else {
        toast.success(`Deleted "${confirmDocAction.doc.title}".`);
      }
    }
    setConfirmDocAction(null);
  };

  const openAddRequirementModal = () => {
    setEditingReq(null);
    setReqCode("");
    setReqArticle("");
    setReqSection("Section Two · Criteria Requirements");
    setReqPage("");
    setReqCat("Financial");
    setReqTitle("");
    setReqDesc("");
    setReqGrade("Mandatory");
    setReqSourceDocId(officialDocuments[0]?.id || "");
    setReqEvidenceItems("");
    setReqNeedsVerify(false);
    setReqVerifyNote("");
    setReqModalOpen(true);
  };

  const openEditRequirementModal = (req: LicensingRequirement) => {
    setEditingReq(req);
    setReqCode(req.code);
    setReqArticle(req.article);
    setReqSection(req.section);
    setReqPage(req.pageNumber);
    setReqCat(req.category);
    setReqTitle(req.title);
    setReqDesc(req.description);
    setReqGrade(req.grade);
    setReqSourceDocId(req.sourceDocumentId);
    setReqEvidenceItems(req.requiredEvidence.join(", "));
    setReqNeedsVerify(req.requiresHumanVerification);
    setReqVerifyNote(req.verificationNote || "");
    setReqModalOpen(true);
  };

  const handleSaveRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    const evidenceList = reqEvidenceItems
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingReq) {
      licensingActions.updateRequirement(editingReq.id, {
        code: reqCode.trim(),
        article: reqArticle.trim(),
        section: reqSection.trim(),
        pageNumber: reqPage.trim(),
        category: reqCat,
        title: reqTitle.trim(),
        description: reqDesc.trim(),
        grade: reqGrade,
        requiredEvidence: evidenceList,
        requiresHumanVerification: reqNeedsVerify,
        verificationNote: reqVerifyNote.trim() || undefined,
      });
      toast.success(`Updated requirement ${reqCode.trim()}.`);
    } else {
      const created = licensingActions.addRequirement({
        code: reqCode,
        article: reqArticle,
        section: reqSection,
        pageNumber: reqPage,
        category: reqCat,
        title: reqTitle,
        description: reqDesc,
        grade: reqGrade,
        requiredEvidence: evidenceList,
        sourceDocumentId: reqSourceDocId,
        requiresHumanVerification: reqNeedsVerify,
        verificationNote: reqVerifyNote,
      });
      toast.success(`Registered requirement ${created.code} linked to source PDF.`);
    }
    setReqModalOpen(false);
  };

  const handleSubmitClubEvidence = async (file: File) => {
    if (!selectedReqIdForUpload) {
      toast.error("Please select the target licensing requirement.");
      return;
    }
    const validExtensions = [".pdf", ".xlsx", ".docx", ".xls", ".doc"];
    const ext = "." + (file.name.split(".").pop()?.toLowerCase() || "");
    if (!validExtensions.includes(ext)) {
      toast.error("Unsupported format. Allowed: PDF, Excel (.xlsx), Word (.docx).");
      return;
    }
    if (file.size <= 0 || file.size > 25 * 1024 * 1024) {
      toast.error("Evidence file must be between 1 byte and 25 MB.");
      return;
    }

    setUploadingEvidence(true);
    try {
      const ev = await licensingActions.submitClubEvidence({
        clubId: selectedEvidenceClubId,
        requirementId: selectedReqIdForUpload,
        documentName: evidenceTitle.trim() || file.name.replace(/\.[^/.]+$/, ""),
        file,
        responseNote: evidenceNote,
        submittedBy: role.user,
        actorRole: role.name,
      });
      setEvidenceTitle("");
      setEvidenceNote("");
      if (evidenceFileRef.current) evidenceFileRef.current.value = "";
      toast.success(
        `Submitted evidence "${ev.documentName}" for requirement ${ev.requirementCode}.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit club evidence.");
    } finally {
      setUploadingEvidence(false);
    }
  };

  // Filtered Views
  const visibleOfficialDocs = useMemo(() => {
    return officialDocuments.filter((doc) => {
      if (!isCompliance && doc.status !== "Active") return false;
      if (docCategoryFilter !== "All" && doc.category !== docCategoryFilter) return false;
      if (docStatusFilter !== "All" && doc.status !== docStatusFilter) return false;
      if (dateRange.startDate && doc.uploadDate < dateRange.startDate) return false;
      if (dateRange.endDate && doc.uploadDate > dateRange.endDate) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay =
          `${doc.title} ${doc.description} ${doc.category} ${doc.currentVersion}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [officialDocuments, isCompliance, docCategoryFilter, docStatusFilter, dateRange, searchQuery]);

  const filteredRequirements = useMemo(() => {
    return requirements.filter((req) => {
      if (reqCategoryFilter !== "All" && req.category !== reqCategoryFilter) return false;
      if (reqSourceFilter !== "All" && req.sourceDocumentId !== reqSourceFilter) return false;
      if (verificationOnly && !req.requiresHumanVerification) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay =
          `${req.code} ${req.article} ${req.section} ${req.title} ${req.description} ${req.pageNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requirements, reqCategoryFilter, reqSourceFilter, verificationOnly, searchQuery]);

  const scopedClubEvidence = useMemo(() => {
    return clubEvidence.filter((ev) => {
      if (!visibleClubIds.includes(ev.clubId)) return false;
      if (!clubScoped && selectedEvidenceClubId !== "All" && ev.clubId !== selectedEvidenceClubId)
        return false;
      if (evidenceStatusFilter !== "All" && ev.status !== evidenceStatusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay =
          `${ev.documentName} ${ev.requirementCode} ${ev.clubName} ${ev.reviewerNotes || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    clubEvidence,
    visibleClubIds,
    clubScoped,
    selectedEvidenceClubId,
    evidenceStatusFilter,
    searchQuery,
  ]);

  const availableClubs = useMemo(
    () => clubs.filter((c) => visibleClubIds.includes(c.id)),
    [visibleClubIds],
  );

  const handleExportMasterRegistry = (format: "PDF" | "Excel" | "CSV") => {
    const ownClub = clubScoped ? clubs.find((c) => c.id === visibleClubIds[0]) : undefined;
    const rows = visibleOfficialDocs.map((d) => ({
      Title: d.title,
      Category: d.category,
      Status: d.status,
      Version: d.currentVersion,
      Effective_Date: d.effectiveDate || "—",
      Upload_Date: d.uploadDate,
      Linked_Requirements: requirements.filter((r) => r.sourceDocumentId === d.id).length,
    }));

    if (format === "CSV") {
      downloadCSV("FERWAFA_Official_Documents.csv", rows);
    } else if (format === "Excel") {
      downloadExcel("FERWAFA_Official_Documents.xls", rows, {
        title: ownClub
          ? `${ownClub.name} — Official Licensing Documents`
          : "FERWAFA Official Licensing Documents Registry",
        dateRange: `${dateRange.startDate} to ${dateRange.endDate}`,
        sheetName: "Official Documents",
        club: ownClub?.name || "FERWAFA Licensing",
      });
    } else {
      downloadPDFReport("FERWAFA_Official_Documents.pdf", {
        title: "FERWAFA Official Licensing Documents Registry",
        subtitle: "Authoritative Regulations, Manuals, Templates & Extracted Requirements",
        dateRange: `${dateRange.startDate} to ${dateRange.endDate}`,
        club: ownClub?.name || "All Authorized Clubs",
        clubId: ownClub?.id,
        headers: ["Title", "Category", "Status", "Version", "Effective", "Rules"],
        rows: rows.map((r) => [
          r.Title,
          r.Category,
          r.Status,
          r.Version,
          r.Effective_Date,
          r.Linked_Requirements,
        ]),
        summaryCards: [
          {
            label: "Official PDFs",
            value: String(visibleOfficialDocs.length),
            hint: "Active/Tracked",
          },
          {
            label: "Extracted Requirements",
            value: String(requirements.length),
            hint: "From PDFs",
          },
        ],
      });
    }
  };

  const docStatusBadge = (st: OfficialDocumentStatus) => {
    if (st === "Active")
      return (
        <Badge className="bg-[#176B4D]/15 text-[#176B4D] border-[#176B4D]/30 text-[10px]">
          Active
        </Badge>
      );
    if (st === "Draft")
      return (
        <Badge className="bg-[#D5A441]/15 text-[#9E731B] border-[#D5A441]/30 text-[10px]">
          Draft
        </Badge>
      );
    return (
      <Badge variant="secondary" className="text-[10px]">
        Archived
      </Badge>
    );
  };

  const evStatusBadge = (st: ClubEvidenceItem["status"]) => {
    switch (st) {
      case "Verified":
        return (
          <Badge className="bg-[#176B4D]/15 text-[#176B4D] border-[#176B4D]/30 text-[10px] gap-1">
            <CheckCircle2 className="h-3 w-3" /> Verified
          </Badge>
        );
      case "Clarification Requested":
        return (
          <Badge className="bg-destructive/15 text-destructive border-destructive/30 text-[10px] gap-1">
            <AlertCircle className="h-3 w-3" /> Clarification Requested
          </Badge>
        );
      case "Under Review":
      case "Submitted":
        return (
          <Badge className="bg-[#D5A441]/15 text-[#9E731B] border-[#D5A441]/30 text-[10px] gap-1">
            <Clock className="h-3 w-3" /> {st}
          </Badge>
        );
      default:
        return (
          <Badge variant="destructive" className="text-[10px] gap-1">
            <XCircle className="h-3 w-3" /> {st}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="FERWAFA Men's Club Licensing Regulation — Edition 2025 (Prototype)"
        title="Licensing Documents Management"
        description="Manage authoritative official licensing PDFs, trace extracted individual requirements to exact source pages, and track club-submitted supporting evidence separately."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {isCompliance && (
              <>
                <Button
                  size="sm"
                  onClick={() => setUploadOfficialOpen(true)}
                  className="bg-[#176B4D] hover:bg-[#22966B] text-white text-xs gap-1.5"
                >
                  <Upload className="h-3.5 w-3.5" /> Upload Document (PDF)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={openAddRequirementModal}
                  className="text-xs gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" /> Register Requirement
                </Button>
              </>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportMasterRegistry("PDF")}
              className="text-xs gap-1 border-destructive/30 hover:bg-destructive/10"
            >
              <FileText className="h-3.5 w-3.5 text-destructive" /> Export PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportMasterRegistry("Excel")}
              className="text-xs gap-1 border-[#176B4D]/30 hover:bg-[#176B4D]/10"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#176B4D]" /> Export Excel
            </Button>
          </div>
        }
      />

      {/* 3-Concept Architecture & RBAC Banner */}
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-[#F4F6F8] p-3 text-xs md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#176B4D] shrink-0" />
          <span>
            Role: <strong className="text-foreground">{role.name}</strong> · Scope:{" "}
            <strong className="text-[#142B45]">
              {clubScoped ? `${availableClubs[0]?.name || "Own Club"} (Own club only)` : role.scope}
            </strong>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-[#142B45]/10 px-2 py-0.5 text-[11px] font-medium text-[#142B45]">
            1. Official Regulations ({officialDocuments.length})
          </span>
          <span className="rounded bg-[#176B4D]/10 px-2 py-0.5 text-[11px] font-medium text-[#176B4D]">
            2. Licensing Requirements ({requirements.length})
          </span>
          <span className="rounded bg-[#D5A441]/20 px-2 py-0.5 text-[11px] font-medium text-[#9E731B]">
            3. Club Evidence ({scopedClubEvidence.length})
          </span>
        </div>
      </div>

      {/* Main 3-Concept Switcher Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-lg border bg-card p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("official")}
          className={cn(
            "flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors",
            activeTab === "official"
              ? "bg-[#142B45] text-white"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <BookOpen className="h-3.5 w-3.5" />
          1. Official Licensing Regulations
          <span className="opacity-80">({visibleOfficialDocs.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("requirements")}
          className={cn(
            "flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors",
            activeTab === "requirements"
              ? "bg-[#142B45] text-white"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Layers className="h-3.5 w-3.5" />
          2. Individual Licensing Requirements
          <span className="opacity-80">({filteredRequirements.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("evidence")}
          className={cn(
            "flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors",
            activeTab === "evidence"
              ? "bg-[#142B45] text-white"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <FileCheck className="h-3.5 w-3.5" />
          3. Club Financial Evidence
          <span className="opacity-80">({scopedClubEvidence.length})</span>
        </button>
        <Button asChild variant="ghost" size="sm" className="ml-auto text-xs text-[#176B4D]">
          <Link to="/licensing">Open Licensing Assessment Matrix →</Link>
        </Button>
      </div>

      {/* =====================================================================
          TAB 1: OFFICIAL LICENSING REGULATIONS (TABLE + PDF PREVIEW + VERSIONS)
         ===================================================================== */}
      {activeTab === "official" && (
        <div className="space-y-4">
          <div className="rounded-lg border bg-card p-4 shadow-xs space-y-3">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="flex items-center gap-2 md:col-span-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search official regulations by title, version, description…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-9 pl-9 pr-8 text-xs"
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
                  className="h-9 gap-1.5 px-3 text-xs font-semibold shrink-0"
                >
                  <Search className="h-3.5 w-3.5" /> Search
                </Button>
              </div>

              <Select value={docCategoryFilter} onValueChange={setDocCategoryFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Categories</SelectItem>
                  {DOC_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={docStatusFilter} onValueChange={setDocStatusFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Document Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  {isCompliance && <SelectItem value="Draft">Draft</SelectItem>}
                  {isCompliance && <SelectItem value="Archived">Archived</SelectItem>}
                </SelectContent>
              </Select>
            </div>

            <DateRangeFilter
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={setDateRange}
              onExport={handleExportMasterRegistry}
              exportLabel="Export Registry"
              title="Upload Date Window"
              description="Filter official documents by upload date."
            />
          </div>

          {visibleOfficialDocs.length === 0 ? (
            <div className="rounded-lg border border-dashed bg-card p-10 text-center space-y-2">
              <FileText className="h-9 w-9 mx-auto text-muted-foreground/50" />
              <p className="text-sm font-semibold text-foreground">
                No official licensing documents found
              </p>
              <p className="text-xs text-muted-foreground">
                Adjust your search or filters
                {isCompliance ? ", or upload a new official PDF regulation" : ""}.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border bg-card shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold min-w-[260px]">
                      Title &amp; Description
                    </th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Version</th>
                    <th className="px-4 py-3 font-semibold">Upload Date</th>
                    <th className="px-4 py-3 font-semibold">Effective Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {visibleOfficialDocs.map((doc) => {
                    const currentVer =
                      doc.versions.find((v) => v.id === doc.currentVersionId) || doc.versions[0];
                    const linkedCount = requirements.filter(
                      (r) => r.sourceDocumentId === doc.id,
                    ).length;
                    return (
                      <tr key={doc.id} className="hover:bg-muted/20 align-top">
                        <td className="px-4 py-3.5 space-y-1">
                          <div className="flex items-start gap-2">
                            <FileText className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-[#142B45] dark:text-foreground">
                                {doc.title}
                              </p>
                              <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                                {doc.description}
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setReqSourceFilter(doc.id);
                                  setActiveTab("requirements");
                                }}
                                className="mt-1 inline-flex text-[11px] font-semibold text-[#176B4D] hover:underline"
                              >
                                {linkedCount} linked requirement(s) →
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant="outline" className="text-[10px]">
                            {doc.category}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-mono font-semibold">{doc.currentVersion}</span>
                          <p className="text-[10px] text-muted-foreground">
                            {doc.versions.length} rev · {currentVer?.fileSizeLabel}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                          {doc.uploadDate}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                          {doc.effectiveDate || "Not specified"}
                        </td>
                        <td className="px-4 py-3.5">{docStatusBadge(doc.status)}</td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              onClick={() => openOfficialPdfPreview(doc)}
                              className="h-7 px-2.5 text-[11px] bg-[#142B45] hover:bg-[#1D3A59] text-white"
                            >
                              <Eye className="h-3 w-3 mr-1" /> Preview
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDownloadOfficialVersion(doc)}
                              className="h-7 px-2 text-[11px]"
                            >
                              <Download className="h-3 w-3 mr-1 text-[#176B4D]" /> PDF
                            </Button>
                            {isCompliance && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setEditDoc(doc);
                                    setEditDocTitle(doc.title);
                                    setEditDocDesc(doc.description);
                                    setEditDocCat(doc.category);
                                    setEditDocStatus(doc.status);
                                    setEditDocEffective(doc.effectiveDate || "");
                                  }}
                                  className="h-7 px-2 text-[11px]"
                                  title="Edit document metadata"
                                >
                                  <Pencil className="h-3 w-3 mr-1" /> Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setVersionDoc(doc);
                                    setVersionNumberInput("");
                                    setVersionChangelog("");
                                    setVersionEffectiveDate(doc.effectiveDate || "");
                                  }}
                                  className="h-7 px-2 text-[11px]"
                                >
                                  <History className="h-3 w-3 mr-1" /> New Version
                                </Button>
                                {doc.status !== "Archived" ? (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      setConfirmDocAction({
                                        kind: "status",
                                        doc,
                                        targetStatus: "Archived",
                                      })
                                    }
                                    className="h-7 px-2 text-[11px] text-muted-foreground hover:text-destructive"
                                  >
                                    <Archive className="h-3 w-3 mr-1" /> Archive
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      setConfirmDocAction({
                                        kind: "status",
                                        doc,
                                        targetStatus: "Active",
                                      })
                                    }
                                    className="h-7 px-2 text-[11px] text-[#176B4D]"
                                  >
                                    <Check className="h-3 w-3 mr-1" /> Activate
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setConfirmDocAction({ kind: "delete", doc })}
                                  className="h-7 px-2 text-[11px] text-destructive"
                                  title="Delete document"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 2: INDIVIDUAL LICENSING REQUIREMENTS (EXTRACTED FROM PDFS)
         ===================================================================== */}
      {activeTab === "requirements" && (
        <div className="space-y-4">
          <div className="rounded-lg border bg-card p-4 shadow-xs grid gap-3 md:grid-cols-5 items-center">
            <div className="flex items-center gap-2 md:col-span-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search article, code (F.02), title or page…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 pr-8 text-xs"
                />
              </div>
              <Button
                type="button"
                size="sm"
                className="h-9 gap-1 px-3 text-xs font-semibold shrink-0"
              >
                <Search className="h-3.5 w-3.5" /> Search
              </Button>
            </div>

            <Select value={reqCategoryFilter} onValueChange={setReqCategoryFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Official Categories</SelectItem>
                {REQ_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={reqSourceFilter} onValueChange={setReqSourceFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Source Documents</SelectItem>
                {officialDocuments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant={verificationOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setVerificationOnly((v) => !v)}
              className="h-9 text-xs gap-1.5"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-[#D5A441]" />
              Human Verification ({requirements.filter((r) => r.requiresHumanVerification).length})
            </Button>
          </div>

          <div className="space-y-3">
            {filteredRequirements.map((req) => {
              const sourceDoc = officialDocuments.find((d) => d.id === req.sourceDocumentId);
              return (
                <div key={req.id} className="rounded-lg border bg-card p-4 shadow-xs space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded bg-[#142B45] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                          {req.code}
                        </span>
                        <span className="font-semibold text-[#176B4D]">{req.article}</span>
                        <span className="text-muted-foreground">· {req.category}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {req.grade}
                        </Badge>
                        <Badge variant="secondary" className="text-[10px] font-mono">
                          {req.pageNumber}
                        </Badge>
                        {req.requiresHumanVerification && (
                          <Badge className="bg-[#D5A441]/20 text-[#9E731B] border-[#D5A441]/40 text-[10px] gap-1">
                            <AlertTriangle className="h-3 w-3" /> Requires Human Verification
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-foreground">{req.title}</h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {sourceDoc && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openOfficialPdfPreview(sourceDoc)}
                          className="h-7 px-2.5 text-[11px] gap-1"
                        >
                          <Eye className="h-3 w-3 text-[#142B45]" /> Source PDF
                        </Button>
                      )}
                      {isCompliance && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditRequirementModal(req)}
                          className="h-7 px-2 text-[11px]"
                        >
                          <Pencil className="h-3 w-3 mr-1" /> Edit
                        </Button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">{req.description}</p>

                  {req.requiresHumanVerification && req.verificationNote && (
                    <div className="rounded border border-[#D5A441]/40 bg-[#D5A441]/10 px-3 py-2 text-[11px] text-foreground flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Verification Note:</strong> {req.verificationNote}
                      </span>
                      {isCompliance && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 px-2 text-[10px]"
                          onClick={() => {
                            licensingActions.confirmHumanVerification(
                              req.id,
                              `${role.user} (${role.name})`,
                            );
                            toast.success(`${req.code} marked as verified.`);
                          }}
                        >
                          Confirm Human Verification
                        </Button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground border-t">
                    <span>
                      Source: <strong className="text-foreground">{req.sourceDocumentTitle}</strong>{" "}
                      ({req.sourceDocumentVersion} · {req.section})
                    </span>
                    {req.requiredEvidence.length > 0 && (
                      <span>Evidence: {req.requiredEvidence.join("; ")}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: CLUB FINANCIAL EVIDENCE (SEPARATE FROM OFFICIAL REGULATIONS)
         ===================================================================== */}
      {activeTab === "evidence" && (
        <div className="space-y-5">
          {canUploadEvidence && (
            <Panel
              title="Submit Supporting Club Evidence"
              badge="Club Evidence Submission"
              description="Upload PDF, Excel, or Word evidence linked to an official requirement, or answer a Compliance Officer request."
            >
              <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Club</Label>
                    <Select
                      value={
                        selectedEvidenceClubId === "All"
                          ? availableClubs[0]?.id || "kcf"
                          : selectedEvidenceClubId
                      }
                      onValueChange={setSelectedEvidenceClubId}
                      disabled={clubScoped}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableClubs.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Target Licensing Requirement</Label>
                    <Select
                      value={selectedReqIdForUpload}
                      onValueChange={setSelectedReqIdForUpload}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {requirements.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.code} ({r.article}) — {r.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Evidence Title</Label>
                    <Input
                      value={evidenceTitle}
                      onChange={(e) => setEvidenceTitle(e.target.value)}
                      placeholder="e.g. Q2 Audited Wage Proof"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">
                    Clarification / Submission Note (optional)
                  </Label>
                  <Input
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                    placeholder="Add context or clarify a missing evidence item…"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={evidenceFileRef}
                    type="file"
                    accept=".pdf,.xlsx,.xls,.docx,.doc"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleSubmitClubEvidence(f);
                    }}
                  />
                  <Button
                    type="button"
                    disabled={uploadingEvidence}
                    onClick={() => evidenceFileRef.current?.click()}
                    className="bg-[#176B4D] hover:bg-[#22966B] text-white text-xs gap-1.5"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingEvidence
                      ? "Uploading File…"
                      : "Upload Evidence File (PDF / Excel / Word)"}
                  </Button>
                </div>
              </div>
            </Panel>
          )}

          {/* Search & Filter Bar */}
          <div className="rounded-lg border bg-card p-4 shadow-xs flex flex-wrap items-center gap-3">
            {!clubScoped && (
              <Select value={selectedEvidenceClubId} onValueChange={setSelectedEvidenceClubId}>
                <SelectTrigger className="h-9 w-52 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Authorized Clubs</SelectItem>
                  {availableClubs.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search club evidence by title, requirement code, club…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 text-xs"
                />
              </div>
              <Button type="button" size="sm" className="h-9 text-xs gap-1">
                <Search className="h-3.5 w-3.5" /> Search
              </Button>
            </div>
            <Select value={evidenceStatusFilter} onValueChange={setEvidenceStatusFilter}>
              <SelectTrigger className="h-9 w-48 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Submission Statuses</SelectItem>
                <SelectItem value="Submitted">Submitted</SelectItem>
                <SelectItem value="Under Review">Under Review</SelectItem>
                <SelectItem value="Verified">Verified</SelectItem>
                <SelectItem value="Clarification Requested">Clarification Requested</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {scopedClubEvidence.length === 0 ? (
            <div className="rounded-lg border border-dashed bg-card p-10 text-center space-y-2">
              <FileCheck className="h-9 w-9 mx-auto text-muted-foreground/50" />
              <p className="text-sm font-semibold">No club evidence files match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border bg-card shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Document</th>
                    <th className="px-4 py-3 font-semibold">Requirement</th>
                    <th className="px-4 py-3 font-semibold">Club</th>
                    <th className="px-4 py-3 font-semibold">Submitted By</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {scopedClubEvidence.map((ev) => (
                    <tr key={ev.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{ev.documentName}</p>
                        {ev.reviewerNotes && (
                          <p className="text-[11px] text-muted-foreground line-clamp-1">
                            Reviewer: {ev.reviewerNotes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#142B45]">
                        {ev.requirementCode}
                      </td>
                      <td className="px-4 py-3">{ev.clubName}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {ev.submittedBy} · {ev.submittedAt}
                      </td>
                      <td className="px-4 py-3">{evStatusBadge(ev.status)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEvidencePreview(ev)}
                            className="h-7 px-2 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" /> Preview
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadEvidenceItem(ev)}
                            className="h-7 px-2 text-xs"
                          >
                            <Download className="h-3.5 w-3.5 mr-1 text-[#176B4D]" /> Download
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          DRAWER: DOCUMENT DETAILS & IN-APP PDF PREVIEW
         ===================================================================== */}
      <Sheet open={previewOpen} onOpenChange={setPreviewOpen}>
        <SheetContent side="right" className="w-full sm:max-w-2xl flex flex-col p-0">
          <SheetHeader className="border-b p-5">
            <SheetTitle className="text-base font-bold">{previewTitle}</SheetTitle>
            <SheetDescription className="text-xs">{previewSubtitle}</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-muted/20">
            {previewDoc && (
              <div className="rounded-md border bg-card p-3.5 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{previewDoc.category}</Badge>
                    {docStatusBadge(previewDoc.status)}
                    <span className="text-muted-foreground">Uploaded {previewDoc.uploadDate}</span>
                    {previewDoc.effectiveDate && (
                      <span className="text-muted-foreground">
                        · Effective {previewDoc.effectiveDate}
                      </span>
                    )}
                  </div>
                  {previewDoc.versions.length > 0 && (
                    <Select
                      value={previewVersionId || previewDoc.currentVersionId}
                      onValueChange={(vId) => openOfficialPdfPreview(previewDoc, vId)}
                    >
                      <SelectTrigger className="h-7 w-48 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {previewDoc.versions.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.versionNumber} ({v.uploadedAt})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <p className="text-muted-foreground leading-relaxed">{previewDoc.description}</p>
                <div className="border-t pt-2">
                  <p className="font-semibold text-[#142B45] mb-1">
                    Linked Extracted Requirements (
                    {requirements.filter((r) => r.sourceDocumentId === previewDoc.id).length})
                  </p>
                  <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                    {requirements
                      .filter((r) => r.sourceDocumentId === previewDoc.id)
                      .map((r) => (
                        <Badge key={r.id} variant="secondary" className="text-[10px] font-mono">
                          {r.code} ({r.article}, {r.pageNumber})
                        </Badge>
                      ))}
                  </div>
                </div>
              </div>
            )}

            <div className="h-[500px] rounded-lg border bg-card shadow-xs overflow-hidden flex flex-col">
              <div className="flex items-center justify-between border-b bg-muted/60 px-4 py-2 text-xs">
                <span className="font-semibold text-[#142B45]">RFSIS In-App PDF Viewer</span>
                <span className="text-muted-foreground">Browser Prototype Preview</span>
              </div>
              {previewPdfUrl ? (
                <iframe
                  src={previewPdfUrl}
                  title={previewTitle}
                  className="w-full flex-1 border-0"
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground">
                  PDF preview unavailable.
                </div>
              )}
            </div>
          </div>

          <div className="border-t p-4 flex items-center justify-between bg-card">
            <Button variant="outline" size="sm" onClick={() => setPreviewOpen(false)}>
              Close Preview
            </Button>
            {previewDoc && (
              <Button
                size="sm"
                className="bg-[#176B4D] hover:bg-[#22966B] text-white"
                onClick={() =>
                  handleDownloadOfficialVersion(
                    previewDoc,
                    previewDoc.versions.find((v) => v.id === previewVersionId),
                  )
                }
              >
                <Download className="mr-1.5 h-4 w-4" /> Download PDF
              </Button>
            )}
            {previewEvidence && (
              <Button
                size="sm"
                className="bg-[#176B4D] hover:bg-[#22966B] text-white"
                onClick={() => handleDownloadEvidenceItem(previewEvidence)}
              >
                <Download className="mr-1.5 h-4 w-4" /> Download Evidence
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* =====================================================================
          DIALOG: UPLOAD OFFICIAL LICENSING PDF
         ===================================================================== */}
      <Dialog open={uploadOfficialOpen} onOpenChange={setUploadOfficialOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Official Licensing Document (PDF)</DialogTitle>
            <DialogDescription>
              Upload official FERWAFA regulations, manuals, templates or circulars in PDF format
              using browser storage.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUploadOfficialPdf} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label>Official PDF File *</Label>
              <Input
                ref={officialFileRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setOfficialFile(e.target.files?.[0] || null)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Document Title *</Label>
              <Input
                value={newDocTitle}
                onChange={(e) => setNewDocTitle(e.target.value)}
                placeholder="e.g. FERWAFA Men's Club Licensing Regulation"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <Select
                  value={newDocCategory}
                  onValueChange={(v) => setNewDocCategory(v as DocumentCategory)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOC_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <Select
                  value={newDocStatus}
                  onValueChange={(v) => setNewDocStatus(v as OfficialDocumentStatus)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Version *</Label>
                <Input
                  value={newDocVersion}
                  onChange={(e) => setNewDocVersion(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Effective Date (if provided)</Label>
                <Input
                  type="date"
                  value={newDocEffectiveDate}
                  onChange={(e) => setNewDocEffectiveDate(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Description *</Label>
              <Textarea
                rows={3}
                value={newDocDesc}
                onChange={(e) => setNewDocDesc(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setUploadOfficialOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={uploadingOfficial}
                className="bg-[#176B4D] hover:bg-[#22966B] text-white"
              >
                {uploadingOfficial ? "Processing PDF…" : "Upload PDF"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* =====================================================================
          DIALOG: EDIT OFFICIAL DOCUMENT METADATA
         ===================================================================== */}
      <Dialog open={!!editDoc} onOpenChange={(o) => !o && setEditDoc(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Official Document Information</DialogTitle>
            <DialogDescription>
              Update title, category, description, effective date, or status.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEditDoc} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label>Title *</Label>
              <Input
                value={editDocTitle}
                onChange={(e) => setEditDocTitle(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <Select
                  value={editDocCat}
                  onValueChange={(v) => setEditDocCat(v as DocumentCategory)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOC_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <Select
                  value={editDocStatus}
                  onValueChange={(v) => setEditDocStatus(v as OfficialDocumentStatus)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Effective Date</Label>
              <Input
                type="date"
                value={editDocEffective}
                onChange={(e) => setEditDocEffective(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Description *</Label>
              <Textarea
                rows={3}
                value={editDocDesc}
                onChange={(e) => setEditDocDesc(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditDoc(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#142B45] text-white">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* =====================================================================
          DIALOG: UPLOAD NEW DOCUMENT VERSION
         ===================================================================== */}
      <Dialog open={!!versionDoc} onOpenChange={(o) => !o && setVersionDoc(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload New Document Version</DialogTitle>
            <DialogDescription>
              Add a revised PDF version to <strong>{versionDoc?.title}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUploadNewVersion} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label>New PDF File *</Label>
              <Input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setVersionFile(e.target.files?.[0] || null)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Version Number *</Label>
                <Input
                  value={versionNumberInput}
                  onChange={(e) => setVersionNumberInput(e.target.value)}
                  placeholder="e.g. Edition 2025 Rev 2"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Effective Date</Label>
                <Input
                  type="date"
                  value={versionEffectiveDate}
                  onChange={(e) => setVersionEffectiveDate(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Version Notes *</Label>
              <Textarea
                rows={2}
                value={versionChangelog}
                onChange={(e) => setVersionChangelog(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setVersionDoc(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={uploadingVersion} className="bg-[#142B45] text-white">
                {uploadingVersion ? "Uploading…" : "Save Version"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* =====================================================================
          DIALOG: REGISTER / EDIT REQUIREMENT FROM OFFICIAL PDF
         ===================================================================== */}
      <Dialog open={reqModalOpen} onOpenChange={setReqModalOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingReq
                ? `Edit Requirement ${editingReq.code}`
                : "Register Licensing Requirement"}
            </DialogTitle>
            <DialogDescription>
              Preserve original regulatory terminology and link to the exact source PDF, section,
              and page number.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveRequirement} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label>Source Official Document *</Label>
              <Select
                value={reqSourceDocId}
                onValueChange={setReqSourceDocId}
                disabled={!!editingReq}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {officialDocuments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.title} ({d.currentVersion})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Code *</Label>
                <Input
                  value={reqCode}
                  onChange={(e) => setReqCode(e.target.value)}
                  placeholder="e.g. F.09"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Article / Clause *</Label>
                <Input
                  value={reqArticle}
                  onChange={(e) => setReqArticle(e.target.value)}
                  placeholder="e.g. Art. 17.5"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>PDF / Doc Page *</Label>
                <Input
                  value={reqPage}
                  onChange={(e) => setReqPage(e.target.value)}
                  placeholder="e.g. Doc p.34 (PDF p.33)"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Official Category *</Label>
                <Select value={reqCat} onValueChange={(v) => setReqCat(v as RequirementCategory)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REQ_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Grade</Label>
                <Select value={reqGrade} onValueChange={(v) => setReqGrade(v as RequirementGrade)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mandatory">Mandatory</SelectItem>
                    <SelectItem value="Encouraged">Encouraged</SelectItem>
                    <SelectItem value="Best practice">Best practice</SelectItem>
                    <SelectItem value="Informational">Informational</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Section Heading</Label>
              <Input value={reqSection} onChange={(e) => setReqSection(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Requirement Title (Original Terminology) *</Label>
              <Input value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <Label>Official Description *</Label>
              <Textarea
                rows={3}
                value={reqDesc}
                onChange={(e) => setReqDesc(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Required Evidence Items (comma-separated)</Label>
              <Input
                value={reqEvidenceItems}
                onChange={(e) => setReqEvidenceItems(e.target.value)}
              />
            </div>
            <div className="rounded-md border p-3 space-y-2 bg-muted/30">
              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={reqNeedsVerify}
                  onChange={(e) => setReqNeedsVerify(e.target.checked)}
                />
                Mark as requiring human verification
              </label>
              {reqNeedsVerify && (
                <Input
                  value={reqVerifyNote}
                  onChange={(e) => setReqVerifyNote(e.target.value)}
                  placeholder="Clarify ambiguity or missing text in source PDF…"
                />
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setReqModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#176B4D] hover:bg-[#22966B] text-white">
                {editingReq ? "Save Requirement" : "Register Requirement"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* =====================================================================
          CONFIRMATION DIALOG: ARCHIVE / DELETE OFFICIAL DOCUMENT
         ===================================================================== */}
      <AlertDialog open={!!confirmDocAction} onOpenChange={(o) => !o && setConfirmDocAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDocAction?.kind === "delete"
                ? "Confirm Document Deletion"
                : `Confirm Status Change to ${confirmDocAction?.targetStatus}`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDocAction?.kind === "delete"
                ? `Are you sure you want to delete "${confirmDocAction.doc.title}"? Documents linked to extracted licensing requirements cannot be deleted until unlinked.`
                : `Change status of "${confirmDocAction?.doc.title}" to ${confirmDocAction?.targetStatus}?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmedDocAction}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
