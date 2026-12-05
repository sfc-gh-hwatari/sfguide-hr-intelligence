// Captures the screenshots of the pack page (docs/images, 1440x900 JPEG) from the sample build.
//   BASE_URL=http://localhost:4377/sfguide-hr-intelligence/try/ node capture-screenshots.mjs
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4377/sfguide-hr-intelligence/try/";
const OUT = path.resolve(import.meta.dirname, "../docs/images");
mkdirSync(OUT, { recursive: true });

const nav = (label) => async (p) => {
  await p.locator("aside nav a", { hasText: label }).first().click();
  await p.waitForTimeout(2200);
  await p.waitForLoadState("networkidle").catch(() => {});
};
const scrollMain = async (p, text) => {
  await p.getByText(text, { exact: false }).first().evaluate((el) => {
    const main = document.querySelector("main");
    main?.scrollTo(0, main.scrollTop + el.getBoundingClientRect().top - 24);
  });
  await p.waitForTimeout(400);
};

const ONLY = process.env.ONLY?.split(",");
const SHOTS = [
  { name: "login", user: null, run: async () => {} },
  { name: "dashboard", user: "人事管理者", run: async () => {} },
  { name: "myteam", user: "評価者", run: async (p) => {
    await p.getByRole("button", { name: "続きから入力" }).click();
    await p.waitForTimeout(1200);
    await p.locator("textarea").first().fill("後輩の指導に積極的で、チームの新人2名を独り立ちさせた。業務手順の見直しを提案し、作業時間を短くできた。");
    await p.getByRole("button", { name: /AIで(再)?採点/ }).click();
    await p.waitForSelector("text=【サンプル】", { timeout: 15000 });
    await p.waitForTimeout(600);
  } },
  { name: "cross-review", user: "人事管理者", run: async (p) => {
    await nav("評価横断レビュー")(p);
    await p.getByRole("button", { name: "AI定量化" }).click();
    for (let i = 0; i < 60; i++) {
      if (/[1-9]\d*\s*\n\s*AI定量化済/.test(await p.locator("main").innerText())) break;
      await p.waitForTimeout(1000);
    }
    await p.waitForTimeout(800);
  } },
  { name: "attrition", user: "人事管理者", run: async (p) => {
    await nav("離職予測")(p);
    await p.locator("main").getByText("杉山萌").first().click();
    await p.waitForTimeout(1500);
    await p.getByRole("button", { name: "リテンション施策を提案" }).click();
    await p.waitForSelector("text=期待効果", { timeout: 15000 });
    await p.waitForTimeout(500);
  } },
  { name: "workforce", user: "人事管理者", run: nav("異動ダッシュボード") },
  { name: "agent", user: "人事管理者", run: async (p) => {
    await nav("AIエージェント")(p);
    await p.getByRole("button", { name: "部署ごとの社員数を教えて" }).click();
    await p.waitForSelector("text=上位 10 本部の内訳", { timeout: 20000 });
    await p.waitForTimeout(800);
  } },
  { name: "employee", user: "人事管理者", run: async (p) => {
    await nav("社員一覧")(p);
    await p.locator("main table tbody tr a").first().click();
    await p.waitForSelector("text=ML", { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(3000);
  } },
  { name: "governance", user: "人事管理者", run: nav("ガバナンス監査") },
  { name: "chain", user: "人事管理者", run: nav("玉突き人事") },
];

const browser = await chromium.launch();
for (const shot of SHOTS.filter((s) => !ONLY || ONLY.includes(s.name))) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(BASE);
  await page.waitForSelector("text=人事管理者", { timeout: 60000 });
  if (shot.user) {
    await page.getByText(shot.user).first().click();
    await page.waitForSelector("aside nav", { timeout: 30000 });
    await page.waitForTimeout(2000);
  }
  await shot.run(page);
  await page.mouse.move(1435, 5);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${shot.name}.jpg`, type: "jpeg", quality: 84 });
  console.log("saved", shot.name);
  await page.close();
}
await browser.close();
