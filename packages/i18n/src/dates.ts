/**
 * Locale-aware date, duration and relative-time formatting. Everything goes through `Intl`
 * so new locales work without code changes. Pass an explicit `timeZone` in tests and on the
 * server; on the device the default (the user's zone) is what we want.
 */

export type DateStyle = "short" | "medium" | "long" | "full";

export function formatDate(
  date: Date | number,
  locale: string,
  style: DateStyle = "medium",
  timeZone?: string,
): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: style, ...(timeZone ? { timeZone } : {}) }).format(date);
}

export function formatTime(date: Date | number, locale: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(locale, { timeStyle: "short", ...(timeZone ? { timeZone } : {}) }).format(date);
}

/** Short weekday name ("Mon", "seg.", "lun") for ISO weekday 1 (Monday) to 7 (Sunday). */
export function weekdayName(isoWeekday: number, locale: string, width: "narrow" | "short" | "long" = "short"): string {
  if (!Number.isInteger(isoWeekday) || isoWeekday < 1 || isoWeekday > 7) {
    throw new RangeError(`isoWeekday must be 1..7, got ${isoWeekday}`);
  }
  // 2024-01-01 was a Monday; use noon UTC so no time zone shifts the day.
  const d = new Date(Date.UTC(2024, 0, isoWeekday, 12));
  return new Intl.DateTimeFormat(locale, { weekday: width, timeZone: "UTC" }).format(d);
}

export type DurationStyle = "clock" | "units" | "long";

/**
 * Formats a duration in seconds. "clock" gives 0:45, 12:05 or 1:02:03 (used for timers);
 * "units" gives "1 h 2 min" / "45 s" through Intl unit formatting (used in summaries);
 * "long" spells units out ("1 minute 30 seconds") for screen-reader labels, where "1:30"
 * could be heard as a time of day.
 * Negative and non-finite input is clamped to 0; fractions are rounded down.
 */
export function formatDuration(seconds: number, locale: string, style: DurationStyle = "units"): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (style === "clock") {
    const two = (n: number) => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false }).format(n);
    const plain = (n: number) => new Intl.NumberFormat(locale, { useGrouping: false }).format(n);
    return h > 0 ? `${plain(h)}:${two(m)}:${two(s)}` : `${plain(m)}:${two(s)}`;
  }
  const unit = (value: number, u: "hour" | "minute" | "second") =>
    new Intl.NumberFormat(locale, { style: "unit", unit: u, unitDisplay: style === "long" ? "long" : "short" }).format(value);
  if (h > 0) return m > 0 ? `${unit(h, "hour")} ${unit(m, "minute")}` : unit(h, "hour");
  if (style === "long" && m > 0) return s > 0 ? `${unit(m, "minute")} ${unit(s, "second")}` : unit(m, "minute");
  if (m > 0) return s > 0 && m < 10 ? `${unit(m, "minute")} ${unit(s, "second")}` : unit(m, "minute");
  return unit(s, "second");
}

const RELATIVE_STEPS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ["second", 60],
  ["minute", 60],
  ["hour", 24],
  ["day", 7],
  ["week", 4.345],
  ["month", 12],
  ["year", Number.POSITIVE_INFINITY],
];

/** "yesterday", "in 3 days", "há 2 semanas": picks the largest sensible unit. */
export function formatRelativeTime(date: Date | number, now: Date | number, locale: string): string {
  let value = (new Date(date).getTime() - new Date(now).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of RELATIVE_STEPS) {
    if (Math.abs(value) < size) return rtf.format(Math.round(value), unit);
    value /= size;
  }
  return rtf.format(Math.round(value), "year");
}

/** Regions where the week starts on Sunday (CLDR weekData, firstDay "sun"); main ones only. */
const SUNDAY_REGIONS = new Set([
  "US", "CA", "BR", "MX", "JP", "KR", "IL", "IN", "PH", "ZA", "AU", "CO", "PE", "VE", "AR", "GT",
  "HN", "SV", "NI", "PA", "DO", "PR", "PY", "BO", "HK", "TW", "SA", "KE", "ET", "ZW",
]);
/** Regions where the week starts on Saturday (CLDR firstDay "sat"). */
const SATURDAY_REGIONS = new Set(["AE", "AF", "BH", "DJ", "DZ", "EG", "IQ", "IR", "JO", "KW", "LY", "OM", "QA", "SD", "SY"]);

interface WeekInfoLocale { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }

/**
 * First day of the week as an ISO weekday (1 = Monday, 6 = Saturday, 7 = Sunday). Uses
 * `Intl.Locale#getWeekInfo` when the engine has it and a CLDR-based region table otherwise
 * (Hermes and older browsers). A locale without a region defaults to Monday (ISO 8601),
 * except "en", which is treated as US.
 */
export function weekStart(locale: string): 1 | 6 | 7 {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & WeekInfoLocale;
    const info = typeof loc.getWeekInfo === "function" ? loc.getWeekInfo() : loc.weekInfo;
    const first = info?.firstDay;
    if (first === 1 || first === 6 || first === 7) return first;
    const region = loc.region ?? (loc.language === "en" ? "US" : undefined);
    if (region && SUNDAY_REGIONS.has(region)) return 7;
    if (region && SATURDAY_REGIONS.has(region)) return 6;
  } catch {
    // Invalid tag: fall through to ISO.
  }
  return 1;
}
