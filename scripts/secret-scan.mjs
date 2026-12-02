// Fails if a file that git would commit looks like it holds a secret.
import { execSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";

const files = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8" })
  .split("\n")
  .filter((f) => f && existsSync(f) && statSync(f).isFile() && !f.endsWith("pnpm-lock.yaml"));

const patterns = [
  /(PRIVATE_KEY|API_KEY|SECRET|TOKEN)[A-Z_]*\s*[=:]\s*["']?(0x[0-9a-fA-F]{64}|sk-ant-[\w-]+|x402_[\w-]{8,}|tx_(live|test)_[\w.-]{8,}|[0-9a-f]{64})/,
  /sk-ant-api[\w-]{10,}/,
  /postgres(ql)?:\/\/[^\s:"']+:[^\s@"']+@/,
];

const hits = files.filter((f) => patterns.some((p) => p.test(readFileSync(f, "utf8"))));
if (files.includes(".env")) hits.push(".env is not ignored");
if (hits.length) {
  console.error("Possible secrets in:", hits.join(", "));
  process.exit(1);
}
console.log(`secret scan: ${files.length} files clean`);
