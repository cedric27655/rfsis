import { useState, useId } from "react";
import { Calendar, Download, RotateCcw, FileSpreadsheet, FileText, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onChange: (range: DateRange) => void;
  onExport?: (format: "PDF" | "Excel" | "CSV") => void;
  onExportAll?: (format: "PDF" | "Excel") => void;
  exportLabel?: string;
  title?: string;
  description?: string;
  className?: string;
  compact?: boolean;
}

export function DateRangeFilter({
  startDate,
  endDate,
  onChange,
  onExport,
  onExportAll,
  exportLabel = "Download Report / Graph Data",
  title = "Date Range Picker (Start Date – End Date)",
  description = "Select dates to filter records, charts, and report exports according to your required audit period.",
  className,
  compact = false,
}: DateRangeFilterProps) {
  const startId = useId();
  const endId = useId();

  const presets = [
    { label: "Full 2025/26 Cycle", start: "2025-07-01", end: "2026-06-30" },
    { label: "Q1 2025/26", start: "2025-07-01", end: "2025-09-30" },
    { label: "Q2 2025/26", start: "2025-10-01", end: "2025-12-31" },
    { label: "Q3 2026", start: "2026-01-01", end: "2026-03-31" },
    { label: "Q4 2026", start: "2026-04-01", end: "2026-06-30" },
    { label: "All History", start: "2023-01-01", end: "2026-12-31" },
  ];

  const handlePreset = (start: string, end: string) => {
    onChange({ startDate: start, endDate: end });
  };

  const handleReset = () => {
    onChange({ startDate: "2025-07-01", endDate: "2026-06-30" });
  };

  const isFiltered = startDate !== "2025-07-01" || endDate !== "2026-06-30";

  if (compact) {
    return (
      <div className={cn("flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-2 text-xs", className)}>
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <Calendar className="h-3.5 w-3.5 text-[#176B4D]" />
          <span>Range:</span>
        </div>
        <div className="flex items-center gap-1">
          <Input
            type="date"
            value={startDate}
            onChange={(e) => onChange({ startDate: e.target.value, endDate })}
            className="h-7 w-[125px] text-xs px-2 bg-background"
          />
          <span className="text-muted-foreground">–</span>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => onChange({ startDate, endDate: e.target.value })}
            className="h-7 w-[125px] text-xs px-2 bg-background"
          />
        </div>
        {onExport && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="h-7 text-xs px-2">
                <Download className="mr-1 h-3 w-3 text-[#176B4D]" />
                Download
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filtered Data Export</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onExport("PDF")}>PDF Document</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport("Excel")}>Excel (.xls)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport("CSV")}>CSV (raw data)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4 shadow-xs transition hover:border-[#142B45]/30",
        className
      )}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Title and Description */}
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#142B45]/10 text-[#142B45]">
              <Calendar className="h-4 w-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {title}
            </h3>
            {isFiltered && (
              <span className="rounded-full bg-[#D5A441]/20 px-2 py-0.5 text-[10px] font-semibold text-[#8C6514]">
                Active Filter
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {description}
          </p>
        </div>

        {/* Export Button (If provided) */}
        {onExport && (
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="pitch"
                  className="bg-[#142B45] hover:bg-[#1D3A59] text-white shadow-xs text-xs font-medium"
                >
                  <Download className="mr-1.5 h-3.5 w-3.5 text-[#D5A441]" />
                  {exportLabel}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Download Filtered Report</DropdownMenuLabel>
                <div className="px-2 py-1 text-[11px] text-muted-foreground">
                  Range: {startDate} to {endDate}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onExport("PDF")} className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4 text-destructive" />
                  PDF Report (Printable)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExport("Excel")} className="cursor-pointer">
                  <FileSpreadsheet className="mr-2 h-4 w-4 text-[#176B4D]" />
                  Excel Workbook (.xls)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExport("CSV")} className="cursor-pointer">
                  <FileDown className="mr-2 h-4 w-4 text-[#142B45]" />
                  CSV Tabular Data
                </DropdownMenuItem>
                {onExportAll && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Export All System Data
                    </DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => onExportAll("PDF")} className="cursor-pointer font-semibold text-primary">
                      <FileText className="mr-2 h-4 w-4 text-destructive" />
                      Export All in PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onExportAll("Excel")} className="cursor-pointer font-semibold text-primary">
                      <FileSpreadsheet className="mr-2 h-4 w-4 text-[#176B4D]" />
                      Export All in Excel
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Inputs & Quick Preset Row */}
      <div className="mt-3.5 flex flex-col gap-3 pt-3 border-t border-border/60 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Start Date */}
          <div className="flex items-center gap-1.5">
            <Label htmlFor={startId} className="text-xs font-medium text-muted-foreground">
              Start Date:
            </Label>
            <Input
              id={startId}
              type="date"
              value={startDate}
              onChange={(e) => onChange({ startDate: e.target.value, endDate })}
              className="h-8 w-36 text-xs bg-background"
            />
          </div>

          <span className="hidden text-muted-foreground sm:inline">–</span>

          {/* End Date */}
          <div className="flex items-center gap-1.5">
            <Label htmlFor={endId} className="text-xs font-medium text-muted-foreground">
              End Date:
            </Label>
            <Input
              id={endId}
              type="date"
              value={endDate}
              onChange={(e) => onChange({ startDate, endDate: e.target.value })}
              className="h-8 w-36 text-xs bg-background"
            />
          </div>

          {isFiltered && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleReset}
              className="h-8 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="mr-1 h-3 w-3" />
              Reset Range
            </Button>
          )}
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-muted-foreground mr-1">Presets:</span>
          {presets.map((p) => {
            const active = startDate === p.start && endDate === p.end;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => handlePreset(p.start, p.end)}
                className={cn(
                  "rounded-md px-2 py-1 text-[11px] font-medium transition-colors border",
                  active
                    ? "bg-[#142B45] text-white border-[#142B45]"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground border-transparent"
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
