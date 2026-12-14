/**
 * Rwandan Football News & Regulatory Bulletins System
 * Manages live news updates, federation announcements, and club notices across RFSIS.
 */

export type NewsCategory = "Licensing" | "League" | "Finance" | "Infrastructure" | "Governance" | "Sporting";

export interface RwandanFootballNewsItem {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  date: string;
  source: string;
  urgent?: boolean;
}

const STORAGE_KEY = "rfsis_rwandan_football_news_v1";

export const INITIAL_NEWS: RwandanFootballNewsItem[] = [
  {
    id: "news-1",
    title: "FERWAFA issues 2025/26 Club Licensing roadmap for Rwanda Premier League",
    summary: "All 16 clubs have received statutory submission windows and audit checklists for the 2025/26 licensing cycle.",
    category: "Licensing",
    date: "Today · 09:30 AM",
    source: "FERWAFA Licensing Administration",
    urgent: true,
  },
  {
    id: "news-2",
    title: "APR FC & Rayon Sports complete stadium infrastructure safety verification",
    summary: "Kigali Pelé Stadium and Amahoro Stadium receive updated safety certificates for upcoming international matches.",
    category: "Infrastructure",
    date: "Yesterday",
    source: "Infrastructure Review Panel",
  },
  {
    id: "news-3",
    title: "First Instance Body (FIB) confirms financial assessment hearing dates",
    summary: "Statutory hearings to evaluate club wage-to-revenue ratios and overdue payables are scheduled for mid-December.",
    category: "Governance",
    date: "2 days ago",
    source: "First Instance Body",
    urgent: true,
  },
  {
    id: "news-4",
    title: "RFSIS Financial Benchmarking: 70% wage-to-turnover ceiling enforced",
    summary: "Clubs exceeding the 70% threshold in Q2 submissions must provide conditional corrective guarantee funds.",
    category: "Finance",
    date: "Nov 12, 2026",
    source: "RFSIS Intelligence Desk",
  },
  {
    id: "news-5",
    title: "Rwanda Premier League seals multi-year commercial broadcasting partnership",
    summary: "New broadcast agreement delivers equitable revenue distribution across all 16 top-flight football clubs.",
    category: "League",
    date: "Nov 10, 2026",
    source: "Rwanda Premier League",
  },
  {
    id: "news-6",
    title: "Youth academy compliance audits conclude for Police FC & AS Kigali",
    summary: "U-17 and U-20 youth development squads certified under Article 14 mandatory sporting criteria.",
    category: "Sporting",
    date: "Nov 08, 2026",
    source: "Technical & Development Committee",
  },
];

export function getRwandanFootballNews(): RwandanFootballNewsItem[] {
  if (typeof window === "undefined" || typeof localStorage === "undefined") return INITIAL_NEWS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_NEWS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_NEWS;
  } catch (e) {
    console.error("Failed to read Rwandan football news from localStorage", e);
    return INITIAL_NEWS;
  }
}

export function saveRwandanFootballNews(item: Omit<RwandanFootballNewsItem, "id" | "date"> & { date?: string }): RwandanFootballNewsItem {
  const current = getRwandanFootballNews();
  const newItem: RwandanFootballNewsItem = {
    ...item,
    id: `news-${Date.now()}`,
    date: item.date || "Just now",
  };

  const updated = [newItem, ...current];
  if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("rfsis_news_updated"));
    } catch (e) {
      console.error("Failed to save news to localStorage", e);
    }
  }
  return newItem;
}
