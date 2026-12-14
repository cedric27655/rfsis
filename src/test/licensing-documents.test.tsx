import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, type ReactNode } from "react";
import { RoleProvider } from "@/lib/role-context";
import { DocumentsPage } from "@/routes/_app/documents";
import { licensingActions } from "@/lib/licensing-store";
import {
  buildOfficialRegulationPdfBlob,
  createPdfPreviewUrl,
  FERWAFA_2025_DOC_ID,
  INITIAL_LICENSING_REQUIREMENTS,
  INITIAL_OFFICIAL_DOCUMENTS,
} from "@/lib/ferwafa-2025-requirements";
import type { RoleId } from "@/lib/mock-data";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => () => ({}),
  useLocation: () => ({ pathname: "/documents", search: "" }),
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: { children?: ReactNode; to?: string }) =>
    createElement("a", { href: to }, children),
}));

function renderDocumentsAs(roleId: RoleId) {
  return renderToStaticMarkup(
    createElement(RoleProvider, { initialRole: roleId }, createElement(DocumentsPage)),
  );
}

describe("Licensing Documents Management & Requirements Traceability (Prototype)", () => {
  it("seeds the authentic FERWAFA Men's Club Licensing Regulation Edition 2025 PDF & extracted requirements", () => {
    const doc = INITIAL_OFFICIAL_DOCUMENTS.find((d) => d.id === FERWAFA_2025_DOC_ID);
    expect(doc).toBeDefined();
    expect(doc?.status).toBe("Active");
    expect(doc?.currentVersion).toBe("Edition 2025");

    // Verify authentic extracted requirements link to source PDF and record exact page numbers
    const art17_2 = INITIAL_LICENSING_REQUIREMENTS.find((r) => r.code === "F.02");
    expect(art17_2?.article).toBe("Art. 17.2");
    expect(art17_2?.pageNumber).toBe("Doc p.33 (PDF p.32)");
    expect(art17_2?.sourceDocumentId).toBe(FERWAFA_2025_DOC_ID);

    // Ambiguous clauses in the uploaded PDF must be flagged for human verification
    const art17_1 = INITIAL_LICENSING_REQUIREMENTS.find((r) => r.code === "F.01");
    const art18 = INITIAL_LICENSING_REQUIREMENTS.find((r) => r.code === "G.02");
    expect(art17_1?.requiresHumanVerification).toBe(true);
    expect(art18?.requiresHumanVerification).toBe(true);
  });

  it("generates a valid %PDF-1.4 browser Blob for seeded regulation preview/download", async () => {
    const blob = buildOfficialRegulationPdfBlob(INITIAL_OFFICIAL_DOCUMENTS[0]!);
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBeGreaterThan(500);
    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("FileReader failed"));
      reader.readAsText(blob);
    });
    expect(text.startsWith("%PDF-1.4")).toBe(true);
  });

  it("blocks deletion of an official document that has linked requirements", () => {
    const res = licensingActions.deleteOfficialDocument(FERWAFA_2025_DOC_ID);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("Archive it instead");
  });

  it("allows Compliance Officer to register requirements, confirm verification, and record assessment findings", () => {
    const added = licensingActions.addRequirement({
      code: "TEST.01",
      article: "Art. 19",
      section: "Section Two · Lower League Divisions",
      pageNumber: "Doc p.36 (PDF p.35)",
      category: "Governance & Final Provisions",
      title: "Lower League Divisions Parameters",
      description: "The parameters will be as designed by FERWAFA Licensing administration.",
      grade: "Informational",
      requiredEvidence: ["League division parameter circular"],
      sourceDocumentId: FERWAFA_2025_DOC_ID,
      requiresHumanVerification: true,
      verificationNote: "Pending FERWAFA Licensing administration parameters circular.",
    });

    expect(added.sourceDocumentId).toBe(FERWAFA_2025_DOC_ID);
    licensingActions.confirmHumanVerification(added.id, "Patrick Habimana (Compliance Officer)");
    licensingActions.recordAssessmentFinding({
      clubId: "kcf",
      requirementId: added.id,
      status: "Needs Review",
      findingNotes: "Recorded manual Compliance Officer observation.",
      actorName: "Patrick Habimana",
      actorRole: "Licensing / Compliance Officer",
    });

    // Clean up test requirement
    licensingActions.deleteRequirement(added.id);
  });

  it("renders upload & requirement registration controls for Compliance Officer only", () => {
    const complianceHtml = renderDocumentsAs("compliance");
    expect(complianceHtml).toContain("Upload Document (PDF)");
    expect(complianceHtml).toContain("Register Requirement");
    expect(complianceHtml).toContain("FERWAFA Men&#x27;s Club Licensing Regulation — Edition 2025");

    const financeHtml = renderDocumentsAs("finance");
    expect(financeHtml).not.toContain("Upload Document (PDF)");
    expect(financeHtml).not.toContain("Register Requirement");
    expect(financeHtml).toContain("Kigali City FC (Own club only)");
  });

  it("converts uploaded base64 PDF data URLs into browser Blob object URLs for iframe preview", () => {
    const samplePdfDataUrl = "data:application/pdf;base64,JVBERi0xLjQKJSB0ZXN0Cg==";
    const preview = createPdfPreviewUrl(samplePdfDataUrl);
    expect(preview.isObjectUrl).toBe(true);
    expect(preview.url.startsWith("blob:")).toBe(true);
    URL.revokeObjectURL(preview.url);
  });
});
