import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "store", "metadata");
// Limits: App Store Connect (name 30, subtitle 30, keywords 100, promo 170, description 4000)
// and Google Play (title 30, short description 80, full description 4000).
const LIMITS = { name: 30, subtitle: 30, keywords: 100, promotionalText: 170, shortDescription: 80, description: 4000 };
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

test("the required launch locales have store metadata", () => {
  for (const l of ["en", "pt-BR", "es"]) assert.ok(files.includes(`${l}.json`), l);
});

for (const f of files) {
  const m = JSON.parse(readFileSync(join(dir, f), "utf8"));
  test(`${f} fits store limits`, () => {
    for (const [k, max] of Object.entries(LIMITS)) {
      assert.equal(typeof m[k], "string", `${k} missing`);
      assert.ok([...m[k]].length <= max, `${k} is ${[...m[k]].length} > ${max}`);
    }
    assert.ok(!/\s,|,\s/.test(m.keywords), "keywords: no spaces around commas");
  });
}
