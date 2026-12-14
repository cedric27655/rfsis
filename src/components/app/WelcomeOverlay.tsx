import { useEffect, useState, useMemo } from "react";
import { X, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { RfsisShield } from "./RfsisLogo";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";

const WELCOME_SESSION_KEY = "rfsis_session_welcomed_v3";

/**
 * Institutional Welcome Screen
 * Displays once per session upon login for all 6 roles.
 * Clean, institutional interface without any raster player or stadium images.
 */
export function WelcomeOverlay() {
  const { role, clubScoped } = useRole();
  const [visible, setVisible] = useState(false);

  // Time-sensitive greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const firstName = role.user.split(" ")[0];
  const orgName = clubScoped ? "Kigali City FC" : "FERWAFA National Football Secretariat";

  useEffect(() => {
    if (typeof window === "undefined") return;

    const alreadyWelcomed = sessionStorage.getItem(WELCOME_SESSION_KEY);
    if (!alreadyWelcomed) {
      setVisible(true);
      sessionStorage.setItem(WELCOME_SESSION_KEY, "true");
    }
  }, []);

  // Auto-dismiss after 3 seconds
  useEffect(() => {
    if (!visible) return;

    const timer = setTimeout(() => {
      setVisible(false);
    }, 3000);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setVisible(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to RFSIS"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B45]/90 backdrop-blur-md transition-all duration-300 animate-in fade-in"
    >
      <div className="relative mx-4 w-full max-w-lg overflow-hidden rounded-2xl border border-white/20 bg-[#142B45] p-6 sm:p-8 text-white shadow-2xl">
        {/* Skip button top right */}
        <button
          onClick={() => setVisible(false)}
          className="absolute right-4 top-4 z-20 flex items-center gap-1.5 rounded-md bg-[#1D3A59]/80 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur transition hover:bg-[#1D3A59] hover:text-white"
          aria-label="Skip welcome screen (Escape)"
        >
          <span>Skip</span>
          <span className="rounded bg-white/20 px-1 text-[10px] text-white/80">Esc</span>
          <X className="h-3.5 w-3.5" />
        </button>

        {/* Institutional Emblem & Header */}
        <div className="flex items-center gap-3">
          <RfsisShield className="h-10 w-9" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-wider text-white">
                RFSIS
              </span>
              <span className="rounded bg-[#D5A441]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#D5A441]">
                FERWAFA
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium">
              Rwanda Football Financial Sustainability
            </p>
          </div>
        </div>

        {/* Personalized Welcome Content */}
        <div className="mt-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D5A441]">
            {greeting}, {firstName}
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Your Workspace is Ready
          </h2>
          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            Signed in as <strong className="text-white">{role.name}</strong> representing{" "}
            <strong className="text-white">{orgName}</strong>. All financial records and licensing compliance criteria are synchronized for season 2025/26.
          </p>
        </div>

        {/* Verification & Module Status Pills */}
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#1D3A59]/70 p-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#22966B]" />
            <span className="text-slate-200">Session Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#D5A441]" />
            <span className="text-slate-200">Licensing Active</span>
          </div>
        </div>

        {/* Footer controls */}
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-[11px] text-slate-400">
            Entering dashboard automatically…
          </span>
          <Button
            size="sm"
            onClick={() => setVisible(false)}
            className="bg-[#176B4D] hover:bg-[#22966B] text-white font-semibold text-xs h-9 px-4"
          >
            Enter Dashboard <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
