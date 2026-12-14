import { describe, expect, it, beforeEach } from "vitest";
import { getRwandanFootballNews, saveRwandanFootballNews, INITIAL_NEWS } from "@/lib/news";

describe("Rwandan Football News System", () => {
  let store: Record<string, string> = {};

  beforeEach(() => {
    store = {};
    const mockStorage = {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      },
    };
    Object.defineProperty(globalThis, "localStorage", {
      value: mockStorage,
      writable: true,
      configurable: true,
    });
  });

  it("loads initial Rwandan football news bulletins when storage is empty", () => {
    const news = getRwandanFootballNews();
    expect(news.length).toBeGreaterThanOrEqual(INITIAL_NEWS.length);
    expect(news[0].title).toBeDefined();
    expect(news[0].category).toBeDefined();
    expect(news[0].source).toBeDefined();
  });

  it("allows publishing and saving a new Rwandan football news bulletin", () => {
    const initialCount = getRwandanFootballNews().length;
    const published = saveRwandanFootballNews({
      title: "FERWAFA certifies new licensing auditors",
      summary: "Three independent financial auditing firms have been appointed for club verification.",
      category: "Licensing",
      source: "FERWAFA General Secretariat",
    });

    expect(published.id).toBeDefined();
    expect(published.title).toBe("FERWAFA certifies new licensing auditors");

    const updatedNews = getRwandanFootballNews();
    expect(updatedNews.length).toBe(initialCount + 1);
    expect(updatedNews[0].title).toBe("FERWAFA certifies new licensing auditors");
  });
});
