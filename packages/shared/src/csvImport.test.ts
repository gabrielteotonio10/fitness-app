import { describe, expect, it } from "vitest";
import {
  detectFormat,
  parseCsv,
  parseImportDate,
  parseStrongDuration,
  IMPORT_LIMITS,
  parseWorkoutCsv,
  previewImport,
  workoutDuplicateKey,
} from "./csvImport";

const STRONG = `Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE
2024-01-15 18:30:00,"Push, heavy",1h 15m,Bench Press (Barbell),W,45,10,0,0,,,
2024-01-15 18:30:00,"Push, heavy",1h 15m,Bench Press (Barbell),1,100,5,0,0,,,8
2024-01-15 18:30:00,"Push, heavy",1h 15m,Bench Press (Barbell),2,100,4,0,0,,,
2024-01-15 18:30:00,"Push, heavy",1h 15m,Overhead Press,1,50,8,0,0,,,
`;

const HEVY = `title,start_time,end_time,description,exercise_title,superset_id,exercise_notes,set_index,set_type,weight_kg,reps,distance_km,duration_seconds,rpe
"Leg day","15 Jan 2024, 18:30","15 Jan 2024, 19:40","",Squat,,,0,warmup,60,8,,,
"Leg day","15 Jan 2024, 18:30","15 Jan 2024, 19:40","",Squat,,,1,normal,100,5,,,9
`;

describe("parseCsv", () => {
  it("handles quotes, escaped quotes, newlines, BOM and CRLF", () => {
    const rows = parseCsv('﻿a,b\r\n"x, y","he said ""hi"""\r\n"line1\nline2",z\r\n');
    expect(rows).toEqual([
      ["a", "b"],
      ["x, y", 'he said "hi"'],
      ["line1\nline2", "z"],
    ]);
  });
  it("detects the semicolon delimiter", () => {
    expect(parseCsv("a;b\n1;2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });
});

describe("helpers", () => {
  it("detects formats", () => {
    expect(detectFormat(parseCsv(STRONG)[0] ?? [])).toBe("strong");
    expect(detectFormat(parseCsv(HEVY)[0] ?? [])).toBe("hevy");
    expect(detectFormat(["a", "b"])).toBeNull();
  });
  it("parses dates with an explicit offset", () => {
    const utc = parseImportDate("2024-01-15 18:30:00");
    expect(utc).not.toBeNull();
    expect(parseImportDate("2024-01-15 18:30:00", -180)).toBe((utc ?? 0) + 3 * 3600_000);
    expect(parseImportDate("15 Jan 2024, 18:30")).toBe(utc);
    expect(parseImportDate("2024-02-31 10:00:00")).toBeNull();
    expect(parseImportDate("garbage")).toBeNull();
  });
  it("parses Strong durations", () => {
    expect(parseStrongDuration("1h 15m")).toBe(4500);
    expect(parseStrongDuration("45m")).toBe(2700);
    expect(parseStrongDuration("")).toBeNull();
  });
});

describe("parseWorkoutCsv", () => {
  it("groups a Strong export into one workout with typed sets", () => {
    const r = parseWorkoutCsv(STRONG);
    expect(r.format).toBe("strong");
    expect(r.workouts).toHaveLength(1);
    const w = r.workouts[0];
    expect(w?.title).toBe("Push, heavy");
    expect((w?.endedAt ?? 0) - (w?.startedAt ?? 0)).toBe(4500_000);
    expect(w?.exercises.map((e) => e.name)).toEqual(["Bench Press (Barbell)", "Overhead Press"]);
    const bench = w?.exercises[0]?.sets ?? [];
    expect(bench.map((s) => s.type)).toEqual(["warmup", "working", "working"]);
    expect(bench[1]?.rpe).toBe(8);
    expect(bench[2]?.rpe).toBeUndefined();
  });
  it("converts pounds to kilograms when told the file is in lb", () => {
    const r = parseWorkoutCsv(STRONG, { weightUnit: "lb" });
    expect(r.workouts[0]?.exercises[0]?.sets[1]?.weightKg).toBeCloseTo(45.359, 2);
  });
  it("parses Hevy including warm-up type and end time", () => {
    const w = parseWorkoutCsv(HEVY).workouts[0];
    expect((w?.endedAt ?? 0) - (w?.startedAt ?? 0)).toBe(70 * 60_000);
    expect(w?.exercises[0]?.sets.map((s) => s.type)).toEqual(["warmup", "working"]);
  });
  it("warns with line numbers instead of dropping silently", () => {
    const bad =
      STRONG +
      "not-a-date,X,,Squat,1,100,5,0,0,,,\n" +
      "2024-01-16 10:00:00,X,,Squat,1,abc,5,0,0,,,\n" +
      "2024-01-16 10:00:00,X,,Squat,1,0,0,0,0,,,\n";
    const r = parseWorkoutCsv(bad);
    expect(r.warnings.map((w) => [w.line, w.code])).toEqual([
      [6, "bad_date"],
      [7, "bad_number"],
      [8, "empty_set"],
    ]);
  });
  it("rejects hex, exponents and out-of-range numbers as bad_number", () => {
    const rows = ["0x1F,5", "1e2,5", "Infinity,5", "100,1001", "100,5,11"]
      .map((c) => {
        const [w, r, rpe = ""] = c.split(",");
        return `2024-01-16 10:00:00,X,,Squat,1,${w},${r},0,0,,,${rpe}`;
      })
      .join("\n");
    const r = parseWorkoutCsv(STRONG + rows + "\n");
    expect(r.warnings.map((w) => w.code)).toEqual(Array(5).fill("bad_number"));
  });
  it("clips very long names and titles", () => {
    const long = "A".repeat(500);
    const r = parseWorkoutCsv(STRONG + `2024-01-16 10:00:00,${long},,${long},1,100,5,0,0,,,\n`);
    const w = r.workouts.find((x) => x.title.startsWith("A"));
    expect(w?.title).toHaveLength(IMPORT_LIMITS.maxNameLength);
    expect(w?.exercises[0]?.name).toHaveLength(IMPORT_LIMITS.maxNameLength);
  });
  it("refuses files above the size limit before parsing", () => {
    const huge = STRONG + "x".repeat(IMPORT_LIMITS.maxChars);
    expect(() => parseWorkoutCsv(huge)).toThrow("csv_too_large");
  });
  it("throws on an unknown header", () => {
    expect(() => parseWorkoutCsv("a,b\n1,2")).toThrow("unrecognized_csv_format");
  });
});

describe("previewImport", () => {
  it("separates duplicates and is idempotent against existing keys", () => {
    const r = parseWorkoutCsv(STRONG);
    const first = previewImport(r, new Set());
    expect(first.fresh).toHaveLength(1);
    expect(first.totalSets).toBe(4);
    const existing = r.workouts[0];
    const again = previewImport(r, new Set(existing ? [workoutDuplicateKey(existing)] : []));
    expect(again.duplicates).toHaveLength(1);
    expect(again.fresh).toHaveLength(0);
  });
});
