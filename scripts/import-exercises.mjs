// Builds packages/shared/data/exercises.seed.json from free-exercise-db (The Unlicense, ADR-0005).
// Text only: images are deliberately dropped (provenance unverified).
// Usage: node scripts/import-exercises.mjs [path-to-exercises.json]   (downloads when no path)
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const SOURCE_URL = "https://github.com/yuhonas/free-exercise-db";
const RAW_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json";
const OUT = fileURLToPath(new URL("../packages/shared/data/exercises.seed.json", import.meta.url));

const EQUIPMENT = {
  "body only": "bodyweight",
  machine: "machine",
  dumbbell: "dumbbell",
  barbell: "barbell",
  cable: "cable",
  kettlebells: "kettlebell",
  bands: "bands",
  "e-z curl bar": "ez_bar",
  "foam roll": "foam_roller",
  "exercise ball": "exercise_ball",
  "medicine ball": "medicine_ball",
  other: "other",
};

const slug = (s) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const key = (s) => s.replace(/ /g, "_");

function mapEnum(map, value, field, id) {
  if (value == null) return null;
  const mapped = map[value];
  if (!mapped) throw new Error(`Unknown ${field} "${value}" in ${id}`);
  return mapped;
}

export function convert(records, retrievedAt) {
  const usedIds = new Set();
  return records.map((r) => {
    let id = slug(r.id ?? r.name);
    for (let n = 2; usedIds.has(id); n++) id = `${slug(r.id ?? r.name)}-${n}`;
    usedIds.add(id);
    return {
      id,
      name: r.name.trim(),
      category: key(r.category),
      level: r.level ?? null,
      mechanic: r.mechanic ?? null,
      force: r.force ?? null,
      equipment: mapEnum(EQUIPMENT, r.equipment, "equipment", r.id),
      primaryMuscles: [...new Set(r.primaryMuscles.map(key))],
      // A muscle listed as primary is never also secondary (data-quality rule, cycle 57).
      secondaryMuscles: [...new Set((r.secondaryMuscles ?? []).map(key))].filter(
        (m) => !r.primaryMuscles.map(key).includes(m),
      ),
      instructions: (r.instructions ?? []).map((s) => s.trim()).filter(Boolean),
      source: {
        dataset: "free-exercise-db",
        url: SOURCE_URL,
        licence: "The Unlicense",
        originalId: r.id,
        retrievedAt,
      },
    };
  });
}

const arg = process.argv[2];
const raw = arg ? JSON.parse(await readFile(arg, "utf8")) : await (await fetch(RAW_URL)).json();
const out = convert(raw, new Date().toISOString().slice(0, 10));
await writeFile(OUT, `${JSON.stringify(out, null, 1)}\n`);
console.log(`Wrote ${out.length} exercises to ${OUT}`);
