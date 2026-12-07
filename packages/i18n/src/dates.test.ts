import { describe, expect, it } from "vitest";
import { formatDate, formatDuration, formatRelativeTime, formatTime, weekStart, weekdayName } from "./dates";
import { SUPPORTED_LOCALES, resources } from "./locales";

const D = Date.UTC(2026, 11, 7, 15, 30); // 2026-12-07 15:30 UTC, a Monday

describe("formatDate / formatTime", () => {
  it("follows the locale's order", () => {
    expect(formatDate(D, "en-US", "short", "UTC")).toBe("12/7/26");
    expect(formatDate(D, "pt-BR", "short", "UTC")).toBe("07/12/2026");
    expect(formatDate(D, "es", "short", "UTC")).toBe("7/12/26");
  });
  it("respects the time zone", () => {
    expect(formatDate(Date.UTC(2026, 11, 7, 1), "en-US", "short", "America/Sao_Paulo")).toBe("12/6/26");
  });
  it("formats 24 h time in pt-BR", () => {
    expect(formatTime(D, "pt-BR", "UTC")).toBe("15:30");
  });
});

describe("weekdayName", () => {
  it("maps ISO weekdays", () => {
    expect(weekdayName(1, "en", "long")).toBe("Monday");
    expect(weekdayName(7, "en", "long")).toBe("Sunday");
    expect(weekdayName(1, "pt-BR", "long")).toBe("segunda-feira");
  });
  it("rejects out-of-range days", () => {
    expect(() => weekdayName(0, "en")).toThrow(RangeError);
    expect(() => weekdayName(8, "en")).toThrow(RangeError);
  });
});

describe("formatDuration", () => {
  it("formats clocks", () => {
    expect(formatDuration(45, "en", "clock")).toBe("0:45");
    expect(formatDuration(725, "en", "clock")).toBe("12:05");
    expect(formatDuration(3723, "pt-BR", "clock")).toBe("1:02:03");
  });
  it("clamps bad input", () => {
    expect(formatDuration(-5, "en", "clock")).toBe("0:00");
    expect(formatDuration(Number.NaN, "en", "clock")).toBe("0:00");
    expect(formatDuration(59.9, "en", "clock")).toBe("0:59");
  });
  it("formats units per locale", () => {
    expect(formatDuration(45, "en")).toBe("45 sec");
    expect(formatDuration(90, "en")).toBe("1 min 30 sec");
    expect(formatDuration(1500, "en")).toBe("25 min");
    expect(formatDuration(3600, "en")).toBe("1 hr");
    expect(formatDuration(3720, "en")).toBe("1 hr 2 min");
    expect(formatDuration(3720, "pt-BR")).toBe("1 h 2 min");
  });
});

describe("formatRelativeTime", () => {
  it("picks natural units", () => {
    expect(formatRelativeTime(D - 86_400_000, D, "en")).toBe("yesterday");
    expect(formatRelativeTime(D + 3 * 86_400_000, D, "en")).toBe("in 3 days");
    expect(formatRelativeTime(D - 14 * 86_400_000, D, "pt-BR")).toBe("há 2 semanas");
    expect(formatRelativeTime(D - 30_000, D, "es")).toBe("hace 30 segundos");
    expect(formatRelativeTime(D - 3 * 3_600_000, D, "en")).toBe("3 hours ago");
  });
});

describe("weekStart", () => {
  it.each([
    ["en-US", 7], ["en", 7], ["pt-BR", 7], ["es-MX", 7], ["en-GB", 1], ["es-ES", 1], ["de", 1], ["ar-EG", 6], ["not a tag", 1],
  ] as const)("%s starts on %i", (locale, day) => {
    expect(weekStart(locale)).toBe(day);
  });
});

describe("plural parity", () => {
  // i18next resolves `key_one`, `key_other`, ... from Intl.PluralRules. A locale that misses a
  // category it needs would silently fall back to English.
  function flat(o: unknown, prefix = ""): string[] {
    if (typeof o !== "object" || o === null) return [prefix];
    return Object.entries(o).flatMap(([k, v]) => flat(v, prefix ? `${prefix}.${k}` : k));
  }
  const SUFFIX = /_(zero|one|two|few|many|other)$/;
  it.each(SUPPORTED_LOCALES)("%s has every plural category for each plural key", (l) => {
    const keys = flat(resources[l]);
    const bases = new Set(keys.filter((k) => SUFFIX.test(k)).map((k) => k.replace(SUFFIX, "")));
    const needed = new Intl.PluralRules(l).resolvedOptions().pluralCategories;
    for (const base of bases) {
      for (const cat of needed) expect(keys, `${l}:${base}_${cat}`).toContain(`${base}_${cat}`);
    }
  });
});

describe("long durations for screen readers", () => {
  it("spells units out", () => {
    expect(formatDuration(90, "en", "long")).toBe("1 minute 30 seconds");
    expect(formatDuration(60, "pt-BR", "long")).toBe("1 minuto");
    expect(formatDuration(5, "es", "long")).toBe("5 segundos");
  });
});
