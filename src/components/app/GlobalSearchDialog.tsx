import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Search,
  X,
  Building2,
  Receipt,
  ShieldAlert,
  FileText,
  Compass,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  ClipboardCheck,
  Lock,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { clubs, riskFlags, clubById, MODULES, type Club } from "@/lib/mock-data";
import { useRecords } from "@/lib/records-store";
import { useLicensingStore } from "@/lib/licensing-store";
import { useRole } from "@/lib/role-context";
import { OfficialClubCrest } from "@/components/app/OfficialClubLogos";
import { cn } from "@/lib/utils";

export type FilterTab = "all" | "clubs" | "licensing" | "records" | "flags" | "documents" | "pages";

export const SYSTEM_PAGES: Array<{
  label: string;
  to: string;
  desc: string;
  module: (typeof MODULES)[number] | null;
}> = [
  {
    label: "Executive Dashboard",
    to: "/dashboard",
    desc: "Financial KPI overview, metrics & compliance radar",
    module: null,
  },
  {
    label: "Financial Data & Ledger",
    to: "/financial-data",
    desc: "Club revenue, payroll, debt, balance sheet & audit ledger",
    module: MODULES[0],
  },
  {
    label: "AI Risk Monitoring",
    to: "/ai-risk",
    desc: "Automated anomaly detection, article breaches & predictive alerts",
    module: MODULES[3],
  },
  {
    label: "Club Licensing Findings",
    to: "/licensing",
    desc: "Criterion verification, FIB compliance matrix & requirements",
    module: MODULES[2],
  },
  {
    label: "Sustainability Analysis",
    to: "/analysis",
    desc: "Multi-year trends, cash flow runway & squad cost ratio",
    module: MODULES[1],
  },
  {
    label: "Analytics Workbench",
    to: "/analytics-workbench",
    desc: "Interactive scatter, bar, radar and 3D comparisons",
    module: MODULES[1],
  },
  {
    label: "Regulatory Reporting",
    to: "/reports",
    desc: "Official PDF dossiers, scorecards & audit print compilation",
    module: MODULES[4],
  },
  {
    label: "Licensing Document Centre",
    to: "/documents",
    desc: "Official licensing regulations, extracted requirements & club evidence",
    module: MODULES[2],
  },
  {
    label: "Access & Audit",
    to: "/access",
    desc: "Role permissions, session logs & compliance audit trail",
    module: MODULES[5],
  },
  {
    label: "Session Management",
    to: "/sessions",
    desc: "Active login sessions, device controls & security management",
    module: null,
  },
  {
    label: "Help & Regulatory Support",
    to: "/help",
    desc: "Licensing office contact, user manuals & FAQ knowledgebase",
    module: null,
  },
];

const GENERIC_CLUB_TOKENS = new Set([
  "fc",
  "sc",
  "united",
  "sports",
  "victory",
  "city",
  "kigali",
  "club",
  "as",
]);

function matchesClubAlias(club: Club, q: string): boolean {
  if (!q) return true;
  if (
    club.name.toLowerCase().includes(q) ||
    club.short.toLowerCase().includes(q) ||
    club.city.toLowerCase().includes(q) ||
    club.licenseStatus.toLowerCase().includes(q)
  ) {
    return true;
  }
  if (club.id === "kcf" && ("as kigali fc".includes(q) || q.includes("as kigali") || q === "ask")) {
    return true;
  }
  return false;
}

function matchesDistinctClubName(club: Club, q: string): boolean {
  if (q.length < 2) return false;
  if (club.id === "kcf" && (q.includes("as kigali") || q === "ask")) return true;
  const shortLower = club.short.toLowerCase();
  const queryWords = q.split(/[\s,.-]+/).filter((w) => w.length >= 2);
  if (shortLower === q || queryWords.includes(shortLower)) return true;
  if (GENERIC_CLUB_TOKENS.has(q)) return false;

  const distinctiveWords = club.name
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !GENERIC_CLUB_TOKENS.has(w));

  return distinctiveWords.some((word) => q.includes(word) || (q.length >= 3 && word.startsWith(q)));
}

export interface GlobalSearchContentProps {
  initialQuery?: string;
  onClose?: () => void;
}

export function GlobalSearchContent({ initialQuery = "", onClose }: GlobalSearchContentProps) {
  const navigate = useNavigate();
  const records = useRecords();
  const { officialDocuments, requirements, clubEvidence, assessments } = useLicensingStore();
  const { role, roleId, perm, visibleClubIds, clubScoped, ownClubId } = useRole();
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const trimmedQuery = query.trim().toLowerCase();
  const canViewFinancial = perm("Financial data") !== "none";
  const canViewLicensing = perm("Licensing assessment") !== "none";
  const canViewAiRisk = perm("AI risk detection") !== "none";

  // Strictly scoped base collections
  const allowedClubs = useMemo(
    () => clubs.filter((c) => visibleClubIds.includes(c.id)),
    [visibleClubIds],
  );

  const allowedRecords = useMemo(
    () => (canViewFinancial ? records.filter((r) => visibleClubIds.includes(r.clubId)) : []),
    [records, visibleClubIds, canViewFinancial],
  );

  const allowedFlags = useMemo(
    () => (canViewAiRisk ? riskFlags.filter((f) => visibleClubIds.includes(f.clubId)) : []),
    [visibleClubIds, canViewAiRisk],
  );

  const allowedClubDocs = useMemo(
    () => clubEvidence.filter((d) => visibleClubIds.includes(d.clubId)),
    [clubEvidence, visibleClubIds],
  );

  const visibleOfficialDocs = useMemo(
    () => officialDocuments.filter((d) => roleId === "compliance" || d.status === "Active"),
    [officialDocuments, roleId],
  );

  const ownClub = ownClubId ? clubById(ownClubId) : null;
  const ownClubDisplayName = ownClub
    ? ownClub.id === "kcf"
      ? "AS Kigali / Kigali City FC"
      : ownClub.name
    : "";

  // Detect whether a club-scoped user explicitly searched for another club they cannot access
  const unauthorizedClubsMatched = useMemo(() => {
    if (!clubScoped || !trimmedQuery) return [];
    const matchesOwnClub = allowedClubs.some((c) => matchesClubAlias(c, trimmedQuery));
    if (
      matchesOwnClub &&
      (trimmedQuery.includes("kigali") || trimmedQuery === "kcf" || trimmedQuery === "ask")
    ) {
      return [];
    }
    return clubs.filter(
      (c) => !visibleClubIds.includes(c.id) && matchesDistinctClubName(c, trimmedQuery),
    );
  }, [clubScoped, trimmedQuery, visibleClubIds, allowedClubs]);

  const isCrossClubBlocked = unauthorizedClubsMatched.length > 0;

  // 1. Matching Clubs (strictly limited to visibleClubIds)
  const matchedClubs = useMemo(() => {
    if (isCrossClubBlocked) return [];
    if (!trimmedQuery) return allowedClubs.slice(0, 6);
    return allowedClubs.filter((c) => matchesClubAlias(c, trimmedQuery));
  }, [trimmedQuery, allowedClubs, isCrossClubBlocked]);

  // 2. Matching Licensing Requirements (strictly scoped to ownClub when clubScoped)
  const matchedRequirements = useMemo(() => {
    if (!canViewLicensing || isCrossClubBlocked) return [];
    const targetClubId = ownClubId || allowedClubs[0]?.id || "kcf";
    const list = !trimmedQuery
      ? requirements.slice(0, 4)
      : requirements.filter((req) => {
          const ownClubText = ownClub ? `${ownClub.name} ${ownClub.short} as kigali` : "";
          const haystack =
            `${req.code} ${req.article} ${req.category} ${req.title} ${req.description} ${req.grade} ${req.pageNumber} ${ownClubText}`.toLowerCase();
          return haystack.includes(trimmedQuery);
        });
    return list.slice(0, 8).map((req) => {
      const asmt = assessments.find((a) => a.clubId === targetClubId && a.requirementId === req.id);
      return {
        ...req,
        criterion: req.category,
        clubId: targetClubId,
        status:
          asmt?.status ||
          (req.requiresHumanVerification ? "Requires Human Verification" : "Not Assessed"),
      };
    });
  }, [
    canViewLicensing,
    isCrossClubBlocked,
    trimmedQuery,
    ownClubId,
    allowedClubs,
    ownClub,
    requirements,
    assessments,
  ]);

  // 3. Matching Financial Records (strictly scoped to visibleClubIds)
  const matchedRecords = useMemo(() => {
    if (!canViewFinancial || isCrossClubBlocked) return [];
    if (!trimmedQuery) return allowedRecords.slice(0, 5);
    return allowedRecords
      .filter((r) => {
        const club = clubById(r.clubId);
        const clubName = club
          ? `${club.name} ${club.id === "kcf" ? "AS Kigali" : ""}`.toLowerCase()
          : "";
        return (
          r.id.toLowerCase().includes(trimmedQuery) ||
          r.item.toLowerCase().includes(trimmedQuery) ||
          r.category.toLowerCase().includes(trimmedQuery) ||
          r.status.toLowerCase().includes(trimmedQuery) ||
          r.source.toLowerCase().includes(trimmedQuery) ||
          clubName.includes(trimmedQuery)
        );
      })
      .slice(0, 10);
  }, [trimmedQuery, allowedRecords, canViewFinancial, isCrossClubBlocked]);

  // 4. Matching AI Risk Flags (strictly scoped to visibleClubIds)
  const matchedFlags = useMemo(() => {
    if (!canViewAiRisk || isCrossClubBlocked) return [];
    if (!trimmedQuery) return allowedFlags.slice(0, 4);
    return allowedFlags
      .filter((f) => {
        const club = clubById(f.clubId);
        const clubName = club
          ? `${club.name} ${club.id === "kcf" ? "AS Kigali" : ""}`.toLowerCase()
          : "";
        return (
          f.id.toLowerCase().includes(trimmedQuery) ||
          f.title.toLowerCase().includes(trimmedQuery) ||
          f.article.toLowerCase().includes(trimmedQuery) ||
          f.severity.toLowerCase().includes(trimmedQuery) ||
          f.status.toLowerCase().includes(trimmedQuery) ||
          f.explanation.toLowerCase().includes(trimmedQuery) ||
          clubName.includes(trimmedQuery)
        );
      })
      .slice(0, 8);
  }, [trimmedQuery, allowedFlags, canViewAiRisk, isCrossClubBlocked]);

  // 5. Matching Regulatory Documents & Scoped Club Evidence
  const matchedDocs = useMemo(() => {
    if (isCrossClubBlocked || !canViewLicensing) return [];
    const mappedOfficial = visibleOfficialDocs.map((d) => ({
      id: d.id,
      title: d.title,
      category: d.category,
      description: d.description,
      version: d.currentVersion,
      fileType: "PDF",
    }));
    if (!trimmedQuery) return mappedOfficial.slice(0, 4);
    const officialMatches = mappedOfficial.filter(
      (d) =>
        d.title.toLowerCase().includes(trimmedQuery) ||
        d.category.toLowerCase().includes(trimmedQuery) ||
        d.description.toLowerCase().includes(trimmedQuery) ||
        d.version.toLowerCase().includes(trimmedQuery),
    );
    const clubDocMatches = allowedClubDocs
      .filter(
        (d) =>
          d.documentName.toLowerCase().includes(trimmedQuery) ||
          d.requirementCode.toLowerCase().includes(trimmedQuery) ||
          d.clubName.toLowerCase().includes(trimmedQuery),
      )
      .map((d) => ({
        id: d.id,
        title: d.documentName,
        category: `${d.requirementCode} · ${d.clubName}`,
        version: d.status,
        fileType: d.fileType,
      }));
    return [...officialMatches, ...clubDocMatches].slice(0, 6);
  }, [trimmedQuery, visibleOfficialDocs, allowedClubDocs, isCrossClubBlocked, canViewLicensing]);

  // 6. Matching Navigation Pages (strictly filtered by module permissions)
  const matchedPages = useMemo(() => {
    if (isCrossClubBlocked) return [];
    const allowedPages = SYSTEM_PAGES.filter((p) => !p.module || perm(p.module) !== "none");
    if (!trimmedQuery) return allowedPages;
    return allowedPages.filter(
      (p) =>
        p.label.toLowerCase().includes(trimmedQuery) || p.desc.toLowerCase().includes(trimmedQuery),
    );
  }, [trimmedQuery, perm, isCrossClubBlocked]);

  const totalMatches =
    matchedClubs.length +
    matchedRequirements.length +
    matchedRecords.length +
    matchedFlags.length +
    matchedDocs.length +
    matchedPages.length;

  const handleSelectNav = (to: string) => {
    onClose?.();
    navigate({ to });
  };

  const handleSelectClub = (
    clubId: string,
    subpage: "financials" | "licensing" | "analysis" = "financials",
  ) => {
    if (!visibleClubIds.includes(clubId)) return;
    onClose?.();
    const search = { club: clubId } as never;
    if (subpage === "licensing") {
      navigate({ to: "/licensing", search });
    } else if (subpage === "analysis") {
      navigate({ to: "/analysis", search });
    } else {
      navigate({ to: "/financial-data", search });
    }
  };

  const handleSelectRequirement = (code: string, targetClubId: string) => {
    if (!visibleClubIds.includes(targetClubId)) return;
    onClose?.();
    navigate({ to: "/licensing", search: { club: targetClubId, q: code } as never });
  };

  const handleSelectRecord = (recId: string) => {
    onClose?.();
    navigate({ to: "/financial-data", search: { q: recId } as never });
  };

  const handleSelectFlag = (flagId: string) => {
    onClose?.();
    navigate({ to: "/ai-risk", search: { q: flagId } as never });
  };

  const handleSelectDoc = (docTitle: string) => {
    onClose?.();
    navigate({ to: "/documents", search: { q: docTitle } as never });
  };

  const suggestions = clubScoped
    ? [
        ownClub?.name || "Kigali City FC",
        "Player wages",
        "Art. 17.5",
        "Regulations",
        "Sponsorships",
      ]
    : [
        "APR FC",
        "Rayon Sports",
        "Player wages",
        "Overdue payables",
        "Art. 17.5",
        "Regulations",
        "Sponsorships",
      ];

  return (
    <div className="flex flex-col w-full" data-testid="global-search-content">
      {/* Search Header Input Bar */}
      <div className="flex items-center border-b px-4 py-3 gap-3 bg-card">
        <Search className="h-5 w-5 text-primary shrink-0" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            clubScoped
              ? `Search ${ownClubDisplayName} records, licensing requirements, risk flags, or regulations…`
              : "Search clubs (APR, Rayon), records, risk flags, documents, or pages…"
          }
          className="h-10 text-sm border-0 shadow-none focus-visible:ring-0 bg-transparent px-0 placeholder:text-muted-foreground/75"
          autoFocus
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground shrink-0"
            onClick={() => setQuery("")}
            aria-label="Clear query"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
        {clubScoped && (
          <Badge
            variant="secondary"
            className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold shrink-0"
          >
            <Lock className="h-3 w-3" /> Own club only
          </Badge>
        )}
        <Badge variant="outline" className="hidden sm:inline-flex text-[11px] font-mono shrink-0">
          Esc to close
        </Badge>
      </div>

      {/* Category Tabs & Filter Chips */}
      <div className="flex items-center gap-1.5 border-b bg-muted/40 px-4 py-2 overflow-x-auto text-xs">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mr-1">
          Filter:
        </span>
        {[
          { id: "all", label: "All Results", count: totalMatches },
          { id: "clubs", label: clubScoped ? "My Club" : "Clubs", count: matchedClubs.length },
          ...(canViewLicensing
            ? [{ id: "licensing", label: "Licensing Criteria", count: matchedRequirements.length }]
            : []),
          ...(canViewFinancial
            ? [{ id: "records", label: "Financial Records", count: matchedRecords.length }]
            : []),
          ...(canViewAiRisk
            ? [{ id: "flags", label: "Risk Flags", count: matchedFlags.length }]
            : []),
          { id: "documents", label: "Documents", count: matchedDocs.length },
          { id: "pages", label: "Pages", count: matchedPages.length },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as FilterTab)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-all shrink-0 flex items-center gap-1",
              activeTab === t.id
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground border",
            )}
          >
            <span>{t.label}</span>
            <span className="opacity-75 text-[10px]">({t.count})</span>
          </button>
        ))}
      </div>

      {/* Search Results List */}
      <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5 divide-y divide-border/60">
        {/* Access Restriction Banner when club-scoped user tries searching another club */}
        {isCrossClubBlocked && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-center space-y-3">
            <div className="h-11 w-11 rounded-full bg-destructive/15 flex items-center justify-center mx-auto text-destructive">
              <Lock className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-sm text-destructive">
                Access restricted — Own club scope only
              </p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Signed in as <strong>{role.user}</strong> ({role.name} · {ownClubDisplayName}). You
                do not have authority to search or view licensing requirements, financial records,
                or risk flags of other clubs (
                <strong>{unauthorizedClubsMatched.map((c) => c.name).join(", ")}</strong>).
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              {canViewLicensing && ownClubId && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={() => handleSelectClub(ownClubId, "licensing")}
                >
                  Open {ownClub?.name || "My Club"} Licensing
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-xs"
                onClick={() => setQuery("")}
              >
                Clear Search
              </Button>
            </div>
          </div>
        )}

        {/* Quick Suggestion Pills when query is empty */}
        {!trimmedQuery && (
          <div className="pb-3 text-xs">
            <span className="text-muted-foreground font-medium">Quick suggestions: </span>
            <div className="inline-flex flex-wrap gap-1.5 mt-1">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuery(s)}
                  className="rounded-md border bg-muted/30 px-2 py-0.5 text-xs text-foreground/85 hover:bg-primary/10 hover:border-primary hover:text-primary transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 1. Clubs Section */}
        {(activeTab === "all" || activeTab === "clubs") && matchedClubs.length > 0 && (
          <div className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-primary" />{" "}
                {clubScoped ? "Authorized Club" : `Clubs (${matchedClubs.length})`}
              </span>
              <span className="text-[10px]">Rwanda Premier League</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {matchedClubs.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-lg border bg-card p-2.5 hover:border-primary hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-9 w-9 shrink-0 flex items-center justify-center rounded-md bg-muted/40 p-1 border">
                      <OfficialClubCrest short={c.short} className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs text-foreground truncate group-hover:text-primary transition-colors">
                        {c.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <span>{c.city}</span> ·
                        <span
                          className={cn(
                            "font-semibold",
                            c.licenseStatus === "Granted"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : c.licenseStatus === "At risk"
                                ? "text-destructive"
                                : "text-amber-600 dark:text-amber-400",
                          )}
                        >
                          {c.licenseStatus}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {canViewFinancial && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                        onClick={() => handleSelectClub(c.id, "financials")}
                        title="View Financial Records"
                      >
                        Ledger
                      </Button>
                    )}
                    {canViewLicensing && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-[11px] font-semibold gap-1"
                        onClick={() => handleSelectClub(c.id, "licensing")}
                      >
                        License <ChevronRight className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Licensing Requirements Section (Scoped strictly to authorized club) */}
        {(activeTab === "all" || activeTab === "licensing") && matchedRequirements.length > 0 && (
          <div className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ClipboardCheck className="h-3.5 w-3.5 text-primary" /> Licensing Requirements (
                {matchedRequirements.length})
              </span>
              <span className="text-[10px]">
                {clubScoped ? `Scoped: ${ownClub?.name}` : "FERWAFA Regulation 2025"}
              </span>
            </div>
            <div className="space-y-1.5">
              {matchedRequirements.map((req) => (
                <div
                  key={req.code}
                  onClick={() => handleSelectRequirement(req.code, req.clubId)}
                  className="flex items-center justify-between rounded-md border p-2.5 bg-card hover:bg-muted/40 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded shrink-0">
                      {req.code}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{req.title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {req.article} · {req.criterion} · {clubById(req.clubId)?.name}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      req.status === "met"
                        ? "default"
                        : req.status === "missing"
                          ? "destructive"
                          : "secondary"
                    }
                    className="text-[10px] uppercase font-semibold h-5 shrink-0"
                  >
                    {req.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Financial Records Section */}
        {(activeTab === "all" || activeTab === "records") && matchedRecords.length > 0 && (
          <div className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Receipt className="h-3.5 w-3.5 text-primary" /> Financial Records &amp; Ledger (
                {matchedRecords.length})
              </span>
              <button
                type="button"
                onClick={() => handleSelectNav(`/financial-data?q=${encodeURIComponent(query)}`)}
                className="text-[11px] text-primary hover:underline flex items-center gap-0.5"
              >
                View all in Ledger <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-1.5">
              {matchedRecords.map((r) => {
                const club = clubById(r.clubId);
                return (
                  <div
                    key={r.id}
                    onClick={() => handleSelectRecord(r.id)}
                    className="flex items-center justify-between rounded-md border p-2.5 bg-card hover:bg-muted/40 cursor-pointer transition-colors text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-[11px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded shrink-0">
                        {r.id}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{r.item}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {club?.name || r.clubId} ·{" "}
                          <span className="font-medium text-foreground/80">{r.category}</span> ·{" "}
                          {r.period} ({r.quarter})
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-xs">
                        RWF {r.amount.toLocaleString()}M
                      </span>
                      <Badge
                        variant={
                          r.status === "verified"
                            ? "default"
                            : r.status === "flagged"
                              ? "destructive"
                              : "secondary"
                        }
                        className="text-[10px] uppercase font-semibold h-5"
                      >
                        {r.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. AI Risk Flags Section */}
        {(activeTab === "all" || activeTab === "flags") && matchedFlags.length > 0 && (
          <div className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-destructive" /> AI Risk &amp; Compliance
                Flags ({matchedFlags.length})
              </span>
              <button
                type="button"
                onClick={() => handleSelectNav(`/ai-risk?q=${encodeURIComponent(query)}`)}
                className="text-[11px] text-primary hover:underline flex items-center gap-0.5"
              >
                View in AI Risk Engine <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-1.5">
              {matchedFlags.map((f) => {
                const club = clubById(f.clubId);
                return (
                  <div
                    key={f.id}
                    onClick={() => handleSelectFlag(f.id)}
                    className="flex items-center justify-between rounded-md border p-2.5 bg-card hover:bg-muted/40 cursor-pointer transition-colors text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            f.severity === "critical"
                              ? "destructive"
                              : f.severity === "high"
                                ? "outline"
                                : "secondary"
                          }
                          className="text-[10px] uppercase font-bold h-4.5"
                        >
                          {f.severity}
                        </Badge>
                        <span className="font-mono text-[11px] font-bold text-muted-foreground">
                          {f.article}
                        </span>
                        <span className="font-semibold text-foreground truncate">{f.title}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                        {club?.name} · {f.explanation}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Documents Section */}
        {(activeTab === "all" || activeTab === "documents") && matchedDocs.length > 0 && (
          <div className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-primary" /> Regulatory Documents (
                {matchedDocs.length})
              </span>
              <button
                type="button"
                onClick={() => handleSelectDoc(query)}
                className="text-[11px] text-primary hover:underline flex items-center gap-0.5"
              >
                Document Centre <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {matchedDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => handleSelectDoc(doc.title)}
                  className="flex items-center justify-between rounded-md border p-2.5 bg-card hover:bg-muted/40 cursor-pointer transition-colors text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-foreground truncate">{doc.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {doc.category} · {doc.version}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-mono shrink-0 uppercase">
                    {doc.fileType}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Navigation Modules Section */}
        {(activeTab === "all" || activeTab === "pages") && matchedPages.length > 0 && (
          <div className="pt-3 first:pt-0 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-primary" /> Application Navigation (
                {matchedPages.length})
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {matchedPages.map((p) => (
                <button
                  key={p.to}
                  type="button"
                  onClick={() => handleSelectNav(p.to)}
                  className="flex flex-col text-left rounded-md border p-2.5 bg-card hover:border-primary hover:bg-muted/30 transition-all text-xs group"
                >
                  <span className="font-semibold text-foreground group-hover:text-primary transition-colors flex items-center justify-between">
                    {p.label}
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                  <span className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                    {p.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isCrossClubBlocked && totalMatches === 0 && (
          <div className="py-12 text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <Search className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-sm text-foreground">
                No matches found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                {clubScoped
                  ? `Try searching ${ownClub?.name || "your club"} licensing criteria (e.g. "F.01"), financial keywords ("wages"), article ("Art. 17"), or record ID.`
                  : 'Try searching for a football club name (e.g. "APR FC"), financial keyword ("wages"), article ("Art. 17"), or record ID.'}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setQuery("")} className="text-xs">
              Clear Search
            </Button>
          </div>
        )}
      </div>

      {/* Modal Footer */}
      <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>
            {clubScoped
              ? `Search scoped to ${ownClubDisplayName} · ${allowedRecords.length} records, ${allowedFlags.length} AI flags`
              : `Search live across ${allowedClubs.length} clubs, ${allowedRecords.length} records, ${allowedFlags.length} AI flags`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">
            Press <kbd className="px-1 py-0.5 rounded border bg-background text-[10px]">↵</kbd> to
            open
          </span>
        </div>
      </div>
    </div>
  );
}

export interface GlobalSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialQuery?: string;
}

export function GlobalSearchDialog({
  open,
  onOpenChange,
  initialQuery = "",
}: GlobalSearchDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl overflow-hidden p-0 gap-0 border-border shadow-2xl">
        <DialogTitle className="sr-only">Universal Search</DialogTitle>
        <GlobalSearchContent initialQuery={initialQuery} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
