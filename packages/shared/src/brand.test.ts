import { describe, expect, it } from "vitest";
import { APP_NAME, BRAND } from "./brand";

describe("brand", () => {
  it("exposes a non-empty name", () => {
    expect(APP_NAME.length).toBeGreaterThan(0);
  });
  it("derives a url-safe slug from the name", () => {
    expect(BRAND.slug).toMatch(/^[a-z0-9-]+$/);
    expect(BRAND.slug).toBe(APP_NAME.toLowerCase());
  });
});
