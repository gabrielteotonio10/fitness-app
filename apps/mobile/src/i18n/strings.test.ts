import { describe, expect, it } from "vitest";
import { t } from "./strings";

describe("t", () => {
  it("returns the string for a key", () => expect(t("tabs.today")).toBe("Today"));
  it("interpolates params", () =>
    expect(t("placeholder.comingSoon", { name: "Train" })).toBe("Train is coming soon."));
});
