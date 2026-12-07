import { describe, expect, it } from "vitest";
import { clamp01, countUpValue, easeOutCubic, ringGeometry } from "./motion";

describe("motion helpers", () => {
  it("clamps progress and treats NaN as 0", () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("eases out from 0 to 1", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875);
  });

  it("counts up and lands exactly on the target", () => {
    expect(countUpValue(0, 100, 0, 600)).toBe(0);
    expect(countUpValue(0, 100, 300, 600)).toBeCloseTo(87.5);
    expect(countUpValue(0, 100, 600, 600)).toBe(100);
    expect(countUpValue(50, 10, 9999, 600)).toBe(10);
    expect(countUpValue(0, 7, 0, 0)).toBe(7);
  });

  it("computes ring geometry", () => {
    const g = ringGeometry(120, 12, 0.25);
    expect(g.radius).toBe(54);
    expect(g.circumference).toBeCloseTo(2 * Math.PI * 54);
    expect(g.dashOffset).toBeCloseTo(g.circumference * 0.75);
    expect(ringGeometry(120, 12, 3).dashOffset).toBe(0);
    expect(ringGeometry(4, 12, 0).radius).toBe(0);
  });
});
