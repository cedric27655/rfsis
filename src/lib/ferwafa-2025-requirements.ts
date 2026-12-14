import { generatePDFBlob } from "./pdf-builder";

export type DocumentCategory =
  "Regulations" | "Manuals" | "Templates" | "Guidelines" | "Declarations" | "Circulars";

export type OfficialDocumentStatus = "Active" | "Draft" | "Archived";

export type RequirementCategory =
  | "General Information"
  | "Sporting"
  | "Infrastructure"
  | "Administration & Personnel"
  | "Legal"
  | "Financial"
  | "Governance & Final Provisions";

export type RequirementGrade = "Mandatory" | "Encouraged" | "Best practice" | "Informational";

export type AssessmentStatus =
  "Not Assessed" | "Met" | "Partial" | "Needs Review" | "Not Met" | "Requires Human Verification";

export type EvidenceStatus =
  "Submitted" | "Under Review" | "Verified" | "Clarification Requested" | "Missing" | "Expired";

export interface OfficialDocumentVersion {
  id: string;
  versionNumber: string;
  fileName: string;
  fileSizeLabel: string;
  uploadedAt: string;
  uploadedBy: string;
  changelog: string;
  /** Data URL or generated Blob URL for browser PDF preview & download */
  fileDataUrl?: string;
}

export interface OfficialRegulationDocument {
  id: string;
  title: string;
  description: string;
  category: DocumentCategory;
  status: OfficialDocumentStatus;
  currentVersion: string;
  currentVersionId: string;
  uploadDate: string;
  effectiveDate?: string;
  uploadedBy: string;
  versions: OfficialDocumentVersion[];
}

export interface LicensingRequirement {
  id: string;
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
  sourceDocumentTitle: string;
  sourceDocumentVersion: string;
  requiresHumanVerification: boolean;
  verificationNote?: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export const FERWAFA_2025_DOC_ID = "doc-ferwafa-cl-2025";
export const FERWAFA_2025_VER_ID = "ver-ferwafa-2025-ed1";

export const INITIAL_OFFICIAL_DOCUMENTS: OfficialRegulationDocument[] = [
  {
    id: FERWAFA_2025_DOC_ID,
    title: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    description:
      "Authoritative FERWAFA regulatory framework (Doc pp. 1–42 / PDF pp. 1–41) establishing General Provisions (Art. 1–12), Criteria Requirements (General Info 2.1, Sporting Art. 13, Infrastructure Art. 14, Administration & Personnel Art. 15, Legal Art. 16, Financial Art. 17, Duty to Notify Art. 18, Lower Divisions Art. 19), Final Provisions (Art. 20–29) and Annex 1 Procedural Rules.",
    category: "Regulations",
    status: "Active",
    currentVersion: "Edition 2025",
    currentVersionId: FERWAFA_2025_VER_ID,
    uploadDate: "2025-01-15",
    effectiveDate: "2025-01-15",
    uploadedBy: "Patrick Habimana (Compliance Officer)",
    versions: [
      {
        id: FERWAFA_2025_VER_ID,
        versionNumber: "Edition 2025",
        fileName: "FERWAFA_Mens_Club_Licensing_Regulation_Edition_2025.pdf",
        fileSizeLabel: "41 pages (PDF)",
        uploadedAt: "2025-01-15",
        uploadedBy: "Patrick Habimana (Compliance Officer)",
        changelog:
          "Authoritative Edition 2025 PDF signed by FERWAFA President & Secretary General.",
      },
    ],
  },
];

/**
 * Requirements extracted strictly from the user-provided
 * FERWAFA MEN'S CLUB LICENSING REGULATION EDITION 2025 PDF.
 * Ambiguous or incomplete clauses in the original PDF are explicitly marked
 * with `requiresHumanVerification: true`.
 */
export const INITIAL_LICENSING_REQUIREMENTS: LicensingRequirement[] = [
  {
    id: "req-g-01",
    code: "G.01",
    article: "Section 2.1",
    section: "Section Two: Criteria Requirements",
    pageNumber: "Doc p.20 (PDF p.19)",
    category: "General Information",
    title: "General Information",
    description:
      "The license applicant must submit: full official name of the club; complete physical and postal address; official club email address; full name, active WhatsApp number, and email address of the club president/owner; and proof of payment of the registration/licensing fee applicable to the division.",
    grade: "Mandatory",
    requiredEvidence: [
      "Club general information form",
      "President/owner contact details",
      "Proof of registration/licensing fee payment",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-s-01",
    code: "S.01",
    article: "Art. 13.1",
    section: "Section Two · Sporting Criteria",
    pageNumber: "Doc p.20 (PDF p.19)",
    category: "Sporting",
    title: "Official home and away jerseys",
    description:
      "The license applicant must submit soft copies (digital images in high resolution) of the official home and away jerseys (front and back), clearly displaying the club logo, main sponsor(s), and player number reflecting actual kits for the upcoming season.",
    grade: "Mandatory",
    requiredEvidence: ["High-resolution home & away jersey digital images (front & back)"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-s-02",
    code: "S.02",
    article: "Art. 13.2",
    section: "Section Two · Sporting Criteria",
    pageNumber: "Doc p.20 (PDF p.19)",
    category: "Sporting",
    title: "Medical Care",
    description:
      "Provide all players registered in the club with full access to medical support services in accordance with licensor provisions and domestic legislation. Submit: (a) Proof of medical examination of the Player; (b) Proof of medical insurance coverage for registered players.",
    grade: "Mandatory",
    requiredEvidence: [
      "Proof of medical examination of the Player",
      "Proof of medical insurance coverage for registered players",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-s-03",
    code: "S.03",
    article: "Art. 13.3",
    section: "Section Two · Sporting Criteria",
    pageNumber: "Doc p.20 (PDF p.19)",
    category: "Sporting",
    title: "Youth team",
    description:
      "The license applicant must have at least a youth team (U-20, U-17, U-15, U-13) within or affiliated to its legal entity; register and obtain FERWAFA approval for a minimum of 15 (U-20) players on the FIFA Connect system by the deadline; each youth team must take part in official competitions/programs recognized by FERWAFA.",
    grade: "Mandatory",
    requiredEvidence: [
      "FIFA Connect approved U-20 roster (min. 15 players)",
      "Official competition participation confirmation",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-s-04",
    code: "S.04",
    article: "Art. 13.4",
    section: "Section Two · Sporting Criteria",
    pageNumber: "Doc p.21 (PDF p.20)",
    category: "Sporting",
    title: "Youth Development Plan – Encouragement Clause",
    description:
      "Develop, implement, and maintain a structured Youth Development Plan aimed at identifying, training, and nurturing young talents within the club, including clear objectives, age-group structures, qualified coaching staff, training schedules, and pathways for progression into the senior team.",
    grade: "Encouraged",
    requiredEvidence: ["Structured Youth Development Plan"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-s-05",
    code: "S.05",
    article: "Art. 13 (clause 6 - duplicate no.)",
    section: "Section Two · Sporting Criteria",
    pageNumber: "Doc p.21 (PDF p.20)",
    category: "Sporting",
    title: "Encouragement for Integration of Women's Football",
    description:
      "FERWAFA encourages all men's clubs applying for a license to establish and operate their own women's football team, or enter into a formal cooperation or partnership agreement with an entity that operates a women's team.",
    grade: "Encouraged",
    requiredEvidence: ["Women's football team registration or formal partnership agreement"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: true,
    verificationNote:
      "Original PDF p.21 numbers both Women's Football integration and Youth Safeguarding as item '6.'. Needs Compliance Officer verification of clause numbering.",
  },
  {
    id: "req-s-06",
    code: "S.06",
    article: "Art. 13.6",
    section: "Section Two · Sporting Criteria",
    pageNumber: "Doc p.21 (PDF p.20)",
    category: "Sporting",
    title: "Encouragement to Establish Youth Safeguarding and Welfare Measures",
    description:
      "Establish and implement clear policies and procedures for the protection, safeguarding, and welfare of all youth players within the club's structure (safeguarding policy aligned with child protection laws, Child Safeguarding Officer, regular coach/staff training, reporting procedures, player/parent education).",
    grade: "Encouraged",
    requiredEvidence: [
      "Child Safeguarding Policy",
      "Appointment of trained Child Safeguarding Officer",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-i-01",
    code: "I.01",
    article: "Art. 14.1",
    section: "Section Two · Infrastructure Criteria",
    pageNumber: "Doc p.22 (PDF p.21)",
    category: "Infrastructure",
    title: "Stadium",
    description:
      "The license applicant must have a Stadium/pitch available to host home matches meeting FERWAFA stadium/pitch regulations. Submit proof of ownership (title/freehold/mailo/lease/certificate of occupancy) or a minimum one-season agreement guaranteeing competition matches take precedence.",
    grade: "Mandatory",
    requiredEvidence: ["Proof of stadium ownership or minimum 1-season stadium usage agreement"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-i-02",
    code: "I.02",
    article: "Art. 14.2",
    section: "Section Two · Infrastructure Criteria",
    pageNumber: "Doc pp.22–23 (PDF pp.21–22)",
    category: "Infrastructure",
    title: "Training facilities",
    description:
      "The license applicant must guarantee access to training facilities for its teams considering its youth development programme, meeting FERWAFA Stadium regulations. Submit proof of ownership or minimum one-season usage agreement.",
    grade: "Mandatory",
    requiredEvidence: ["Proof of training facility ownership or minimum 1-season agreement"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-i-03",
    code: "I.03",
    article: "Art. 14.3",
    section: "Section Two · Infrastructure Criteria",
    pageNumber: "Doc p.23 (PDF p.22)",
    category: "Infrastructure",
    title: "Office Space",
    description:
      "The license applicant must have exclusive-use office space for administration and personnel equipped with furniture/fittings, computers and printer, internet access, UPS and alternative energy source, filing cabinets, and branding/signage. Submit ownership proof or min. 1-season agreement (subject to spot-checks).",
    grade: "Mandatory",
    requiredEvidence: [
      "Office ownership proof or lease agreement",
      "Office equipment readiness verification",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-p-01",
    code: "P.01",
    article: "Art. 15.1",
    section: "Section Two · Administration and Personnel Criteria",
    pageNumber: "Doc p.24 (PDF p.23)",
    category: "Administration & Personnel",
    title: "Club Chief Executive Officer",
    description:
      "Appoint and employ a Club CEO responsible for day-to-day operation of the Club. Submit the employment contract of the Club CEO recognizing FERWAFA and CAF regulations and decisions to take precedence over the terms of the contract.",
    grade: "Mandatory",
    requiredEvidence: ["Club CEO employment contract recognizing FERWAFA/CAF precedence"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-p-02",
    code: "P.02",
    article: "Art. 15.2",
    section: "Section Two · Administration and Personnel Criteria",
    pageNumber: "Doc p.24 (PDF p.23)",
    category: "Administration & Personnel",
    title: "Finance Officer",
    description:
      "Appoint and employ a Finance Officer (full time or part time) overseeing the Club's financial matters, possessing as a minimum a diploma in finance and accounting. Submit: (a) Contract of Employment (full time or part time), (b) Proof of qualifications (certified academic documents).",
    grade: "Mandatory",
    requiredEvidence: [
      "Finance Officer contract of employment",
      "Certified academic diploma in finance & accounting",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-p-03",
    code: "P.03",
    article: "Art. 15.3 – 15.4",
    section: "Section Two · Administration and Personnel Criteria",
    pageNumber: "Doc pp.24–25 (PDF pp.23–24)",
    category: "Administration & Personnel",
    title: "Medical Personnel & Physiotherapist",
    description:
      "Appoint medical personnel and a physiotherapist recognized and certified by appropriate national health authorities and registered with a relevant professional body to support players during matches and training and implement doping prevention policy. Submit contracts/appointment letters, qualification copies, and Staff Management Forms.",
    grade: "Mandatory",
    requiredEvidence: [
      "Contracts / letters of appointment",
      "Certified qualifications",
      "Staff Management Forms",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-p-04",
    code: "P.04",
    article: "Art. 15.5 – 15.6",
    section: "Section Two · Administration and Personnel Criteria",
    pageNumber: "Doc p.25 (PDF p.24)",
    category: "Administration & Personnel",
    title: "Marketing Officer & Media Officer",
    description:
      "Clause 5 (Marketing Officer, min. diploma in marketing/business or equivalent) and Clause 6 (Media Officer, min. diploma in journalism or mass communication) use permissive wording ('may appoint') alongside 'shall submit' contract, qualification, and Staff Management Form.",
    grade: "Encouraged",
    requiredEvidence: [
      "Employment contract(s)",
      "Certified academic qualifications",
      "Staff Management Form",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: true,
    verificationNote:
      "Original PDF p.25 states 'may appoint or employ' in (i) while (iii) states 'shall submit'. Compliance Officer confirmation required whether mandatory for Rwanda Premier League.",
  },
  {
    id: "req-p-05",
    code: "P.05",
    article: "Art. 15.7",
    section: "Section Two · Administration and Personnel Criteria",
    pageNumber: "Doc pp.25–26 (PDF pp.24–25)",
    category: "Administration & Personnel",
    title: "Safety & Security Officer",
    description:
      "Oversees safety & security policy and must be present at every home match including pre- and post-match meetings. Submit: (a) FERWAFA Safety and Security certificate, (b) Copy of employment contract and/or letter of appointment.",
    grade: "Mandatory",
    requiredEvidence: [
      "FERWAFA Safety and Security certificate",
      "Employment contract / appointment letter",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: true,
    verificationNote:
      "Original PDF p.25 uses 'may appoint' in 7(i) while 7(ii) mandates presence at all home matches; verify division enforcement.",
  },
  {
    id: "req-p-06",
    code: "P.06",
    article: "Art. 15.8",
    section: "Section Two · Administration and Personnel Criteria",
    pageNumber: "Doc p.27 (PDF p.26)",
    category: "Administration & Personnel",
    title: "CAF Club Licensing Online Platform (CLOP) personnel",
    description:
      "Operate the mandatory FERWAFA/CAF Club Licensing Online Platform (CLOP) for all Rwanda Premier League clubs (collecting/uploading documents, answering CLOP alerts, acting as contact with licensor). Submit contract/appointment letter and Staff Management Form.",
    grade: "Mandatory",
    requiredEvidence: ["Contract / letter of appointment", "Staff Management Form"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-p-07",
    code: "P.07",
    article: "Art. 15.9 – 15.12",
    section: "Section Two · Technical Staff",
    pageNumber: "Doc pp.27–29 (PDF pp.26–28)",
    category: "Administration & Personnel",
    title: "Head Coach, Assistant Coach, Fitness Coach & Goalkeeper Coach",
    description:
      "Rwanda Premier League requires Head Coach (Rwandans CAF A or B/Equivalent; Foreigner CAF A; mandatory CAF A starting 2027–2028 season), Assistant Coach (CAF B or equivalent), Fitness Coach (FERWAFA fitness certificate), and Goalkeeper Coach (FERWAFA Goalkeeper certificate), each with valid FERWAFA coaching license and employment contract.",
    grade: "Mandatory",
    requiredEvidence: [
      "Technical staff employment contracts",
      "CAF Licenses",
      "FERWAFA Coaching Licenses",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-p-08",
    code: "P.08",
    article: "Art. 15.13",
    section: "Section Two · Technical Staff",
    pageNumber: "Doc pp.29–30 (PDF pp.28–29)",
    category: "Administration & Personnel",
    title: "Youth Coach",
    description:
      "Appoint at least two (2) Youth Coaches holding valid FERWAFA coaching licenses (Men's U17/U20/U15 Head Coach CAF A/B/C, Assistant CAF D) with certified training in child safeguarding and protection for all coaches working with youth teams (U20 and below). Submit contracts and CAF/equivalent licenses.",
    grade: "Mandatory",
    requiredEvidence: [
      "Youth Coach employment contracts",
      "CAF A/B/C/D Licenses",
      "Certified child safeguarding & protection certificates",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: true,
    verificationNote:
      "Original PDF p.29 shows an empty line under sub-clause '13. Youth Coach ii)'; verify if additional wording applies.",
  },
  {
    id: "req-l-01",
    code: "L.01",
    article: "Art. 16.1",
    section: "Section Two · Legal Criteria",
    pageNumber: "Doc p.31 (PDF p.30)",
    category: "Legal",
    title: "Club ownership",
    description:
      "All professional clubs shall be owned by legal entities incorporated or registered in accordance with the laws of the country. Submit: (a) Proof of Club ownership; (b) Certificate of Incorporation & Memorandum/Articles of Association (or Trustee/NGO registration & constitution); (c) Club Statute; (d) Club Ownership Declaration and proof of Change of Ownership (if applicable).",
    grade: "Mandatory",
    requiredEvidence: [
      "Proof of Club ownership",
      "Certificate of Incorporation & Memorandum/Articles of Association",
      "Club Statute",
      "Club Ownership Declaration",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-l-02",
    code: "L.02",
    article: "Art. 16.2",
    section: "Section Two · Legal Criteria",
    pageNumber: "Doc pp.31–32 (PDF pp.30–31)",
    category: "Legal",
    title: "Declaration in Respect of Participation in CAF and FERWAFA Competitions",
    description:
      "Submit a legally valid declaration executed by an authorized signatory confirming recognition of FIFA, CAF, FERWAFA statutes/rules/decisions, exclusive CAS Lausanne jurisdiction, prohibition on recourse to ordinary courts, completeness/accuracy of submitted documents, and consent to CAF/FIFA compliance audits.",
    grade: "Mandatory",
    requiredEvidence: ["Executed Competition Participation Declaration"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-l-03",
    code: "L.03",
    article: "Art. 16.3",
    section: "Section Two · Legal Criteria",
    pageNumber: "Doc p.32 (PDF p.31)",
    category: "Legal",
    title: "Proof of Club's Annual Board Meeting",
    description:
      "Organize the Annual Ordinary Meeting between the Owner and Board (Executive), with FERWAFA invited to attend, responsible for amending Club Statutes, electing/appointing the Board, approving Club Budgets and Financial Statements presented by Club CEO, presenting Activity Report/Plans, and appointing Club External Auditors.",
    grade: "Mandatory",
    requiredEvidence: ["Minutes of Annual Ordinary Board Meeting"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-l-04",
    code: "L.04",
    article: "Art. 16.4",
    section: "Section Two · Legal Criteria",
    pageNumber: "Doc pp.32–33 (PDF pp.31–32)",
    category: "Legal",
    title: "Ownership and Control of Clubs",
    description:
      "Submit a legally valid declaration validated by an authorized signatory confirming no physical or moral person holds securities/voting rights/board appointment power or is involved in the ownership, administration, or sporting performance of any other club participating in the same competition.",
    grade: "Mandatory",
    requiredEvidence: ["Signed Ownership and Control Declaration"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-l-05",
    code: "L.05",
    article: "Art. 16.5",
    section: "Section Two · Legal Criteria",
    pageNumber: "Doc p.33 (PDF p.32)",
    category: "Legal",
    title: "Written Contract with Professional Players & Online Registration",
    description:
      "All professional players must have a written contract incorporating key national law, FERWAFA and FIFA RSTP provisions, and first-team players must be registered on an online platform (FIFA Connect generating a FIFA ID). Submit copy of written contract for each player with a professional contract.",
    grade: "Mandatory",
    requiredEvidence: [
      "Written contracts for all professional players",
      "FIFA Connect online registration confirmation",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-f-01",
    code: "F.01",
    article: "Art. 17.1",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc p.33 (PDF p.32)",
    category: "Financial",
    title: "Bank Account",
    description:
      "The License Applicant must have a bank account that allows the traceability of transactions, in accordance with national legislation. (Note: Original PDF p.33 Art. 17.1 text reads 'transactions related to women's football').",
    grade: "Mandatory",
    requiredEvidence: ["Official bank account confirmation enabling transaction traceability"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: true,
    verificationNote:
      "Original PDF p.33 Art. 17.1 contains 'related to women's football' within the Men's Club Licensing Regulation; requires Compliance Officer verification.",
  },
  {
    id: "req-f-02",
    code: "F.02",
    article: "Art. 17.2",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc p.33 (PDF p.32)",
    category: "Financial",
    title: "Audited Annual Financial Statements – Long term",
    description:
      "Submit annual financial statements in respect of the statutory closing date prior to the application deadline, audited and certified by an independent auditor compliant with the IFAC Code of Ethics for Professional Accountants, consisting of: balance sheet, profit and loss account, cash flow statement, notes, and management financial review.",
    grade: "Mandatory",
    requiredEvidence: [
      "Audited Balance Sheet, P&L & Cash Flow Statement",
      "Accounting policy notes & management financial review",
      "Independent IFAC-compliant Auditor's Report",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-f-03",
    code: "F.03",
    article: "Art. 17.3",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc p.34 (PDF p.33)",
    category: "Financial",
    title: "Annual Budget – Long term",
    description:
      "The Annual Budget must state projected income and projected expenditure for the coming Financial Year, detailing all sources of revenues/income and all sources of expenditure along with amounts.",
    grade: "Mandatory",
    requiredEvidence: [
      "Approved Annual Budget (all projected revenue & expenditure sources with amounts)",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-f-04",
    code: "F.04",
    article: "Art. 17.4",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc p.34 (PDF p.33)",
    category: "Financial",
    title: "No Overdue Payables towards football clubs – Transfer activities",
    description:
      "Prove there are no overdue payables towards football clubs (from transfer activities, training compensation, solidarity contributions, or joint/several contract-termination liability) at the commencement of the licensing period (3-month grace period to settle, defer, or prove pending non-unfounded dispute). Submit signed declaration.",
    grade: "Mandatory",
    requiredEvidence: [
      "Signed declaration confirming absence/settlement of overdue payables towards football clubs",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-f-05",
    code: "F.05",
    article: "Art. 17.5",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc pp.34–35 (PDF pp.33–34)",
    category: "Financial",
    title: "No Overdue Payables towards – Employees",
    description:
      "Prove no overdue payables (wages, salaries, image rights payments, bonuses and other contractual/legal benefits) towards current and former employees (all professional players + administrative, technical, medical and security staff) at commencement of licensing period (3-month grace period). Submit signed declaration.",
    grade: "Mandatory",
    requiredEvidence: [
      "Signed declaration confirming no overdue payables towards employees",
      "Payroll / payment proof",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-f-06",
    code: "F.06",
    article: "Art. 17.6",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc p.35 (PDF p.34)",
    category: "Financial",
    title: "No Overdue Payables – Social and Tax Authorities – Best practice",
    description:
      "Prove no overdue payables towards social and tax authorities (personal income tax, pension fund payments, social security and similar payments) at commencement of licensing period (2-month grace period before next licensing period). Submit signed declaration; applicants encouraged to seek tax exemption certificates.",
    grade: "Best practice",
    requiredEvidence: [
      "Signed declaration for social & tax authorities",
      "Tax clearance / exemption certificate",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-f-07",
    code: "F.07",
    article: "Art. 17.7",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc p.35 (PDF p.34)",
    category: "Financial",
    title: "No Overdue Payables in respect of CAF and the Licensor (FERWAFA)",
    description:
      "Prove no overdue payables towards CAF, CECAFA or FERWAFA (including financial disciplinary measures and fines by FERWAFA or CAF Disciplinary Boards/Committees) at commencement of licensing period (3-month grace period). Submit signed declaration.",
    grade: "Mandatory",
    requiredEvidence: [
      "Signed declaration confirming no overdue payables towards CAF / CECAFA / FERWAFA",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-f-08",
    code: "F.08",
    article: "Art. 17 (Other Financial requirements)",
    section: "Section Two · Financial Criteria",
    pageNumber: "Doc p.36 (PDF p.35)",
    category: "Financial",
    title:
      "Other Financial requirements (Statute FY, Fees, 6-Month Bank Statement, CEO Co-signatory, Guarantees)",
    description:
      "Fulfill: (a) Setting Financial Year in Club Statute; (b) Proof of payment of License Application Fees to FERWAFA; (c) Club Bank Statement for last 6 months to-date (Proof from bank); (d) Club CEO must be Co-signatory to club bank account; (e) Letter of guarantee of payment of players, coaches and staff for whole season; (f) Proof of payment of players and coaches every three (3) Months.",
    grade: "Mandatory",
    requiredEvidence: [
      "Club Statute Financial Year provision",
      "License Application Fee receipt",
      "6-month certified Club Bank Statement",
      "Bank mandate showing CEO Co-signatory",
      "Season payment guarantee letter",
      "Quarterly proof of player & coach payments",
    ],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: false,
  },
  {
    id: "req-g-02",
    code: "G.02",
    article: "Art. 18",
    section: "Section Two · Duty to notify significant changes",
    pageNumber: "Doc p.36 (PDF p.35)",
    category: "Governance & Final Provisions",
    title: "Duty to notify significant changes",
    description:
      "Any event occurring after submission of the licensing documentation to the licensor representing a significant change compared to previously submitted information must be notified to the licensor within thirty (15) working days of the event.",
    grade: "Mandatory",
    requiredEvidence: ["Written significant change notification"],
    sourceDocumentId: FERWAFA_2025_DOC_ID,
    sourceDocumentTitle: "FERWAFA Men's Club Licensing Regulation — Edition 2025",
    sourceDocumentVersion: "Edition 2025",
    requiresHumanVerification: true,
    verificationNote:
      "Original PDF p.36 Art. 18 reads 'within thirty (15) working days of the event'. Human verification needed to confirm whether 15 or 30 working days applies.",
  },
];

/**
 * Generates an inline PDF Blob URL in the browser for the seeded 2025 Regulation
 * (reusing existing pdf-builder.ts) when viewing/downloading the baseline document.
 */
export function buildOfficialRegulationPdfBlob(doc: OfficialRegulationDocument): Blob {
  const docReqs = INITIAL_LICENSING_REQUIREMENTS.filter((r) => r.sourceDocumentId === doc.id);
  const rows: (string | number)[][] =
    docReqs.length > 0
      ? docReqs.map((r) => [r.code, r.article, r.category, r.pageNumber, r.title, r.grade])
      : [
          [
            doc.currentVersion,
            doc.category,
            doc.status,
            doc.uploadDate,
            doc.title,
            doc.effectiveDate || "—",
          ],
        ];

  return generatePDFBlob({
    title: doc.title,
    subtitle: `${doc.category} · Version ${doc.currentVersion} · Status: ${doc.status}`,
    dateRange: doc.effectiveDate ? `Effective ${doc.effectiveDate}` : `Uploaded ${doc.uploadDate}`,
    club: "FERWAFA Club Licensing Administration",
    headers: ["Code", "Article", "Category", "Page", "Requirement Title", "Grade"],
    rows,
    summaryCards: [
      { label: "Document Status", value: doc.status, hint: doc.category },
      { label: "Version", value: doc.currentVersion, hint: `Uploaded ${doc.uploadDate}` },
      { label: "Official Rules", value: String(docReqs.length), hint: "Extracted from PDF" },
    ],
    notes: doc.description,
    filename: `${doc.title}.pdf`,
  });
}

export function buildEvidenceSummaryPdfBlob(params: {
  clubName: string;
  requirementCode: string;
  documentName: string;
  status: string;
  submittedBy: string;
  submittedAt: string;
  notes?: string;
}): Blob {
  return generatePDFBlob({
    title: params.documentName,
    subtitle: `Club Evidence Dossier · ${params.clubName} · Requirement ${params.requirementCode}`,
    dateRange: `Submitted ${params.submittedAt}`,
    club: params.clubName,
    headers: ["Field", "Value"],
    rows: [
      ["Club", params.clubName],
      ["Requirement Code", params.requirementCode],
      ["Document Name", params.documentName],
      ["Submission Status", params.status],
      ["Submitted By", params.submittedBy],
      ["Submission Date", params.submittedAt],
      ["Notes", params.notes || "—"],
    ],
    notes: "Prototype Club Licensing Evidence Summary generated in RFSIS.",
  });
}

/**
 * Converts a stored base64 data URL or Blob into a browser Blob object URL so
 * Chromium/Edge/Firefox render PDFs natively inside <iframe> without data-URL blocking.
 */
export function createPdfPreviewUrl(dataUrlOrBlob: string | Blob): {
  url: string;
  isObjectUrl: boolean;
} {
  if (dataUrlOrBlob instanceof Blob) {
    return { url: URL.createObjectURL(dataUrlOrBlob), isObjectUrl: true };
  }
  const match = /^data:([^;,]+)?;base64,(.*)$/i.exec(dataUrlOrBlob);
  if (match && typeof URL.createObjectURL === "function") {
    try {
      const mime = match[1] || "application/pdf";
      const binary = atob(match[2]);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return {
        url: URL.createObjectURL(new Blob([bytes], { type: mime })),
        isObjectUrl: true,
      };
    } catch {
      return { url: dataUrlOrBlob, isObjectUrl: false };
    }
  }
  return { url: dataUrlOrBlob, isObjectUrl: false };
}
