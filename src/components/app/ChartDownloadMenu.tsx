import { useState } from "react";
import { Download, Image as ImageIcon, FileCode2, FileText, FileSpreadsheet, FileDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downloadChartAsImage, downloadChartData } from "@/lib/chart-export";
import { cn } from "@/lib/utils";

export interface ChartDownloadMenuProps {
  containerId: string;
  title: string;
  subtitle?: string;
  data?: Record<string, unknown>[] | any[];
  headers?: string[];
  club?: string;
  dateRange?: string;
  className?: string;
  variant?: "button" | "icon";
}

/**
 * ChartDownloadMenu
 * An institutional dropdown button allowing users to download any chart
 * as a high-resolution PNG image, SVG vector graphic, official PDF report
 * (with FERWAFA and Rwanda Premier League logos), or Excel / CSV dataset.
 */
export function ChartDownloadMenu({
  containerId,
  title,
  subtitle,
  data,
  headers,
  club,
  dateRange,
  className,
  variant = "button",
}: ChartDownloadMenuProps) {
  const [downloadingImage, setDownloadingImage] = useState(false);

  const handleDownloadImage = async (format: "PNG" | "SVG") => {
    try {
      setDownloadingImage(true);
      await downloadChartAsImage(containerId, title, format);
    } finally {
      setDownloadingImage(false);
    }
  };

  const handleDownloadData = (format: "Excel" | "CSV" | "PDF") => {
    downloadChartData(
      {
        containerId,
        title,
        subtitle,
        data: (data || []) as Record<string, unknown>[],
        headers,
        club,
        dateRange,
      },
      format
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "icon" ? (
          <Button
            variant="ghost"
            size="icon"
            className={cn("h-7 w-7 text-muted-foreground hover:text-foreground", className)}
            title={`Download ${title} chart & data`}
          >
            {downloadingImage ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5 text-primary" />
            )}
            <span className="sr-only">Download chart</span>
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "h-7 gap-1.5 px-2.5 text-xs font-medium text-foreground hover:bg-accent border-border/80 shadow-xs",
              className
            )}
          >
            {downloadingImage ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            ) : (
              <Download className="h-3.5 w-3.5 text-primary" />
            )}
            <span>Download</span>
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-58 shadow-lg">
        <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
          Export Chart Graphic
        </DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => handleDownloadImage("PNG")}
          className="cursor-pointer gap-2 text-xs"
        >
          <ImageIcon className="h-4 w-4 text-[#142B45]" />
          <span>PNG Image (High Resolution)</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleDownloadImage("SVG")}
          className="cursor-pointer gap-2 text-xs"
        >
          <FileCode2 className="h-4 w-4 text-[#22966B]" />
          <span>SVG Vector Graphic</span>
        </DropdownMenuItem>

        {data && data.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Chart Report &amp; Data
            </DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => handleDownloadData("PDF")}
              className="cursor-pointer gap-2 text-xs font-medium text-destructive"
            >
              <FileText className="h-4 w-4 text-destructive" />
              <span>Official PDF Report</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDownloadData("Excel")}
              className="cursor-pointer gap-2 text-xs font-medium text-[#176B4D]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#176B4D]" />
              <span>Excel Workbook (.xls)</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDownloadData("CSV")}
              className="cursor-pointer gap-2 text-xs"
            >
              <FileDown className="h-4 w-4 text-muted-foreground" />
              <span>CSV Raw Data</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
