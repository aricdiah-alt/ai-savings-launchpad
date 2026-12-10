import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { Route as loginRoute } from "@/routes/admin.login";

// Match routes without running loaders or rendering: the /admin guard needs a
// live Supabase session, which a test run does not have.
describe("Admin routing", () => {
  it("keeps the authentication layout as a parent, not a second home page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const homeLeaves = Object.values(router.routesById).filter(
      (route) => route.fullPath === "/" && !route.children?.length,
    );

    expect(homeLeaves.map((route) => route.id)).toEqual(["/"]);
    expect(router.matchRoutes("/admin").map((match) => match.routeId)).toEqual([
      rootRouteId,
      "/_authenticated",
      "/_authenticated/admin",
    ]);
  });

  it("validates administrator login error search values", () => {
    const validate = loginRoute.options.validateSearch;
    if (typeof validate !== "function") throw new Error("Missing login search validator");

    expect(validate({ error: "unauthorized" })).toEqual({ error: "unauthorized" });
    expect(validate({ error: 42 })).toEqual({ error: null });
    expect(validate({})).toEqual({ error: null });
  });

  it("matches a page for /admin instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/admin");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.fullPath).toBe("/admin");
  });

  it("matches a page for /admin/login instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/admin/login");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.fullPath).toBe("/admin/login");
  });
});
