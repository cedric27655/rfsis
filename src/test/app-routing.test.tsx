import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  it("matches a page for / instead of falling back to not found", () => {
    const matches = router.matchRoutes("/");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.pathname).toBe("/");
  });

  it("matches the /dashboard route", () => {
    const matches = router.matchRoutes("/dashboard");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.pathname).toBe("/dashboard");
  });

  it("matches the new /documents route", () => {
    const matches = router.matchRoutes("/documents");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.pathname).toBe("/documents");
  });

  it("matches the new /help route", () => {
    const matches = router.matchRoutes("/help");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.pathname).toBe("/help");
  });

  it("matches the /sessions route", () => {
    const matches = router.matchRoutes("/sessions");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.pathname).toBe("/sessions");
  });

  it("sets head title to Rwanda Football Financial Sustainability", () => {
    const rootHead = (router.routesById.__root__?.options as any)?.head?.();
    const titleMeta = rootHead?.meta?.find((m: any) => "title" in m);
    expect(titleMeta?.title).toBe("Rwanda Football Financial Sustainability");
  });
});
