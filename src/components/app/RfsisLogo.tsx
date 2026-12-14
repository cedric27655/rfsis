import type { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "full" | "compact" | "icon";
  tone?: "default" | "light" | "dark";
  className?: string;
  iconClassName?: string;
}

/**
 * Official FERWAFA Crest
 * Loads genuine official FERWAFA logo from /public/Football Club Log/FERWAFA.webp
 */
export function FerwafaLogo({ className, alt = "FERWAFA Official Logo", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src="/Football%20Club%20Log/FERWAFA.webp"
      alt={alt}
      className={cn("h-9 w-auto shrink-0 object-contain drop-shadow-xs", className)}
      loading="eager"
      {...props}
    />
  );
}

/**
 * Official Rwanda Premier League Emblem
 * Displays the authentic Rwanda Premier League logo from /public/Football Club Log/Rwanda Premier League.webp
 */
export function RwandaPremierLeagueLogo({ className, alt = "Rwanda Premier League Official Logo", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src="/Football%20Club%20Log/Rwanda%20Premier%20League.webp"
      alt={alt}
      className={cn("h-8 w-auto shrink-0 object-contain drop-shadow-xs", className)}
      loading="eager"
      {...props}
    />
  );
}

export const RfsisShield = RwandaPremierLeagueLogo;

export function RfsisLogo({
  variant = "full",
  tone = "default",
  className,
  iconClassName,
  ...props
}: LogoProps) {
  if (variant === "icon" || variant === "compact") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <FerwafaLogo className={cn("h-8 w-auto", iconClassName)} />
        <RwandaPremierLeagueLogo className={cn("h-7 w-auto", iconClassName)} />
      </div>
    );
  }

  const textColor =
    tone === "light"
      ? "text-white"
      : tone === "dark"
        ? "text-[#142B45]"
        : "text-foreground";

  const subtextColor =
    tone === "light"
      ? "text-slate-300"
      : tone === "dark"
        ? "text-slate-600"
        : "text-muted-foreground";

  return (
    <div className={cn("flex items-center gap-3", className)} {...props}>
      <div className="flex items-center gap-2 shrink-0">
        <FerwafaLogo className={cn("h-9 w-auto shrink-0", iconClassName)} />
        <div className="h-6 w-px bg-white/20" />
        <RwandaPremierLeagueLogo className={cn("h-8 w-auto shrink-0", iconClassName)} />
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-2">
          <span className={cn("font-display text-lg font-bold tracking-wider", textColor)}>
            RFSIS
          </span>
          <span className="rounded-sm bg-[#D5A441]/20 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#D5A441]">
            FERWAFA
          </span>
        </div>
        <p className={cn("text-[11px] font-medium tracking-tight", subtextColor)}>
          Rwanda Football Financial Sustainability
        </p>
      </div>
    </div>
  );
}
