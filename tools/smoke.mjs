// Opens every screen of the sample build as each demo user, through the sidebar like a person
// would, and records page errors, failed API calls (status >= 400) and error text on screen.
//   BASE_URL=http://localhost:4377/sfguide-hr-intelligence/try/ node smoke.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4377/sfguide-hr-intelligence/try/";
const OUT = process.env.OUT ?? "/tmp/hr_shots";
mkdirSync(OUT, { recursive: true });

const ADMIN_SCREENS = [
  ["dashboard", "ダッシュボード"], ["employees", "社員一覧"], ["agent", "AIエージェント"],
  ["evaluations", "評価管理"], ["cross-review", "評価横断レビュー"], ["calibration", "評価調整会議"],
  ["attrition", "離職予測"], ["workforce", "異動ダッシュボード"], ["simulation", "異動シナリオ作成"],
  ["chain", "玉突き人事"], ["review", "異動案レビュー"], ["snapshots", "確定済み異動"],
  ["governance", "ガバナンス監査"], ["standards", "評価基準マスタ"],
];
const USERS = [
  { card: "人事管理者", id: "admin", screens: ADMIN_SCREENS },
  { card: "部門マネージャー", id: "manager", screens: [["dashboard", "ダッシュボード"], ["employees", "社員一覧"], ["attrition", "離職予測"], ["cross-review", "評価横断レビュー"]] },
  { card: "一般閲覧者", id: "viewer", screens: [["dashboard", "ダッシュボード"], ["employees", "社員一覧"], ["evaluations", "評価管理"]] },
  { card: "評価者", id: "linemgr", screens: [["my-team", "マイチーム評価"]] },
];
const ERROR_TEXT = /エラーが発生|失敗しました|Failed to|取得できません|Internal Server Error|Cannot read|undefined is not|NaN/;

const browser = await chromium.launch();
let problems = 0;
for (const user of USERS) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 240)}`); });
  await page.goto(BASE);
  await page.waitForSelector(`text=${user.card}`, { timeout: 60000 });
  await page.getByText(user.card).first().click();
  await page.waitForSelector("aside nav", { timeout: 30000 });
  for (const [id, label] of user.screens) {
    const before = errors.length;
    const link = page.locator("aside nav a", { hasText: label }).first();
    if (await link.count()) await link.click();
    await page.waitForTimeout(2500);
    await page.waitForLoadState("networkidle").catch(() => {});
    const text = await page.locator("main").innerText().catch(() => "");
    const bad = text.match(ERROR_TEXT)?.[0];
    await page.screenshot({ path: `${OUT}/${user.id}-${id}.png` });
    const newErrors = errors.slice(before);
    if (bad || newErrors.length) problems++;
    console.log(`${user.id.padEnd(8)} ${id.padEnd(13)} chars=${String(text.length).padStart(5)}${bad ? `  TEXT:"${bad}"` : ""}${newErrors.length ? `  errors=${newErrors.length}` : ""}`);
    for (const e of newErrors.slice(0, 3)) console.log(`           ${e}`);
  }
  await page.close();
}
console.log(problems ? `${problems} screens with problems` : "all screens clean");
await browser.close();
