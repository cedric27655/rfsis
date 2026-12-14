import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, type ReactNode } from "react";
import { RoleProvider } from "@/lib/role-context";
import { SessionManagementPage } from "@/routes/_app/sessions";
import { sessionActions } from "@/lib/session-store";
import type { RoleId } from "@/lib/mock-data";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => () => ({}),
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: { children?: ReactNode; to?: string }) =>
    createElement("a", { href: to }, children),
}));

function renderSessionsAs(roleId: RoleId) {
  return renderToStaticMarkup(
    createElement(RoleProvider, { initialRole: roleId }, createElement(SessionManagementPage)),
  );
}

describe("Session Management Control UI (Prototype)", () => {
  beforeEach(() => {
    sessionActions.resetDemoSessions();
  });

  it("shows full multi-user session oversight dashboard and summary cards for System Administrator", () => {
    const html = renderSessionsAs("admin");

    expect(html).toContain("Prototype Simulation Notice:");
    expect(html).toContain("Admin Oversight Mode");
    expect(html).toContain("Total Active Sessions");
    expect(html).toContain("Currently Logged-In Users");
    expect(html).toContain("Expired Sessions");
    expect(html).toContain("Terminated Sessions");
    expect(html).toContain("aline.uwase");
    expect(html).toContain("patrick.habimana");
    expect(html).toContain("grace.ingabire");
    expect(html).toContain("All User");
  });

  it("restricts ordinary users (e.g. Aline Uwase / Club Finance Officer) strictly to their own sessions", () => {
    const html = renderSessionsAs("finance");

    expect(html).toContain("Personal Session Scope Only");
    expect(html).toContain("My Active &amp; Recent Prototype Sessions");
    expect(html).toContain("aline.uwase");
    expect(html).not.toContain("patrick.habimana");
    expect(html).not.toContain("kevin.mugabo");
    expect(html).not.toContain("All User Sessions");
  });

  it("supports terminating an individual session, bulk user termination, simulated expiration, and logging out other devices", () => {
    // 1. Terminate single session
    sessionActions.terminateSession("demo-sess-05", "Kevin Mugabo (System Administrator)", "Security audit");
    // 2. Simulate timeout expiration
    sessionActions.simulateExpireSession("demo-sess-01", "Kevin Mugabo");
    // 3. Aline Uwase logs out of her other active device (keeps current demo-sess-03, revokes demo-sess-04)
    const revokedCount = sessionActions.logoutOtherOwnSessions("aline.uwase", "demo-sess-03", "Aline Uwase");
    expect(revokedCount).toBe(1);

    // 4. Bulk terminate remaining active sessions for aline.uwase as admin
    const bulkCount = sessionActions.terminateAllUserSessions("aline.uwase", "Kevin Mugabo");
    expect(bulkCount).toBe(1);

    const htmlAfter = renderSessionsAs("admin");
    expect(htmlAfter).toContain("Terminated");
    expect(htmlAfter).toContain("Expired");
  });
});
