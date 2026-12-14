import { useSyncExternalStore } from "react";
import { clubById } from "./mock-data";
import {
  INITIAL_LICENSING_REQUIREMENTS,
  INITIAL_OFFICIAL_DOCUMENTS,
  type AssessmentStatus,
  type DocumentCategory,
  type EvidenceStatus,
  type LicensingRequirement,
  type OfficialDocumentStatus,
  type OfficialDocumentVersion,
  type OfficialRegulationDocument,
  type RequirementCategory,
  type RequirementGrade,
} from "./ferwafa-2025-requirements";

export interface ClubEvidenceItem {
  id: string;
  clubId: string;
  clubName: string;
  requirementId: string;
  requirementCode: string;
  documentName: string;
  fileName: string;
  fileType: "PDF" | "XLSX" | "DOCX";
  fileSizeLabel: string;
  fileDataUrl?: string;
  status: EvidenceStatus;
  submittedBy: string;
  submittedAt: string;
  clubResponseNote?: string;
  reviewerNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface RequirementAssessmentRecord {
  id: string;
  clubId: string;
  requirementId: string;
  status: AssessmentStatus;
  findingNotes: string;
  assessedBy: string;
  assessedRole: string;
  assessedAt: string;
}

export interface AssessmentHistoryRecord {
  id: string;
  clubId: string;
  requirementId: string;
  requirementCode: string;
  previousStatus: string;
  newStatus: string;
  actionType:
    | "Assessment Finding"
    | "Evidence Submitted"
    | "Clarification Requested"
    | "Clarification Responded"
    | "Human Verification Confirmed";
  notes: string;
  actorName: string;
  actorRole: string;
  occurredAt: string;
}

const STORAGE_KEYS = {
  docs: "rfsis-proto-official-docs-v1",
  reqs: "rfsis-proto-requirements-v1",
  evidence: "rfsis-proto-club-evidence-v1",
  assessments: "rfsis-proto-assessments-v1",
  history: "rfsis-proto-assessment-history-v1",
} as const;

const INITIAL_CLUB_EVIDENCE: ClubEvidenceItem[] = [
  {
    id: "ev-kcf-f02",
    clubId: "kcf",
    clubName: "Kigali City FC",
    requirementId: "req-f-02",
    requirementCode: "F.02",
    documentName: "Audited Annual Financial Statements FY 2024/25",
    fileName: "KCF_Audited_Financials_FY24_25.pdf",
    fileType: "PDF",
    fileSizeLabel: "3.2 MB",
    status: "Verified",
    submittedBy: "Aline Uwase",
    submittedAt: "2026-10-14",
    reviewerNotes: "IFAC-compliant independent auditor opinion verified under Art. 17.2.",
    reviewedBy: "Patrick Habimana",
    reviewedAt: "2026-10-20",
  },
  {
    id: "ev-kcf-f03",
    clubId: "kcf",
    clubName: "Kigali City FC",
    requirementId: "req-f-03",
    requirementCode: "F.03",
    documentName: "Approved Annual Budget 2025/26 (AGM Signed)",
    fileName: "KCF_Annual_Budget_2025_26.pdf",
    fileType: "PDF",
    fileSizeLabel: "1.4 MB",
    status: "Under Review",
    submittedBy: "Aline Uwase",
    submittedAt: "2026-10-21",
    reviewerNotes: "Checking revenue projections against Art. 17.3 income breakdown.",
  },
  {
    id: "ev-kcf-f05",
    clubId: "kcf",
    clubName: "Kigali City FC",
    requirementId: "req-f-05",
    requirementCode: "F.05",
    documentName: "No Overdue Payables (Employees) Declaration & Payroll",
    fileName: "KCF_Payroll_Declaration_Q2.pdf",
    fileType: "PDF",
    fileSizeLabel: "890 KB",
    status: "Clarification Requested",
    submittedBy: "Aline Uwase",
    submittedAt: "2026-10-24",
    reviewerNotes: "Please attach Q2 bank transfer proofs confirming employee salary clearance.",
    reviewedBy: "Patrick Habimana",
    reviewedAt: "2026-10-28",
  },
  {
    id: "ev-kcf-i01",
    clubId: "kcf",
    clubName: "Kigali City FC",
    requirementId: "req-i-01",
    requirementCode: "I.01",
    documentName: "Kigali Pelé Stadium Usage Agreement 2025/26",
    fileName: "KCF_Stadium_Usage_Agreement.pdf",
    fileType: "PDF",
    fileSizeLabel: "1.9 MB",
    status: "Verified",
    submittedBy: "Aline Uwase",
    submittedAt: "2026-10-12",
    reviewerNotes: "Minimum one-season agreement verified under Art. 14.1.",
    reviewedBy: "Patrick Habimana",
    reviewedAt: "2026-10-18",
  },
  {
    id: "ev-apr-f02",
    clubId: "apr",
    clubName: "APR FC",
    requirementId: "req-f-02",
    requirementCode: "F.02",
    documentName: "APR FC Audited Balance Sheet & Cash Flow Statement",
    fileName: "APR_Audited_Statements_FY25.pdf",
    fileType: "PDF",
    fileSizeLabel: "4.1 MB",
    status: "Verified",
    submittedBy: "Club Secretariat",
    submittedAt: "2026-10-18",
    reviewerNotes: "Verified by independent auditor.",
    reviewedBy: "Patrick Habimana",
    reviewedAt: "2026-10-22",
  },
  {
    id: "ev-ray-f05",
    clubId: "ray",
    clubName: "Rayon Sports FC",
    requirementId: "req-f-05",
    requirementCode: "F.05",
    documentName: "Employee Payables Declaration & Settlement Schedule",
    fileName: "Rayon_Payables_Declaration.pdf",
    fileType: "PDF",
    fileSizeLabel: "1.6 MB",
    status: "Under Review",
    submittedBy: "Club Secretariat",
    submittedAt: "2026-10-25",
    reviewerNotes: "Human review in progress: payroll arrears verification against Art. 17.5.",
  },
];

const INITIAL_ASSESSMENTS: RequirementAssessmentRecord[] = [
  {
    id: "asmt-kcf-f02",
    clubId: "kcf",
    requirementId: "req-f-02",
    status: "Met",
    findingNotes: "Audited financial statements and IFAC auditor opinion verified under Art. 17.2.",
    assessedBy: "Patrick Habimana",
    assessedRole: "Licensing / Compliance Officer",
    assessedAt: "2026-10-20 14:30",
  },
  {
    id: "asmt-kcf-f05",
    clubId: "kcf",
    requirementId: "req-f-05",
    status: "Needs Review",
    findingNotes: "Clarification requested regarding Q2 salary transfer vouchers.",
    assessedBy: "Patrick Habimana",
    assessedRole: "Licensing / Compliance Officer",
    assessedAt: "2026-10-28 09:15",
  },
  {
    id: "asmt-kcf-i01",
    clubId: "kcf",
    requirementId: "req-i-01",
    status: "Met",
    findingNotes: "One-season stadium usage agreement meets Art. 14.1.",
    assessedBy: "Patrick Habimana",
    assessedRole: "Licensing / Compliance Officer",
    assessedAt: "2026-10-18 11:00",
  },
  {
    id: "asmt-apr-f02",
    clubId: "apr",
    requirementId: "req-f-02",
    status: "Met",
    findingNotes: "Audited statements verified.",
    assessedBy: "Patrick Habimana",
    assessedRole: "Licensing / Compliance Officer",
    assessedAt: "2026-10-22 16:00",
  },
  {
    id: "asmt-ray-f05",
    clubId: "ray",
    requirementId: "req-f-05",
    status: "Needs Review",
    findingNotes: "Pending Compliance Officer review of former player salary arrears.",
    assessedBy: "Patrick Habimana",
    assessedRole: "Licensing / Compliance Officer",
    assessedAt: "2026-10-25 13:40",
  },
];

const INITIAL_HISTORY: AssessmentHistoryRecord[] = [
  {
    id: "hist-kcf-1",
    clubId: "kcf",
    requirementId: "req-f-05",
    requirementCode: "F.05",
    previousStatus: "Under Review",
    newStatus: "Needs Review",
    actionType: "Clarification Requested",
    notes: "Compliance Officer requested Q2 payroll bank transfer receipts.",
    actorName: "Patrick Habimana",
    actorRole: "Licensing / Compliance Officer",
    occurredAt: "2026-10-28 09:15",
  },
  {
    id: "hist-kcf-2",
    clubId: "kcf",
    requirementId: "req-f-02",
    requirementCode: "F.02",
    previousStatus: "Under Review",
    newStatus: "Met",
    actionType: "Assessment Finding",
    notes: "Audited annual statements (FY 2024/25) verified compliant with Art. 17.2.",
    actorName: "Patrick Habimana",
    actorRole: "Licensing / Compliance Officer",
    occurredAt: "2026-10-20 14:30",
  },
  {
    id: "hist-kcf-3",
    clubId: "kcf",
    requirementId: "req-f-02",
    requirementCode: "F.02",
    previousStatus: "Not Assessed",
    newStatus: "Submitted",
    actionType: "Evidence Submitted",
    notes: "Uploaded KCF_Audited_Financials_FY24_25.pdf.",
    actorName: "Aline Uwase",
    actorRole: "Club Finance Officer",
    occurredAt: "2026-10-14 10:12",
  },
];

interface LicensingSnapshot {
  officialDocuments: OfficialRegulationDocument[];
  requirements: LicensingRequirement[];
  clubEvidence: ClubEvidenceItem[];
  assessments: RequirementAssessmentRecord[];
  history: AssessmentHistoryRecord[];
}

const SERVER_SNAPSHOT: LicensingSnapshot = {
  officialDocuments: INITIAL_OFFICIAL_DOCUMENTS,
  requirements: INITIAL_LICENSING_REQUIREMENTS,
  clubEvidence: INITIAL_CLUB_EVIDENCE,
  assessments: INITIAL_ASSESSMENTS,
  history: INITIAL_HISTORY,
};

function readFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined" || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Graceful fallback if PDF base64 exceeds localStorage quota — keep in runtime state
  }
}

let snapshot: LicensingSnapshot = SERVER_SNAPSHOT;
let hydrated = false;

function ensureHydrated() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  snapshot = {
    officialDocuments: readFromStorage(STORAGE_KEYS.docs, INITIAL_OFFICIAL_DOCUMENTS),
    requirements: readFromStorage(STORAGE_KEYS.reqs, INITIAL_LICENSING_REQUIREMENTS),
    clubEvidence: readFromStorage(STORAGE_KEYS.evidence, INITIAL_CLUB_EVIDENCE),
    assessments: readFromStorage(STORAGE_KEYS.assessments, INITIAL_ASSESSMENTS),
    history: readFromStorage(STORAGE_KEYS.history, INITIAL_HISTORY),
  };
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  ensureHydrated();
  listeners.add(l);
  return () => listeners.delete(l);
};

function persistAll(next: LicensingSnapshot) {
  snapshot = next;
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.docs, JSON.stringify(next.officialDocuments));
    } catch {
      // If a large PDF DataURL exceeds localStorage quota, persist metadata cleanly while keeping DataURL in memory
      const slimDocs = next.officialDocuments.map((d) => ({
        ...d,
        versions: d.versions.map(({ fileDataUrl: _omit, ...rest }) => rest),
      }));
      writeToStorage(STORAGE_KEYS.docs, slimDocs);
    }
    writeToStorage(STORAGE_KEYS.reqs, next.requirements);
    try {
      window.localStorage.setItem(STORAGE_KEYS.evidence, JSON.stringify(next.clubEvidence));
    } catch {
      const slimEv = next.clubEvidence.map(({ fileDataUrl: _omit, ...rest }) => rest);
      writeToStorage(STORAGE_KEYS.evidence, slimEv);
    }
    writeToStorage(STORAGE_KEYS.assessments, next.assessments);
    writeToStorage(STORAGE_KEYS.history, next.history);
  }
  emit();
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read selected file."));
    reader.readAsDataURL(file);
  });
}

function formatBytesLabel(size: number): string {
  if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

export const licensingActions = {
  // 1. Official Documents Actions
  async uploadOfficialDocument(params: {
    file: File;
    title: string;
    description: string;
    category: DocumentCategory;
    status: OfficialDocumentStatus;
    versionNumber: string;
    effectiveDate?: string;
    changelog?: string;
    uploadedBy: string;
  }): Promise<OfficialRegulationDocument> {
    ensureHydrated();
    const dataUrl = await readFileAsDataUrl(params.file);
    const nowDate = new Date().toISOString().slice(0, 10);
    const docId = `doc-${Date.now().toString(36)}`;
    const verId = `ver-${Date.now().toString(36)}`;

    const version: OfficialDocumentVersion = {
      id: verId,
      versionNumber: params.versionNumber.trim() || "v1.0",
      fileName: params.file.name,
      fileSizeLabel: formatBytesLabel(params.file.size),
      uploadedAt: nowDate,
      uploadedBy: params.uploadedBy,
      changelog: params.changelog?.trim() || "Uploaded official regulatory PDF.",
      fileDataUrl: dataUrl,
    };

    const doc: OfficialRegulationDocument = {
      id: docId,
      title: params.title.trim(),
      description: params.description.trim(),
      category: params.category,
      status: params.status,
      currentVersion: version.versionNumber,
      currentVersionId: verId,
      uploadDate: nowDate,
      effectiveDate: params.effectiveDate?.trim() || undefined,
      uploadedBy: params.uploadedBy,
      versions: [version],
    };

    persistAll({
      ...snapshot,
      officialDocuments: [doc, ...snapshot.officialDocuments],
    });
    return doc;
  },

  updateOfficialDocumentMeta(
    docId: string,
    patch: Partial<
      Pick<
        OfficialRegulationDocument,
        "title" | "description" | "category" | "status" | "effectiveDate"
      >
    >,
  ) {
    ensureHydrated();
    const updatedDocs = snapshot.officialDocuments.map((d) =>
      d.id === docId
        ? {
            ...d,
            ...patch,
          }
        : d,
    );
    const edited = updatedDocs.find((d) => d.id === docId);
    const updatedReqs = edited
      ? snapshot.requirements.map((r) =>
          r.sourceDocumentId === docId ? { ...r, sourceDocumentTitle: edited.title } : r,
        )
      : snapshot.requirements;

    persistAll({
      ...snapshot,
      officialDocuments: updatedDocs,
      requirements: updatedReqs,
    });
  },

  async addOfficialDocumentVersion(params: {
    docId: string;
    file: File;
    versionNumber: string;
    changelog: string;
    effectiveDate?: string;
    uploadedBy: string;
  }) {
    ensureHydrated();
    const dataUrl = await readFileAsDataUrl(params.file);
    const nowDate = new Date().toISOString().slice(0, 10);
    const verId = `ver-${Date.now().toString(36)}`;

    const newVer: OfficialDocumentVersion = {
      id: verId,
      versionNumber: params.versionNumber.trim(),
      fileName: params.file.name,
      fileSizeLabel: formatBytesLabel(params.file.size),
      uploadedAt: nowDate,
      uploadedBy: params.uploadedBy,
      changelog: params.changelog.trim() || "Updated document revision",
      fileDataUrl: dataUrl,
    };

    const updatedDocs = snapshot.officialDocuments.map((d) =>
      d.id === params.docId
        ? {
            ...d,
            currentVersion: newVer.versionNumber,
            currentVersionId: verId,
            effectiveDate: params.effectiveDate?.trim() || d.effectiveDate,
            versions: [newVer, ...d.versions],
          }
        : d,
    );

    const updatedReqs = snapshot.requirements.map((r) =>
      r.sourceDocumentId === params.docId
        ? { ...r, sourceDocumentVersion: newVer.versionNumber }
        : r,
    );

    persistAll({
      ...snapshot,
      officialDocuments: updatedDocs,
      requirements: updatedReqs,
    });
  },

  deleteOfficialDocument(docId: string): { ok: boolean; error?: string } {
    ensureHydrated();
    const linked = snapshot.requirements.some((r) => r.sourceDocumentId === docId);
    if (linked) {
      return {
        ok: false,
        error:
          "Cannot delete this document because licensing requirements link to it. Archive it instead to preserve traceability.",
      };
    }
    persistAll({
      ...snapshot,
      officialDocuments: snapshot.officialDocuments.filter((d) => d.id !== docId),
    });
    return { ok: true };
  },

  // 2. Licensing Requirements Actions
  addRequirement(input: {
    code: string;
    article: string;
    section: string;
    pageNumber: string;
    category: RequirementCategory;
    title: string;
    description: string;
    grade: RequirementGrade;
    requiredEvidence: string[];
    sourceDocumentId: string;
    requiresHumanVerification: boolean;
    verificationNote?: string;
  }): LicensingRequirement {
    ensureHydrated();
    const sourceDoc = snapshot.officialDocuments.find((d) => d.id === input.sourceDocumentId);
    const req: LicensingRequirement = {
      id: `req-${Date.now().toString(36)}`,
      code: input.code.trim(),
      article: input.article.trim(),
      section: input.section.trim(),
      pageNumber: input.pageNumber.trim(),
      category: input.category,
      title: input.title.trim(),
      description: input.description.trim(),
      grade: input.grade,
      requiredEvidence: input.requiredEvidence,
      sourceDocumentId: input.sourceDocumentId,
      sourceDocumentTitle: sourceDoc?.title || "Official Licensing Document",
      sourceDocumentVersion: sourceDoc?.currentVersion || "v1.0",
      requiresHumanVerification: input.requiresHumanVerification,
      verificationNote: input.verificationNote?.trim() || undefined,
    };
    persistAll({
      ...snapshot,
      requirements: [req, ...snapshot.requirements],
    });
    return req;
  },

  updateRequirement(
    id: string,
    patch: Partial<
      Pick<
        LicensingRequirement,
        | "code"
        | "article"
        | "section"
        | "pageNumber"
        | "category"
        | "title"
        | "description"
        | "grade"
        | "requiredEvidence"
        | "requiresHumanVerification"
        | "verificationNote"
        | "verifiedBy"
        | "verifiedAt"
      >
    >,
  ) {
    ensureHydrated();
    persistAll({
      ...snapshot,
      requirements: snapshot.requirements.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  },

  confirmHumanVerification(id: string, verifierName: string) {
    ensureHydrated();
    const nowDate = new Date().toISOString().slice(0, 10);
    persistAll({
      ...snapshot,
      requirements: snapshot.requirements.map((r) =>
        r.id === id
          ? {
              ...r,
              requiresHumanVerification: false,
              verifiedBy: verifierName,
              verifiedAt: nowDate,
            }
          : r,
      ),
    });
  },

  deleteRequirement(id: string) {
    ensureHydrated();
    persistAll({
      ...snapshot,
      requirements: snapshot.requirements.filter((r) => r.id !== id),
    });
  },

  // 3. Club Financial Evidence & Assessment Actions
  async submitClubEvidence(params: {
    clubId: string;
    requirementId: string;
    documentName: string;
    file?: File;
    responseNote?: string;
    submittedBy: string;
    actorRole: string;
  }): Promise<ClubEvidenceItem> {
    ensureHydrated();
    const req = snapshot.requirements.find((r) => r.id === params.requirementId);
    const club = clubById(params.clubId);
    const nowDate = new Date().toISOString().slice(0, 10);
    const nowStamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    let fileDataUrl: string | undefined;
    let fileName = `Clarification_Response_${req?.code || "REQ"}.pdf`;
    let fileSizeLabel = "12 KB";
    let fileType: ClubEvidenceItem["fileType"] = "PDF";

    if (params.file) {
      fileDataUrl = await readFileAsDataUrl(params.file);
      fileName = params.file.name;
      fileSizeLabel = formatBytesLabel(params.file.size);
      const lower = fileName.toLowerCase();
      fileType =
        lower.endsWith(".xlsx") || lower.endsWith(".xls")
          ? "XLSX"
          : lower.endsWith(".docx") || lower.endsWith(".doc")
            ? "DOCX"
            : "PDF";
    }

    const ev: ClubEvidenceItem = {
      id: `ev-${Date.now().toString(36)}`,
      clubId: params.clubId,
      clubName: club.name,
      requirementId: params.requirementId,
      requirementCode: req?.code || "REQ",
      documentName: params.documentName.trim() || fileName,
      fileName,
      fileType,
      fileSizeLabel,
      fileDataUrl,
      status: "Submitted",
      submittedBy: params.submittedBy,
      submittedAt: nowDate,
      clubResponseNote: params.responseNote?.trim() || undefined,
    };

    const currentAsmt = snapshot.assessments.find(
      (a) => a.clubId === params.clubId && a.requirementId === params.requirementId,
    );

    const hist: AssessmentHistoryRecord = {
      id: `hist-${Date.now().toString(36)}`,
      clubId: params.clubId,
      requirementId: params.requirementId,
      requirementCode: req?.code || "REQ",
      previousStatus: currentAsmt?.status || "Not Assessed",
      newStatus: currentAsmt?.status || "Needs Review",
      actionType: params.responseNote?.trim() ? "Clarification Responded" : "Evidence Submitted",
      notes: `${ev.documentName}${params.responseNote?.trim() ? ` — ${params.responseNote.trim()}` : ""}`,
      actorName: params.submittedBy,
      actorRole: params.actorRole,
      occurredAt: nowStamp,
    };

    persistAll({
      ...snapshot,
      clubEvidence: [ev, ...snapshot.clubEvidence],
      history: [hist, ...snapshot.history],
    });
    return ev;
  },

  recordAssessmentFinding(params: {
    clubId: string;
    requirementId: string;
    status: AssessmentStatus;
    findingNotes: string;
    requestClarification?: boolean;
    evidenceId?: string;
    actorName: string;
    actorRole: string;
  }) {
    ensureHydrated();
    const req = snapshot.requirements.find((r) => r.id === params.requirementId);
    const nowStamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    const existing = snapshot.assessments.find(
      (a) => a.clubId === params.clubId && a.requirementId === params.requirementId,
    );

    const nextAsmt: RequirementAssessmentRecord = {
      id: existing?.id || `asmt-${params.clubId}-${params.requirementId}`,
      clubId: params.clubId,
      requirementId: params.requirementId,
      status: params.status,
      findingNotes: params.findingNotes.trim(),
      assessedBy: params.actorName,
      assessedRole: params.actorRole,
      assessedAt: nowStamp,
    };

    const nextAssessments = existing
      ? snapshot.assessments.map((a) =>
          a.clubId === params.clubId && a.requirementId === params.requirementId ? nextAsmt : a,
        )
      : [nextAsmt, ...snapshot.assessments];

    const nextEvidence = params.evidenceId
      ? snapshot.clubEvidence.map((e) =>
          e.id === params.evidenceId
            ? {
                ...e,
                status: (params.requestClarification
                  ? "Clarification Requested"
                  : params.status === "Met"
                    ? "Verified"
                    : "Under Review") as EvidenceStatus,
                reviewerNotes: params.findingNotes.trim(),
                reviewedBy: params.actorName,
                reviewedAt: nowStamp.slice(0, 10),
              }
            : e,
        )
      : snapshot.clubEvidence;

    const hist: AssessmentHistoryRecord = {
      id: `hist-${Date.now().toString(36)}`,
      clubId: params.clubId,
      requirementId: params.requirementId,
      requirementCode: req?.code || "REQ",
      previousStatus: existing?.status || "Not Assessed",
      newStatus: params.status,
      actionType: params.requestClarification ? "Clarification Requested" : "Assessment Finding",
      notes: params.findingNotes.trim(),
      actorName: params.actorName,
      actorRole: params.actorRole,
      occurredAt: nowStamp,
    };

    persistAll({
      ...snapshot,
      assessments: nextAssessments,
      clubEvidence: nextEvidence,
      history: [hist, ...snapshot.history],
    });
  },
};

export function useLicensingStore(): LicensingSnapshot {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_SNAPSHOT,
  );
}
