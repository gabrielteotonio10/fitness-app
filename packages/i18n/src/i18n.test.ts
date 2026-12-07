import { describe, expect, it } from "vitest";
import {
  SUPPORTED_LOCALES, resources, resolveLocale, parseLocalizedNumber, formatNumber,
  cmToFeetInches, formatMass, formatHeight, formatVolume, formatEnergy, weightInputToKg, heightInputToCm, isUnitSystem, isEnergyUnit, unitSymbol, kgToLb, lbToKg, defaultUnitSystem, isRtl, createI18n,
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
  // Plural categories differ by language (pt and es also have "many"), so compare base names.
  const PLURAL = /_(zero|one|two|few|many|other)$/;
  const baseNames = (l: (typeof SUPPORTED_LOCALES)[number]) => [...new Set(keys(resources[l]).map((k) => k.replace(PLURAL, "")))].sort();
  it.each(SUPPORTED_LOCALES)("%s has exactly the keys of en", (l) => {
    expect(baseNames(l)).toEqual(baseNames("en"));
  });
  it.each(SUPPORTED_LOCALES)("%s keeps placeholders and has no empty values", (l) => {
    const enOther = (k: string) => (PLURAL.test(k) ? k.replace(PLURAL, "_other") : k);
    for (const k of keys(resources[l])) {
      const v = get(resources[l], k);
      expect(v.trim(), `${l}:${k}`).not.toBe("");
      expect(placeholders(v), `${l}:${k}`).toEqual(placeholders(get(resources.en, enOther(k))));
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
  it("formats mass, height, volume and energy per system", () => {
    expect(formatMass(80, "metric", "en")).toBe("80 kg");
    expect(formatMass(80, "imperial", "en")).toBe("176.4 lb");
    expect(formatMass(72.5, "metric", "pt-BR")).toBe("72,5 kg");
    expect(formatHeight(180, "metric", "en")).toBe("180 cm");
    expect(formatHeight(180, "imperial", "en")).toBe("5 ft 11 in");
    expect(formatVolume(500, "imperial", "en")).toBe("17 fl oz");
    expect(formatEnergy(2000, "kcal", "en")).toBe("2,000 kcal");
    expect(formatEnergy(2000, "kj", "en")).toBe("8,368 kJ");
  });
  it("converts typed input back to storage units", () => {
    expect(weightInputToKg(176.4, "imperial")).toBeCloseTo(80.01, 1);
    expect(weightInputToKg(80, "metric")).toBe(80);
    expect(heightInputToCm("imperial", 0, 5, 11)).toBeCloseTo(180.34, 2);
    expect(heightInputToCm("metric", 175, 0, 0)).toBe(175);
  });
  it("validates stored preferences and exposes symbols", () => {
    expect(isUnitSystem("imperial")).toBe(true);
    expect(isUnitSystem("x")).toBe(false);
    expect(isEnergyUnit("kj")).toBe(true);
    expect(unitSymbol("kilogram", "en")).toBe("kg");
    expect(unitSymbol("pound", "en")).toBe("lb");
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

describe("QA edge cases (cycle 39)", () => {
  it("round-trips kg and lb", () => {
    for (const kg of [0.1, 45.4, 99.95, 200]) expect(Math.abs(lbToKg(kgToLb(kg)) - kg)).toBeLessThan(1e-9);
  });
  it("splits feet and inches with carry", () => {
    expect(cmToFeetInches(182.88)).toEqual({ feet: 6, inches: 0 });
    expect(cmToFeetInches(181.5)).toEqual({ feet: 5, inches: 11 });
    expect(cmToFeetInches(182.3)).toEqual({ feet: 6, inches: 0 });
    expect(cmToFeetInches(0)).toEqual({ feet: 0, inches: 0 });
  });
  it("treats 5 ft 12 in as 6 ft", () => {
    expect(heightInputToCm("imperial", 0, 5, 12)).toBeCloseTo(heightInputToCm("imperial", 0, 6, 0), 9);
  });
  it("rounds displayed values", () => {
    expect(formatMass(99.96, "imperial", "en")).toBe("220.4 lb");
    expect(formatEnergy(2000, "kj", "en")).toBe("8,368 kJ");
  });
  it("parses typed numbers by locale", () => {
    expect(parseLocalizedNumber("1,5", "pt-BR")).toBe(1.5);
    expect(parseLocalizedNumber("1.234,5", "pt-BR")).toBe(1234.5);
    expect(parseLocalizedNumber("1,234.5", "en")).toBe(1234.5);
    expect(parseLocalizedNumber("80.5", "pt-BR")).toBe(80.5);
    for (const bad of ["", "abc", "1e3", "--1", "1,,5", "Infinity"]) {
      expect(parseLocalizedNumber(bad, "en")).toBeNull();
    }
  });
});

import { formatList, formatTrainingVolume, massUnitLabel } from "./index";
describe("cycle 94 i18n helpers", () => {
  it("formats training volume in whole units", () => {
    expect(formatTrainingVolume(12345.6, "metric", "pt-BR")).toBe("12.346 kg");
    expect(formatTrainingVolume(1000, "imperial", "en")).toBe("2,205 lb");
  });
  it("gives short and spoken mass units", () => {
    expect(massUnitLabel("metric", "en")).toBe("kg");
    expect(massUnitLabel("imperial", "en")).toBe("lb");
    expect(massUnitLabel("metric", "pt-BR", "long")).toBe("quilogramas");
    expect(massUnitLabel("imperial", "es", "long")).toBe("libras");
  });
  it("joins lists per locale", () => {
    expect(formatList(["A", "B", "C"], "en")).toBe("A, B, and C");
    expect(formatList(["A", "B", "C"], "pt-BR")).toBe("A, B e C");
    expect(formatList(["A", "B"], "es")).toBe("A y B");
  });
  it("selects plural forms by count", () => {
    expect(createI18n("en").t("today.setsOf", { count: 1, done: "1", planned: "1" })).toBe("1 of 1 set done");
    expect(createI18n("pt-BR").t("today.setsOf", { count: 4, done: "2", planned: "4" })).toBe("2 de 4 séries feitas");
  });
});
