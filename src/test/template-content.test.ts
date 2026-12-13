import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONTENT,
  normalizeContent,
  SECTION_KEYS,
  visibleSections,
} from "@/lib/default-content";
import { validateMediaFile } from "@/lib/template-media";

describe("Editable page template", () => {
  for (const section of SECTION_KEYS) {
    it(`excludes ${section} from the home page when switched off`, () => {
      const content = normalizeContent({ [`show_${section}`]: false });
      expect(visibleSections(content)).not.toContain(section);
      expect(visibleSections(content)).toHaveLength(7);
    });
    it(`includes ${section} when switched on`, () => {
      expect(visibleSections(normalizeContent({ [`show_${section}`]: true }))).toContain(section);
    });
  }
  it("keeps reordered sections without duplicating or losing any", () => {
    expect(
      normalizeContent({ section_order: ["footer", "hero", "hero", "unknown"] }).section_order,
    ).toEqual(["footer", "hero", "header", "logos", "countdown", "benefits", "bonuses", "final"]);
  });
  it("preserves an administrator's replacement media after saving and reading JSON", () => {
    const edited = {
      ...DEFAULT_CONTENT,
      media: { featured: "https://example.com/product.png", brand: "icon:Heart" },
    };
    const saved = normalizeContent(JSON.parse(JSON.stringify(edited)));
    expect(saved.media["featured"]).toBe("https://example.com/product.png");
    expect(saved.media["brand"]).toBe("icon:Heart");
  });
  it("supports adding and removing benefit and bonus items", () => {
    const benefits = Array.from({ length: 5 }, (_, index) => ({
      title: `Benefit ${index}`,
      description: "A benefit",
    }));
    expect(normalizeContent({ benefits }).benefits).toHaveLength(5);
    expect(normalizeContent({ benefits: [], bonuses: [], logos: [] })).toMatchObject({
      benefits: [],
      bonuses: [],
      logos: [],
    });
  });
  it("rejects unsafe replacement media URLs", () => {
    expect(normalizeContent({ media: { brand: "javascript:alert(1)" } }).media["brand"]).toBe("");
  });
  it("accepts image files at 5 MB and rejects larger files", () => {
    expect(validateMediaFile({ size: 5 * 1024 * 1024, type: "image/png" })).toBeNull();
    expect(validateMediaFile({ size: 5 * 1024 * 1024 + 1, type: "image/png" })).not.toBeNull();
  });
  it("rejects executable and SVG uploads", () => {
    expect(validateMediaFile({ size: 100, type: "image/svg+xml" })).not.toBeNull();
    expect(validateMediaFile({ size: 100, type: "text/html" })).not.toBeNull();
  });
});
