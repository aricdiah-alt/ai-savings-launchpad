import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));

import { isSupabaseConfigured, requireSupabase } from "@/lib/supabase";
import { readJsonString } from "@/lib/json-value";
import { recordTrackingEvent } from "@/lib/tracking";

describe("connected Supabase compatibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
    rpc.mockResolvedValue({ data: true, error: null });
  });

  it("uses the generated connection without creating a second client", () => {
    expect(isSupabaseConfigured).toBe(true);
    expect(requireSupabase().rpc).toBe(rpc);
  });

  it("omits unavailable optional analytics arguments", async () => {
    await recordTrackingEvent("page_view");
    const args = rpc.mock.calls[0]?.[1];
    expect(args).toMatchObject({ p_event_name: "page_view" });
    for (const key of ["p_event_location", "p_referrer", "p_utm_source", "p_utm_medium", "p_utm_campaign", "p_utm_content", "p_fbclid"]) {
      expect(args).not.toHaveProperty(key);
    }
  });

  it("preserves supplied campaign attribution and WhatsApp click location", async () => {
    window.history.replaceState({}, "", "/?utm_source=facebook&utm_medium=paid&utm_campaign=masterclass&utm_content=video&fbclid=click123");
    await recordTrackingEvent("lead", "hero");
    expect(rpc).toHaveBeenCalledWith("record_tracking_event", expect.objectContaining({
      p_event_name: "lead", p_event_location: "hero", p_utm_source: "facebook",
      p_utm_medium: "paid", p_utm_campaign: "masterclass", p_utm_content: "video", p_fbclid: "click123",
    }));
  });

  it("reads only string fields from saved JSON settings", () => {
    expect(readJsonString({ value: "Masterclass" }, "value")).toBe("Masterclass");
    expect(readJsonString({ value: 12 }, "value")).toBe("");
    expect(readJsonString(null, "value")).toBe("");
    expect(readJsonString(["unexpected"], "value")).toBe("");
  });
});