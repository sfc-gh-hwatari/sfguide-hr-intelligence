// Sample stand-in for POST /api/agent. The Live route streams the Cortex Agent HR_AGENT
// (Cortex Analyst over the semantic view + Cortex Search) through its REST API; the sample
// answers the agent page's quick questions by running SQL on the sample database, and sends
// the same event stream (thread / status / thinking / sql / sqlResults / text / done).
import { getSession, requireRole } from "./shims/session";
import { pgQuery } from "./shims/postgres";
import { talentSearch } from "./search";

type Row = Record<string, unknown>;
interface Plan { tool: "cortex_analyst" | "cortex_search"; note: string; sql?: string; params?: unknown[]; rows?: () => Promise<Row[]>; answer: (rows: Row[]) => string }

const n = (v: unknown) => Number(v ?? 0);
const yen = (v: number) => v.toLocaleString("ja-JP");

const HEADCOUNT_SQL = `SELECT h.dept_name AS "本部", COUNT(*)::int AS "社員数"
FROM hr.employees e
JOIN hr.departments d ON d.dept_id = e.dept_id
JOIN hr.departments h ON h.dept_id = d.parent_dept_id
WHERE e.status = 'active'
GROUP BY h.dept_name
ORDER BY "社員数" DESC
LIMIT 10`;

const RISK_SQL = `SELECT e.employee_code AS "社員番号", e.last_name || e.first_name AS "氏名",
  d.dept_name AS "部署", p.grade AS "等級", ROUND(pr.risk_score::numeric, 3)::float AS "離職リスク"
FROM hr_lake.prediction_results pr
JOIN hr.employees e ON e.employee_id = pr.employee_id
JOIN hr.departments d ON d.dept_id = e.dept_id
JOIN hr.positions p ON p.position_id = e.position_id
WHERE pr.risk_label = 'high' AND e.status = 'active'
ORDER BY pr.risk_score DESC
LIMIT 10`;

const RANKING_SQL = `SELECT d.dept_name AS "部署", ROUND(AVG(ev.score)::numeric, 2)::float AS "平均評価", COUNT(*)::int AS "評価件数"
FROM hr.evaluations ev
JOIN hr.employees e ON e.employee_id = ev.employee_id
JOIN hr.departments d ON d.dept_id = e.dept_id
WHERE ev.score IS NOT NULL AND e.status = 'active'
GROUP BY d.dept_name
HAVING COUNT(*) >= 100
ORDER BY "平均評価" DESC
LIMIT 10`;

const LEADER_SQL = `SELECT e.employee_code AS "社員番号", e.last_name || e.first_name AS "氏名", d.dept_name AS "部署",
  p.grade AS "等級", ROUND(AVG(ev.score)::numeric, 2)::float AS "平均評価",
  string_agg(DISTINCT s.skill_name, ', ') AS "主なスキル"
FROM hr.employees e
JOIN hr.departments d ON d.dept_id = e.dept_id
JOIN hr.positions p ON p.position_id = e.position_id
JOIN hr.employee_skills es ON es.employee_id = e.employee_id AND es.proficiency >= 4
JOIN hr.skills s ON s.skill_id = es.skill_id AND s.skill_name IN ('営業戦略', 'チームマネジメント', 'プロジェクト管理')
JOIN hr.evaluations ev ON ev.employee_id = e.employee_id
WHERE e.status = 'active' AND d.dept_name LIKE '%営業%' AND p.grade IN ('S1', 'S2', 'M2')
GROUP BY e.employee_code, e.last_name, e.first_name, d.dept_name, p.grade
HAVING AVG(ev.score) >= 3.8
ORDER BY "平均評価" DESC
LIMIT 10`;

const PYTHON_SQL = `SELECT e.employee_code AS "社員番号", e.last_name || e.first_name AS "氏名", d.dept_name AS "部署",
  p.grade AS "等級", es.proficiency AS "Python習熟度"
FROM hr.employee_skills es
JOIN hr.skills s ON s.skill_id = es.skill_id AND s.skill_name = 'Python'
JOIN hr.employees e ON e.employee_id = es.employee_id
JOIN hr.departments d ON d.dept_id = e.dept_id
JOIN hr.positions p ON p.position_id = e.position_id
WHERE e.status = 'active' AND es.proficiency = 5
  AND (d.dept_name ~ '(開発|システム|データ|インフラ)' OR EXISTS (
    SELECT 1 FROM hr.employee_skills x JOIN hr.skills y ON y.skill_id = x.skill_id
    WHERE x.employee_id = e.employee_id AND y.skill_name IN ('機械学習', 'データ分析') AND x.proficiency >= 4))
ORDER BY p.grade, e.employee_code
LIMIT 10`;

const list = (rows: Row[], label: (r: Row) => string, k = 5) => rows.slice(0, k).map((r, i) => `${i + 1}. ${label(r)}`).join("\n");

function plan(q: string): Plan {
  if (/(部署|本部|組織)/.test(q) && /(社員数|人数|何人)/.test(q)) {
    return {
      tool: "cortex_analyst", note: "在籍社員を本部ごとに数えます（部署は本部の下の階層なので、親の本部に寄せて集計）。", sql: HEADCOUNT_SQL,
      answer: (rows) => `在籍社員を本部ごとに集計しました。上位は次のとおりです。\n\n${list(rows, (r) => `**${r["本部"]}**：${yen(n(r["社員数"]))} 名`)}\n\n上位 10 本部の内訳は表のとおりです。`,
    };
  }
  if (/離職/.test(q)) {
    return {
      tool: "cortex_analyst", note: "離職予測モデルの結果（hr_lake.prediction_results）から、リスクが high の在籍社員をスコアの高い順に取ります。", sql: RISK_SQL,
      answer: (rows) => `離職リスクが「高」と予測された社員のうち、スコアの高い順に示します。\n\n${list(rows, (r) => `**${r["氏名"]}**（${r["部署"]}・${r["等級"]}）：${(n(r["離職リスク"]) * 100).toFixed(1)}%`)}\n\n要因の内訳は「離職予測」画面で社員を選ぶと、SHAP 値で確認できます。`,
    };
  }
  if (/(ランキング|順位)/.test(q) || (/評価/.test(q) && /(高い|低い)/.test(q))) {
    return {
      tool: "cortex_analyst", note: "評価スコアの平均を部署ごとに出し、評価件数が 100 件以上の部署で比べます。", sql: RANKING_SQL,
      answer: (rows) => `平均評価スコアの高い部署は次のとおりです（評価件数 100 件以上の部署）。\n\n${list(rows, (r) => `**${r["部署"]}**：${n(r["平均評価"]).toFixed(2)}（${r["評価件数"]} 件）`)}`,
    };
  }
  if (/リーダー/.test(q)) {
    return {
      tool: "cortex_search", note: "営業系の部署で、係長〜課長代理級（S1・S2・M2）、営業戦略やチームマネジメントの習熟度 4 以上、平均評価 3.8 以上の社員を探します。", sql: LEADER_SQL,
      answer: (rows) => rows.length
        ? `営業系の部署から、リーダー候補になりうる社員を ${rows.length} 名見つけました。\n\n${list(rows, (r) => `**${r["氏名"]}**（${r["部署"]}・${r["等級"]}）：平均評価 ${n(r["平均評価"]).toFixed(2)}、${r["主なスキル"]}`)}`
        : "条件に合う社員は見つかりませんでした。",
    };
  }
  if (/python/i.test(q)) {
    return {
      tool: "cortex_search", note: "Python の習熟度が 5 の在籍社員のうち、開発・システム・データ系の部署か、機械学習・データ分析のスキルも高い人を探します。", sql: PYTHON_SQL,
      answer: (rows) => rows.length
        ? `Python の習熟度が最も高い（5）エンジニア候補を ${rows.length} 名挙げます。\n\n${list(rows, (r) => `**${r["氏名"]}**（${r["部署"]}・${r["等級"]}）`)}`
        : "条件に合う社員は見つかりませんでした。",
    };
  }
  return {
    tool: "cortex_search", note: "用意した質問以外なので、人材検索（キーワード）で探します。",
    rows: async () => (await talentSearch(q, 10)).map((r) => ({ 社員番号: r.EMPLOYEE_ID, 氏名: r.EMPLOYEE_NAME, 部署: r.DEPT_NAME, 役職: r.POSITION_TITLE, スキル: r.SKILLS_TEXT })),
    answer: (rows) => (rows.length ? `「${q}」に関連しそうな社員を ${rows.length} 名見つけました（キーワードでの検索結果）。\n\n` : `「${q}」に合う社員は見つかりませんでした。\n\n`) +
      "サンプル版のエージェントは、画面下の 5 つの質問に答えられます（部署ごとの社員数、離職リスクの高い社員、営業のリーダー候補、評価の高い部署、Python が得意なエンジニア）。",
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let threadSeq = 0;
let messageSeq = 0;

export async function POST(request: Request): Promise<Response> {
  const session = await getSession();
  const auth = requireRole(session, ["HR_ADMIN"]);
  if (!auth.ok) return Response.json(auth.body, { status: auth.status });
  const { query, threadId } = (await request.json()) as { query?: string; threadId?: string };
  if (!query || typeof query !== "string" || query.length > 2000) {
    return Response.json({ error: "不正なクエリ" }, { status: 400 });
  }
  const p = plan(query);
  const thread = threadId || `sample-thread-${Date.now()}-${++threadSeq}`;
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (evt: Record<string, unknown>) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(evt)}\n\n`));
      try {
        send({ type: "thread", threadId: thread });
        send({ type: "status", message: "planning" });
        await sleep(400);
        send({ type: "thinking_text", text: `【サンプル】${p.note}` });
        send({ type: "thinking", tool: p.tool });
        send({ type: "status", message: "executing_tool" });
        const rows = p.sql ? await pgQuery(p.sql, p.params) : await p.rows!();
        await sleep(500);
        send({ type: "thinking_done" });
        if (p.sql) send({ type: "sql", sql: p.sql });
        if (rows.length) send({ type: "sqlResults", results: rows });
        send({ type: "status", message: "proceeding_to_answer" });
        const text = `【サンプル】${p.answer(rows)}`;
        for (let i = 0; i < text.length; i += 14) {
          send({ type: "text", text: text.slice(i, i + 14) });
          await sleep(18);
        }
      } catch (err) {
        send({ type: "text", text: `【サンプル】回答を作れませんでした（${(err as Error).message}）。` });
      }
      send({ type: "done", messageId: `sample-msg-${++messageSeq}`, threadId: thread });
      controller.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
}
