import { describe, expect, it } from "vitest";
import {
  SUPPORTED_LOCALES, resources, resolveLocale, parseLocalizedNumber, formatNumber,
  cmToFeetInches, kgToLb, lbToKg, defaultUnitSystem, isRtl, createI18n,
} from "./index";

function keys(o: unknown, prefix = ""): string[] {
  if (typeof o !== "object" || o === null) return [prefix];
  return Object.entries(o).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}
const placeholders = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort();
function get(o: unknown, path: string): string {
  return path.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown>)[k], o) as string;
}

describe("translation resources", () => {
  const base = keys(resources.en).sort();
  it.each(SUPPORTED_LOCALES)("%s has exactly the keys of en", (l) => {
    expect(keys(resources[l]).sort()).toEqual(base);
  });
  it.each(SUPPORTED_LOCALES)("%s keeps placeholders and has no empty values", (l) => {
    for (const k of base) {
      const v = get(resources[l], k);
      expect(v.trim(), `${l}:${k}`).not.toBe("");
      expect(placeholders(v), `${l}:${k}`).toEqual(placeholders(get(resources.en, k)));
    }
  });
  it("translates through i18next", () => {
    expect(createI18n("pt-BR").t("tabs.train")).toBe("Treino");
    expect(createI18n("es").t("placeholder.comingSoon", { name: "Hoy" })).toBe("Hoy llegará pronto.");
  });
});

describe("resolveLocale", () => {
  it("matches exact, language-only and falls back", () => {
    expect(resolveLocale(["pt-BR"])).toBe("pt-BR");
    expect(resolveLocale(["pt-PT"])).toBe("pt-BR");
    expect(resolveLocale(["es-MX", "en"])).toBe("es");
    expect(resolveLocale(["ja-JP"])).toBe("en");
    expect(resolveLocale([])).toBe("en");
  });
  it("flags rtl languages", () => {
    expect(isRtl("ar-EG")).toBe(true);
    expect(isRtl("pt-BR")).toBe(false);
  });
});

describe("parseLocalizedNumber", () => {
  it.each([
    ["1,5", "pt-BR", 1.5],
    ["1,5", "es", 1.5],
    ["1.5", "pt-BR", 1.5],
    ["1.5", "en", 1.5],
    ["1,234.5", "en", 1234.5],
    ["1.234,5", "pt-BR", 1234.5],
    ["1.234,5", "es", 1234.5],
    ["1.234", "pt-BR", 1234],
    ["80", "en", 80],
    ["-0,5", "pt-BR", -0.5],
    [" 72,4 ", "es", 72.4],
  ])("parses %s in %s", (input, locale, expected) => {
    expect(parseLocalizedNumber(input, locale)).toBe(expected);
  });
  it.each(["", "abc", "1,2,3x", "--1", "1..2"])("rejects %j", (input) => {
    expect(parseLocalizedNumber(input, "en")).toBeNull();
  });
  it("round-trips formatNumber", () => {
    for (const l of SUPPORTED_LOCALES) {
      expect(parseLocalizedNumber(formatNumber(1234.5, l), l)).toBe(1234.5);
    }
  });
});

describe("units", () => {
  it("converts weight", () => {
    expect(kgToLb(100)).toBeCloseTo(220.462, 3);
    expect(lbToKg(kgToLb(72.4))).toBeCloseTo(72.4, 10);
  });
  it("converts height", () => {
    expect(cmToFeetInches(180)).toEqual({ feet: 5, inches: 11 });
    expect(cmToFeetInches(182.9)).toEqual({ feet: 6, inches: 0 });
  });
  it("defaults by region", () => {
    expect(defaultUnitSystem("US")).toBe("imperial");
    expect(defaultUnitSystem("BR")).toBe("metric");
    expect(defaultUnitSystem(undefined)).toBe("metric");
  });
});

import { effectiveLocale, isLocalePreference } from "./index";
describe("locale preference", () => {
  it("follows the device when system", () => {
    expect(effectiveLocale("system", ["es-MX"])).toBe("es");
    expect(effectiveLocale("system", ["ja"])).toBe("en");
  });
  it("forced locale wins over device", () => {
    expect(effectiveLocale("pt-BR", ["es"])).toBe("pt-BR");
  });
  it("validates stored values", () => {
    expect(isLocalePreference("system")).toBe(true);
    expect(isLocalePreference("pt-BR")).toBe(true);
    expect(isLocalePreference("xx")).toBe(false);
    expect(isLocalePreference(null)).toBe(false);
  });
});
