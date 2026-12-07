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
  it("border is visible on surface (decorative dividers only; interactive controls must not rely on it)", () => {
    expect(contrastRatio(c.border, c.surface)).toBeGreaterThanOrEqual(1.3);
  });
});
