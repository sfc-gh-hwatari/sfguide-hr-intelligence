// Opens deep screens of the sample by URL, as a reload or a shared link does: each must show its
// screen, not GitHub's 404 page (GitHub Pages answers a missing path with docs/404.html, which is
// the sample app). A missing path outside try/ must end on the pack page.
//   BASE_URL=http://localhost:4390/sfguide-hr-intelligence/try/ node deeplink.mjs
//   (local preview: node serve-pages.mjs ../docs sfguide-hr-intelligence 4390)
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4390/sfguide-hr-intelligence/try/";
const SCREENS = [
  ["attrition/", "離職予測"],
  ["employees/", "社員一覧"],
  ["evaluations/cross-review/", "評価横断レビュー"],
  ["workforce-overview/", "異動ダッシュボード"],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(BASE);
await page.waitForSelector("text=人事管理者", { timeout: 60000 });
await page.getByText("人事管理者").first().click();
await page.waitForSelector("aside nav", { timeout: 30000 });

let failed = 0;
for (const [rel, label] of SCREENS) {
  const res = await page.goto(new URL(rel, BASE).href);
  await page.waitForSelector("aside nav", { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const title = await page.title();
  const active = await page.locator("aside nav a[aria-current], aside nav a.bg-primary, aside nav a[data-active]").first().innerText().catch(() => "");
  const main = await page.locator("main").innerText().catch(() => "");
  const ok = !/Page not found/i.test(title) && main.length > 200 && (main.includes(label) || active.includes(label));
  if (!ok) failed++;
  console.log(`${ok ? "ok" : "NG"}  ${rel.padEnd(27)} http=${res?.status()}  main=${main.length} chars  "${main.slice(0, 40).replace(/\s+/g, " ")}"`);
}

await page.goto(new URL("../no-such-page/", BASE).href);
const packPage = new URL("../", BASE).href;
const landed = await page.waitForURL(packPage, { timeout: 15000 }).then(() => true, () => false);
if (!landed) failed++;
console.log(`${landed ? "ok" : "NG"}  outside try/ -> ${page.url()}`);

await browser.close();
console.log(failed ? `${failed} checks failed` : "deep links open their screens");
process.exit(failed ? 1 : 0);
