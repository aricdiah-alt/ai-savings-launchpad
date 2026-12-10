import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_RUNTIME } from "@/lib/default-content";
import { initializePixel, trackLead, trackPageView, trackViewContent } from "@/lib/meta-pixel";

describe("Meta Pixel loading and event rules", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.getElementById("meta-pixel-script")?.remove();
    delete window.fbq;
    delete window._fbq;
  });

  it("does not load the script while the integration is disabled", () => {
    const config = { ...DEFAULT_RUNTIME, pixel_id: "11111111", pixel_enabled: false, consent_mode: "automatic" as const };
    expect(initializePixel(config)).toBe(false);
    expect(document.getElementById("meta-pixel-script")).toBeNull();
    expect(window.fbq).toBeUndefined();
  });

  it("keeps the Pixel off until a required consent choice is accepted", () => {
    const config = { ...DEFAULT_RUNTIME, pixel_id: "22222222", pixel_enabled: true, consent_mode: "required" as const };
    expect(initializePixel(config)).toBe(false);
    window.localStorage.setItem("ai_masterclass_meta_consent", "declined");
    expect(initializePixel(config)).toBe(false);
    window.localStorage.setItem("ai_masterclass_meta_consent", "accepted");
    expect(initializePixel(config)).toBe(true);
    expect(document.getElementById("meta-pixel-script")?.getAttribute("src")).toBe("https://connect.facebook.net/en_US/fbevents.js");
  });

  it("initializes once and separates PageView, ViewContent, and explicit Lead calls", () => {
    const config = { ...DEFAULT_RUNTIME, pixel_id: "33333333", pixel_enabled: true, consent_mode: "automatic" as const };
    trackPageView(config);
    trackPageView(config);
    trackViewContent(config, "AI Subscription Masterclass");
    trackViewContent(config, "AI Subscription Masterclass");
    trackLead(config, "hero");
    trackLead(config, "footer");
    const queue = window.fbq?.queue || [];
    expect(queue.filter((args) => args[0] === "init")).toHaveLength(1);
    expect(queue.filter((args) => args[1] === "PageView")).toHaveLength(1);
    expect(queue.filter((args) => args[1] === "ViewContent")).toHaveLength(1);
    expect(queue.filter((args) => args[1] === "Lead")).toHaveLength(2);
    expect(queue.some((args) => args[1] === "Lead" && args[0] !== "track")).toBe(false);
  });
});
