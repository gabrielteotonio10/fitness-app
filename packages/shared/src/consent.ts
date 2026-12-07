import { z } from "zod";

import { MIN_AGE_YEARS } from "./profile";

/**
 * Consent model (SEC-001). Pure logic: storage and sync live elsewhere.
 *
 * Health data is special-category data (LGPD art. 11, GDPR art. 9), so every purpose needs an
 * explicit, specific, revocable opt-in that records which policy version the user saw.
 * Consent is append-only: a grant or a revocation is a new record, the latest one wins.
 */

export const CONSENT_PURPOSES = [
  "health_data", // storing body, workout and health-platform data
  "ai_coach", // sending coach text to the AI processor
  "ai_food_photo", // sending food photos to the AI processor
  "analytics", // privacy-friendly product analytics
  "crash_reports", // error reports (Sentry)
] as const;

export const consentPurposeSchema = z.enum(CONSENT_PURPOSES);
export type ConsentPurpose = z.infer<typeof consentPurposeSchema>;

/**
 * Current policy text version per purpose. Bump a version when the wording, the processors or
 * the data shared change materially: users must then be asked again.
 */
export const CONSENT_POLICY_VERSIONS: Record<ConsentPurpose, number> = {
  health_data: 1,
  ai_coach: 1,
  ai_food_photo: 1,
  analytics: 1,
  crash_reports: 1,
};

export const consentRecordSchema = z.object({
  purpose: consentPurposeSchema,
  granted: z.boolean(),
  policyVersion: z.number().int().positive(),
  /** ISO 8601 timestamp of the decision. */
  decidedAt: z.iso.datetime(),
});
export type ConsentRecord = z.infer<typeof consentRecordSchema>;

export function createConsentRecord(
  purpose: ConsentPurpose,
  granted: boolean,
  now: Date,
  policyVersion: number = CONSENT_POLICY_VERSIONS[purpose],
): ConsentRecord {
  return { purpose, granted, policyVersion, decidedAt: now.toISOString() };
}

/** Latest record per purpose; ties on timestamp go to the later array position. */
export function latestConsents(
  records: readonly ConsentRecord[],
): Map<ConsentPurpose, ConsentRecord> {
  const latest = new Map<ConsentPurpose, ConsentRecord>();
  for (const record of records) {
    const current = latest.get(record.purpose);
    if (!current || record.decidedAt >= current.decidedAt) latest.set(record.purpose, record);
  }
  return latest;
}

export type ConsentStatus = "granted" | "denied" | "needs_decision" | "needs_renewal";

/**
 * `needs_renewal` means the user decided under a different policy version (older, or a newer one
 * this build does not know, e.g. after a downgrade), so nothing is assumed: the feature stays off
 * until they decide again on the text this build actually shows.
 */
export function consentStatus(
  records: readonly ConsentRecord[],
  purpose: ConsentPurpose,
): ConsentStatus {
  const record = latestConsents(records).get(purpose);
  if (!record) return "needs_decision";
  if (record.policyVersion !== CONSENT_POLICY_VERSIONS[purpose]) return "needs_renewal";
  return record.granted ? "granted" : "denied";
}

export function hasConsent(records: readonly ConsentRecord[], purpose: ConsentPurpose): boolean {
  return consentStatus(records, purpose) === "granted";
}

/** Purposes the app should ask about now (never decided, or policy changed). */
export function pendingConsents(records: readonly ConsentRecord[]): ConsentPurpose[] {
  return CONSENT_PURPOSES.filter((p) => {
    const status = consentStatus(records, p);
    return status === "needs_decision" || status === "needs_renewal";
  });
}

/** Purposes that need a parent or guardian under the adult threshold are not offered at all. */
const ADULT_ONLY_PURPOSES: readonly ConsentPurpose[] = ["ai_coach", "ai_food_photo"];

export type ConsentBlockReason = "below_minimum_age" | "adult_only_purpose";

/**
 * Age gate. Below the minimum age no account may exist; minors cannot opt in to AI processing
 * (conservative default until a verified guardian flow exists). Fails closed: an unknown or
 * invalid age (NaN, Infinity, negative) is treated as below the minimum age.
 */
export function consentBlockReason(
  ageYears: number,
  purpose: ConsentPurpose,
  adultAge = 18,
): ConsentBlockReason | null {
  if (!Number.isFinite(ageYears) || ageYears < 0 || ageYears < MIN_AGE_YEARS) {
    return "below_minimum_age";
  }
  if (ageYears < adultAge && ADULT_ONLY_PURPOSES.includes(purpose)) return "adult_only_purpose";
  return null;
}
