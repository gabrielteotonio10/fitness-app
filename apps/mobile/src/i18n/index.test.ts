import { describe, expect, it, vi } from "vitest";

vi.mock("expo-localization", () => ({ getLocales: () => [{ languageTag: "pt-BR" }] }));
vi.mock("../data/localPrefs", async () => {
  const { MemoryKeyValue } = await import("../data/keyValue");
  return { localPrefs: new MemoryKeyValue() };
});

describe("mobile t", () => {
  it("uses the device locale and interpolates", async () => {
    const { t } = await import("./index");
    expect(t("tabs.today")).toBe("Hoje");
    expect(t("placeholder.comingSoon", { name: "Treino" })).toBe("Treino chega em breve.");
  });

  it("switches language at runtime and back to the device language", async () => {
    const { t, setLocalePreference, getLocalePreference } = await import("./index");
    setLocalePreference("es");
    expect(getLocalePreference()).toBe("es");
    expect(t("tabs.today")).toBe("Hoy");
    setLocalePreference("system");
    expect(t("tabs.today")).toBe("Hoje");
  });
});

describe("useT", () => {
  it("is exported as a hook that returns t", async () => {
    const mod = await import("./index");
    expect(typeof mod.useT).toBe("function");
  });
});
