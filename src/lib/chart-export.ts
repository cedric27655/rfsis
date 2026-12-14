import { toast } from "sonner";
import { downloadCSV, downloadExcel, downloadPDFReport } from "./export";

export interface ChartExportOptions {
  containerId: string;
  title: string;
  subtitle?: string;
  data?: Record<string, unknown>[];
  headers?: string[];
  club?: string;
  dateRange?: string;
}

/**
 * Downloads a chart or 3D WebGL scene as a crisp high-resolution PNG image or SVG vector file.
 * Supports:
 * - 3D WebGL Canvas graphics (Three.js / React Three Fiber scenes)
 * - 2D SVG vector charts (Recharts / SVG graphics)
 */
export async function downloadChartAsImage(
  containerId: string,
  title: string,
  format: "PNG" | "SVG" = "PNG"
): Promise<void> {
  const container = document.getElementById(containerId);
  if (!container) {
    toast.error("Chart container not found", {
      description: `Could not locate element with id '${containerId}'`,
    });
    return;
  }

  // Check for 3D WebGL Canvas first (e.g. Three.js scenes), or 2D SVG chart
  const webglCanvas = container.querySelector("canvas");
  const svg = container.querySelector("svg");

  if (!webglCanvas && !svg) {
    toast.error("No chart graphic found", {
      description: "Ensure the chart or 3D view is fully rendered before exporting.",
    });
    return;
  }

  const safeFilename = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "chart"}-${format.toLowerCase()}.${format.toLowerCase()}`;

  // ==========================================
  // CASE 1: 3D WebGL Canvas Export (Three.js)
  // ==========================================
  if (webglCanvas && (!svg || webglCanvas.offsetWidth > 0)) {
    try {
      const rect = webglCanvas.getBoundingClientRect();
      const width = Math.max(400, Math.round(rect.width || webglCanvas.width));
      const height = Math.max(300, Math.round(rect.height || webglCanvas.height));
      const scale = 2; // High-resolution retina output
      const headerHeight = 70;
      const footerHeight = 35;

      const composite = document.createElement("canvas");
      composite.width = width * scale;
      composite.height = (height + headerHeight + footerHeight) * scale;
      const ctx = composite.getContext("2d");

      if (!ctx) {
        throw new Error("Unable to create canvas 2D context");
      }

      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = "#EEF2F5"; // Matches 3D stage background
      ctx.fillRect(0, 0, width, height + headerHeight + footerHeight);

      // Top branding banner
      drawReportHeader(ctx, width, title, "RFSIS · 3D FINANCIAL SUSTAINABILITY WORKBENCH", "Interactive 3D Spatial Model");

      // Draw 3D WebGL Canvas content
      try {
        ctx.drawImage(webglCanvas, 0, headerHeight, width, height);
      } catch (drawErr) {
        console.warn("Direct drawImage on WebGL canvas failed, using toDataURL fallback:", drawErr);
        const dataUrl = webglCanvas.toDataURL("image/png");
        const tempImg = new Image();
        tempImg.src = dataUrl;
        await new Promise<void>((res, rej) => {
          tempImg.onload = () => res();
          tempImg.onerror = rej;
        });
        ctx.drawImage(tempImg, 0, headerHeight, width, height);
      }

      // Footer
      drawReportFooter(ctx, width, height, headerHeight);

      if (format === "SVG") {
        // Embed high-res raster data inside a valid standalone SVG wrapper
        const pngData = composite.toDataURL("image/png");
        const svgContent = `<?xml version="1.0" standalone="no"?>\r\n` +
          `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
          `width="${width * scale}" height="${(height + headerHeight + footerHeight) * scale}" ` +
          `viewBox="0 0 ${width * scale} ${(height + headerHeight + footerHeight) * scale}">\r\n` +
          `  <image width="${width * scale}" height="${(height + headerHeight + footerHeight) * scale}" href="${pngData}" />\r\n` +
          `</svg>`;
        const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
        triggerDownload(blob, safeFilename);
        toast.success(`Exported ${safeFilename}`, {
          description: "3D visualization exported as SVG file.",
          duration: 2500,
        });
        return;
      }

      composite.toBlob((blob) => {
        if (blob) {
          triggerDownload(blob, safeFilename);
          toast.success(`Exported ${safeFilename}`, {
            description: "High-resolution 3D graph image downloaded.",
            duration: 2500,
          });
        } else {
          toast.error("Failed to generate 3D image file");
        }
      }, "image/png");
      return;
    } catch (err) {
      console.error("3D export failed:", err);
      toast.error("Failed to export 3D view", {
        description: "Please ensure the 3D scene is visible on screen.",
      });
      return;
    }
  }

  // ==========================================
  // CASE 2: 2D SVG Vector Chart Export (Recharts)
  // ==========================================
  if (svg) {
    // Clone SVG and copy inline styles to ensure standalone rendering
    const clonedSvg = svg.cloneNode(true) as SVGSVGElement;
    const bbox = svg.getBoundingClientRect();
    const width = Math.max(300, Math.round(bbox.width || 600));
    const height = Math.max(200, Math.round(bbox.height || 340));

    clonedSvg.setAttribute("width", `${width}`);
    clonedSvg.setAttribute("height", `${height}`);
    clonedSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    clonedSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    // Inline computed styles for all text and path elements so external CSS classes don't disappear
    const originalElements = Array.from(svg.querySelectorAll<SVGElement>("*"));
    const clonedElements = Array.from(clonedSvg.querySelectorAll<SVGElement>("*"));

    for (let i = 0; i < originalElements.length; i++) {
      const orig = originalElements[i];
      const clone = clonedElements[i];
      if (!clone || !orig) continue;

      const computed = window.getComputedStyle(orig);
      if (computed.fill && computed.fill !== "none") {
        clone.setAttribute("fill", computed.fill);
      }
      if (computed.stroke && computed.stroke !== "none") {
        clone.setAttribute("stroke", computed.stroke);
        clone.setAttribute("stroke-width", computed.strokeWidth || "1");
      }
      if (computed.fontFamily) {
        clone.setAttribute("font-family", computed.fontFamily);
      }
      if (computed.fontSize) {
        clone.setAttribute("font-size", computed.fontSize);
      }
      if (computed.fontWeight) {
        clone.setAttribute("font-weight", computed.fontWeight);
      }
    }

    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(clonedSvg);

    // If format is SVG, download directly as vector file
    if (format === "SVG") {
      svgString = '<?xml version="1.0" standalone="no"?>\r\n' + svgString;
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      triggerDownload(blob, safeFilename);
      toast.success(`Exported ${safeFilename}`, {
        description: "Vector SVG chart downloaded to your device.",
        duration: 2500,
      });
      return;
    }

    // If format is PNG, render at 2x resolution to an offscreen Canvas
    return new Promise<void>((resolve, reject) => {
      const img = new Image();
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        try {
          const scale = 2; // 2x for sharp retina graphics
          const headerHeight = 70; // Header banner for branding
          const footerHeight = 35; // Footer bar
          const canvas = document.createElement("canvas");
          canvas.width = width * scale;
          canvas.height = (height + headerHeight + footerHeight) * scale;
          const ctx = canvas.getContext("2d");

          if (!ctx) {
            throw new Error("Unable to create canvas 2D context");
          }

          ctx.scale(scale, scale);

          // Solid background
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, width, height + headerHeight + footerHeight);

          // Top branding banner
          drawReportHeader(ctx, width, title, "RFSIS · FINANCIAL SUSTAINABILITY & CLUB LICENSING", "First Instance Body Certified");

          // Draw Chart Graphics
          ctx.drawImage(img, 0, headerHeight, width, height);

          // Footer
          drawReportFooter(ctx, width, height, headerHeight);

          // Convert to PNG Blob and Trigger Download
          canvas.toBlob((blob) => {
            URL.revokeObjectURL(url);
            if (blob) {
              triggerDownload(blob, safeFilename);
              toast.success(`Exported ${safeFilename}`, {
                description: "High-resolution chart graphic downloaded.",
                duration: 2500,
              });
              resolve();
            } else {
              reject(new Error("Canvas toBlob failed"));
            }
          }, "image/png");
        } catch (err) {
          URL.revokeObjectURL(url);
          toast.error("Failed to generate chart image");
          reject(err);
        }
      };

      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        toast.error("Failed to render chart SVG");
        reject(err);
      };

      img.src = url;
    });
  }
}

function drawReportHeader(
  ctx: CanvasRenderingContext2D,
  width: number,
  title: string,
  sublabel: string,
  badgeText: string
) {
  // Navy accent bar
  ctx.fillStyle = "#142B45";
  ctx.fillRect(0, 0, width, 5);

  // Emerald accent bar
  ctx.fillStyle = "#22966B";
  ctx.fillRect(0, 5, width, 2);

  // Header institutional text
  ctx.fillStyle = "#142B45";
  ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("FERWAFA · RWANDA PREMIER LEAGUE", 16, 28);

  ctx.fillStyle = "#556987";
  ctx.font = "10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(sublabel, 16, 42);

  // Chart Title
  ctx.fillStyle = "#142B45";
  ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText(title, 16, 62);

  // Date Stamp on right side of header
  const dateStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  ctx.fillStyle = "#64748B";
  ctx.font = "9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`Exported: ${dateStr}`, width - 16, 32);
  ctx.fillText(badgeText, width - 16, 46);
  ctx.textAlign = "left";

  // Thin divider under header
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, 70);
  ctx.lineTo(width - 16, 70);
  ctx.stroke();
}

function drawReportFooter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  headerHeight: number
) {
  const footerY = headerHeight + height;
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, footerY);
  ctx.lineTo(width - 16, footerY);
  ctx.stroke();

  ctx.fillStyle = "#94A3B8";
  ctx.font = "9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("Fédération Rwandaise de Football Association · Official Analytics Export", 16, footerY + 22);

  ctx.textAlign = "right";
  ctx.fillText("Confidential · Season 2025/26", width - 16, footerY + 22);
  ctx.textAlign = "left";
}

/**
 * Exports the raw data underpinning a chart as Excel, CSV, or an official PDF report.
 */
export function downloadChartData(
  options: ChartExportOptions,
  format: "Excel" | "CSV" | "PDF"
) {
  const { title, subtitle, data, headers, club, dateRange } = options;

  if (!data || data.length === 0) {
    toast.error("No underlying data available for this chart");
    return;
  }

  const safeTitle = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  if (format === "CSV") {
    downloadCSV(`${safeTitle}-data.csv`, data);
    return;
  }

  if (format === "Excel") {
    downloadExcel(`${safeTitle}-data.xls`, data, {
      title,
      club: club || "Rwanda Premier League",
      dateRange: dateRange || "Season 2025/26",
      sheetName: title.slice(0, 28),
    });
    return;
  }

  if (format === "PDF") {
    const tableHeaders = headers || Object.keys(data[0]).map((k) => formatHeader(k));
    const rawKeys = Object.keys(data[0]);
    const tableRows = data.map((item) =>
      rawKeys.map((k) => {
        const val = item[k];
        if (typeof val === "number") return val.toLocaleString();
        return String(val ?? "—");
      })
    );

    // Build KPI Summary Cards from numeric aggregates if available
    const numericKeys = rawKeys.filter((k) => typeof data[0][k] === "number");
    const summaryCards = numericKeys.slice(0, 3).map((k) => {
      const sum = data.reduce((acc, row) => acc + (Number(row[k]) || 0), 0);
      return {
        label: `Total ${formatHeader(k)}`,
        value: typeof data[0][k] === "number" && String(data[0][k]).includes(".") ? sum.toFixed(2) : Math.round(sum).toLocaleString(),
        hint: `Aggregate across ${data.length} periods`,
      };
    });

    downloadPDFReport(`${safeTitle}-report.pdf`, {
      title,
      subtitle: subtitle || "Official regulatory chart dataset and metric report.",
      club: club || "Rwanda Premier League (All 16 Clubs)",
      dateRange: dateRange || "Season 2025/26 Cycle",
      headers: tableHeaders,
      rows: tableRows,
      summaryCards: summaryCards.length > 0 ? summaryCards : undefined,
      notes: "This dataset is exported from the official FERWAFA RFSIS analytics engine for club licensing and financial sustainability verification.",
    });
  }
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatHeader(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}
