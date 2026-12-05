// Walks the AI flows of the sample: the line manager's "AIで採点" and submit, the agent's quick
// questions, attrition detail + retention suggestion, and the transfer match / compare / chain
// comment APIs. Prints what each step shows and saves screenshots.
//   BASE_URL=http://localhost:4377/sfguide-hr-intelligence/try/ node interact.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4377/sfguide-hr-intelligence/try/";
const OUT = process.env.OUT ?? "/tmp/hr_flow";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const errors = [];

async function login(card) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 200)}`); });
  await page.goto(BASE);
  await page.waitForSelector(`text=${card}`, { timeout: 60000 });
  await page.getByText(card).first().click();
  await page.waitForSelector("aside nav", { timeout: 30000 });
  return page;
}
const api = (page, url, init) => page.evaluate(async ([u, i]) => {
  const r = await fetch(u, i);
  return { status: r.status, body: await r.json().catch(() => null) };
}, [url, init]);

// 1. Line manager: open a draft, score with AI, submit.
{
  const page = await login("評価者");
  await page.getByRole("button", { name: "続きから入力" }).click();
  await page.waitForTimeout(1500);
  const box = page.locator("textarea").first();
  await box.fill("後輩の指導に積極的で、チームの新人2名を独り立ちさせた。業務手順の見直しを提案し、作業時間を短くできた。");
  await page.getByRole("button", { name: /AIで(再)?採点/ }).click();
  await page.waitForSelector("text=【サンプル】", { timeout: 15000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/myteam-scored.png`, fullPage: true });
  const text = await page.locator("main").innerText();
  console.log("1. AI scoring:", text.match(/【サンプル】[^\n]*/)?.[0]?.slice(0, 120));
  await page.close();
}

// 2. Admin: agent quick question.
{
  const page = await login("人事管理者");
  await page.locator("aside nav a", { hasText: "AIエージェント" }).click();
  await page.getByRole("button", { name: "離職リスクが高い社員は？" }).click();
  await page.waitForSelector("text=要因の内訳", { timeout: 20000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/agent.png` });
  console.log("2. agent:", (await page.locator("main").innerText()).match(/【サンプル】離職[^\n]*/)?.[0]?.slice(0, 100));

  // 3. Attrition: open the first employee, ask for retention measures.
  await page.locator("aside nav a", { hasText: "離職予測" }).click();
  await page.waitForTimeout(2500);
  await page.locator("main").getByText("杉山萌").first().click();
  await page.waitForTimeout(2000);
  const retention = page.getByRole("button", { name: "リテンション施策を提案" });
  if (await retention.count()) {
    await retention.click();
    await page.waitForSelector("text=期待効果", { timeout: 15000 });
  }
  await page.screenshot({ path: `${OUT}/attrition-detail.png` });
  console.log("3. retention:", (await page.locator("body").innerText()).match(/1\. \S+[^\n]*/)?.[0]?.slice(0, 100));

  // 4. Transfer APIs (match / compare / chain comment) for a real employee and department.
  const match = await api(page, "/api/simulation/match?employee_id=8853&to_dept_id=133");
  console.log("4a. match:", match.status, match.body?.matchScore, match.body?.reason?.slice(0, 90));
  const cmp = await api(page, "/api/simulation/compare?employee_id=8853&to_dept_id=133");
  console.log("4b. compare:", cmp.status, cmp.body?.peerCount, cmp.body?.aiComparison?.replace(/\n/g, " ").slice(0, 120));
  const chain = await api(page, "/api/chain-simulation/ai-comment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ targetEmployeeId: 8869, candidateEmployeeId: 8853, vacantDeptId: 132, vacantGrade: "M2" }) });
  console.log("4c. chain:", chain.status, chain.body?.comment?.replace(/\n/g, " ").slice(0, 120));
  const search = await api(page, "/api/talent-search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: "Python 機械学習" }) });
  console.log("4d. search:", search.status, search.body?.length, JSON.stringify(search.body?.[0]).slice(0, 120));
  const history = await api(page, "/api/governance/access-history");
  console.log("4e. access history:", history.status, history.body?.length, JSON.stringify(history.body?.[0]).slice(0, 140));
  await page.close();
}
console.log(errors.length ? errors.slice(0, 10).join("\n") : "no errors");
await browser.close();
