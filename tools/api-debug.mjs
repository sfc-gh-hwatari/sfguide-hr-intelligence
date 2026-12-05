// Logs in as a user and calls API paths from the page; prints status and body (for debugging).
import { chromium } from "playwright";
const BASE = process.env.BASE_URL ?? "http://localhost:4377/sfguide-hr-intelligence/try/";
const [card, ...paths] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage();
const logs = [];
page.on("console", (m) => { if (m.type() === "error") logs.push(m.text().slice(0, 600)); });
await page.goto(BASE);
await page.waitForSelector(`text=${card}`, { timeout: 60000 });
await page.getByText(card).first().click();
await page.waitForSelector("aside nav", { timeout: 30000 });
for (const p of paths) {
  const r = await page.evaluate(async (u) => { const res = await fetch(u); return { s: res.status, b: (await res.text()).slice(0, 400) }; }, p);
  console.log(p, "->", r.s, r.b.replace(/\n/g, " "));
}
console.log(logs.slice(-6).join("\n---\n"));
await browser.close();
