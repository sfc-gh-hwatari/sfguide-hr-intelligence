// Prepares the sample build (run by `npm run dev:sample` and `npm run build:try`):
//  - src/sample/routes.generated.ts (the API route handlers the browser calls)
//  - public/sample/pglite/ (PGlite, served as-is and imported at runtime)
//  - public/sample/hr-sample.tgz (the sample database; built by ../sample-data/build.mjs,
//    or taken from the committed static build in ../docs/try)
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public/sample");
const PGLITE = path.join(ROOT, "node_modules/@electric-sql/pglite/dist");

execFileSync("node", [path.join(ROOT, "scripts/gen-sample-routes.mjs")], { stdio: "inherit" });

rmSync(path.join(PUBLIC, "pglite"), { recursive: true, force: true });
mkdirSync(path.join(PUBLIC, "pglite"), { recursive: true });
for (const f of readdirSync(PGLITE)) {
  if (f === "index.js" || /^chunk-[\w-]+\.js$/.test(f) || f === "pglite.wasm" || f === "pglite.data" || f === "initdb.wasm") {
    copyFileSync(path.join(PGLITE, f), path.join(PUBLIC, "pglite", f));
  }
}

const db = path.join(PUBLIC, "hr-sample.tgz");
const committed = path.join(ROOT, "../docs/try/sample/hr-sample.tgz");
if (!existsSync(db)) {
  if (!existsSync(committed)) throw new Error("public/sample/hr-sample.tgz is missing: run ../sample-data/build.mjs");
  copyFileSync(committed, db);
}
console.log("public/sample is ready");
