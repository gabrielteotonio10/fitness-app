/**
 * Single source of truth for the product name (ADR-0001).
 * Never hard-code the name elsewhere: import this or use i18n interpolation.
 */
export const APP_NAME = "Kinelo" as const;

export const BRAND = {
  name: APP_NAME,
  /** Lower-case identifier safe for URLs, package ids and storage keys. */
  slug: APP_NAME.toLowerCase(),
} as const;
