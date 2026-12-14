import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  Lock,
  Mail,
  ShieldCheck,
  KeyRound,
  HelpCircle,
  FileText,
  Phone,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
} from "lucide-react";
import { RfsisLogo } from "@/components/app/RfsisLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ROLES } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { getAllFootballPlatforms, preloadPhotos, type FootballPlatformVisual } from "@/lib/photos";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rwanda Football Financial Sustainability" },
      {
        name: "description",
        content:
          "Rwanda Football Financial Sustainability — RFSIS Club Licensing & Financial Intelligence System for Rwanda Premier League clubs and FERWAFA.",
      },
      { property: "og:title", content: "Rwanda Football Financial Sustainability" },
      {
        property: "og:description",
        content: "Rwanda Football Financial Sustainability — FERWAFA Club Licensing Portal.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.svg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Rwanda Football Financial Sustainability" },
    ],
  }),
  component: CenteredAuthFlow,
});

type AuthStep = "login" | "otp";

const PANEL_COUNT = 4;

function CenteredAuthFlow() {
  const navigate = useNavigate();
  const { setRole } = useRole();
  const [step, setStep] = useState<AuthStep>("login");
  const [email, setEmail] = useState("aline.uwase@rpl.rw");
  const [password, setPassword] = useState("prototype-demo");
  const [otp, setOtp] = useState("482913");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Dynamic player action photos from root Photo/ folder
  const photos = useMemo<FootballPlatformVisual[]>(() => getAllFootballPlatforms(), []);

  // Track 4 distinct active photo indices displayed on screen at the same time
  const [panelIndices, setPanelIndices] = useState<number[]>([0, 1, 2, 3]);
  const [activeRotatingPanel, setActiveRotatingPanel] = useState<number>(0);
  const [galleryOffset, setGalleryOffset] = useState<number>(0);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  // Preload all player photos for zero-flicker dynamic rendering
  useEffect(() => {
    preloadPhotos(photos);
  }, [photos]);

  // Synchronize initial panel indices when photos load
  useEffect(() => {
    if (photos.length === 0) return;
    setPanelIndices([0 % photos.length, 1 % photos.length, 2 % photos.length, 3 % photos.length]);
  }, [photos.length]);

  // Staggered dynamic auto-advance: cycles one panel every 3.8s so 4 pictures are always visible simultaneously
  useEffect(() => {
    if (reducedMotion || isHovered || photos.length <= 1) return;

    const timer = setInterval(() => {
      setActiveRotatingPanel((currentPanel) => {
        const nextPanel = (currentPanel + 1) % PANEL_COUNT;
        setPanelIndices((prev) => {
          const updated = [...prev];
          const used = new Set(updated);
          let candidate = (updated[nextPanel] + 1) % photos.length;
          let attempts = 0;
          while (used.has(candidate) && attempts < photos.length) {
            candidate = (candidate + 1) % photos.length;
            attempts++;
          }
          updated[nextPanel] = candidate;
          return updated;
        });
        return nextPanel;
      });
    }, 3800);

    return () => clearInterval(timer);
  }, [reducedMotion, isHovered, photos.length]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    if (step === "login") {
      // Determine user role in background from email without exposing role picker UI
      const lower = email.toLowerCase().trim();
      const matched = ROLES.find((r) => {
        const nameParts = r.user.toLowerCase().split(/\s+/);
        return lower.includes(r.id) || nameParts.some((part) => lower.includes(part));
      });
      if (matched) {
        setRole(matched.id);
      }

      setTimeout(() => {
        setLoading(false);
        setStep("otp");
      }, 450);
    } else {
      if (!otp || otp.trim().length < 6) {
        setLoading(false);
        setErrorMsg("Please enter the 6-digit verification code.");
        return;
      }
      setTimeout(() => {
        setLoading(false);
        navigate({ to: "/dashboard" });
      }, 450);
    }
  };

  const scrollNextGallery = () => {
    setGalleryOffset((prev) => (prev + 2) % (photos.length || 1));
  };

  const scrollPrevGallery = () => {
    setGalleryOffset((prev) => (prev - 2 + (photos.length || 1)) % (photos.length || 1));
  };

  const selectPhotoForScreen = (photoIndex: number) => {
    setPanelIndices((prev) => {
      if (prev.includes(photoIndex)) return prev;
      const next = [...prev];
      next[activeRotatingPanel] = photoIndex;
      return next;
    });
  };

  // 6 visible photos in the bottom showcase ribbon simultaneously
  const visibleGalleryPhotos = useMemo(() => {
    if (photos.length === 0) return [];
    const items = [];
    const count = Math.min(6, photos.length);
    for (let i = 0; i < count; i++) {
      const idx = (galleryOffset + i) % photos.length;
      items.push({ ...photos[idx], originalIndex: idx });
    }
    return items;
  }, [photos, galleryOffset]);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-[#0e1c2a]">
      {/* =========================================================================
          DYNAMIC MULTI-PHOTO RWANDAN FOOTBALL GRID (DISPLAYS MULTIPLE PICTURES AT THE SAME TIME)
          Displays 4 distinct real Rwandan football player action photos simultaneously,
          cycling continuously with smooth transitions and intelligent top-biased focal points.
         ========================================================================= */}
      <div className="fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="grid h-full w-full grid-cols-2 md:grid-cols-4">
          {[0, 1, 2, 3].map((panelIdx) => {
            const activePhotoIdx = panelIndices[panelIdx] ?? panelIdx % (photos.length || 1);
            const activePhoto = photos[activePhotoIdx] || photos[0];
            const isCurrentlyUpdating = activeRotatingPanel === panelIdx;

            return (
              <div
                key={`panel-${panelIdx}`}
                className={cn(
                  "relative h-full w-full overflow-hidden border-r border-white/10 last:border-r-0",
                  panelIdx >= 2 && "hidden sm:block",
                )}
              >
                {photos.map((item, photoIdx) => {
                  const isCurrent = photoIdx === activePhotoIdx;
                  return (
                    <div
                      key={`panel-${panelIdx}-${item.id}`}
                      className={cn(
                        "absolute inset-0 h-full w-full transition-opacity duration-1000 ease-in-out",
                        isCurrent ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none",
                      )}
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        className={cn(
                          "h-full w-full object-cover",
                          !reducedMotion &&
                            isCurrent &&
                            "scale-105 transition-transform duration-[7000ms] ease-out",
                        )}
                        style={{ objectPosition: item.focalPoint }}
                        loading={panelIdx < 2 ? "eager" : "lazy"}
                      />
                    </div>
                  );
                })}

                {/* Per-panel subtle gradient for depth */}
                <div className="absolute inset-0 z-15 bg-gradient-to-t from-[#0e1c2a]/90 via-transparent to-[#0e1c2a]/50 pointer-events-none" />

                {/* Live player tag on each panel */}
                {activePhoto && (
                  <div className="absolute bottom-6 left-3 right-3 z-20 hidden lg:block pointer-events-none">
                    <div
                      className={cn(
                        "inline-flex max-w-full items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition-all",
                        isCurrentlyUpdating
                          ? "border-[#D5A441] bg-[#142B45]/90 ring-1 ring-[#D5A441]/60"
                          : "border-white/15 bg-[#142B45]/80",
                      )}
                    >
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          isCurrentlyUpdating ? "bg-[#D5A441] animate-ping" : "bg-[#22966B]",
                        )}
                      />
                      <span className="truncate">{activePhoto.title}</span>
                      <span className="text-white/40">·</span>
                      <span className="truncate text-[10px] text-[#D5A441]">
                        {activePhoto.subtitle.split("·")[0].trim()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Institutional glassmorphism and contrast dark overlays for centered login readability */}
        <div className="absolute inset-0 z-25 bg-[#0e1c2a]/50 backdrop-blur-[1px] pointer-events-none" />
        <div className="absolute inset-0 z-25 bg-radial-[at_center] from-[#142B45]/25 via-[#0e1c2a]/70 to-[#0e1c2a]/95 pointer-events-none" />
      </div>

      {/* =========================================================================
          TOP HEADER: RFSIS & RWANDA FOOTBALL FINANCIAL SUSTAINABILITY
         ========================================================================= */}
      <header className="relative z-20 flex w-full items-center justify-between px-6 py-4 lg:px-12">
        <div className="flex items-center gap-3">
          <RfsisLogo variant="full" tone="light" />
        </div>

        {/* Rwanda Football Financial Sustainability Pill Badge (Desktop) */}
        <div className="hidden items-center gap-2.5 rounded-full border border-white/20 bg-[#142B45]/85 px-4 py-1.5 shadow-lg backdrop-blur-md md:flex">
          <span className="h-2 w-2 rounded-full bg-[#22966B] animate-pulse" />
          <span className="text-xs font-semibold text-white">
            Rwanda Football Financial Sustainability
          </span>
          <span className="text-white/30">•</span>
          <span className="text-xs font-medium text-[#D5A441]">FERWAFA Club Licensing 2025/26</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-white/20 bg-white/10 text-white hover:bg-white/20 text-xs h-8"
          >
            <Link to="/help">
              <HelpCircle className="mr-1.5 h-3.5 w-3.5 text-[#D5A441]" />
              Support
            </Link>
          </Button>
        </div>
      </header>

      {/* =========================================================================
          CENTERED AUTHENTICATION INTERFACE (IN THE MIDDLE OF THE SCREEN)
         ========================================================================= */}
      <main className="relative z-20 my-auto flex items-center justify-center px-4 py-8 sm:px-6">
        <div
          className="w-full max-w-lg rounded-2xl border border-white/20 bg-[#142B45]/95 p-6 shadow-2xl backdrop-blur-xl transition sm:p-9"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Card Top Pill Badge */}
          <div className="text-center">
            <div className="mx-auto mb-3 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D5A441]/40 bg-[#D5A441]/10 px-3.5 py-1 text-[11px] font-semibold text-[#D5A441]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Rwanda Football Financial Sustainability
              </span>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-md border border-destructive/40 bg-destructive/20 p-3 text-xs font-medium text-red-200"
            >
              {errorMsg}
            </div>
          )}

          {/* =====================================================================
              STEP 1: LOG IN (Work Email & Password) - Role completely hidden
             ===================================================================== */}
          {step === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="text-center">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  RFSIS Sign In
                </h1>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Enter your credentials to access the licensing and monitoring system.
                </p>
              </div>

              {/* Email Input */}
              <div className="space-y-1.5 pt-2">
                <Label htmlFor="email" className="text-xs font-medium text-slate-200">
                  Work Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@rpl.rw or name@club.rw"
                    className="h-10 pl-9 border-white/20 bg-[#1D3A59]/60 text-white placeholder:text-slate-400 text-xs sm:text-sm focus-visible:ring-[#176B4D]"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="pw" className="text-xs font-medium text-slate-200">
                    Password
                  </Label>
                  <span className="text-[10px] text-slate-400">Default: prototype-demo</span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="pw"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="h-10 pl-9 border-white/20 bg-[#1D3A59]/60 text-white placeholder:text-slate-400 text-xs sm:text-sm focus-visible:ring-[#176B4D]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="pitch"
                className="h-11 w-full bg-[#176B4D] hover:bg-[#22966B] text-white font-semibold text-xs sm:text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Verifying Credentials…
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-1.5">
                    Continue to OTP Code <ChevronRight className="h-4 w-4" />
                  </span>
                )}
              </Button>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>Single sign-on active</span>
                <span>Step 1 of 2</span>
              </div>
            </form>
          )}

          {/* =====================================================================
              STEP 2: OTP VERIFICATION CODE ONLY
             ===================================================================== */}
          {step === "otp" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="text-center">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Two-Factor Authentication
                </h1>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Enter the 6-digit confirmation code sent to your registered device.
                </p>
              </div>

              <div className="space-y-2 py-2">
                <Label htmlFor="otp" className="text-xs font-medium text-slate-200">
                  Six-Digit Verification Code (OTP)
                </Label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="otp"
                    autoFocus
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="font-display h-12 pl-11 text-xl tracking-[0.35em] tabular border-white/20 bg-[#1D3A59]/80 text-white"
                    maxLength={6}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Demo: Any 6 digits accepted</span>
                  <span>Expires in 04:59</span>
                </div>
              </div>

              <Button
                type="submit"
                variant="pitch"
                className="h-11 w-full bg-[#176B4D] hover:bg-[#22966B] text-white font-semibold text-xs sm:text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Accessing Workspace…
                  </span>
                ) : (
                  "Verify and Log In"
                )}
              </Button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep("login")}
                  className="flex items-center gap-1 text-[#D5A441] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Log In
                </button>
                <span className="text-[11px] text-slate-400">Step 2 of 2</span>
              </div>
            </form>
          )}

          {/* Compliance Disclaimer */}
          <p className="mt-5 flex items-start gap-2 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-slate-400">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22966B]" />
            Official FERWAFA Club Licensing access registry. All logins and statutory actions are
            audited.
          </p>
        </div>
      </main>

      {/* =========================================================================
          UNDER-PART OF THE SYSTEM (SYSTEM FOOTER)
          Contains: Help & Support, Licensing Documents, Contact & Photo Showcase
         ========================================================================= */}
      <footer className="relative z-20 border-t border-white/15 bg-[#142B45]/95 text-white backdrop-blur-md shadow-2xl">
        {/* Core System Navigation Links: Help & Support, Licensing Documents, Contact */}
        <div className="border-b border-white/10 px-6 py-3 lg:px-12">
          <nav
            aria-label="System Bottom Navigation"
            className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-semibold"
          >
            <Link
              to="/help"
              className="group flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#176B4D] text-white shadow-xs group-hover:bg-[#22966B]">
                <HelpCircle className="h-3.5 w-3.5" />
              </span>
              <span>Help &amp; Support</span>
            </Link>

            <span className="text-white/20" aria-hidden>
              |
            </span>

            <Link
              to="/documents"
              className="group flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#176B4D] text-white shadow-xs group-hover:bg-[#22966B]">
                <FileText className="h-3.5 w-3.5" />
              </span>
              <span>Licensing Documents</span>
            </Link>

            <span className="text-white/20" aria-hidden>
              |
            </span>

            <Link
              to="/help"
              className="group flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#176B4D] text-white shadow-xs group-hover:bg-[#22966B]">
                <Phone className="h-3.5 w-3.5" />
              </span>
              <span>Contact</span>
            </Link>
          </nav>
        </div>

        {/* Dynamic Multi-Photo Showcase Strip (Displaying multiple pictures at the same time) */}
        <div
          className="border-t border-white/10 px-4 py-3 sm:px-6 lg:px-12"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="mb-2.5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#22966B] animate-pulse" />
              <span className="text-[11px] font-bold text-white uppercase tracking-wider">
                Rwandan Football Action Showcase
              </span>
              <span className="text-white/30">•</span>
              <span className="text-[11px] text-[#D5A441] font-semibold">
                Multiple Live Perspectives ({photos.length} Photographs in Stream)
              </span>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span className="text-[11px] text-slate-300 hidden md:inline">
                Click any player card to display on screen
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={scrollPrevGallery}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-white/20 bg-white/10 text-white hover:bg-white/20 transition"
                  aria-label="Previous photos in showcase"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollNextGallery}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-white/20 bg-white/10 text-white hover:bg-white/20 transition"
                  aria-label="Next photos in showcase"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Dynamic Multi-Photo Grid: 6 pictures displayed at the same time */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {visibleGalleryPhotos.map((p) => {
              const isDisplayedOnScreen = panelIndices.includes(p.originalIndex);
              return (
                <button
                  type="button"
                  key={`gallery-${p.id}`}
                  onClick={() => selectPhotoForScreen(p.originalIndex)}
                  className={cn(
                    "group relative flex items-center gap-2 rounded-lg border p-1.5 text-left transition-all",
                    isDisplayedOnScreen
                      ? "border-[#D5A441] bg-[#176B4D]/40 shadow-md ring-1 ring-[#D5A441]/60"
                      : "border-white/10 bg-[#1D3A59]/70 hover:border-white/30 hover:bg-[#1D3A59]",
                  )}
                  title={`${p.title} (${p.subtitle}) · Click to display on screen`}
                >
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-white/20">
                    <img
                      src={p.src}
                      alt={p.alt}
                      className="h-full w-full object-cover"
                      style={{ objectPosition: p.focalPoint }}
                      loading="lazy"
                    />
                    {isDisplayedOnScreen && (
                      <span className="absolute bottom-0.5 right-0.5 flex h-2 w-2">
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22966B]" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-white group-hover:text-[#D5A441] transition-colors">
                      {p.title}
                    </div>
                    <div className="truncate text-[10px] text-slate-300">
                      {p.subtitle.split("·")[0].trim()}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
