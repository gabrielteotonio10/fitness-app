/**
 * Locale-aware number parsing and formatting. Users in pt-BR and es type "1,5"; plain
 * parseFloat would read it as 1. Separators come from `Intl`, so any locale works.
 */
function separators(locale: string): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  return {
    group: parts.find((p) => p.type === "group")?.value ?? ",",
    decimal: parts.find((p) => p.type === "decimal")?.value ?? ".",
  };
}

/**
 * Returns null for input that is not a clean number. A lone "." or "," is read as the decimal
 * mark unless it is a valid thousands grouping of the locale (e.g. "1.234" in pt-BR is 1234).
 */
export function parseLocalizedNumber(input: string, locale: string): number | null {
  const { group, decimal } = separators(locale);
  // \s also covers NBSP and narrow NBSP, which Intl uses as group separators (fr, pt-PT).
  let s = input.trim().replace(/\s/g, "");
  if (s === "") return null;
  const count = (c: string) => s.split(c).length - 1;
  let dec: string;
  if (count(".") > 0 && count(",") > 0) {
    dec = s.lastIndexOf(".") > s.lastIndexOf(",") ? "." : ",";
  } else {
    const only = count(".") > 0 ? "." : count(",") > 0 ? "," : decimal;
    const sep = only === "." ? String.raw`\.` : ",";
    const looksGrouped = new RegExp(String.raw`^[+-]?\d{1,3}(${sep}\d{3})+$`).test(s);
    dec = only === group && looksGrouped ? (only === "." ? "," : ".") : only;
    if (count(only) > 1 && !looksGrouped) return null;
  }
  const groupChar = dec === "." ? "," : ".";
  s = s.split(groupChar).join("").replace(dec, ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function formatNumber(value: number, locale: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/** "A, B and C" / "A, B e C" / "A, B y C" via Intl.ListFormat, with a comma join as fallback. */
export function formatList(items: readonly string[], locale: string, type: "conjunction" | "unit" = "conjunction"): string {
  if (typeof Intl.ListFormat !== "function") return items.join(", ");
  return new Intl.ListFormat(locale, { style: "long", type }).format(items);
}
