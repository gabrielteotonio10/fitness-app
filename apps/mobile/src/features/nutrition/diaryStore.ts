import { foodNutrients, scaleNutrients, sumNutrients, type FoodRecord, type FoodSourceKind, type FoodState, type Nutrients } from "@kinelo/shared";
import type { KeyValueStore } from "../../data/keyValue";

/** Fixed meal slots (owner mission): breakfast to supper. */
export const MEALS = ["breakfast", "morning_snack", "lunch", "afternoon_snack", "dinner", "supper"] as const;
export type MealId = (typeof MEALS)[number];

export function isMealId(value: unknown): value is MealId {
  return typeof value === "string" && (MEALS as readonly string[]).includes(value);
}

/**
 * One logged food. It keeps a snapshot of the food (name, source, per-100 g values) so a later
 * change to the database never rewrites history, and quantity edits can be recalculated offline.
 */
export interface LoggedFood {
  id: string;
  /** Local calendar date `YYYY-MM-DD`. */
  date: string;
  meal: MealId;
  foodId: string;
  name: string;
  brand?: string;
  state: FoodState | null;
  sourceKind: FoodSourceKind;
  sourceDataset: string;
  retrievedAt?: string;
  grams: number;
  portionLabel?: string;
  per100g: Nutrients;
  nutrients: Nutrients;
  loggedAt: number;
}

/** User-set daily targets; an absent value means "no target" (shown as a total, not a ring). */
export interface DailyTargets {
  kcal?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  fiberG?: number;
  waterMl?: number;
}

export const TARGET_KEYS = ["kcal", "proteinG", "carbsG", "fatG", "fiberG", "waterMl"] as const;
export type TargetKey = (typeof TARGET_KEYS)[number];

/** Upper bounds that catch typos (an extra zero) without judging anyone's plan. */
export const TARGET_LIMITS: Readonly<Record<TargetKey, number>> = {
  kcal: 10000,
  proteinG: 600,
  carbsG: 1500,
  fatG: 600,
  fiberG: 150,
  waterMl: 10000,
};

export const MAX_GRAMS = 5000;
export const MAX_WATER_ML_PER_DAY = 20000;
const MAX_RECENTS = 20;

export interface DiaryState {
  date: string;
  entries: readonly LoggedFood[];
  waterMl: number;
  targets: DailyTargets;
  recents: readonly FoodRecord[];
}

export const KEYS = {
  day: (date: string) => `kinelo.diary.v1.${date}`,
  water: (date: string) => `kinelo.water.v1.${date}`,
  targets: "kinelo.nutritionTargets.v1",
  recents: "kinelo.recentFoods.v1",
};

/** Local calendar date of a timestamp as `YYYY-MM-DD`. */
export function localDateKey(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Calendar date `days` away from a `YYYY-MM-DD` key (local noon avoids DST edges). */
export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const base = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12);
  base.setDate(base.getDate() + days);
  return localDateKey(base.getTime());
}

function isNutrients(v: unknown): v is Nutrients {
  if (typeof v !== "object" || v === null) return false;
  const n = v as Record<string, unknown>;
  return ["kcal", "proteinG", "carbsG", "fatG"].every((k) => typeof n[k] === "number" && Number.isFinite(n[k]));
}

function isLoggedFood(v: unknown): v is LoggedFood {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.date === "string" &&
    isMealId(e.meal) &&
    typeof e.name === "string" &&
    typeof e.grams === "number" &&
    isNutrients(e.per100g) &&
    isNutrients(e.nutrients)
  );
}

function readJson(prefs: KeyValueStore, key: string): unknown {
  try {
    const raw = prefs.get(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function readEntries(prefs: KeyValueStore, date: string): LoggedFood[] {
  const raw = readJson(prefs, KEYS.day(date));
  return Array.isArray(raw) ? raw.filter(isLoggedFood) : [];
}

function readTargets(prefs: KeyValueStore): DailyTargets {
  const raw = readJson(prefs, KEYS.targets);
  const out: DailyTargets = {};
  if (typeof raw !== "object" || raw === null) return out;
  for (const k of TARGET_KEYS) {
    const v = (raw as Record<string, unknown>)[k];
    if (typeof v === "number" && Number.isFinite(v) && v > 0 && v <= TARGET_LIMITS[k]) out[k] = v;
  }
  return out;
}

function readRecents(prefs: KeyValueStore): FoodRecord[] {
  const raw = readJson(prefs, KEYS.recents);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (f): f is FoodRecord =>
      typeof f === "object" && f !== null && typeof (f as FoodRecord).id === "string" && isNutrients((f as FoodRecord).per100g),
  );
}

function readWater(prefs: KeyValueStore, date: string): number {
  const raw = readJson(prefs, KEYS.water(date));
  return typeof raw === "number" && Number.isFinite(raw) && raw >= 0 ? raw : 0;
}

export interface DiaryStoreDeps {
  prefs: KeyValueStore;
  now: () => number;
  newId: () => string;
}

export function validGrams(grams: number): boolean {
  return Number.isFinite(grams) && grams > 0 && grams <= MAX_GRAMS;
}

/** Food diary for one selected day plus targets, water and recent foods; device-local. */
export function createDiaryStore({ prefs, now, newId }: DiaryStoreDeps) {
  const today = localDateKey(now());
  let state: DiaryState = {
    date: today,
    entries: readEntries(prefs, today),
    waterMl: readWater(prefs, today),
    targets: readTargets(prefs),
    recents: readRecents(prefs),
  };
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  function set(patch: Partial<DiaryState>) {
    state = { ...state, ...patch };
    emit();
  }

  function saveEntries(date: string, entries: readonly LoggedFood[]) {
    prefs.set(KEYS.day(date), JSON.stringify(entries));
  }

  function rememberFood(food: FoodRecord) {
    const recents = [food, ...state.recents.filter((f) => f.id !== food.id)].slice(0, MAX_RECENTS);
    prefs.set(KEYS.recents, JSON.stringify(recents));
    return recents;
  }

  return {
    getState: (): DiaryState => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** Switches the visible day (reads it from storage). */
    setDate(date: string) {
      if (date === state.date) return;
      set({ date, entries: readEntries(prefs, date), waterMl: readWater(prefs, date) });
    },

    /** Entries of another day without switching to it (for "copy from yesterday"). */
    entriesFor(date: string): LoggedFood[] {
      return date === state.date ? [...state.entries] : readEntries(prefs, date);
    },

    /** Logs `grams` of a food in a meal of the selected day. Returns null for an invalid amount. */
    add(food: FoodRecord, grams: number, meal: MealId, portionLabel?: string): LoggedFood | null {
      if (!validGrams(grams)) return null;
      const entry: LoggedFood = {
        id: newId(),
        date: state.date,
        meal,
        foodId: food.id,
        name: food.name,
        state: food.state,
        sourceKind: food.source.kind,
        sourceDataset: food.source.dataset,
        grams,
        per100g: food.per100g,
        nutrients: foodNutrients(food, grams),
        loggedAt: now(),
      };
      if (food.brand) entry.brand = food.brand;
      if (food.source.retrievedAt) entry.retrievedAt = food.source.retrievedAt;
      if (portionLabel) entry.portionLabel = portionLabel;
      const entries = [...state.entries, entry];
      saveEntries(state.date, entries);
      set({ entries, recents: rememberFood(food) });
      return entry;
    },

    /** Changes the amount of an entry and recalculates its nutrients from its per-100 g snapshot. */
    updateGrams(id: string, grams: number): boolean {
      if (!validGrams(grams)) return false;
      let found = false;
      const entries = state.entries.map((e) => {
        if (e.id !== id) return e;
        found = true;
        const next: LoggedFood = { ...e, grams, nutrients: scaleNutrients(e.per100g, grams) };
        delete next.portionLabel;
        return next;
      });
      if (!found) return false;
      saveEntries(state.date, entries);
      set({ entries });
      return true;
    },

    /** Removes an entry; returns it (with its index) so Undo can put it back. */
    remove(id: string): { entry: LoggedFood; index: number } | null {
      const index = state.entries.findIndex((e) => e.id === id);
      const entry = state.entries[index];
      if (!entry) return null;
      const entries = state.entries.filter((e) => e.id !== id);
      saveEntries(entry.date, entries);
      set({ entries });
      return { entry, index };
    },

    /** Undo for {@link remove}: back in its slot when its day is still the visible one. */
    restore(removed: { entry: LoggedFood; index: number }) {
      const { entry, index } = removed;
      const dayEntries = entry.date === state.date ? [...state.entries] : readEntries(prefs, entry.date);
      if (dayEntries.some((e) => e.id === entry.id)) return;
      dayEntries.splice(Math.min(index, dayEntries.length), 0, entry);
      saveEntries(entry.date, dayEntries);
      if (entry.date === state.date) set({ entries: dayEntries });
    },

    /**
     * Copies one meal (or all meals when `meal` is undefined) from another day into the selected
     * day, with new ids. Returns the ids of the copies so Undo can remove them.
     */
    copyFrom(fromDate: string, meal?: MealId): string[] {
      const source = readEntries(prefs, fromDate).filter((e) => meal === undefined || e.meal === meal);
      if (source.length === 0 || fromDate === state.date) return [];
      const t = now();
      const copies = source.map((e) => ({ ...e, id: newId(), date: state.date, loggedAt: t }));
      const entries = [...state.entries, ...copies];
      saveEntries(state.date, entries);
      set({ entries });
      return copies.map((c) => c.id);
    },

    /** Removes several entries at once (undo of a copy). */
    removeMany(ids: readonly string[]) {
      const drop = new Set(ids);
      const entries = state.entries.filter((e) => !drop.has(e.id));
      if (entries.length === state.entries.length) return;
      saveEntries(state.date, entries);
      set({ entries });
    },

    /** Adds (or with a negative value removes) water for the selected day, clamped to 0..20 L. */
    addWater(ml: number) {
      if (!Number.isFinite(ml) || ml === 0) return;
      const waterMl = Math.min(MAX_WATER_ML_PER_DAY, Math.max(0, Math.round(state.waterMl + ml)));
      prefs.set(KEYS.water(state.date), JSON.stringify(waterMl));
      set({ waterMl });
    },

    /** Replaces the targets; invalid or out-of-range values are dropped (treated as "no target"). */
    setTargets(next: DailyTargets) {
      const targets: DailyTargets = {};
      for (const k of TARGET_KEYS) {
        const v = next[k];
        if (typeof v === "number" && Number.isFinite(v) && v > 0 && v <= TARGET_LIMITS[k]) targets[k] = Math.round(v);
      }
      prefs.set(KEYS.targets, JSON.stringify(targets));
      set({ targets });
    },
  };
}

export type DiaryStore = ReturnType<typeof createDiaryStore>;

/** Totals for a list of entries. */
export function totalsOf(entries: readonly LoggedFood[]): Nutrients {
  return sumNutrients(entries.map((e) => e.nutrients));
}

/** Entries grouped by meal, in meal order. */
export function byMeal(entries: readonly LoggedFood[]): Record<MealId, LoggedFood[]> {
  const out = Object.fromEntries(MEALS.map((m) => [m, [] as LoggedFood[]])) as Record<MealId, LoggedFood[]>;
  for (const e of entries) out[e.meal].push(e);
  return out;
}
