import { describe, expect, it } from "vitest";
import { colors, contrastRatio, type ThemeName } from "./index";

const themes = Object.keys(colors) as ThemeName[];

describe("contrastRatio", () => {
  it("is 21 for black on white", () => expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5));
  it("is symmetric", () => expect(contrastRatio("#123456", "#abcdef")).toBe(contrastRatio("#abcdef", "#123456")));
});

describe.each(themes)("%s theme meets WCAG AA", (name) => {
  const c = colors[name];
  it.each(["background", "surface", "surfaceRaised"] as const)("text on %s >= 4.5", (bg) => {
    expect(contrastRatio(c.text, c[bg])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.textMuted, c[bg])).toBeGreaterThanOrEqual(4.5);
  });
  it("onAccent on accent >= 4.5", () => expect(contrastRatio(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5));
  it.each(["accent", "success", "warning", "danger"] as const)("%s on surface >= 4.5", (k) => {
    expect(contrastRatio(c[k], c.surface)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(["protein", "carbs", "fat", "water"] as const)("%s series has 3:1 on surface and surfaceRaised (non-text)", (k) => {
    expect(contrastRatio(c[k], c.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(c[k], c.surfaceRaised)).toBeGreaterThanOrEqual(3);
  });
  it("onDanger on danger >= 4.5", () => expect(contrastRatio(c.onDanger, c.danger)).toBeGreaterThanOrEqual(4.5));
  it("disabledFg on disabledBg >= 3 (legible, not required by WCAG)", () => expect(contrastRatio(c.disabledFg, c.disabledBg)).toBeGreaterThanOrEqual(3));
  it("focusRing has 3:1 against every surface it can sit on", () => {
    for (const bg of [c.background, c.surface, c.surfaceRaised]) {
      expect(contrastRatio(c.focusRing, bg)).toBeGreaterThanOrEqual(3);
    }
  });

  it("borderStrong has 3:1 against surface and surfaceRaised (non-text contrast)", () => {
    expect(contrastRatio(c.borderStrong, c.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(c.borderStrong, c.surfaceRaised)).toBeGreaterThanOrEqual(3);
  });
  it("status colours pass 4.5:1 on background and surfaceRaised", () => {
    for (const k of ["success", "warning", "danger"] as const) {
      expect(contrastRatio(c[k], c.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c[k], c.surfaceRaised)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("border is visible on surface (decorative dividers only; interactive controls must not rely on it)", () => {
    expect(contrastRatio(c.border, c.surface)).toBeGreaterThanOrEqual(1.3);
  });
});
