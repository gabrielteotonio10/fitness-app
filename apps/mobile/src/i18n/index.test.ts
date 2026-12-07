import { describe, expect, it, vi } from "vitest";

vi.mock("expo-localization", () => ({ getLocales: () => [{ languageTag: "pt-BR" }] }));

describe("mobile t", () => {
  it("uses the device locale and interpolates", async () => {
    const { t } = await import("./index");
    expect(t("tabs.today")).toBe("Hoje");
    expect(t("placeholder.comingSoon", { name: "Treino" })).toBe("Treino chega em breve.");
  });
});
