// Runs HR's "AI定量化" on the cross-review screen (Cortex scoring of every comment in the
// headquarters and period), then opens the calibration screen and creates a session.
//   BASE_URL=http://localhost:4377/sfguide-hr-intelligence/try/ node quantify.mjs
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4377/sfguide-hr-intelligence/try/";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`));
page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 200)}`); });
await page.goto(BASE);
await page.waitForSelector("text=人事管理者", { timeout: 60000 });
await page.getByText("人事管理者").first().click();
await page.waitForSelector("aside nav", { timeout: 30000 });
await page.locator("aside nav a", { hasText: "評価横断レビュー" }).click();
await page.waitForSelector("text=AI定量化済", { timeout: 30000 });
const t0 = Date.now();
await page.getByRole("button", { name: "AI定量化" }).click();
await page.waitForTimeout(800);
const confirm = page.getByRole("button", { name: /実行|定量化する|開始/ });
if (await confirm.count()) await confirm.first().click();
for (let i = 0; i < 90; i++) {
  const done = await page.locator("main").innerText();
  const m = done.match(/(\d+)\s*\n\s*AI定量化済/);
  if (m && Number(m[1]) > 0) { console.log(`quantified ${m[1]} in ${((Date.now() - t0) / 1000).toFixed(1)}s`); break; }
  await page.waitForTimeout(1000);
}
await page.waitForTimeout(1000);
await page.screenshot({ path: "/tmp/hr_flow/cross-review-scored.png" });
console.log((await page.locator("main").innerText()).slice(0, 300).replace(/\n/g, " | "));
console.log(errors.length ? errors.slice(0, 8).join("\n") : "no errors");
await browser.close();
