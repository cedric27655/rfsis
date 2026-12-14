import type { ReactNode } from "react";
import { Download, Sparkles, TrendingDown, TrendingUp, BrainCircuit, FileSpreadsheet, FileText, FileDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RecordStatus, ReqStatus, Severity } from "@/lib/mock-data";

export type HeaderImage = "pitch" | "stadium" | "lights" | "city" | "facade";

export { RfsisLogo as Logo, RfsisShield } from "./RfsisLogo";
export { RwandanFootballNewsWidget } from "./RwandanFootballNews";
export { ChartDownloadMenu } from "./ChartDownloadMenu";
import { RwandanFootballNewsWidget } from "./RwandanFootballNews";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  image,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  image?: HeaderImage;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-stretch md:justify-between md:gap-6">
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[13px] text-muted-foreground font-medium">
            <span className="h-3 w-1 rounded-xs bg-[#D5A441]" aria-hidden />
            {eyebrow}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold leading-tight text-foreground md:text-[1.75rem]">{title}</h1>
          {description && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="hidden shrink-0 md:flex">
        <RwandanFootballNewsWidget />
      </div>
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  ai,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  ai?: boolean;
}) {
  return (
    <section
      className={cn(
        "relative rounded-lg border bg-card p-5",
        ai && "border-l-[3px] border-l-ai",
        className,
      )}
    >
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && (
              <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                {title}
                {ai && <AiChip />}
              </h3>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function AiChip({ label = "AI" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-ai/30 bg-ai/10 px-1.5 py-0.5 text-[11px] font-semibold text-ai">
      <Sparkles className="h-3 w-3" />
      {label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  delta,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  delta?: number;
  icon?: ReactNode;
  tone?: "default" | "pitch" | "ink" | "ai";
}) {
  const dark = tone !== "default";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border p-4",
        tone === "default" && "bg-card",
        tone === "pitch" && "border-transparent bg-primary text-primary-foreground",
        tone === "ink" && "border-transparent bg-ink text-ink-foreground",
        tone === "ai" && "border-transparent bg-ai text-ai-foreground",
      )}
    >
      {dark && <div className="pitch-lines pointer-events-none absolute inset-0" />}
      <div className="relative flex items-start justify-between gap-2">
        <p className={cn("text-[13px] font-medium", dark ? "opacity-85" : "text-muted-foreground")}>{label}</p>
        {icon && <span className={cn("shrink-0", dark ? "opacity-80" : "text-primary")}>{icon}</span>}
      </div>
      <p className="font-display relative mt-2 text-[2rem] font-semibold leading-none tabular">{value}</p>
      <div className="relative mt-2 flex items-center gap-2 text-xs">
        {delta !== undefined && (
          <span className={cn("inline-flex items-center gap-0.5 font-semibold", dark ? "" : delta >= 0 ? "text-success" : "text-destructive")}>
            {delta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(delta)}%
          </span>
        )}
        {hint && <span className={dark ? "opacity-80" : "text-muted-foreground"}>{hint}</span>}
      </div>
    </div>
  );
}

const sevStyles: Record<Severity, string> = {
  low: "bg-sky/12 text-sky border-sky/30",
  medium: "bg-warning/15 text-gold-foreground border-warning/40",
  high: "bg-orange/15 text-orange border-orange/40",
  critical: "bg-destructive/12 text-destructive border-destructive/40",
};

export function SeverityBadge({ s }: { s: Severity }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold capitalize", sevStyles[s])}>
      <span className={cn("h-1.5 w-1.5 rounded-full bg-current", s === "critical" && "animate-ai-pulse")} />
      {s}
    </span>
  );
}

const statusStyles: Record<RecordStatus, string> = {
  draft: "bg-muted text-muted-foreground border-border",
  submitted: "bg-sky/12 text-sky border-sky/30",
  verified: "bg-success/12 text-success border-success/30",
  flagged: "bg-destructive/12 text-destructive border-destructive/30",
};

export function StatusBadge({ s }: { s: RecordStatus }) {
  return (
    <span className={cn("inline-flex rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold capitalize", statusStyles[s])}>
      {s}
    </span>
  );
}

export function ReqBadge({ s }: { s: ReqStatus }) {
  return <AuditStatusBadge status={reqToAudit(s)} />;
}

export function ConfidenceBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-ai" style={{ width: `${value}%` }} />
      </div>
      <span className="tabular w-9 text-right text-[11px] font-semibold text-muted-foreground">{value}%</span>
    </div>
  );
}

export function RiskGauge({ score, size = 120 }: { score: number; size?: number }) {
  const r = size / 2 - 10;
  const c = Math.PI * r;
  const pct = score / 100;
  const tone =
    score >= 75 ? "stroke-destructive" : score >= 55 ? "stroke-orange" : score >= 35 ? "stroke-warning" : "stroke-success";
  return (
    <svg width={size} height={size / 2 + 14} viewBox={`0 0 ${size} ${size / 2 + 14}`}>
      <path
        d={`M 10 ${size / 2} A ${r} ${r} 0 0 1 ${size - 10} ${size / 2}`}
        className="fill-none stroke-muted"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d={`M 10 ${size / 2} A ${r} ${r} 0 0 1 ${size - 10} ${size / 2}`}
        className={cn("fill-none transition-all", tone)}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
      />
      <text x="50%" y={size / 2 - 2} textAnchor="middle" className="fill-foreground font-display text-3xl font-semibold">
        {score}
      </text>
      <text x="50%" y={size / 2 + 12} textAnchor="middle" className="fill-muted-foreground text-[9px]">
        risk score
      </text>
    </svg>
  );
}

export { OfficialClubCrest } from "./OfficialClubLogos";
import { OfficialClubCrest } from "./OfficialClubLogos";

export function ClubCrest({ short, className }: { short: string; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center justify-center shrink-0 drop-shadow-xs", className || "h-7 w-6")}
      aria-label={`${short} Official Crest`}
    >
      <OfficialClubCrest short={short} className="h-full w-full object-contain" />
    </span>
  );
}

export function ExportMenu({
  label = "Export",
  onCSV,
  onFormat,
  onExportAll,
}: {
  label?: string;
  onCSV?: () => void;
  onFormat?: (f: "PDF" | "Excel") => void;
  onExportAll?: (f: "PDF" | "Excel") => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 font-medium">
          <Download className="h-4 w-4 text-[#176B4D]" />
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Current View Export</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {onCSV && (
          <DropdownMenuItem onClick={onCSV} className="cursor-pointer">
            <FileDown className="mr-2 h-4 w-4 text-[#142B45]" /> CSV Data File
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => onFormat?.("PDF")} className="cursor-pointer">
          <FileText className="mr-2 h-4 w-4 text-destructive" /> PDF Report (Printable)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onFormat?.("Excel")} className="cursor-pointer">
          <FileSpreadsheet className="mr-2 h-4 w-4 text-[#176B4D]" /> Excel Workbook (.xls)
        </DropdownMenuItem>

        {onExportAll && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[11px] text-muted-foreground uppercase tracking-wider">
              Export All System Data
            </DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onExportAll("PDF")} className="cursor-pointer font-semibold text-primary">
              <FileText className="mr-2 h-4 w-4 text-destructive" /> Export All in PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExportAll("Excel")} className="cursor-pointer font-semibold text-primary">
              <FileSpreadsheet className="mr-2 h-4 w-4 text-[#176B4D]" /> Export All in Excel
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AiThinking({ label = "AI is analysing" }: { label?: string }) {
  return (
    <div className="relative overflow-hidden rounded-md border border-ai/30 bg-ai/5 px-4 py-3 text-sm text-foreground">
      <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-ai/20 to-transparent animate-ai-scan" />
      <span className="relative flex items-center gap-2">
        <BrainCircuit className="h-4 w-4 text-ai animate-ai-pulse" />
        {label}…
      </span>
    </div>
  );
}

/* ---------- Audit language ----------
 * Four tiers of information that must never be visually confused:
 *   AI observation  ·  Calculated indicator  ·  Auditor-verified finding  ·  Official decision
 */
export type EvidenceKind = "ai" | "calculated" | "verified" | "official";

const EVIDENCE: Record<EvidenceKind, { label: string; hint: string; cls: string }> = {
  ai: { label: "AI observation", hint: "Generated by a model. Not an audit conclusion until an auditor confirms it.", cls: "border-ai/40 bg-ai/10 text-ai" },
  calculated: { label: "Calculated indicator", hint: "Arithmetic from submitted records. Not an opinion.", cls: "border-[#1D3A59]/30 bg-[#1D3A59]/8 text-[#1D3A59]" },
  verified: { label: "Auditor-verified", hint: "Confirmed by a named auditor.", cls: "border-primary/40 bg-primary text-primary-foreground" },
  official: { label: "Official decision", hint: "Issued by the licensing authority.", cls: "border-gold bg-gold text-gold-foreground" },
};

export function EvidenceBadge({ kind, className }: { kind: EvidenceKind; className?: string }) {
  const e = EVIDENCE[kind];
  return (
    <span title={e.hint} className={cn("inline-flex items-center whitespace-nowrap rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold", e.cls, className)}>
      {e.label}
    </span>
  );
}

export type AuditStatus = "compliant" | "minor" | "major" | "non-compliant" | "review";

const AUDIT: Record<AuditStatus, { label: string; cls: string }> = {
  compliant: { label: "Compliant", cls: "border-primary/30 bg-primary/10 text-primary" },
  minor: { label: "Minor issues", cls: "border-warning/50 bg-warning/15 text-[#7A5200]" },
  major: { label: "Major issues", cls: "border-orange/40 bg-orange/12 text-[#9A4510]" },
  "non-compliant": { label: "Non-compliant", cls: "border-destructive/40 bg-destructive/10 text-destructive" },
  review: { label: "Under review", cls: "border-[#1D3A59]/30 bg-[#1D3A59]/8 text-[#1D3A59]" },
};

export function AuditStatusBadge({ status }: { status: AuditStatus }) {
  const a = AUDIT[status];
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold", a.cls)}>{a.label}</span>;
}

export const reqToAudit = (s: "met" | "partial" | "missing" | "review"): AuditStatus =>
  s === "met" ? "compliant" : s === "partial" ? "minor" : s === "missing" ? "non-compliant" : "review";

export const severityToAudit = (s: Severity): AuditStatus =>
  s === "low" ? "compliant" : s === "medium" ? "minor" : s === "high" ? "major" : "non-compliant";

export function EvidenceLegend() {
  const rows: [EvidenceKind, string][] = [
    ["ai", "A model noticed something unusual. It is a lead, not a conclusion."],
    ["calculated", "Plain arithmetic on submitted records, such as ratios and totals."],
    ["verified", "An auditor reviewed the evidence and confirmed the finding."],
    ["official", "A decision issued by the licensing authority."],
  ];
  return (
    <section aria-label="How to read findings" className="rounded-lg border bg-card px-4 py-3">
      <h2 className="text-sm font-semibold">How to read findings in this system</h2>
      <ul className="mt-2 grid gap-x-6 gap-y-2 text-xs text-muted-foreground md:grid-cols-2 xl:grid-cols-4">
        {rows.map(([k, t]) => (
          <li key={k} className="flex flex-col items-start gap-1"><EvidenceBadge kind={k} />{t}</li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">AI assists auditors. It does not replace their judgement and it never issues a licensing decision.</p>
    </section>
  );
}
