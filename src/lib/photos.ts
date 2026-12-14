/**
 * RFSIS Rwandan Football Photograph Management System
 * Automatically imports and manages all supported photographs from the root Photo/ folder.
 * Uses ONLY authentic Rwandan football player photographs from the Photo directory.
 */

export interface PhotoCredit {
  playerName: string;
  clubName?: string;
  credit?: string;
}

export interface PlayerPhoto {
  id: string;
  filename: string;
  src: string;
  alt: string;
  playerName: string;
  clubName: string;
  credit: string;
}

export interface FootballPlatformVisual {
  id: string;
  src: string;
  alt: string;
  platform: string;
  title: string;
  subtitle: string;
  credit: string;
  focalPoint: string;
}

// 1. Dynamic photo discovery across all supported image formats in root Photo/
const photoModules = import.meta.glob<{ default: string } | string>(
  "/Photo/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true }
);

// 2. Optional credits file discovery
const creditModules = import.meta.glob<Record<string, PhotoCredit> | { default: Record<string, PhotoCredit> }>(
  "/Photo/credits.json",
  { eager: true }
);

// Extract credits map if available
let creditsMap: Record<string, PhotoCredit> = {};
for (const path in creditModules) {
  const mod = creditModules[path];
  if (mod) {
    creditsMap = (typeof mod === "object" && "default" in mod ? mod.default : mod) as Record<string, PhotoCredit>;
    break;
  }
}

// Default fallback metadata when a photo does not have a custom credit entry
const DEFAULT_CLUBS = ["APR FC", "Rayon Sports FC", "Police FC", "AS Kigali", "Kiyovu Sports", "Mukura VS"];
const DEFAULT_CREDIT = "FERWAFA Media / Rwanda Premier League";

function resolveSrc(mod: { default: string } | string): string {
  if (typeof mod === "string") return mod;
  if (mod && typeof mod === "object" && typeof mod.default === "string") return mod.default;
  return "";
}

/**
 * Returns all player action photographs from the root Photo/ folder.
 */
export function getAllPhotos(): PlayerPhoto[] {
  const photos: PlayerPhoto[] = [];

  const entries = Object.entries(photoModules);
  entries.forEach(([path, rawMod], index) => {
    const src = resolveSrc(rawMod);
    if (!src) return;

    // Extract filename from path (e.g. "/Photo/656201918_...jpg" -> "656201918_...jpg")
    const filename = path.split("/").pop() || `photo-${index}`;
    const credit = creditsMap[filename];

    const playerName = credit?.playerName || `Rwanda Premier League Player #${index + 1}`;
    const clubName = credit?.clubName || DEFAULT_CLUBS[index % DEFAULT_CLUBS.length];
    const imageCredit = credit?.credit || DEFAULT_CREDIT;
    const alt = `${playerName} (${clubName}) — Rwanda Football Financial Sustainability`;

    photos.push({
      id: filename,
      filename,
      src,
      alt,
      playerName,
      clubName,
      credit: imageCredit,
    });
  });

  return photos;
}

/**
 * Visual collection of Rwandan football photographs from Photo/
 * Used for dynamic full-screen backgrounds and RFSIS showcases.
 */
export function getAllFootballPlatforms(): FootballPlatformVisual[] {
  const playerPhotos = getAllPhotos();

  return playerPhotos.map((p) => ({
    id: `platform-${p.id}`,
    src: p.src,
    alt: p.alt,
    platform: "Rwanda Football Financial Sustainability",
    title: p.playerName,
    subtitle: `${p.clubName} · Rwanda Premier League`,
    credit: p.credit,
    focalPoint: "50% 20%",
  }));
}

/**
 * Preloads the given photos in the browser to avoid flicker and layout shifts.
 */
export function preloadPhotos(photos: (PlayerPhoto | FootballPlatformVisual | string)[]): void {
  if (typeof window === "undefined") return;

  photos.forEach((item) => {
    const url = typeof item === "string" ? item : item.src;
    if (url) {
      const img = new Image();
      img.src = url;
    }
  });
}

/**
 * Returns a randomized subset of photos.
 */
export function getRandomPhotos(count: number, excludeIds: string[] = []): PlayerPhoto[] {
  const all = getAllPhotos().filter((p) => !excludeIds.includes(p.id));
  if (all.length === 0) return getAllPhotos().slice(0, count);

  // Fisher-Yates shuffle
  const shuffled = [...all];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, Math.min(count, shuffled.length));
}
