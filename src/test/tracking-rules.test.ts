import { beforeEach, describe, expect, it } from "vitest";

import { getCountdownDeadline, getRemainingSeconds } from "@/hooks/use-countdown";
import { pixelIdIsValid } from "@/lib/meta-pixel";
import { DEFAULT_CONTENT, WHATSAPP_URL } from "@/lib/default-content";

describe("visitor countdown rules", () => {
  beforeEach(() => window.localStorage.clear());

  it("persists the same two-hour deadline instead of restarting on refresh", () => {
    const now = Date.UTC(2026, 11, 8, 12, 0, 0);
    const firstDeadline = getCountdownDeadline("test-deadline", 7200, now);
    const refreshedDeadline = getCountdownDeadline("test-deadline", 7200, now + 60_000);
    expect(firstDeadline).toBe(now + 7_200_000);
    expect(refreshedDeadline).toBe(firstDeadline);
    expect(getRemainingSeconds(refreshedDeadline, now + 60_000)).toBe(7140);
  });

  it("stays at zero after the persisted deadline passes", () => {
    const now = Date.UTC(2026, 11, 8, 12, 0, 0);
    const deadline = getCountdownDeadline("test-deadline", 7200, now);
    expect(getRemainingSeconds(deadline, now + 7_201_000)).toBe(0);
  });
});

describe("conversion and Pixel rules", () => {
  it("uses the supplied WhatsApp community URL as the default CTA", () => {
    expect(DEFAULT_CONTENT.cta_url).toBe(WHATSAPP_URL);
    expect(DEFAULT_CONTENT.cta_url).toBe("https://chat.whatsapp.com/GMsloN3PWCEAa6oHpP7MRx?s=cl&p=a&iam=2");
  });

  it("accepts numeric Pixel IDs and rejects scripts or non-numeric values", () => {
    expect(pixelIdIsValid("123456789012345")).toBe(true);
    expect(pixelIdIsValid("1234")).toBe(false);
    expect(pixelIdIsValid("123456<script>")).toBe(false);
  });
});
