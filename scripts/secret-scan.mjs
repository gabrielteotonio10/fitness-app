#!/usr/bin/env node
// Lightweight, dependency-free secret scanner used by the pre-commit hook and CI.
// Usage: node scripts/secret-scan.mjs [--staged | --all | file...]
// Complements gitleaks (run in CI); this one works offline on any machine with Node.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

export const RULES = [
  {
    id: "private-key",
    re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY(?: BLOCK)?-----/,
  },
  { id: "anthropic-key", re: /sk-ant-[A-Za-z0-9_-]{20,}/ },
  { id: "openai-style-key", re: /\bsk-[A-Za-z0-9]{32,}\b/ },
  { id: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: "github-token", re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/ },
  { id: "google-api-key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { id: "slack-token", re: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { id: "jwt", re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  {
    id: "assigned-secret",
    re: /(?:SERVICE_ROLE_KEY|API_KEY|SECRET|PASSWORD|TOKEN)\s*[=:]\s*["']?[A-Za-z0-9/+_-]{24,}["']?/i,
  },
];

const ALLOW_MARKER = "secret-scan:allow";
const SKIP_FILES = /(^|\/)(pnpm-lock\.yaml|secret-scan\.test\.mjs|\.env\.example)$/;

/** @param {string} text @param {string} name */
export function scanText(text, name = "<input>") {
  const findings = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.includes(ALLOW_MARKER)) return;
    for (const rule of RULES) {
      if (rule.re.test(line)) findings.push({ file: name, line: i + 1, rule: rule.id });
    }
  });
  return findings;
}

function listFiles(mode) {
  const args =
    mode === "--staged" ? ["diff", "--cached", "--name-only", "--diff-filter=ACM"] : ["ls-files"];
  return execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
}

function main() {
  const args = process.argv.slice(2);
  const files = args.length && !args[0].startsWith("--") ? args : listFiles(args[0] ?? "--all");
  const findings = [];
  for (const f of files) {
    if (SKIP_FILES.test(f.replaceAll("\\", "/"))) continue;
    let text;
    try {
      text = readFileSync(f, "utf8");
    } catch {
      continue;
    }
    if (text.includes("\u0000")) continue; // binary
    findings.push(...scanText(text, f));
  }
  for (const x of findings) console.error(`${x.file}:${x.line} possible secret (${x.rule})`);
  if (findings.length) {
    console.error(
      `\nBlocked: ${findings.length} possible secret(s). Remove them, or add "${ALLOW_MARKER}" on a line that is a false positive.`,
    );
    process.exit(1);
  }
}

if (
  import.meta.url === `file://${process.argv[1].replaceAll("\\", "/")}` ||
  process.argv[1]?.endsWith("secret-scan.mjs")
)
  main();
