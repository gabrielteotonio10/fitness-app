import { test } from "node:test";
import assert from "node:assert/strict";
import { scanText } from "./secret-scan.mjs";

// Fake values are assembled at runtime so this file never contains a literal secret.
const fakeAnthropic = ["sk", "ant", "api03", "A".repeat(30)].join("-");
const fakeAws = "AKIA" + "ABCDEFGHIJKLMNOP";

test("blocks a seeded Anthropic key", () => {
  assert.equal(scanText(`KEY=${fakeAnthropic}`, "x.env")[0]?.rule, "anthropic-key");
});
test("blocks an AWS access key id", () => {
  assert.equal(scanText(`id: ${fakeAws}`)[0]?.rule, "aws-access-key");
});
test("blocks an assigned service role key", () => {
  assert.equal(scanText(`SUPABASE_SERVICE_ROLE_KEY=${"a1b2".repeat(10)}`).length, 1);
});
test("allows empty placeholders and normal code", () => {
  assert.equal(scanText("SUPABASE_SERVICE_ROLE_KEY=\nconst x = 1;").length, 0);
});
test("allow marker suppresses a false positive", () => {
  assert.equal(scanText(`TOKEN=${"z9".repeat(15)} // secret-scan:allow`).length, 0);
});
