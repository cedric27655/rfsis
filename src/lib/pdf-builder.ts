/**
 * Pure TypeScript PDF-1.4 Binary Generator
 * Generates valid, self-contained standard Adobe PDF documents (.pdf)
 * with zero external dependencies, compatible with all PDF viewers
 * (Acrobat Reader, Chrome, Edge, Safari, Windows PDF Viewer).
 */

import { resolveClubLogo } from "./report-logos";

export interface PDFBuilderOptions {
  title: string;
  subtitle?: string;
  dateRange?: string;
  club?: string;
  headers?: string[];
  rows?: (string | number)[][];
  summaryCards?: { label: string; value: string; hint?: string }[];
  notes?: string;
  filename?: string;
}

export function generatePDFBlob(options: PDFBuilderOptions): Blob {
  const objects: string[] = [];
  const xrefOffsets: number[] = [];

  const escapePdfText = (text: string) => {
    return (text || "")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)")
      .replace(/[^\x20-\x7E]/g, " "); // ASCII range for standard Helvetica
  };

  const sanitizeStr = (v: unknown): string => {
    if (v === null || v === undefined) return "";
    return String(v).trim();
  };

  // We chunk table rows into pages of ~22 rows each to support multi-page documents
  const allRows = options.rows || [];
  const rowsPerPage = 22;
  const totalPages = Math.max(1, Math.ceil(allRows.length / rowsPerPage));

  // Stream content per page
  const pageStreamContents: string[] = [];

  for (let pageNum = 0; pageNum < totalPages; pageNum++) {
    const isFirstPage = pageNum === 0;
    const pageRows = allRows.slice(pageNum * rowsPerPage, (pageNum + 1) * rowsPerPage);

    let stream = "";

    // 1. Organization Header with FERWAFA & Rwanda Premier League Badges
    // Vector FERWAFA Crest Badge (x: 40..66, y: 792..824)
    stream += "q\n";
    // FERWAFA Badge Background (Navy #142B45)
    stream += "0.078 0.169 0.271 rg\n";
    stream += "40 792 26 30 re f\n";
    // FERWAFA Gold Border (#D5A441)
    stream += "0.835 0.643 0.255 RG\n";
    stream += "1.2 w\n";
    stream += "40 792 26 30 re S\n";
    // Rwanda flag micro-stripes inside FERWAFA badge (Sky Blue, Sun Yellow, Green)
    stream += "0.000 0.639 0.878 rg 42 795 22 2 re f\n";
    stream += "0.980 0.824 0.004 rg 42 797 22 2 re f\n";
    stream += "0.125 0.584 0.337 rg 42 799 22 2 re f\n";
    stream += "Q\n";

    // FERWAFA Badge Lettering
    stream += "BT\n";
    stream += "/F1 6.5 Tf\n";
    stream += "1.0 1.0 1.0 rg\n";
    stream += "42 810 Td\n";
    stream += "(FERWAFA) Tj\n";
    stream += "ET\n";

    // Vector Rwanda Premier League (RPL) Badge (x: 70..96, y: 792..824)
    stream += "q\n";
    // RPL Badge Background (Dark Navy/Slate #0D1E32)
    stream += "0.051 0.118 0.196 rg\n";
    stream += "70 792 26 30 re f\n";
    // RPL Emerald Border (#22966B)
    stream += "0.133 0.588 0.420 RG\n";
    stream += "1.2 w\n";
    stream += "70 792 26 30 re S\n";
    // Gold Accent bar
    stream += "0.835 0.643 0.255 rg 72 795 22 2.5 re f\n";
    stream += "Q\n";

    // RPL Badge Lettering
    stream += "BT\n";
    stream += "/F1 7.5 Tf\n";
    stream += "0.133 0.588 0.420 rg\n";
    stream += "75 810 Td\n";
    stream += "(RPL) Tj\n";
    stream += "ET\n";

    // Check if report is scoped to a specific football club
    const clubMeta = resolveClubLogo(options.club);

    if (clubMeta) {
      // Vector Club Crest Emblem (x: 100..126, y: 792..824)
      stream += "q\n";
      // Club Badge Background (Navy #142B45)
      stream += "0.078 0.169 0.271 rg\n";
      stream += "100 792 26 30 re f\n";
      // Club Gold/Emerald Border (#D5A441)
      stream += "0.835 0.643 0.255 RG\n";
      stream += "1.2 w\n";
      stream += "100 792 26 30 re S\n";
      // Accent micro-stripe
      stream += "0.133 0.588 0.420 rg 102 795 22 2.5 re f\n";
      stream += "Q\n";

      // Club Short Code Lettering
      stream += "BT\n";
      stream += "/F1 7 Tf\n";
      stream += "1.0 1.0 1.0 rg\n";
      stream += "103 810 Td\n";
      stream += `(${escapePdfText(clubMeta.short)}) Tj\n`;
      stream += "ET\n";

      // Header divider line (x: 132, y: 794..822)
      stream += "q\n";
      stream += "0.800 0.835 0.882 RG\n";
      stream += "1 w\n";
      stream += "132 794 m 132 822 l S\n";
      stream += "Q\n";

      // Title text with Club name
      stream += "BT\n";
      stream += "/F1 11 Tf\n";
      stream += "0.078 0.169 0.271 rg\n";
      stream += "138 812 Td\n";
      stream += `(FERWAFA - RPL - ${escapePdfText(clubMeta.name.toUpperCase())}) Tj\n`;
      stream += "ET\n";

      // Reference & Page badge top right
      stream += "BT\n";
      stream += "/F1 8 Tf\n";
      stream += "0.078 0.169 0.271 rg\n";
      stream += "460 812 Td\n";
      stream += `(Page ${pageNum + 1} of ${totalPages}) Tj\n`;
      stream += "ET\n";

      // Subtitle text (placed at y=797, well above divider lines at y=780)
      stream += "BT\n";
      stream += "/F2 7.5 Tf\n";
      stream += "0.333 0.412 0.529 rg\n";
      stream += "138 797 Td\n";
      stream += "(RWANDA FOOTBALL FINANCIAL SUSTAINABILITY & CLUB LICENSING SYSTEM) Tj\n";
      stream += "ET\n";
    } else {
      // Header divider line (x: 102, y: 792..822)
      stream += "q\n";
      stream += "0.800 0.835 0.882 RG\n";
      stream += "1 w\n";
      stream += "102 794 m 102 822 l S\n";
      stream += "Q\n";

      // Title text: FERWAFA · RWANDA PREMIER LEAGUE
      stream += "BT\n";
      stream += "/F1 13 Tf\n";
      stream += "0.078 0.169 0.271 rg\n";
      stream += "108 812 Td\n";
      stream += "(FERWAFA - RWANDA PREMIER LEAGUE) Tj\n";
      stream += "ET\n";

      // Reference & Page badge top right
      stream += "BT\n";
      stream += "/F1 8 Tf\n";
      stream += "0.078 0.169 0.271 rg\n";
      stream += "460 812 Td\n";
      stream += `(Page ${pageNum + 1} of ${totalPages}) Tj\n`;
      stream += "ET\n";

      // Subtitle text (placed at y=797, well above divider lines at y=780)
      stream += "BT\n";
      stream += "/F2 7.5 Tf\n";
      stream += "0.333 0.412 0.529 rg\n";
      stream += "108 797 Td\n";
      stream += "(RWANDA FOOTBALL FINANCIAL SUSTAINABILITY & CLUB LICENSING SYSTEM) Tj\n";
      stream += "ET\n";
    }

    // 2. Decorative institutional top header bar
    // Placed well below the subtitle text (y=780, leaving 17pt gap below text)
    // Navy bar: #142B45 -> 20, 43, 69 -> 0.078, 0.169, 0.271
    stream += "q\n";
    stream += "0.078 0.169 0.271 rg\n";
    stream += "40 780 515 3 re f\n"; // 3pt header line (y: 780 to 783)

    // Emerald accent line: #22966B -> 0.133, 0.588, 0.420
    stream += "0.133 0.588 0.420 rg\n";
    stream += "40 774 515 1.5 re f\n"; // 1.5pt line (y: 774 to 775.5)
    stream += "Q\n";

    let currentY = 748;

    if (isFirstPage) {
      // Document Title
      stream += "BT\n";
      stream += "/F1 14 Tf\n";
      stream += "0.078 0.169 0.271 rg\n";
      stream += `40 ${currentY} Td\n`;
      stream += `(${escapePdfText(options.title)}) Tj\n`;
      stream += "ET\n";
      currentY -= 15;

      if (options.subtitle) {
        stream += "BT\n";
        stream += "/F2 9 Tf\n";
        stream += "0.333 0.412 0.529 rg\n";
        stream += `40 ${currentY} Td\n`;
        stream += `(${escapePdfText(options.subtitle)}) Tj\n`;
        stream += "ET\n";
        currentY -= 18;
      }

      // Metadata Panel Box
      // Light background: #F4F6F8 -> 0.957, 0.965, 0.973
      stream += "q\n";
      stream += "0.957 0.965 0.973 rg\n";
      stream += `40 ${currentY - 24} 515 28 re f\n`;
      stream += "0.886 0.910 0.941 RG\n";
      stream += `40 ${currentY - 24} 515 28 re S\n`;
      // Left vertical accent: Emerald #22966B
      stream += "0.133 0.588 0.420 rg\n";
      stream += `40 ${currentY - 24} 4 28 re f\n`;
      stream += "Q\n";

      // Meta texts inside box
      const dateLabel = options.dateRange || "Season 2025/26 Cycle";
      const clubLabel = options.club || "League-Wide (All 16 Clubs)";
      const exportDate = new Date().toISOString().split("T")[0];

      stream += "BT\n";
      stream += "/F1 8 Tf\n";
      stream += "0.078 0.169 0.271 rg\n";
      stream += `50 ${currentY - 14} Td\n`;
      stream += `(Audit Range: ${escapePdfText(dateLabel)}    |    Scope: ${escapePdfText(clubLabel)}    |    Date: ${exportDate}) Tj\n`;
      stream += "ET\n";

      currentY -= 36;

      // KPI Summary Cards (if present)
      if (options.summaryCards && options.summaryCards.length > 0) {
        const cardCount = Math.min(4, options.summaryCards.length);
        const cardWidth = (515 - (cardCount - 1) * 8) / cardCount;

        for (let i = 0; i < cardCount; i++) {
          const card = options.summaryCards[i];
          const cardX = 40 + i * (cardWidth + 8);

          // Card Box
          stream += "q\n";
          stream += "0.980 0.988 0.996 rg\n";
          stream += `${cardX} ${currentY - 32} ${cardWidth} 36 re f\n`;
          stream += "0.886 0.910 0.941 RG\n";
          stream += `${cardX} ${currentY - 32} ${cardWidth} 36 re S\n`;
          stream += "Q\n";

          // Card Label
          stream += "BT\n";
          stream += "/F1 7 Tf\n";
          stream += "0.392 0.455 0.545 rg\n";
          stream += `${cardX + 6} ${currentY - 8} Td\n`;
          stream += `(${escapePdfText(card.label).toUpperCase()}) Tj\n`;
          stream += "ET\n";

          // Card Value
          stream += "BT\n";
          stream += "/F1 11 Tf\n";
          stream += "0.078 0.169 0.271 rg\n";
          stream += `${cardX + 6} ${currentY - 22} Td\n`;
          stream += `(${escapePdfText(card.value)}) Tj\n`;
          stream += "ET\n";
        }

        currentY -= 48;
      }
    }

    // 3. Table Header & Data Rows
    if (options.headers && options.headers.length > 0) {
      const colCount = options.headers.length;
      const tableWidth = 515;
      const colWidth = tableWidth / colCount;

      // Table Header Row Background (Navy)
      stream += "q\n";
      stream += "0.078 0.169 0.271 rg\n";
      stream += `40 ${currentY - 14} ${tableWidth} 16 re f\n`;
      stream += "Q\n";

      // Header Texts
      for (let c = 0; c < colCount; c++) {
        stream += "BT\n";
        stream += "/F1 7.5 Tf\n";
        stream += "1.0 1.0 1.0 rg\n";
        stream += `${46 + c * colWidth} ${currentY - 9} Td\n`;
        stream += `(${escapePdfText(options.headers[c])}) Tj\n`;
        stream += "ET\n";
      }

      currentY -= 16;

      // Data Rows
      for (let rIdx = 0; rIdx < pageRows.length; rIdx++) {
        const row = pageRows[rIdx];
        const isEven = rIdx % 2 === 0;

        // Row background
        stream += "q\n";
        if (isEven) {
          stream += "0.973 0.980 0.988 rg\n"; // Subtle zebra
          stream += `40 ${currentY - 13} ${tableWidth} 14 re f\n`;
        }
        // Border bottom
        stream += "0.910 0.925 0.941 RG\n";
        stream += `40 ${currentY - 13} ${tableWidth} 14 re S\n`;
        stream += "Q\n";

        // Row cells
        for (let c = 0; c < colCount; c++) {
          const val = sanitizeStr(row[c]);
          stream += "BT\n";
          stream += "/F2 7.5 Tf\n";
          stream += "0.100 0.120 0.150 rg\n";
          stream += `${46 + c * colWidth} ${currentY - 9} Td\n`;
          // Truncate cell text if too long for column width
          const maxChars = Math.max(8, Math.floor(colWidth / 4.8));
          const truncated = val.length > maxChars ? val.slice(0, maxChars - 1) + "…" : val;
          stream += `(${escapePdfText(truncated)}) Tj\n`;
          stream += "ET\n";
        }

        currentY -= 14;
      }

      currentY -= 10;
    }

    // 4. Auditor Notes & Official Signature Block (on final page)
    if (pageNum === totalPages - 1) {
      if (options.notes) {
        stream += "q\n";
        stream += "0.996 0.992 0.969 rg\n"; // Light gold tint
        stream += `40 ${currentY - 26} 515 26 re f\n`;
        stream += "0.835 0.643 0.255 RG\n"; // Gold border
        stream += `40 ${currentY - 26} 515 26 re S\n`;
        stream += "Q\n";

        stream += "BT\n";
        stream += "/F1 7.5 Tf\n";
        stream += "0.471 0.208 0.059 rg\n";
        stream += `46 ${currentY - 11} Td\n`;
        stream += "(Compliance Verification Note:) Tj\n";
        stream += "ET\n";

        stream += "BT\n";
        stream += "/F2 7 Tf\n";
        stream += "0.350 0.200 0.050 rg\n";
        stream += `46 ${currentY - 21} Td\n`;
        const noteTrunc = options.notes.length > 120 ? options.notes.slice(0, 118) + "…" : options.notes;
        stream += `(${escapePdfText(noteTrunc)}) Tj\n`;
        stream += "ET\n";

        currentY -= 36;
      }

      // Official Sign-off lines
      stream += "q\n";
      stream += "0.580 0.639 0.722 RG\n";
      // Signature line 1
      stream += `60 ${currentY - 16} 140 0 re S\n`;
      // Signature line 2
      stream += `350 ${currentY - 16} 140 0 re S\n`;
      stream += "Q\n";

      stream += "BT\n";
      stream += "/F1 7 Tf\n";
      stream += "0.278 0.333 0.412 rg\n";
      stream += `60 ${currentY - 25} Td\n`;
      stream += "(Club Licensing Officer Stamp) Tj\n";
      stream += "ET\n";

      stream += "BT\n";
      stream += "/F1 7 Tf\n";
      stream += "0.278 0.333 0.412 rg\n";
      stream += `350 ${currentY - 25} Td\n`;
      stream += "(FERWAFA First Instance Body) Tj\n";
      stream += "ET\n";
    }

    // 5. Institutional Footer
    stream += "BT\n";
    stream += "/F2 7 Tf\n";
    stream += "0.450 0.500 0.580 rg\n";
    stream += "40 32 Td\n";
    stream += "(Federation Rwandaise de Football Association - RFSIS Official Confidential Document) Tj\n";
    stream += "ET\n";

    pageStreamContents.push(stream);
  }

  // --- Assemble PDF Objects ---
  // Object 1: Catalog
  // Object 2: Pages tree
  // Objects 3 to 3 + totalPages - 1: Page objects
  // Objects 3 + totalPages to 3 + 2*totalPages - 1: Content streams
  // Font objects: F1 (Helvetica-Bold), F2 (Helvetica)

  const catalogObjIndex = 1;
  const pagesObjIndex = 2;
  const firstPageObjIndex = 3;
  const firstContentObjIndex = firstPageObjIndex + totalPages;
  const font1ObjIndex = firstContentObjIndex + totalPages;
  const font2ObjIndex = font1ObjIndex + 1;
  const totalObjCount = font2ObjIndex;

  let buffer = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";

  const addObj = (objNum: number, content: string) => {
    xrefOffsets[objNum] = buffer.length;
    buffer += `${objNum} 0 obj\n${content}\nendobj\n`;
  };

  // 1: Catalog
  addObj(catalogObjIndex, `<< /Type /Catalog /Pages ${pagesObjIndex} 0 R >>`);

  // 2: Pages
  const pageRefs = [];
  for (let i = 0; i < totalPages; i++) {
    pageRefs.push(`${firstPageObjIndex + i} 0 R`);
  }
  addObj(pagesObjIndex, `<< /Type /Pages /Kids [${pageRefs.join(" ")}] /Count ${totalPages} >>`);

  // 3 to (3 + totalPages - 1): Page Objects
  for (let i = 0; i < totalPages; i++) {
    const pageObjNum = firstPageObjIndex + i;
    const contentObjNum = firstContentObjIndex + i;
    addObj(
      pageObjNum,
      `<< /Type /Page /Parent ${pagesObjIndex} 0 R /MediaBox [0 0 595.28 841.89] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 ${font1ObjIndex} 0 R /F2 ${font2ObjIndex} 0 R >> >> >>`
    );
  }

  // Content Streams
  for (let i = 0; i < totalPages; i++) {
    const contentObjNum = firstContentObjIndex + i;
    const stContent = pageStreamContents[i];
    const byteLength = new TextEncoder().encode(stContent).length;
    addObj(contentObjNum, `<< /Length ${byteLength} >>\nstream\n${stContent}\nendstream`);
  }

  // Fonts
  addObj(font1ObjIndex, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>`);
  addObj(font2ObjIndex, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`);

  // Xref
  const startXref = buffer.length;
  buffer += `xref\n0 ${totalObjCount + 1}\n`;
  buffer += `0000000000 65535 f \n`;

  for (let i = 1; i <= totalObjCount; i++) {
    const offset = xrefOffsets[i] || 0;
    buffer += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }

  // Trailer
  buffer += `trailer\n<< /Size ${totalObjCount + 1} /Root ${catalogObjIndex} 0 R >>\n`;
  buffer += `startxref\n${startXref}\n%%EOF\n`;

  const bytes = new TextEncoder().encode(buffer);
  return new Blob([bytes], { type: "application/pdf" });
}
