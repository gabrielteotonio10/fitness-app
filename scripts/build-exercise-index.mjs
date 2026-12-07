// Builds the slim exercise index used for search and name lookup on the Train tab (PERF-001).
// The full seed (instructions, sources) stays out of the app start path.
// Usage: node scripts/build-exercise-index.mjs [--check]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const seedPath = join(root, "packages/shared/data/exercises.seed.json");
const outPath = join(root, "packages/shared/data/exercises.index.json");

const seed = JSON.parse(readFileSync(seedPath, "utf8"));
const slim = seed.map((e) => ({
  id: e.id,
  name: e.name,
  equipment: e.equipment,
  primaryMuscles: e.primaryMuscles,
  secondaryMuscles: e.secondaryMuscles,
}));
const text = JSON.stringify(slim) + "\n";

if (process.argv.includes("--check")) {
  if (!existsSync(outPath) || readFileSync(outPath, "utf8") !== text) {
    console.error("exercises.index.json is stale: run node scripts/build-exercise-index.mjs");
    process.exit(1);
  }
  console.log("exercise index up to date");
} else {
  writeFileSync(outPath, text);
  console.log(`wrote ${slim.length} exercises, ${(text.length / 1024).toFixed(0)} KB`);
}
