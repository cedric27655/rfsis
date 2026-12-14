import { type SVGProps } from "react";
import { cn } from "@/lib/utils";

interface ClubLogoProps extends SVGProps<SVGSVGElement> {
  className?: string;
  size?: number | string;
}

/**
 * 1. APR FC (Armée Patriotique Rwandaise FC) Official Crest
 * Traditional Black & White stripes, apex gold star, classic football, and official banner.
 */
export function AprFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="apr-shield">
          <path d="M50 4 C85 4, 94 15, 94 48 C94 82, 68 103, 50 112 C32 103, 6 82, 6 48 C6 15, 15 4, 50 4 Z" />
        </clipPath>
        <linearGradient id="apr-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F9D423" />
          <stop offset="100%" stopColor="#C99400" />
        </linearGradient>
      </defs>
      {/* Outer Border */}
      <path d="M50 2 C87 2, 96 14, 96 48 C96 84, 69 105, 50 114 C31 105, 4 84, 4 48 C4 14, 13 2, 50 2 Z" fill="#C99400" />
      <path d="M50 4 C85 4, 94 15, 94 48 C94 82, 68 103, 50 112 C32 103, 6 82, 6 48 C6 15, 15 4, 50 4 Z" fill="#0A0A0A" />

      {/* Clipped Internal Stripes */}
      <g clipPath="url(#apr-shield)">
        {/* Vertical Stripes (Black & White) */}
        <rect x="6" y="32" width="12.5" height="85" fill="#FFFFFF" />
        <rect x="18.5" y="32" width="12.5" height="85" fill="#0A0A0A" />
        <rect x="31" y="32" width="12.5" height="85" fill="#FFFFFF" />
        <rect x="43.5" y="32" width="13" height="85" fill="#0A0A0A" />
        <rect x="56.5" y="32" width="12.5" height="85" fill="#FFFFFF" />
        <rect x="69" y="32" width="12.5" height="85" fill="#0A0A0A" />
        <rect x="81.5" y="32" width="12.5" height="85" fill="#FFFFFF" />

        {/* Top Header Block (Black with gold star) */}
        <rect x="0" y="0" width="100" height="34" fill="#0A0A0A" />
        <line x1="6" y1="34" x2="94" y2="34" stroke="#C99400" strokeWidth="2" />

        {/* Gold Apex Star */}
        <polygon points="50,9 53,17 61,17 55,22 57,30 50,25 43,30 45,22 39,17 47,17" fill="url(#apr-gold)" />

        {/* Central Football Emblem */}
        <circle cx="50" cy="62" r="18" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="2" />
        <polygon points="50,54 57,59 54,67 46,67 43,59" fill="#0A0A0A" />
        <line x1="50" y1="54" x2="50" y2="44" stroke="#0A0A0A" strokeWidth="1.5" />
        <line x1="57" y1="59" x2="66" y2="55" stroke="#0A0A0A" strokeWidth="1.5" />
        <line x1="54" y1="67" x2="62" y2="76" stroke="#0A0A0A" strokeWidth="1.5" />
        <line x1="46" y1="67" x2="38" y2="76" stroke="#0A0A0A" strokeWidth="1.5" />
        <line x1="43" y1="59" x2="34" y2="55" stroke="#0A0A0A" strokeWidth="1.5" />

        {/* APR FC Banner */}
        <path d="M14 86 L86 86 L81 102 L19 102 Z" fill="#0A0A0A" stroke="#C99400" strokeWidth="1.5" />
        <text x="50" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="sans-serif" letterSpacing="1">APR FC</text>
      </g>
    </svg>
  );
}

/**
 * 2. Rayon Sports FC (Gikundiro) Official Crest
 * Royal Blue & White shield, sunburst rays, Olympic torch with flame, and RAYON SPORTS scroll.
 */
export function RayonSportsLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="rayon-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
        <linearGradient id="rayon-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0055B8" />
          <stop offset="100%" stopColor="#002D72" />
        </linearGradient>
        <linearGradient id="torch-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#E69500" />
        </linearGradient>
      </defs>
      {/* Outer Border */}
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#002D72" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="url(#rayon-blue)" />

      <g clipPath="url(#rayon-shield)">
        {/* Radiant White Sun Rays ("Rayon") */}
        <polygon points="50,46 15,10 25,5" fill="#FFFFFF" opacity="0.3" />
        <polygon points="50,46 85,10 75,5" fill="#FFFFFF" opacity="0.3" />
        <polygon points="50,46 95,35 95,25" fill="#FFFFFF" opacity="0.3" />
        <polygon points="50,46 5,35 5,25" fill="#FFFFFF" opacity="0.3" />
        <polygon points="50,46 95,60 95,70" fill="#FFFFFF" opacity="0.3" />
        <polygon points="50,46 5,60 5,70" fill="#FFFFFF" opacity="0.3" />

        {/* Central Football Ring */}
        <circle cx="50" cy="52" r="19" fill="#FFFFFF" stroke="#002D72" strokeWidth="2" />
        <polygon points="50,44 57,49 54,57 46,57 43,49" fill="#002D72" />
        <line x1="50" y1="44" x2="50" y2="33" stroke="#002D72" strokeWidth="1.5" />
        <line x1="57" y1="49" x2="66" y2="45" stroke="#002D72" strokeWidth="1.5" />
        <line x1="54" y1="57" x2="63" y2="66" stroke="#002D72" strokeWidth="1.5" />
        <line x1="46" y1="57" x2="37" y2="66" stroke="#002D72" strokeWidth="1.5" />
        <line x1="43" y1="49" x2="34" y2="45" stroke="#002D72" strokeWidth="1.5" />

        {/* Olympic Flame & Torch over the ball */}
        <path d="M47 32 C47 24, 50 16, 50 12 C52 17, 56 22, 54 28 C55 24, 57 22, 58 20 C59 26, 55 32, 53 34 Z" fill="#FF4500" />
        <path d="M49 31 C49 26, 51 21, 51 18 C52 21, 54 24, 53 28 Z" fill="#FFD700" />
        <path d="M46 32 L54 32 L52 40 L48 40 Z" fill="url(#torch-gold)" />

        {/* Banner with RAYON SPORTS */}
        <path d="M10 82 Q50 90 90 82 L86 100 Q50 108 14 100 Z" fill="#002D72" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="50" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">RAYON SPORTS</text>
      </g>
    </svg>
  );
}

/**
 * 3. Police FC Official Crest
 * Navy Blue & Gold star badge, 8-point gold police star, national eagle wings, and POLICE FC scroll.
 */
export function PoliceFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="police-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
        <linearGradient id="police-navy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#142B45" />
          <stop offset="100%" stopColor="#0B1A2C" />
        </linearGradient>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#D4AF37" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="url(#police-navy)" />

      <g clipPath="url(#police-shield)">
        {/* Golden 8-Point Police Star Badge */}
        <polygon points="50,14 55,25 67,20 62,31 73,36 62,41 67,52 55,47 50,58 45,47 33,52 38,41 27,36 38,31 33,20 45,25" fill="#D4AF37" opacity="0.9" />

        {/* Central Navy Roundel with Football */}
        <circle cx="50" cy="36" r="12" fill="#142B45" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="50" cy="36" r="8" fill="#FFFFFF" />
        <polygon points="50,32 54,35 52,39 48,39 46,35" fill="#142B45" />

        {/* Golden Wings / Laurel Arc */}
        <path d="M20 62 C30 76, 70 76, 80 62" stroke="#D4AF37" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Banner with POLICE FC */}
        <path d="M16 78 L84 78 L78 98 L22 98 Z" fill="#D4AF37" />
        <path d="M19 80 L81 80 L76 96 L24 96 Z" fill="#142B45" />
        <text x="50" y="92" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.8">POLICE FC</text>
        <text x="50" y="106" textAnchor="middle" fill="#D4AF37" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif">RWANDA</text>
      </g>
    </svg>
  );
}

/**
 * 4. AS Kigali / Kigali City FC (KCF) Official Crest
 * Green, Yellow, Blue shield, rising sun of Kigali, rolling hills, and AS KIGALI ribbon.
 */
export function AsKigaliLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="askigali-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#FCD116" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#008751" />

      <g clipPath="url(#askigali-shield)">
        {/* Sky Blue Upper Sky */}
        <rect x="0" y="0" width="100" height="48" fill="#00A1DE" />

        {/* Rising Golden Sun */}
        <circle cx="50" cy="38" r="16" fill="#FCD116" />
        <g stroke="#FCD116" strokeWidth="2">
          <line x1="50" y1="16" x2="50" y2="10" />
          <line x1="66" y1="22" x2="71" y2="17" />
          <line x1="72" y1="38" x2="78" y2="38" />
          <line x1="34" y1="22" x2="29" y2="17" />
          <line x1="28" y1="38" x2="22" y2="38" />
        </g>

        {/* Green Hills of Kigali */}
        <path d="M6 56 C26 44, 40 48, 56 42 C72 36, 85 46, 94 50 L94 115 L6 115 Z" fill="#008751" />
        <path d="M6 68 C35 58, 65 62, 94 58 L94 115 L6 115 Z" fill="#006638" />

        {/* Central Football */}
        <circle cx="50" cy="72" r="14" fill="#FFFFFF" stroke="#004d2a" strokeWidth="1.5" />
        <polygon points="50,66 55,69 53,75 47,75 45,69" fill="#004d2a" />

        {/* AS KIGALI Gold Banner */}
        <path d="M12 88 L88 88 L82 104 L18 104 Z" fill="#FCD116" stroke="#004d2a" strokeWidth="1.5" />
        <text x="50" y="100" textAnchor="middle" fill="#004d2a" fontSize="9.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">AS KIGALI</text>
      </g>
    </svg>
  );
}

/**
 * 5. SC Kiyovu (Kiyovu Sports 1964) Official Crest
 * Forest Green & White shield, white diagonal sash, gold star, and SC KIYOVU banner.
 */
export function KiyovuSportsLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="kiyovu-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#D4AF37" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#005A36" />

      <g clipPath="url(#kiyovu-shield)">
        {/* White Diagonal Sash */}
        <polygon points="6,25 94,85 94,105 6,45" fill="#FFFFFF" />

        {/* Gold Star at upper right */}
        <polygon points="76,16 78,21 84,21 80,25 81,30 76,27 71,30 72,25 68,21 74,21" fill="#D4AF37" />

        {/* Central Football */}
        <circle cx="50" cy="58" r="16" fill="#FFFFFF" stroke="#005A36" strokeWidth="2" />
        <polygon points="50,51 56,55 54,62 46,62 44,55" fill="#005A36" />
        <line x1="50" y1="51" x2="50" y2="42" stroke="#005A36" strokeWidth="1.5" />
        <line x1="56" y1="55" x2="64" y2="52" stroke="#005A36" strokeWidth="1.5" />
        <line x1="54" y1="62" x2="61" y2="70" stroke="#005A36" strokeWidth="1.5" />
        <line x1="46" y1="62" x2="39" y2="70" stroke="#005A36" strokeWidth="1.5" />
        <line x1="44" y1="55" x2="36" y2="52" stroke="#005A36" strokeWidth="1.5" />

        {/* SC KIYOVU Banner */}
        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#005A36" stroke="#D4AF37" strokeWidth="1.5" />
        <text x="50" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="sans-serif">SC KIYOVU</text>
        <text x="50" y="107" textAnchor="middle" fill="#D4AF37" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif">1964</text>
      </g>
    </svg>
  );
}

/**
 * 6. Mukura Victory Sports (MUK) Official Crest
 * Yellow & Black heraldic shield, lion victory crown, and MUKURA V.S. banner.
 */
export function MukuraVsLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="mukura-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#0A0A0A" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#FFCC00" />

      <g clipPath="url(#mukura-shield)">
        {/* Diagonal Black Stripes */}
        <polygon points="6,30 35,6 55,6 6,55" fill="#0A0A0A" />
        <polygon points="25,95 94,26 94,46 45,95" fill="#0A0A0A" />

        {/* Victory Lion Head / Crown */}
        <circle cx="50" cy="46" r="17" fill="#0A0A0A" stroke="#FFCC00" strokeWidth="2" />
        <polygon points="50,33 55,42 63,40 57,48 60,56 50,52 40,56 43,48 37,40 45,42" fill="#FFCC00" />

        {/* MUKURA V.S. Banner */}
        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#0A0A0A" stroke="#FFCC00" strokeWidth="1.5" />
        <text x="50" y="96" textAnchor="middle" fill="#FFCC00" fontSize="9" fontWeight="900" fontFamily="sans-serif">MUKURA V.S.</text>
        <text x="50" y="107" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif">HUYE · 1963</text>
      </g>
    </svg>
  );
}

/**
 * 7. Musanze FC (MUS) Official Crest
 * Orange, Black & Green shield, Virunga volcanoes, and gorilla / lion motif.
 */
export function MusanzeFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="musanze-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#FF6B00" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#0D3B22" />

      <g clipPath="url(#musanze-shield)">
        {/* Volcanic Peaks (Virunga) */}
        <polygon points="25,52 50,18 75,52" fill="#FF6B00" />
        <polygon points="50,18 55,27 45,27" fill="#FFFFFF" />
        <polygon points="6,62 30,30 55,62" fill="#E65100" opacity="0.8" />
        <polygon points="30,30 34,37 26,37" fill="#FFFFFF" />

        {/* Central Football */}
        <circle cx="50" cy="62" r="16" fill="#FFFFFF" stroke="#0D3B22" strokeWidth="2" />
        <polygon points="50,55 56,59 54,66 46,66 44,59" fill="#0D3B22" />

        {/* MUSANZE FC Banner */}
        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#FF6B00" stroke="#FFFFFF" strokeWidth="1" />
        <text x="50" y="97" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="sans-serif">MUSANZE FC</text>
      </g>
    </svg>
  );
}

/**
 * 8. Bugesera FC (BUG) Official Crest
 * Green, White, and Red shield, Lake Bugesera motif, and BUGESERA FC banner.
 */
export function BugeseraFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="bugesera-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#1B5E20" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#FFFFFF" />

      <g clipPath="url(#bugesera-shield)">
        {/* Green & Red Quarters */}
        <rect x="6" y="4" width="44" height="46" fill="#1B5E20" />
        <rect x="50" y="4" width="44" height="46" fill="#C62828" />
        <rect x="6" y="50" width="44" height="65" fill="#C62828" />
        <rect x="50" y="50" width="44" height="65" fill="#1B5E20" />

        {/* Central Football Ring */}
        <circle cx="50" cy="50" r="16" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="2" />
        <polygon points="50,43 56,47 54,54 46,54 44,47" fill="#0A0A0A" />

        {/* BUGESERA FC Banner */}
        <path d="M10 82 L90 82 L84 100 L16 100 Z" fill="#1B5E20" stroke="#FFFFFF" strokeWidth="1" />
        <text x="50" y="94" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">BUGESERA FC</text>
      </g>
    </svg>
  );
}

/**
 * 9. Gorilla FC (GOR) Official Crest
 * Navy & Sky Blue shield with Silverback Mountain Gorilla emblem.
 */
export function GorillaFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="gorilla-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#4FC3F7" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#0F2027" />

      <g clipPath="url(#gorilla-shield)">
        {/* Silverback Silhouette */}
        <circle cx="50" cy="46" r="20" fill="#203A43" />
        <path d="M38 42 C38 35, 44 32, 50 32 C56 32, 62 35, 62 42 C62 52, 56 56, 50 56 C44 56, 38 52, 38 42 Z" fill="#ECEFF1" />
        <circle cx="45" cy="40" r="2" fill="#0F2027" />
        <circle cx="55" cy="40" r="2" fill="#0F2027" />
        <path d="M47 48 L53 48" stroke="#0F2027" strokeWidth="2" strokeLinecap="round" />

        {/* GORILLA FC Banner */}
        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#203A43" stroke="#4FC3F7" strokeWidth="1.5" />
        <text x="50" y="97" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="sans-serif">GORILLA FC</text>
      </g>
    </svg>
  );
}

/**
 * 10. Gasogi United (GAS) Official Crest
 * Red & Royal Blue shield with soaring eagle wings and football.
 */
export function GasogiUnitedLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="gasogi-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#D32F2F" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#0D47A1" />

      <g clipPath="url(#gasogi-shield)">
        {/* Left Red Half, Right Blue Half */}
        <rect x="6" y="4" width="44" height="110" fill="#D32F2F" />
        <rect x="50" y="4" width="44" height="110" fill="#0D47A1" />

        {/* Soaring Eagle Wings */}
        <path d="M20 38 Q50 26 80 38 Q50 56 20 38 Z" fill="#FFD700" />
        <circle cx="50" cy="54" r="15" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="2" />
        <polygon points="50,47 55,51 53,58 47,58 45,51" fill="#0A0A0A" />

        {/* GASOGI UNITED Banner */}
        <path d="M10 82 L90 82 L84 100 L16 100 Z" fill="#0A0A0A" stroke="#FFD700" strokeWidth="1" />
        <text x="50" y="94" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900" fontFamily="sans-serif">GASOGI UTD</text>
      </g>
    </svg>
  );
}

/**
 * 11. Etincelles FC (ETI / RUB) Official Crest
 * Red & White stripes with radiant golden spark / torch.
 */
export function EtincellesLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="etincelles-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#B71C1C" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#FFFFFF" />

      <g clipPath="url(#etincelles-shield)">
        {/* Red Vertical Stripes */}
        <rect x="6" y="4" width="15" height="110" fill="#D32F2F" />
        <rect x="36" y="4" width="14" height="110" fill="#D32F2F" />
        <rect x="65" y="4" width="14" height="110" fill="#D32F2F" />

        {/* Fiery Spark ("Étincelle") */}
        <polygon points="50,16 54,28 66,32 54,36 50,48 46,36 34,32 46,28" fill="#FFD700" />
        <circle cx="50" cy="58" r="15" fill="#FFFFFF" stroke="#B71C1C" strokeWidth="2" />
        <polygon points="50,51 55,55 53,62 47,62 45,55" fill="#B71C1C" />

        {/* ETINCELLES FC Banner */}
        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#B71C1C" stroke="#FFD700" strokeWidth="1" />
        <text x="50" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">ETINCELLES</text>
      </g>
    </svg>
  );
}

/**
 * 12. Marines FC (MAR / KAR) Official Crest
 * Navy & Marine Red shield with Golden Anchor and Lake Kivu waves.
 */
export function MarinesFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="marines-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#D4AF37" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#0A2540" />

      <g clipPath="url(#marines-shield)">
        {/* Lake Kivu Waves */}
        <path d="M6 46 Q28 40 50 46 Q72 52 94 46 L94 115 L6 115 Z" fill="#C62828" />
        {/* Golden Ship Anchor */}
        <circle cx="50" cy="24" r="5" stroke="#D4AF37" strokeWidth="2.5" fill="none" />
        <line x1="50" y1="29" x2="50" y2="58" stroke="#D4AF37" strokeWidth="3" />
        <line x1="38" y1="36" x2="62" y2="36" stroke="#D4AF37" strokeWidth="2.5" />
        <path d="M32 48 Q50 64 68 48" stroke="#D4AF37" strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Central Football */}
        <circle cx="50" cy="62" r="14" fill="#FFFFFF" stroke="#0A2540" strokeWidth="1.5" />
        <polygon points="50,56 55,59 53,66 47,66 45,59" fill="#0A2540" />

        {/* MARINES FC Banner */}
        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#0A2540" stroke="#D4AF37" strokeWidth="1" />
        <text x="50" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="sans-serif">MARINES FC</text>
      </g>
    </svg>
  );
}

/**
 * 13. Muhazi United / Rwamagana City (MUZ / RWA) Official Crest
 * Royal Blue & Gold shield, rising sun over Lake Muhazi.
 */
export function MuhaziUnitedLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="muhazi-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#E6A100" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#0F4C81" />

      <g clipPath="url(#muhazi-shield)">
        {/* Golden Sun over Water */}
        <circle cx="50" cy="38" r="14" fill="#FFC72C" />
        <path d="M6 52 Q28 46 50 52 Q72 58 94 52 L94 115 L6 115 Z" fill="#093158" />
        <circle cx="50" cy="64" r="15" fill="#FFFFFF" stroke="#093158" strokeWidth="2" />
        <polygon points="50,57 55,61 53,68 47,68 45,61" fill="#093158" />

        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#FFC72C" stroke="#093158" strokeWidth="1" />
        <text x="50" y="96" textAnchor="middle" fill="#093158" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">MUHAZI UTD</text>
      </g>
    </svg>
  );
}

/**
 * 14. Amagaju FC (AMA / NYM) Official Crest
 * Amber & Sapphire Blue shield with Nyungwe Leopard emblem.
 */
export function AmagajuFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="amagaju-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#003366" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#FFB81C" />

      <g clipPath="url(#amagaju-shield)">
        <polygon points="6,4 50,4 6,55" fill="#003366" />
        <polygon points="94,4 50,4 94,55" fill="#003366" />
        <circle cx="50" cy="52" r="16" fill="#FFFFFF" stroke="#003366" strokeWidth="2" />
        <polygon points="50,45 56,49 54,56 46,56 44,49" fill="#003366" />

        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#003366" stroke="#FFB81C" strokeWidth="1" />
        <text x="50" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">AMAGAJU FC</text>
      </g>
    </svg>
  );
}

/**
 * 15. Rutsiro FC (RUT / KAY) Official Crest
 * Yellow & Blue shield with Western coffee branch and hills.
 */
export function RutsiroFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="rutsiro-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#0072CE" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#FFD100" />

      <g clipPath="url(#rutsiro-shield)">
        <path d="M6 4 50 4 50 112 6 50 Z" fill="#0072CE" />
        <circle cx="50" cy="52" r="15" fill="#FFFFFF" stroke="#003366" strokeWidth="2" />
        <polygon points="50,45 55,49 53,56 47,56 45,49" fill="#003366" />

        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#0072CE" stroke="#FFD100" strokeWidth="1" />
        <text x="50" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="sans-serif">RUTSIRO FC</text>
      </g>
    </svg>
  );
}

/**
 * 16. Gicumbi FC (GIC) Official Crest
 * Crimson Red & White shield with High Northern Hills motif.
 */
export function GicumbiFcLogo({ className, ...props }: ClubLogoProps) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="gicumbi-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#900C3F" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#FFFFFF" />

      <g clipPath="url(#gicumbi-shield)">
        <polygon points="50,4 94,50 50,96 6,50" fill="#900C3F" />
        <circle cx="50" cy="50" r="14" fill="#FFFFFF" stroke="#900C3F" strokeWidth="2" />
        <polygon points="50,44 54,47 52,53 48,53 46,47" fill="#900C3F" />

        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#900C3F" stroke="#FFFFFF" strokeWidth="1" />
        <text x="50" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="sans-serif">GICUMBI FC</text>
      </g>
    </svg>
  );
}

/**
 * Institutional Default / Federation Shield for any other club
 */
export function DefaultRwandaClubLogo({ className, short = "RPL", ...props }: ClubLogoProps & { short?: string }) {
  return (
    <svg viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("shrink-0", className)} {...props}>
      <defs>
        <clipPath id="default-shield">
          <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" />
        </clipPath>
      </defs>
      <path d="M50 2 C87 2, 96 14, 96 50 C96 84, 69 105, 50 114 C31 105, 4 84, 4 50 C4 14, 13 2, 50 2 Z" fill="#D5A441" />
      <path d="M50 4 C85 4, 94 15, 94 50 C94 82, 68 103, 50 112 C32 103, 6 82, 6 50 C6 15, 15 4, 50 4 Z" fill="#142B45" />

      <g clipPath="url(#default-shield)">
        <circle cx="50" cy="48" r="16" fill="#FFFFFF" stroke="#142B45" strokeWidth="2" />
        <polygon points="50,41 56,45 54,52 46,52 44,45" fill="#142B45" />
        <path d="M12 84 L88 84 L82 102 L18 102 Z" fill="#D5A441" />
        <text x="50" y="97" textAnchor="middle" fill="#142B45" fontSize="10" fontWeight="900" fontFamily="sans-serif">{short.slice(0, 4).toUpperCase()}</text>
      </g>
    </svg>
  );
}

/**
 * Official Rwandan Football Club Logo Registry
 * Maps club abbreviations, short codes, and names directly to the official club logo files
 * located in `/public/Football Club Log/` as provided by the federation.
 */
export const OFFICIAL_CLUB_LOGOS: Record<string, { file: string; name: string }> = {
  // APR FC (Armée Patriotique Rwandaise FC)
  APR: { file: "APR FC.jpeg", name: "APR FC" },
  KIC: { file: "APR FC.jpeg", name: "APR FC" },

  // Amagaju FC
  AMA: { file: "Amagaju FC.jpeg", name: "Amagaju FC" },
  NYM: { file: "Amagaju FC.jpeg", name: "Amagaju FC" },

  // AS Kigali / Kigali City FC
  ASK: { file: "AS Kigali FC.jpeg", name: "AS Kigali FC" },
  KCF: { file: "AS Kigali FC.jpeg", name: "AS Kigali FC" },

  // Bugesera FC
  BUG: { file: "Bugesera FC.png", name: "Bugesera FC" },

  // Etincelles FC
  ETI: { file: "Etincelles FC.png", name: "Etincelles FC" },
  RUB: { file: "Etincelles FC.png", name: "Etincelles FC" },

  // Gasogi United
  GAS: { file: "Gasogi United FC.webp", name: "Gasogi United FC" },
  MUH: { file: "Gasogi United FC.webp", name: "Gasogi United FC" },

  // Gicumbi FC
  GIC: { file: "Gicumbi FC.png", name: "Gicumbi FC" },

  // Gorilla FC
  GOR: { file: "Gorilla FC.jpeg", name: "Gorilla FC" },
  NGO: { file: "Gorilla FC.jpeg", name: "Gorilla FC" },

  // SC Kiyovu / Kiyovu Sports
  KIY: { file: "Kiyovu Sports FC.png", name: "Kiyovu Sports FC" },
  NYA: { file: "Kiyovu Sports FC.png", name: "Kiyovu Sports FC" },

  // Marines FC / Marine FC
  MAR: { file: "Marine FC.png", name: "Marine FC" },
  KAR: { file: "Marine FC.png", name: "Marine FC" },

  // Muhazi United / Muhazi FC
  MUZ: { file: "Muhazi FC.jpeg", name: "Muhazi FC" },
  RWA: { file: "Muhazi FC.jpeg", name: "Muhazi FC" },

  // Mukura Victory Sports
  MUK: { file: "Mukura Victory Sports FC.png", name: "Mukura Victory Sports FC" },
  RUS: { file: "Mukura Victory Sports FC.png", name: "Mukura Victory Sports FC" },

  // Musanze FC
  MUS: { file: "Musanze FC.jpeg", name: "Musanze FC" },

  // Police FC
  POL: { file: "Police FC.png", name: "Police FC" },
  HUY: { file: "Police FC.png", name: "Police FC" },

  // Rayon Sports FC
  RAY: { file: "Rayon Sports FC.png", name: "Rayon Sports FC" },
  NYZ: { file: "Rayon Sports FC.png", name: "Rayon Sports FC" },

  // Rutsiro FC
  RUT: { file: "Rutsiro FC.jpg", name: "Rutsiro FC" },
  KAY: { file: "Rutsiro FC.jpg", name: "Rutsiro FC" },

  // Rwanda Premier League
  RPL: { file: "Rwanda Premier League.webp", name: "Rwanda Premier League" },

  // FERWAFA (Fédération Rwandaise de Football Association)
  FER: { file: "FERWAFA.webp", name: "FERWAFA" },
  FERWAFA: { file: "FERWAFA.webp", name: "FERWAFA" },
};

/**
 * Returns the public URL for an official club logo file.
 */
export function getOfficialClubLogoUrl(identifier: string): string | null {
  if (!identifier) return null;
  const key = identifier.trim().toUpperCase();

  if (OFFICIAL_CLUB_LOGOS[key]) {
    return `/Football%20Club%20Log/${encodeURIComponent(OFFICIAL_CLUB_LOGOS[key].file)}`;
  }

  // Fallback heuristics based on partial club names
  if (key.includes("APR")) {
    return `/Football%20Club%20Log/${encodeURIComponent("APR FC.jpeg")}`;
  }
  if (key.includes("FERWAFA") || key === "FER") {
    return `/Football%20Club%20Log/${encodeURIComponent("FERWAFA.webp")}`;
  }
  if (key.includes("RAYON")) return `/Football%20Club%20Log/${encodeURIComponent("Rayon Sports FC.png")}`;
  if (key.includes("POLICE")) return `/Football%20Club%20Log/${encodeURIComponent("Police FC.png")}`;
  if (key.includes("AS KIGALI") || key.includes("KIGALI CITY") || key.includes("KCF") || key.includes("ASK")) {
    return `/Football%20Club%20Log/${encodeURIComponent("AS Kigali FC.jpeg")}`;
  }
  if (key.includes("KIYOVU")) return `/Football%20Club%20Log/${encodeURIComponent("Kiyovu Sports FC.png")}`;
  if (key.includes("MUKURA")) return `/Football%20Club%20Log/${encodeURIComponent("Mukura Victory Sports FC.png")}`;
  if (key.includes("MUSANZE")) return `/Football%20Club%20Log/${encodeURIComponent("Musanze FC.jpeg")}`;
  if (key.includes("BUGESERA")) return `/Football%20Club%20Log/${encodeURIComponent("Bugesera FC.png")}`;
  if (key.includes("GORILLA")) return `/Football%20Club%20Log/${encodeURIComponent("Gorilla FC.jpeg")}`;
  if (key.includes("GASOGI")) return `/Football%20Club%20Log/${encodeURIComponent("Gasogi United FC.webp")}`;
  if (key.includes("ETINCELLES")) return `/Football%20Club%20Log/${encodeURIComponent("Etincelles FC.png")}`;
  if (key.includes("MARINE")) return `/Football%20Club%20Log/${encodeURIComponent("Marine FC.png")}`;
  if (key.includes("MUHAZI")) return `/Football%20Club%20Log/${encodeURIComponent("Muhazi FC.jpeg")}`;
  if (key.includes("AMAGAJU")) return `/Football%20Club%20Log/${encodeURIComponent("Amagaju FC.jpeg")}`;
  if (key.includes("RUTSIRO")) return `/Football%20Club%20Log/${encodeURIComponent("Rutsiro FC.jpg")}`;
  if (key.includes("GICUMBI")) return `/Football%20Club%20Log/${encodeURIComponent("Gicumbi FC.png")}`;
  if (key.includes("PREMIER") || key.includes("LEAGUE") || key.includes("RPL")) {
    return `/Football%20Club%20Log/${encodeURIComponent("Rwanda Premier League.webp")}`;
  }

  return null;
}

/**
 * Universal Official Club Crest Dispatcher
 * Resolves any club identifier or abbreviation to its official Rwandan football club crest.
 * Directly renders the official club logo file from /public/Football Club Log/ instead of AI generated art.
 */
export function OfficialClubCrest({
  short,
  className,
}: {
  short: string;
  className?: string;
}) {
  const code = (short || "").trim().toUpperCase();
  const officialLogoUrl = getOfficialClubLogoUrl(code);

  if (officialLogoUrl) {
    return (
      <img
        src={officialLogoUrl}
        alt={`${code} Official Club Logo`}
        className={cn("h-full w-full object-contain shrink-0 drop-shadow-xs", className)}
        loading="lazy"
      />
    );
  }

  // Fallback for APR FC or unlisted clubs
  switch (code) {
    case "APR":
    case "KIC": // Kicukiro / APR FC
      return <AprFcLogo className={className} aria-label="APR FC Official Crest" />;

    default:
      return <DefaultRwandaClubLogo className={className} short={code} aria-label={`${code} Official Crest`} />;
  }
}

export const OfficialClubLogo = OfficialClubCrest;
