import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, type ReactNode } from "react";
import { GlobalSearchContent } from "@/components/app/GlobalSearchDialog";
import { RoleProvider } from "@/lib/role-context";
import type { RoleId } from "@/lib/mock-data";

// Mock @tanstack/react-router useNavigate
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: { children?: ReactNode; to?: string }) =>
    createElement("a", { href: to }, children),
}));

function renderSearch(initialQuery: string, roleId: RoleId = "analyst") {
  return renderToStaticMarkup(
    createElement(
      RoleProvider,
      { initialRole: roleId },
      createElement(GlobalSearchContent, {
        initialQuery,
        onClose: vi.fn(),
      }),
    ),
  );
}

describe("Universal Global Search & Quick Finder", () => {
  it("renders GlobalSearchContent with search bar and filter categories for league analysts", () => {
    const markup = renderSearch("", "analyst");

    expect(markup).toContain("Esc to close");
    expect(markup).toContain("Search clubs (APR, Rayon)");
    expect(markup).toContain("Filter:");
    expect(markup).toContain("All Results");
    expect(markup).toContain("Clubs");
    expect(markup).toContain("Licensing Criteria");
    expect(markup).toContain("Financial Records");
    expect(markup).toContain("Risk Flags");
    expect(markup).toContain("Documents");
    expect(markup).toContain("Pages");
  });

  it("filters and displays matching club when league analyst searches APR", () => {
    const markup = renderSearch("APR", "analyst");

    expect(markup).toContain("APR FC");
    expect(markup).toContain("Kigali");
  });

  it("filters and displays matching financial records when querying keywords", () => {
    const markup = renderSearch("wages", "analyst");

    expect(markup).toContain("Financial Records &amp; Ledger");
    expect(markup).toContain("RWF");
  });

  it("filters and displays matching AI risk flags", () => {
    const markup = renderSearch("Art. 17", "analyst");

    expect(markup).toContain("AI Risk &amp; Compliance Flags");
  });

  it("filters and displays matching regulatory documents", () => {
    const markup = renderSearch("Regulation", "analyst");

    expect(markup).toContain("Regulatory Documents");
    expect(markup).toContain("FERWAFA Men&#x27;s Club Licensing Regulation — Edition 2025");
  });

  it("displays empty state with helpful message when no matches found", () => {
    const markup = renderSearch("xyzunknownterm12345", "analyst");

    expect(markup).toContain("No matches found for");
    expect(markup).toContain("xyzunknownterm12345");
  });

  it("scopes Aline Uwase (Club Finance Officer) search strictly to her own club (Kigali City FC / AS Kigali)", () => {
    const markup = renderSearch("", "finance");

    expect(markup).toContain("Own club only");
    expect(markup).toContain("Kigali City FC");
    expect(markup).not.toContain("APR FC");
    expect(markup).not.toContain("Rayon Sports");
    expect(markup).not.toContain("Regulatory Reporting");
    expect(markup).toContain("Search scoped to AS Kigali / Kigali City FC");
  });

  it("blocks Aline Uwase (finance) from searching other clubs or their licensing requirements", () => {
    const markup = renderSearch("APR", "finance");

    expect(markup).toContain("Access restricted");
    expect(markup).toContain("Aline Uwase");
    expect(markup).toContain("Own club scope only");
    expect(markup).not.toContain("Licensing Requirements (");
    expect(markup).not.toContain("View all in Ledger");
  });

  it("allows Aline Uwase (finance) to search her own club licensing requirements", () => {
    const markup = renderSearch("F.01", "finance");

    expect(markup).toContain("F.01");
    expect(markup).toContain("Bank Account");
    expect(markup).toContain("Art. 17.1");
    expect(markup).toContain("Requires Human Verification");
    expect(markup).toContain("Scoped: Kigali City FC");
    expect(markup).not.toContain("Access restricted");
  });
});
