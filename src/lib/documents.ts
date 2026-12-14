/**
 * RFSIS Licensing Document Centre
 * Centralised metadata and management for official federation regulations and club licensing evidence.
 */

export type DocumentCriterion = "Sporting" | "Infrastructure" | "Personnel" | "Legal" | "Financial";
export type DocumentStatus = "Compliant" | "Under Review" | "Missing" | "Expired";
export type FileFormat = "PDF" | "XLSX" | "DOCX";

export interface OfficialDocument {
  id: string;
  title: string;
  description: string;
  version: string;
  publicationDate: string;
  fileType: FileFormat;
  fileSize: string;
  fileUrl: string;
  isPlaceholder: boolean;
  category: "Regulations" | "Manuals" | "Templates" | "Guidelines" | "Declarations";
}

export interface ClubDocument {
  id: string;
  documentName: string;
  criterion: DocumentCriterion;
  clubId: string;
  clubName: string;
  submissionDate: string;
  status: DocumentStatus;
  fileType: FileFormat;
  fileSize: string;
  fileUrl: string;
  reviewerNotes?: string;
  isPlaceholder: boolean;
}

export const OFFICIAL_DOCUMENTS: OfficialDocument[] = [
  {
    id: "off-01",
    title: "FERWAFA Men's Club Licensing Regulations 2025",
    description: "Official binding regulatory framework governing Premier League club licensing criteria, First Instance Body procedures, and sanctions.",
    version: "Edition 2025 v2.1",
    publicationDate: "2025-01-15",
    fileType: "PDF",
    fileSize: "2.4 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    isPlaceholder: true,
    category: "Regulations",
  },
  {
    id: "off-02",
    title: "Club Licensing Manual & Operational Guide",
    description: "Comprehensive procedural guidelines for Club Licensing Officers, detailing submission portals, timelines, and verification standards.",
    version: "2025/26 Cycle",
    publicationDate: "2025-02-01",
    fileType: "PDF",
    fileSize: "1.8 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    isPlaceholder: true,
    category: "Manuals",
  },
  {
    id: "off-03",
    title: "Licensing Application Forms (F.01 – F.08)",
    description: "Standard statutory application package covering statutory club disclosures, stadium lease guarantees, and executive attestations.",
    version: "v2025.A",
    publicationDate: "2025-02-10",
    fileType: "PDF",
    fileSize: "950 KB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    isPlaceholder: true,
    category: "Templates",
  },
  {
    id: "off-04",
    title: "Financial Reporting Templates (Excel Workbook)",
    description: "Official FERWAFA chart of accounts, quarterly P&L templates, wage bill tracking sheet, and debt ageing declaration matrices.",
    version: "v4.0.2 (2025/26)",
    publicationDate: "2025-01-20",
    fileType: "XLSX",
    fileSize: "420 KB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    isPlaceholder: true,
    category: "Templates",
  },
  {
    id: "off-05",
    title: "Statutory Declaration Forms & No Overdue Payables",
    description: "Sworn legal declaration certifying zero overdue payables toward players, staff, tax authorities, and other football clubs.",
    version: "Form D-2025",
    publicationDate: "2025-01-25",
    fileType: "PDF",
    fileSize: "680 KB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    isPlaceholder: true,
    category: "Declarations",
  },
  {
    id: "off-06",
    title: "Licensing Compliance & Sanction Guidelines",
    description: "Clarification notes on point deductions, transfer bans, financial fair play ratios, and grace period administration.",
    version: "Rev 2025",
    publicationDate: "2025-02-05",
    fileType: "PDF",
    fileSize: "1.2 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    isPlaceholder: true,
    category: "Guidelines",
  },
];

export const INITIAL_CLUB_DOCUMENTS: ClubDocument[] = [
  // Kigali City FC (kcf) - default club for club-scoped users
  {
    id: "cd-kcf-01",
    documentName: "Audited Annual Financial Statements FY24/25",
    criterion: "Financial",
    clubId: "kcf",
    clubName: "Kigali City FC",
    submissionDate: "2025-10-14",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "3.8 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Approved by independent statutory auditor. Unqualified opinion.",
    isPlaceholder: true,
  },
  {
    id: "cd-kcf-02",
    documentName: "Kigali Pelé Stadium Use Agreement & Safety Certificate",
    criterion: "Infrastructure",
    clubId: "kcf",
    clubName: "Kigali City FC",
    submissionDate: "2025-10-20",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "1.9 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Valid through June 2026. Capacity certificate verified.",
    isPlaceholder: true,
  },
  {
    id: "cd-kcf-03",
    documentName: "Head Coach CAF A Licence & Medical Officer Contracts",
    criterion: "Personnel",
    clubId: "kcf",
    clubName: "Kigali City FC",
    submissionDate: "2025-10-28",
    status: "Under Review",
    fileType: "PDF",
    fileSize: "2.1 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Coach licence verified; waiting for assistant physiotherapist CPR certification.",
    isPlaceholder: true,
  },
  {
    id: "cd-kcf-04",
    documentName: "Youth Academy Structure & Child Protection Policy",
    criterion: "Sporting",
    clubId: "kcf",
    clubName: "Kigali City FC",
    submissionDate: "2025-09-15",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "1.4 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "U-17 and U-15 programmes meet minimum FERWAFA quotas.",
    isPlaceholder: true,
  },
  {
    id: "cd-kcf-05",
    documentName: "RDB Company Registry & Club Statutes",
    criterion: "Legal",
    clubId: "kcf",
    clubName: "Kigali City FC",
    submissionDate: "2025-08-30",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "1.1 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Certificate of Domestic Company Registration verified with RDB.",
    isPlaceholder: true,
  },
  {
    id: "cd-kcf-06",
    documentName: "Quarterly Player Wage Declaration & Tax Clearance (Q2)",
    criterion: "Financial",
    clubId: "kcf",
    clubName: "Kigali City FC",
    submissionDate: "2025-11-02",
    status: "Under Review",
    fileType: "PDF",
    fileSize: "850 KB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Currently cross-referencing bank payment slips with RRA withholding clearance.",
    isPlaceholder: true,
  },

  // APR FC (apr)
  {
    id: "cd-apr-01",
    documentName: "Audited Financial Balance Sheet & Cash Flow FY25",
    criterion: "Financial",
    clubId: "apr",
    clubName: "APR FC",
    submissionDate: "2025-10-18",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "4.2 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Full solvency declared and backed by institutional guarantees.",
    isPlaceholder: true,
  },
  {
    id: "cd-apr-02",
    documentName: "Huye Stadium / Kigali Stadium Tenancy Agreements",
    criterion: "Infrastructure",
    clubId: "apr",
    clubName: "APR FC",
    submissionDate: "2025-09-12",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "2.6 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Meets CAF Category 3 standards for continental competitions.",
    isPlaceholder: true,
  },
  {
    id: "cd-apr-03",
    documentName: "Academy Medical Screening & Youth Development Blueprint",
    criterion: "Sporting",
    clubId: "apr",
    clubName: "APR FC",
    submissionDate: "2025-10-05",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "3.1 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Exemplary youth investment pipeline.",
    isPlaceholder: true,
  },

  // Rayon Sports FC (ray)
  {
    id: "cd-ray-01",
    documentName: "Audited Financial Statements & Tax Settlement Plan",
    criterion: "Financial",
    clubId: "ray",
    clubName: "Rayon Sports FC",
    submissionDate: "2025-10-25",
    status: "Under Review",
    fileType: "PDF",
    fileSize: "3.4 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Debt restructuring schedule with commercial banks under committee review.",
    isPlaceholder: true,
  },
  {
    id: "cd-ray-02",
    documentName: "Technical Staff Registration & Coaching Badges",
    criterion: "Personnel",
    clubId: "ray",
    clubName: "Rayon Sports FC",
    submissionDate: "2025-09-22",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "1.7 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Head coach CAF Pro badge on file.",
    isPlaceholder: true,
  },

  // Police FC (pol)
  {
    id: "cd-pol-01",
    documentName: "Annual Financial Statement & Government Subvention Proof",
    criterion: "Financial",
    clubId: "pol",
    clubName: "Police FC",
    submissionDate: "2025-10-08",
    status: "Compliant",
    fileType: "PDF",
    fileSize: "2.2 MB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Institutional subvention verified with Ministry of Interior.",
    isPlaceholder: true,
  },

  // Gasogi United (gas)
  {
    id: "cd-gas-01",
    documentName: "Overdue Payables Declaration & Payment Slips",
    criterion: "Financial",
    clubId: "gas",
    clubName: "Gasogi United",
    submissionDate: "2025-09-01",
    status: "Expired",
    fileType: "PDF",
    fileSize: "910 KB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Certificate expired on 2025-10-31. Requires updated Q2 proof immediately.",
    isPlaceholder: true,
  },
  {
    id: "cd-gas-02",
    documentName: "Youth Coach Employment Contract (Under-15)",
    criterion: "Sporting",
    clubId: "gas",
    clubName: "Gasogi United",
    submissionDate: "2025-08-14",
    status: "Missing",
    fileType: "PDF",
    fileSize: "0 KB",
    fileUrl: "/documents/placeholder-licensing-document.pdf",
    reviewerNotes: "Document missing from club dossier. Penalty warning issued.",
    isPlaceholder: true,
  },
];

const CLUB_DOCS_STORAGE_KEY = "rfsis-club-documents";

export function getClubDocuments(visibleClubIds?: string[]): ClubDocument[] {
  let docs = INITIAL_CLUB_DOCUMENTS;

  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(CLUB_DOCS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ClubDocument[];
        docs = [...parsed, ...INITIAL_CLUB_DOCUMENTS.filter((d) => !parsed.some((p) => p.id === d.id))];
      }
    } catch (e) {
      console.error("Failed to load club documents from localStorage", e);
    }
  }

  if (visibleClubIds && visibleClubIds.length > 0) {
    return docs.filter((d) => visibleClubIds.includes(d.clubId));
  }
  return docs;
}

export function saveClubDocument(doc: Omit<ClubDocument, "id" | "isPlaceholder">): ClubDocument {
  const newDoc: ClubDocument = {
    ...doc,
    id: `doc-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
    isPlaceholder: true,
  };

  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(CLUB_DOCS_STORAGE_KEY);
      const list = stored ? (JSON.parse(stored) as ClubDocument[]) : [];
      window.localStorage.setItem(CLUB_DOCS_STORAGE_KEY, JSON.stringify([newDoc, ...list]));
    } catch (e) {
      console.error("Failed to save club document", e);
    }
  }

  return newDoc;
}
