// Writes ../docs/404.html (run by build-try.mjs). GitHub Pages answers a missing path with the
// 404.html at the root of the site, never with one in a subfolder, so a reload or a shared link on
// any screen of the sample (e.g. /try/employees/10/) gets this file: it is the sample app itself,
// whose router opens the screen of the URL. Other missing paths go to the pack page.
//   node scripts/write-404.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const DOCS = path.resolve(import.meta.dirname, "../../docs");
const SITE = "/sfguide-hr-intelligence/";
const TRY = `${SITE}try/`;

const html = readFileSync(path.join(DOCS, "try/index.html"), "utf8");
if (!html.includes("<head>")) throw new Error("docs/try/index.html has no <head>");
const guard = `<script>if(location.pathname.indexOf(${JSON.stringify(TRY)})!==0)location.replace(${JSON.stringify(SITE)})</script>`;
writeFileSync(path.join(DOCS, "404.html"), html.replace("<head>", `<head>${guard}`));
console.log("../docs/404.html is ready");
