/** Pure motion helpers shared by the motion kit (no React, unit tested). */

export function clamp01(x: number): number {
  return Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0;
}

/** Ease-out cubic: fast start, gentle landing (used for count-up numbers). */
export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3;
}

/** Value shown at time `elapsed` of a count-up from `from` to `to` lasting `duration` ms. */
export function countUpValue(from: number, to: number, elapsed: number, duration: number): number {
  if (duration <= 0 || elapsed >= duration) return to;
  return from + (to - from) * easeOutCubic(elapsed / duration);
}

export interface RingGeometry {
  readonly radius: number;
  readonly circumference: number;
  /** strokeDashoffset that leaves `progress` of the ring drawn. */
  readonly dashOffset: number;
}

/** Geometry of a circular progress ring that fits a `size` box with a `stroke` wide track. */
export function ringGeometry(size: number, stroke: number, progress: number): RingGeometry {
  const radius = Math.max(0, (size - stroke) / 2);
  const circumference = 2 * Math.PI * radius;
  return { radius, circumference, dashOffset: circumference * (1 - clamp01(progress)) };
}
