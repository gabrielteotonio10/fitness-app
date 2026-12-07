/**
 * Temporary key lookup so no UI string is hard-coded. Replaced by the shared i18next
 * setup in F-006 (packages/i18n); keys here become the `en` resource file.
 */
const en = {
  "tabs.today": "Today",
  "tabs.train": "Train",
  "tabs.nutrition": "Nutrition",
  "tabs.body": "Body",
  "tabs.profile": "Profile",
  "placeholder.comingSoon": "{{name}} is coming soon.",
} as const;

export type StringKey = keyof typeof en;

export function t(key: StringKey, params?: Record<string, string>): string {
  let value: string = en[key];
  for (const [k, v] of Object.entries(params ?? {})) value = value.replaceAll(`{{${k}}}`, v);
  return value;
}
