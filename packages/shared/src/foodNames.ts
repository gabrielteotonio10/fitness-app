/**
 * Localised names for the bundled USDA foods (MX-017).
 *
 * USDA SR Legacy names are comma-separated descriptors ("Chicken, broilers or fryers, breast,
 * meat only, cooked, roasted"). A per-locale glossary translates each descriptor and the parts are
 * joined in the same order, which gives names in the style of the Brazilian TACO table
 * ("Frango, de corte, peito, só carne, cozido, assado"). Adjectives agree with the gender of the
 * most recent noun.
 *
 * Honesty rules: a name is localised only when EVERY part has a glossary entry; otherwise the
 * caller shows the original English name from the source and says so. Names are data, not
 * nutrition: values are never touched here.
 */

/** One glossary entry: invariable text, a noun that sets the gender, an agreeing adjective, or null (no faithful translation). */
export type FoodNameEntry = string | null | { t: string; g?: "m" | "f" } | { m: string; f: string };

export interface FoodNameGlossary {
  /** BCP 47 tag the glossary is written in, e.g. "pt-BR". */
  locale: string;
  /** Where the names come from and how they were made (shown in docs/THIRD_PARTY.md). */
  source: string;
  /**
   * Lowercase English descriptor -> entry. Context keys `<first part>><part>` take precedence for
   * descriptors whose meaning depends on the food ("egg>white" is egg white, not white colour).
   */
  entries: Readonly<Record<string, FoodNameEntry>>;
  /** Whole-name translations by source id (`usda:173944`), used before the glossary. */
  overrides?: Readonly<Record<string, string>>;
}

function isNoun(e: object): e is { t: string; g?: "m" | "f" } {
  return "t" in e;
}

function capitalizeFirst(text: string, locale: string): string {
  const first = text.codePointAt(0);
  if (first === undefined) return text;
  const ch = String.fromCodePoint(first);
  return ch.toLocaleUpperCase(locale) + text.slice(ch.length);
}

/**
 * The name of a USDA food in the glossary's language, or null when any part of the name has no
 * entry (or an explicit null entry), so the caller falls back to the source's English name.
 */
export function localizeFoodName(name: string, glossary: FoodNameGlossary, id?: string): string | null {
  if (id !== undefined) {
    const override = glossary.overrides?.[id];
    if (override) return override;
  }
  const parts = name.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const head = (parts[0] ?? "").toLowerCase();
  let gender: "m" | "f" = "m";
  const out: string[] = [];
  for (const part of parts) {
    const key = part.toLowerCase();
    const entry = glossary.entries[`${head}>${key}`] ?? glossary.entries[key];
    if (entry === undefined || entry === null) return null;
    if (typeof entry === "string") {
      if (!entry.trim()) return null;
      out.push(entry);
    } else if (isNoun(entry)) {
      if (!entry.t.trim()) return null;
      out.push(entry.t);
      if (entry.g) gender = entry.g;
    } else {
      const form = gender === "f" ? entry.f : entry.m;
      if (!form.trim()) return null;
      out.push(form);
    }
  }
  return capitalizeFirst(out.join(", "), glossary.locale);
}

/** Display name of a food plus whether it was translated (for the "original name" note). */
export interface DisplayFoodName {
  name: string;
  /** The source's own name (English for USDA); equal to `name` when nothing was translated. */
  original: string;
  translated: boolean;
}

/** Caches localised names per id so lists and the diary do not recompose them on every render. */
export class FoodNameLocalizer {
  private readonly cache = new Map<string, string | null>();

  constructor(readonly glossary: FoodNameGlossary | null) {}

  /** Localises USDA foods only; other sources (Open Food Facts, custom) keep their own names. */
  display(id: string, name: string): DisplayFoodName {
    if (!this.glossary || !id.startsWith("usda:")) return { name, original: name, translated: false };
    const key = `${id}\u0000${name}`;
    let localized = this.cache.get(key);
    if (localized === undefined) {
      localized = localizeFoodName(name, this.glossary, id);
      this.cache.set(key, localized);
    }
    return localized ? { name: localized, original: name, translated: true } : { name, original: name, translated: false };
  }
}

/** Share of names a glossary localises completely (for tests and the data-quality audit). */
export function glossaryCoverage(names: readonly { id: string; name: string }[], glossary: FoodNameGlossary): number {
  if (names.length === 0) return 0;
  let n = 0;
  for (const f of names) if (localizeFoodName(f.name, glossary, f.id)) n++;
  return n / names.length;
}
