// Builds the browser-only sample (no Snowflake, no Postgres server) into ../docs/try for GitHub Pages.
//   npm run build:try
// Preview as GitHub Pages serves it (including its 404 handling, which deep links rely on):
//   node ../tools/serve-pages.mjs ../docs sfguide-hr-intelligence 4390
//   then open http://localhost:4390/sfguide-hr-intelligence/try/
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS = path.join(ROOT, "../docs");

execSync("node scripts/prepare-sample.mjs", { cwd: ROOT, stdio: "inherit" });
rmSync(path.join(ROOT, "out"), { recursive: true, force: true });
execSync("npx next build --webpack", { cwd: ROOT, stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_SAMPLE_MODE: "1" } });
rmSync(path.join(DOCS, "try"), { recursive: true, force: true });
mkdirSync(DOCS, { recursive: true });
cpSync(path.join(ROOT, "out"), path.join(DOCS, "try"), { recursive: true });
// Deep links (e.g. /try/employees/10/) are answered by docs/404.html, the only 404 page Pages uses.
execSync("node scripts/write-404.mjs", { cwd: ROOT, stdio: "inherit" });
writeFileSync(path.join(DOCS, ".nojekyll"), "");
console.log("../docs/try is ready");
