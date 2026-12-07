import { describe, expect, it } from "vitest";

import {
  CONSENT_POLICY_VERSIONS,
  CONSENT_PURPOSES,
  consentBlockReason,
  consentRecordSchema,
  consentStatus,
  createConsentRecord,
  hasConsent,
  latestConsents,
  pendingConsents,
} from "./consent";

const t1 = new Date("2026-12-01T10:00:00Z");
const t2 = new Date("2026-12-02T10:00:00Z");

describe("consent records", () => {
  it("creates valid records stamped with the current policy version", () => {
    const r = createConsentRecord("analytics", true, t1);
    expect(consentRecordSchema.safeParse(r).success).toBe(true);
    expect(r.policyVersion).toBe(CONSENT_POLICY_VERSIONS.analytics);
  });

  it("rejects malformed records", () => {
    expect(consentRecordSchema.safeParse({ purpose: "ads", granted: true }).success).toBe(false);
    const bad = { ...createConsentRecord("analytics", true, t1), decidedAt: "yesterday" };
    expect(consentRecordSchema.safeParse(bad).success).toBe(false);
  });
});

describe("consent status", () => {
  it("defaults every purpose to needing a decision, never to granted", () => {
    for (const p of CONSENT_PURPOSES) expect(consentStatus([], p)).toBe("needs_decision");
    expect(pendingConsents([])).toEqual([...CONSENT_PURPOSES]);
  });

  it("latest decision wins, so revoking works", () => {
    const records = [
      createConsentRecord("ai_coach", true, t1),
      createConsentRecord("ai_coach", false, t2),
    ];
    expect(consentStatus(records, "ai_coach")).toBe("denied");
    expect(hasConsent(records, "ai_coach")).toBe(false);
  });

  it("does not depend on array order", () => {
    const records = [
      createConsentRecord("ai_coach", false, t2),
      createConsentRecord("ai_coach", true, t1),
    ];
    expect(latestConsents(records).get("ai_coach")?.granted).toBe(false);
  });

  it("treats an older policy version as needing renewal", () => {
    const old = createConsentRecord(
      "health_data",
      true,
      t1,
      CONSENT_POLICY_VERSIONS.health_data - 1,
    );
    // Version 0 is invalid for the schema but a lower-than-current version is what matters.
    expect(consentStatus([old], "health_data")).toBe("needs_renewal");
    expect(hasConsent([old], "health_data")).toBe(false);
    expect(pendingConsents([old])).toContain("health_data");
  });

  it("treats an unknown newer policy version as needing renewal (fails closed)", () => {
    const future = createConsentRecord(
      "health_data",
      true,
      t1,
      CONSENT_POLICY_VERSIONS.health_data + 1,
    );
    expect(consentStatus([future], "health_data")).toBe("needs_renewal");
    expect(hasConsent([future], "health_data")).toBe(false);
  });

  it("a denial is final until the policy changes (not pending)", () => {
    const records = [createConsentRecord("analytics", false, t1)];
    expect(consentStatus(records, "analytics")).toBe("denied");
    expect(pendingConsents(records)).not.toContain("analytics");
  });

  it("purposes are independent", () => {
    const records = [createConsentRecord("analytics", true, t1)];
    expect(hasConsent(records, "analytics")).toBe(true);
    expect(hasConsent(records, "ai_food_photo")).toBe(false);
  });
});

describe("age gate", () => {
  it("blocks everything below the minimum age", () => {
    for (const p of CONSENT_PURPOSES) expect(consentBlockReason(12, p)).toBe("below_minimum_age");
  });

  it("blocks AI purposes for minors only", () => {
    expect(consentBlockReason(15, "ai_coach")).toBe("adult_only_purpose");
    expect(consentBlockReason(15, "ai_food_photo")).toBe("adult_only_purpose");
    expect(consentBlockReason(15, "health_data")).toBeNull();
    expect(consentBlockReason(18, "ai_coach")).toBeNull();
  });

  it("fails closed on an unknown or invalid age", () => {
    for (const age of [Number.NaN, Number.POSITIVE_INFINITY, -1]) {
      for (const p of CONSENT_PURPOSES)
        expect(consentBlockReason(age, p)).toBe("below_minimum_age");
    }
  });
});
