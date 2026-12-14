import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Database,
  LineChart,
  ClipboardCheck,
  Radar,
  FileText,
  ShieldCheck,
  BrainCircuit,
  Bell,
  LogOut,
  ChevronsUpDown,
  Menu,
  Search,
  Lock,
  FolderKanban,
  HelpCircle,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AiCopilot } from "@/components/app/AiCopilot";
import { GlobalSearchDialog } from "@/components/app/GlobalSearchDialog";
import { RfsisLogo } from "@/components/app/RfsisLogo";
import { WelcomeOverlay } from "@/components/app/WelcomeOverlay";
import { useRecords } from "@/lib/records-store";
import { useRole } from "@/lib/role-context";
import { sessionActions } from "@/lib/session-store";
import { ROLES, MODULES, riskFlags, clubById } from "@/lib/mock-data";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  module: (typeof MODULES)[number] | null;
  section: "System Modules" | "Licensing" | "Settings / Security";
  ai?: boolean;
};

const NAV: readonly NavItem[] = [
  {
    to: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    module: null,
    section: "System Modules",
  },
  {
    to: "/financial-data",
    label: "Financial Data",
    icon: Database,
    module: MODULES[0],
    section: "System Modules",
  },
  {
    to: "/analysis",
    label: "Sustainability Analysis",
    icon: LineChart,
    module: MODULES[1],
    section: "System Modules",
  },
  {
    to: "/ai-risk",
    label: "AI Risk Detection",
    icon: Radar,
    module: MODULES[3],
    section: "System Modules",
    ai: true,
  },
  {
    to: "/reports",
    label: "Review & Reporting",
    icon: FileText,
    module: MODULES[4],
    section: "System Modules",
  },
  {
    to: "/documents",
    label: "Licensing Documents",
    icon: FolderKanban,
    module: MODULES[2],
    section: "Licensing",
  },
  {
    to: "/licensing",
    label: "Licensing Requirements Assessment",
    icon: ClipboardCheck,
    module: MODULES[2],
    section: "Licensing",
  },
  {
    to: "/access",
    label: "Access & Audit",
    icon: ShieldCheck,
    module: MODULES[5],
    section: "Settings / Security",
  },
  {
    to: "/sessions",
    label: "Session Management",
    icon: KeyRound,
    module: null,
    section: "Settings / Security",
  },
];

const NAV_SECTIONS = ["System Modules", "Licensing", "Settings / Security"] as const;

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { perm, visibleClubIds, clubScoped, ownClubId } = useRole();
  const records = useRecords();
  const { pathname } = useLocation();
  const scopedRecordsCount = records.filter((r) => visibleClubIds.includes(r.clubId)).length;
  const ownClub = ownClubId ? clubById(ownClubId) : null;
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="pitch-lines flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
        <RfsisLogo variant="full" tone="light" />
      </div>
      <nav className="flex-1 overflow-y-auto py-3 space-y-3" aria-label="Modules">
        {NAV_SECTIONS.map((section) => {
          const items = NAV.filter((n) => n.section === section);
          return (
            <div key={section}>
              <p className="px-5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/55">
                {section}
              </p>
              {items.map((n) => {
                const p = n.module ? perm(n.module) : "view";
                const locked = p === "none";
                const active = pathname.startsWith(n.to);
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 px-5 py-2 text-sm transition-colors",
                      active
                        ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                      locked && "opacity-45",
                    )}
                  >
                    {active && (
                      <span
                        className="absolute inset-y-0 left-0 w-[3px] bg-sidebar-primary"
                        aria-hidden
                      />
                    )}
                    <n.icon
                      className={cn("h-[17px] w-[17px] shrink-0", active && "text-sidebar-primary")}
                    />
                    <span className="flex-1 truncate">{n.label}</span>
                    {n.ai && !locked && (
                      <span className="rounded-sm border border-sidebar-primary/50 px-1 text-[10px] font-semibold text-sidebar-primary">
                        AI
                      </span>
                    )}
                    {locked && <Lock className="h-3.5 w-3.5 shrink-0" />}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* AI Engine Status Box */}
      <div className="mx-4 mb-2 rounded-md border border-sidebar-border bg-[#1D3A59]/40 p-3">
        <p className="flex items-center gap-2 text-xs font-semibold text-sidebar-accent-foreground">
          <span className="h-2 w-2 rounded-full bg-success animate-ai-pulse" aria-hidden /> AI
          Monitoring Engine
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-sidebar-foreground/70">
          {clubScoped && ownClub
            ? `Last scan for ${ownClub.name} · ${scopedRecordsCount} financial records.`
            : `Last scan across ${visibleClubIds.length} clubs and ${scopedRecordsCount} financial records.`}
        </p>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-sidebar-accent">
          <div className="h-full w-[92%] bg-sidebar-primary" />
        </div>
      </div>

      {/* Footer Navigation: Help & Support, Licensing Documents, Contact */}
      <div className="border-t border-sidebar-border px-5 py-3 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <Link
            to="/help"
            onClick={onNavigate}
            className="flex items-center gap-1.5 text-sidebar-foreground/85 hover:text-white transition-colors font-medium"
          >
            <HelpCircle className="h-3.5 w-3.5 text-sidebar-primary" /> Help &amp; Support
          </Link>
          <Link
            to="/documents"
            onClick={onNavigate}
            className="text-sidebar-foreground/70 hover:text-white transition-colors"
          >
            Documents
          </Link>
        </div>
        <div className="flex items-center justify-between text-[11px] text-sidebar-foreground/60 border-t border-sidebar-border/50 pt-1.5">
          <Link to="/help" onClick={onNavigate} className="hover:text-white transition-colors">
            Licensing Office Contact
          </Link>
          <span className="text-sidebar-primary/80 font-mono">Cycle 2025/26</span>
        </div>
      </div>
    </div>
  );
}

function AppLayout() {
  const { role, roleId, setRole, perm, visibleClubIds, clubScoped } = useRole();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [aiOpen, setAiOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState("");

  // Global keyboard shortcut: Ctrl+K or Cmd+K to open universal search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const current = NAV.find((n) => pathname.startsWith(n.to));
  const locked = current?.module ? perm(current.module) === "none" : false;
  const openFlags = riskFlags.filter(
    (f) => visibleClubIds.includes(f.clubId) && f.status === "Open",
  ).length;

  return (
    <div className="flex min-h-screen bg-background">
      {/* 3-Second Welcome Experience (Shown once per session) */}
      <WelcomeOverlay />

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        <SidebarBody />
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 border-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-card px-4 py-2.5 md:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </Button>
          <nav
            aria-label="Breadcrumb"
            className="hidden shrink-0 items-center gap-1.5 text-sm text-muted-foreground xl:flex"
          >
            <Link to="/dashboard" className="hover:text-foreground">
              RFSIS
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold text-foreground" aria-current="page">
              {current?.label ?? "Overview"}
            </span>
          </nav>

          {/* Desktop Search Bar with Search Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchOpen(true);
            }}
            className="relative hidden max-w-md flex-1 md:flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={headerSearchQuery}
                onChange={(e) => setHeaderSearchQuery(e.target.value)}
                onFocus={() => setSearchOpen(true)}
                placeholder={
                  clubScoped
                    ? "Search your club records, criteria, flags…"
                    : "Search clubs, records, flags, documents…"
                }
                className="h-9 bg-background pl-9 pr-14 text-xs shadow-xs focus-visible:ring-1"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                ⌘K
              </kbd>
            </div>
            <Button
              type="submit"
              size="sm"
              className="h-9 gap-1.5 px-3.5 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shrink-0 shadow-xs"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
            </Button>
          </form>

          {/* Mobile Search Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSearchOpen(true)}
            className="md:hidden h-8 gap-1.5 px-2.5 text-xs border-muted-foreground/30"
            aria-label="Open search"
          >
            <Search className="h-3.5 w-3.5 text-primary" />
            <span className="font-semibold text-xs">Search</span>
          </Button>
          <div className="ml-auto flex items-center gap-2">
            {/* Top Navigation Help Button */}
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex text-xs h-8"
            >
              <Link to="/help">
                <HelpCircle className="mr-1.5 h-3.5 w-3.5 text-[#176B4D]" /> Help &amp; Support
              </Link>
            </Button>

            <Button variant="ai" size="sm" onClick={() => setAiOpen(true)}>
              <BrainCircuit /> Ask Inama
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label="Notifications"
              onClick={() => navigate({ to: "/ai-risk" })}
            >
              <Bell />
              {openFlags > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-sm bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                  {openFlags}
                </span>
              )}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2.5 rounded-md border bg-card px-2.5 py-1.5 text-left transition hover:bg-accent">
                  <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-ink font-display text-xs font-semibold tracking-wide text-ink-foreground">
                    {role.user
                      .split(" ")
                      .map((p) => p[0])
                      .join("")}
                  </span>
                  <span className="hidden leading-tight sm:block">
                    <span className="block text-xs font-semibold text-foreground">{role.user}</span>
                    <span className="block text-[10px] text-muted-foreground">{role.short}</span>
                  </span>
                  <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>Switch role (demo)</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {ROLES.map((r) => (
                  <DropdownMenuItem
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={cn(r.id === roleId && "bg-accent")}
                  >
                    <div>
                      <p className="text-sm font-medium">{r.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {r.user} · {r.scope}
                      </p>
                    </div>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: "/sessions" })}>
                  <KeyRound className="h-4 w-4" /> My Sessions &amp; Security
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/help" })}>
                  <HelpCircle className="h-4 w-4" /> Help &amp; Support Desk
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    sessionActions.logoutCurrentSession(role.user);
                    toast.success("Signed out of prototype session");
                    navigate({ to: "/" });
                  }}
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 md:px-8 md:py-8">
          {locked ? (
            <div className="mx-auto mt-16 max-w-md rounded-lg border bg-card p-8 text-center shadow-soft">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                <Lock className="h-5 w-5 text-muted-foreground" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-foreground">Access restricted</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The <strong>{role.name}</strong> role has no permission for {current?.label}. This
                attempt was recorded in the audit trail.
              </p>
              <Button
                className="mt-5"
                variant="outline"
                onClick={() => navigate({ to: "/dashboard" })}
              >
                Back to overview
              </Button>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
      <AiCopilot open={aiOpen} onOpenChange={setAiOpen} />
      <GlobalSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        initialQuery={headerSearchQuery}
      />
    </div>
  );
}
