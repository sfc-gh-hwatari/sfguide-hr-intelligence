// Builds the browser-only sample (no Snowflake, no Postgres server) into ../docs/try for GitHub Pages.
//   npm run build:try
// Preview: npx serve ../docs -l 4321, then open http://localhost:4321/sfguide-hr-intelligence/try/
// (serve the parent of docs/ under the repo name: `mkdir -p /tmp/p && ln -s "$PWD/../docs" /tmp/p/sfguide-hr-intelligence && npx serve /tmp/p -l 4321`).
import { execSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS = path.join(ROOT, "../docs");

execSync("node scripts/prepare-sample.mjs", { cwd: ROOT, stdio: "inherit" });
rmSync(path.join(ROOT, "out"), { recursive: true, force: true });
execSync("npx next build --webpack", { cwd: ROOT, stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_SAMPLE_MODE: "1" } });
rmSync(path.join(DOCS, "try"), { recursive: true, force: true });
mkdirSync(DOCS, { recursive: true });
cpSync(path.join(ROOT, "out"), path.join(DOCS, "try"), { recursive: true });
// GitHub Pages answers unknown paths with 404.html: make it the app, so deep links
// (e.g. /try/employees/10/) open the right screen.
copyFileSync(path.join(DOCS, "try/index.html"), path.join(DOCS, "try/404.html"));
writeFileSync(path.join(DOCS, ".nojekyll"), "");
console.log("../docs/try is ready");
