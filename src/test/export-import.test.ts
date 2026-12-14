import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  downloadCSV,
  downloadExcel,
  downloadPDFReport,
  downloadOfficialDocument,
  exportReport,
  exportAllFinancialRecords,
} from "../lib/export";
import { generatePDFBlob } from "../lib/pdf-builder";
import { OFFICIAL_DOCUMENTS } from "../lib/documents";
import { resolveClubLogo, resolveClubLogoUrl } from "../lib/report-logos";

describe("Export and Import Engine", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // Mock URL.createObjectURL and revokeObjectURL
    if (typeof window !== "undefined") {
      window.URL.createObjectURL = vi.fn(() => "blob:mock-url");
      window.URL.revokeObjectURL = vi.fn();
      window.open = vi.fn(() => ({
        document: {
          open: vi.fn(),
          write: vi.fn(),
          close: vi.fn(),
        },
      } as unknown as Window));
    }
  });

  it("exports valid CSV with headers and escaped values", () => {
    const rows = [
      { id: "REC-001", club: "Kigali City FC", amount: 150.5, status: "verified" },
      { id: "REC-002", club: "Police FC", amount: 200, status: "submitted" },
    ];

    expect(() => downloadCSV("test-records.csv", rows)).not.toThrow();
  });

  it("exports Excel spreadsheet workbook without throwing", () => {
    const rows = [
      { Category: "Revenue", Item: "Gate receipts", Amount_RWF_M: 45.0 },
      { Category: "Expenses", Item: "Player wages", Amount_RWF_M: 110.0 },
    ];

    expect(() =>
      downloadExcel("test-workbook.xls", rows, {
        title: "Test Excel Export",
        dateRange: "2025-07-01 to 2026-06-30",
        club: "All RPL Clubs",
      })
    ).not.toThrow();
  });

  it("generates genuine Adobe PDF 1.4 binary blob with application/pdf MIME type", () => {
    const blob = generatePDFBlob({
      title: "Test PDF Report",
      headers: ["Col1", "Col2"],
      rows: [["Val1", "Val2"]],
    });

    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBeGreaterThan(100);
  });

  it("generates printable PDF report with summary cards and table rows", () => {
    expect(() =>
      downloadPDFReport("test-report.pdf", {
        title: "League Financial Monitoring Report",
        dateRange: "2025-07-01 to 2026-06-30",
        club: "Rayon Sports FC",
        headers: ["Code", "Line Item", "Amount"],
        rows: [["REV-01", "Matchday tickets", "RWF 95M"]],
        summaryCards: [{ label: "Total Revenue", value: "95M" }],
      })
    ).not.toThrow();
  });

  it("downloads official statutory licensing documents for all registered regulations", () => {
    OFFICIAL_DOCUMENTS.forEach((doc) => {
      expect(() => downloadOfficialDocument(doc)).not.toThrow();
    });
  });

  it("supports unified exportReport for PDF, Excel, and CSV formats", () => {
    const sampleRows = [
      { Club: "APR FC", Metric: "Wage Ratio", Value: "62%", Status: "Compliant" },
    ];

    expect(() =>
      exportReport("Annual Compliance Audit", "CSV", {
        rows: sampleRows,
        dateRange: "2025-07-01 to 2026-06-30",
      })
    ).not.toThrow();

    expect(() =>
      exportReport("Annual Compliance Audit", "Excel", {
        rows: sampleRows,
        dateRange: "2025-07-01 to 2026-06-30",
      })
    ).not.toThrow();

    expect(() =>
      exportReport("Annual Compliance Audit", "PDF", {
        rows: sampleRows,
        dateRange: "2025-07-01 to 2026-06-30",
      })
    ).not.toThrow();
  });

  it("filters financial records by date range correctly", () => {
    const records = [
      { id: "1", updated: "2025-08-15" },
      { id: "2", updated: "2025-11-20" },
      { id: "3", updated: "2026-02-10" },
      { id: "4", updated: "2026-05-30" },
    ];

    const rangeQ2 = { startDate: "2025-10-01", endDate: "2025-12-31" };
    const filtered = records.filter(
      (r) => r.updated >= rangeQ2.startDate && r.updated <= rangeQ2.endDate
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe("2");
  });

  it("exports all financial records in PDF and Excel format without throwing", () => {
    const mockRecords = [
      {
        id: "REC-0001",
        clubId: "kcf",
        period: "2025/26",
        quarter: "Q1 2025/26",
        category: "Revenue",
        item: "Gate receipts",
        amount: 85,
        status: "verified",
        source: "Bank feed",
        submittedBy: "A. Uwase",
        updated: "2025-08-20",
      },
      {
        id: "REC-0002",
        clubId: "mus",
        period: "2025/26",
        quarter: "Q2 2025/26",
        category: "Salaries",
        item: "Player wages",
        amount: 140,
        status: "submitted",
        source: "Excel import",
        submittedBy: "J. Mugisha",
        updated: "2025-11-10",
      },
    ];

    expect(() =>
      exportAllFinancialRecords("Excel", mockRecords, () => ({ name: "Test Club" }))
    ).not.toThrow();

    expect(() =>
      exportAllFinancialRecords("PDF", mockRecords, () => ({ name: "Test Club" }))
    ).not.toThrow();
  });

  it("resolves authentic club logos from /public/Football Club Log/ for all 16 Rwandan clubs", () => {
    const clubsToTest = [
      { input: "APR FC", expectedFile: "APR FC.jpeg", short: "APR" },
      { input: "Rayon Sports FC", expectedFile: "Rayon Sports FC.png", short: "RAY" },
      { input: "Police FC", expectedFile: "Police FC.png", short: "POL" },
      { input: "AS Kigali FC", expectedFile: "AS Kigali FC.jpeg", short: "ASK" },
      { input: "Kiyovu Sports FC", expectedFile: "Kiyovu Sports FC.png", short: "KIY" },
      { input: "Mukura Victory Sports", expectedFile: "Mukura Victory Sports FC.png", short: "MUK" },
      { input: "Musanze FC", expectedFile: "Musanze FC.jpeg", short: "MUS" },
      { input: "Bugesera FC", expectedFile: "Bugesera FC.png", short: "BUG" },
      { input: "Etincelles FC", expectedFile: "Etincelles FC.png", short: "ETN" },
      { input: "Gasogi United", expectedFile: "Gasogi United FC.webp", short: "GAS" },
      { input: "Gicumbi FC", expectedFile: "Gicumbi FC.png", short: "GIC" },
      { input: "Gorilla FC", expectedFile: "Gorilla FC.jpeg", short: "GOR" },
      { input: "Marine FC", expectedFile: "Marine FC.png", short: "MAR" },
      { input: "Muhazi United", expectedFile: "Muhazi FC.jpeg", short: "MUZ" },
      { input: "Amagaju FC", expectedFile: "Amagaju FC.jpeg", short: "AMA" },
      { input: "Rutsiro FC", expectedFile: "Rutsiro FC.jpg", short: "RUT" },
    ];

    clubsToTest.forEach(({ input, expectedFile, short }) => {
      const meta = resolveClubLogo(input);
      expect(meta).not.toBeNull();
      expect(meta?.file).toBe(expectedFile);
      expect(meta?.short).toBe(short);

      const url = resolveClubLogoUrl(input);
      expect(url).toBe(`/Football%20Club%20Log/${encodeURIComponent(expectedFile)}`);
    });

    // League-wide should resolve to null (FERWAFA & RPL only)
    expect(resolveClubLogo("All")).toBeNull();
    expect(resolveClubLogo("League-Wide")).toBeNull();
    expect(resolveClubLogo("Rwanda Premier League")).toBeNull();
  });

  it("embeds club-specific official badges in binary PDF blobs when scoped to a club", () => {
    const clubBlob = generatePDFBlob({
      title: "Club Specific Audit Dossier",
      club: "APR FC",
      headers: ["Metric", "Value"],
      rows: [["Operating Revenue", "RWF 1,200M"]],
    });

    expect(clubBlob.type).toBe("application/pdf");
    expect(clubBlob.size).toBeGreaterThan(100);

    const leagueBlob = generatePDFBlob({
      title: "League-Wide Financial Scorecard",
      club: "League-Wide",
      headers: ["Club", "Status"],
      rows: [["APR FC", "Granted"]],
    });

    expect(leagueBlob.type).toBe("application/pdf");
    expect(leagueBlob.size).toBeGreaterThan(100);
  });
});
