/**
 * Pure CSV import for workout history from Strong and Hevy exports (T-011 part 1).
 * Nothing here touches storage: `previewImport` is the dry run the UI shows before commit, and it
 * reports warnings and duplicates instead of silently dropping or merging rows.
 * Column layouts follow the public export formats as observed in user-shared exports; unknown
 * columns are ignored and any mismatch surfaces as a warning, never as a crash.
 */

export type ImportFormat = "strong" | "hevy";
export type ImportSetType = "warmup" | "working" | "drop" | "failure";
export type WeightUnit = "kg" | "lb";

export interface ImportedSet {
  weightKg: number;
  reps: number;
  type: ImportSetType;
  rpe?: number;
  distanceM?: number;
  durationSeconds?: number;
}

export interface ImportedExercise {
  name: string;
  sets: ImportedSet[];
}

export interface ImportedWorkout {
  /** Epoch milliseconds. */
  startedAt: number;
  endedAt?: number;
  title: string;
  exercises: ImportedExercise[];
}

export interface ImportOptions {
  /** Unit of the Weight column. Strong exports in the user's unit and does not say which. */
  weightUnit?: WeightUnit;
  /** Offset of the zone the file was exported in, minutes east of UTC. Exports carry no zone. */
  utcOffsetMinutes?: number;
}

export interface ImportWarning {
  /** 1-based CSV line number (header is line 1). */
  line: number;
  code: "bad_date" | "bad_number" | "missing_exercise" | "empty_set";
}

export interface ImportResult {
  format: ImportFormat;
  workouts: ImportedWorkout[];
  warnings: ImportWarning[];
}

export interface ImportPreview extends ImportResult {
  totalWorkouts: number;
  totalSets: number;
  /** Workouts whose duplicate key already exists. */
  duplicates: ImportedWorkout[];
  /** Workouts that would be created. */
  fresh: ImportedWorkout[];
}

const LB_TO_KG = 0.45359237;
const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

function count(s: string, ch: string): number {
  return s.split(ch).length - 1;
}

/** RFC 4180 parser: quoted fields, escaped quotes, embedded newlines, BOM, CRLF, `,` or `;`. */
export function parseCsv(text: string): string[][] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = count(firstLine, ";") > count(firstLine, ",") ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src.charAt(i);
    if (quoted) {
      if (ch === '"') {
        if (src.charAt(i + 1) === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src.charAt(i + 1) === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export function detectFormat(headers: readonly string[]): ImportFormat | null {
  const h = new Set(headers.map((x) => x.trim().toLowerCase()));
  if (h.has("exercise name") && h.has("set order") && h.has("workout name")) return "strong";
  if (h.has("exercise_title") && h.has("start_time") && h.has("set_index")) return "hevy";
  return null;
}

/**
 * Input limits (audit cycle 88): a hostile or corrupt file must not freeze the device or flood
 * the preview. Real exports of many years of training stay far below these.
 */
export const IMPORT_LIMITS = {
  /** Characters of CSV text (about 10 MB of ASCII). */
  maxChars: 10_000_000,
  /** Data rows (sets) per file. */
  maxRows: 200_000,
  /** Exercise names and workout titles are cut to this many characters. */
  maxNameLength: 200,
  maxReps: 1000,
  /** In the file's own unit (kg or lb). */
  maxWeight: 2000,
  maxRpe: 10,
} as const;

/** Plain decimal only: "60", "62.5", "62,5". Rejects hex, exponents, signs and Infinity. */
const DECIMAL = /^\d+(?:[.,]\d+)?$/;

/** Empty cells count as 0; negative, non-decimal or out-of-range cells return null. */
function num(raw: string | undefined, max = Number.POSITIVE_INFINITY): number | null {
  const s = (raw ?? "").trim();
  if (s === "") return 0;
  if (!DECIMAL.test(s)) return null;
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) && n <= max ? n : null;
}

/** Cuts by code point so a surrogate pair is never split. */
function clip(text: string): string {
  const chars = Array.from(text);
  return chars.length > IMPORT_LIMITS.maxNameLength
    ? chars.slice(0, IMPORT_LIMITS.maxNameLength).join("")
    : text;
}

/** "2024-01-15 18:30:00" (Strong) or "15 Jan 2024, 18:30" (Hevy) to epoch ms, or null. */
export function parseImportDate(raw: string, utcOffsetMinutes = 0): number | null {
  const s = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s);
  const hevy = /^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4}),? (\d{1,2}):(\d{2})$/.exec(s);
  let y: number;
  let mo: number;
  let d: number;
  let h: number;
  let mi: number;
  let sec: number;
  if (iso) {
    y = Number(iso[1]);
    mo = Number(iso[2]) - 1;
    d = Number(iso[3]);
    h = Number(iso[4]);
    mi = Number(iso[5]);
    sec = Number(iso[6] ?? 0);
  } else if (hevy) {
    const month = MONTHS[(hevy[2] ?? "").toLowerCase()];
    if (month === undefined) return null;
    y = Number(hevy[3]);
    mo = month;
    d = Number(hevy[1]);
    h = Number(hevy[4]);
    mi = Number(hevy[5]);
    sec = 0;
  } else return null;
  const check = new Date(Date.UTC(y, mo, d));
  // Reject overflowed dates such as 31 Feb that Date.UTC silently rolls over.
  if (check.getUTCMonth() !== mo || check.getUTCDate() !== d || h > 23 || mi > 59 || sec > 59) {
    return null;
  }
  return Date.UTC(y, mo, d, h, mi, sec) - utcOffsetMinutes * 60_000;
}

/** Strong durations look like "1h 15m", "45m" or "2h". Returns seconds or null. */
export function parseStrongDuration(raw: string): number | null {
  const m = /^\s*(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s)?\s*$/.exec(raw);
  if (!m || (m[1] === undefined && m[2] === undefined && m[3] === undefined)) return null;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

interface Row {
  line: number;
  get(name: string): string;
}

function toRows(table: string[][]): { format: ImportFormat | null; rows: Row[] } {
  const header = table[0] ?? [];
  const format = detectFormat(header);
  const index = new Map(header.map((h, i) => [h.trim().toLowerCase(), i] as const));
  const rows = table.slice(1).map((cells, i) => ({
    line: i + 2,
    get: (name: string) => cells[index.get(name) ?? -1] ?? "",
  }));
  return { format, rows };
}

function setTypeFromStrong(order: string): ImportSetType | "skip" {
  const o = order.trim().toUpperCase();
  if (o === "W") return "warmup";
  if (o === "D") return "drop";
  if (o === "F") return "failure";
  // Some exports carry "Rest Timer" summary rows; they are not sets.
  if (o === "" || o.includes("REST")) return "skip";
  return "working";
}

function setTypeFromHevy(raw: string): ImportSetType {
  const t = raw.trim().toLowerCase();
  if (t === "warmup") return "warmup";
  if (t === "dropset") return "drop";
  if (t === "failure") return "failure";
  return "working";
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Parses a whole export. Throws `unrecognized_csv_format` when the header matches no known format,
 * and `csv_too_large` when the file exceeds IMPORT_LIMITS (checked before and after splitting).
 */
export function parseWorkoutCsv(text: string, options: ImportOptions = {}): ImportResult {
  if (text.length > IMPORT_LIMITS.maxChars) throw new Error("csv_too_large");
  const { format, rows } = toRows(parseCsv(text));
  if (format === null) throw new Error("unrecognized_csv_format");
  if (rows.length > IMPORT_LIMITS.maxRows) throw new Error("csv_too_large");
  const strong = format === "strong";
  const unit = options.weightUnit ?? "kg";
  const offset = options.utcOffsetMinutes ?? 0;
  const warnings: ImportWarning[] = [];
  const workouts = new Map<string, ImportedWorkout>();

  for (const row of rows) {
    const startedAt = parseImportDate(row.get(strong ? "date" : "start_time"), offset);
    if (startedAt === null) {
      warnings.push({ line: row.line, code: "bad_date" });
      continue;
    }
    const name = clip(row.get(strong ? "exercise name" : "exercise_title").trim());
    if (name === "") {
      warnings.push({ line: row.line, code: "missing_exercise" });
      continue;
    }
    let type: ImportSetType;
    if (strong) {
      const t = setTypeFromStrong(row.get("set order"));
      if (t === "skip") {
        warnings.push({ line: row.line, code: "empty_set" });
        continue;
      }
      type = t;
    } else type = setTypeFromHevy(row.get("set_type"));

    const weight = num(row.get(strong ? "weight" : "weight_kg"), IMPORT_LIMITS.maxWeight);
    const reps = num(row.get("reps"), IMPORT_LIMITS.maxReps);
    const rpeRaw = row.get("rpe").trim();
    const rpe = rpeRaw === "" ? undefined : num(rpeRaw, IMPORT_LIMITS.maxRpe);
    const seconds = num(row.get(strong ? "seconds" : "duration_seconds"));
    const distance = num(row.get(strong ? "distance" : "distance_km"));
    if (weight === null || reps === null || rpe === null || seconds === null || distance === null) {
      warnings.push({ line: row.line, code: "bad_number" });
      continue;
    }
    if (weight === 0 && reps === 0 && seconds === 0 && distance === 0) {
      warnings.push({ line: row.line, code: "empty_set" });
      continue;
    }
    // Strong distance is in the user's unit family (km or mi); Hevy is always km.
    const distanceM = strong && unit === "lb" ? distance * 1609.344 : distance * 1000;
    const set: ImportedSet = {
      weightKg: round(strong && unit === "lb" ? weight * LB_TO_KG : weight),
      reps: Math.round(reps),
      type,
    };
    if (rpe !== undefined) set.rpe = rpe;
    if (distanceM > 0) set.distanceM = Math.round(distanceM);
    if (seconds > 0) set.durationSeconds = Math.round(seconds);

    const title = clip(row.get(strong ? "workout name" : "title").trim());
    const key = `${startedAt}|${title}`;
    let workout = workouts.get(key);
    if (!workout) {
      workout = { startedAt, title, exercises: [] };
      if (strong) {
        const dur = parseStrongDuration(row.get("duration"));
        if (dur !== null && dur > 0) workout.endedAt = startedAt + dur * 1000;
      } else {
        const end = parseImportDate(row.get("end_time"), offset);
        if (end !== null && end > startedAt) workout.endedAt = end;
      }
      workouts.set(key, workout);
    }
    let exercise = workout.exercises.find((e) => e.name === name);
    if (!exercise) {
      exercise = { name, sets: [] };
      workout.exercises.push(exercise);
    }
    exercise.sets.push(set);
  }

  const list = [...workouts.values()].sort((a, b) => a.startedAt - b.startedAt);
  return { format, workouts: list, warnings };
}

/** Stable identity used to skip workouts that were already imported. */
export function workoutDuplicateKey(w: ImportedWorkout): string {
  const sets = w.exercises.reduce((n, e) => n + e.sets.length, 0);
  return `${w.startedAt}|${w.exercises.length}|${sets}`;
}

/** Dry run: nothing is written; the UI shows the counts and lets the user confirm. */
export function previewImport(
  result: ImportResult,
  existingKeys: ReadonlySet<string>,
): ImportPreview {
  const seen = new Set(existingKeys);
  const duplicates: ImportedWorkout[] = [];
  const fresh: ImportedWorkout[] = [];
  for (const w of result.workouts) {
    const key = workoutDuplicateKey(w);
    if (seen.has(key)) duplicates.push(w);
    else {
      seen.add(key);
      fresh.push(w);
    }
  }
  const totalSets = result.workouts.reduce(
    (n, w) => n + w.exercises.reduce((m, e) => m + e.sets.length, 0),
    0,
  );
  return { ...result, totalWorkouts: result.workouts.length, totalSets, duplicates, fresh };
}
