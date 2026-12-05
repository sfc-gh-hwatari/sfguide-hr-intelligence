// Sample answers for SNOWFLAKE.CORTEX.COMPLETE. The routes build their prompt from the data
// (names, skills, scores, SHAP factors); the sample reads those values back out of the prompt
// and answers with fixed rules, so the figures in an answer are the ones the route sent.
// Every answer is marked 【サンプル】.

const field = (prompt: string, label: string) =>
  prompt.match(new RegExp(`(?:^|\\n)\\s*-?\\s*${label}[:：]\\s*([^\\n]*)`))?.[1]?.trim() ?? "";
const num = (s: string) => {
  const m = s.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
};
const skillsOf = (s: string) =>
  s.split(/[,、]\s*/).map((x) => x.trim()).filter((x) => x && x !== "なし" && x !== "(なし)")
    .map((x) => x.replace(/\((?:L)?\d\)$/, ""));
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// ------------------------------------------------------------ 5-axis scoring (lib/ai-scoring.ts)
const AXES = [
  { key: "growth_score", label: "成長性", words: ["成長", "向上", "意欲", "学習", "挑戦", "習得", "伸び", "吸収", "自主", "積極"] },
  { key: "expertise_score", label: "専門性", words: ["技術", "専門", "スキル", "知識", "資格", "難易度", "正確", "分析", "設計", "提案の採用"] },
  { key: "leadership_score", label: "リーダーシップ", words: ["リーダー", "牽引", "指導", "後輩", "OJT", "育成", "主導", "マネジメント", "独り立ち", "推進", "調整役"] },
  { key: "problem_solving_score", label: "課題解決力", words: ["改善", "解決", "効率", "見直", "計画", "提案", "短く", "削減", "採用率", "獲得", "達成", "期限内", "見積", "稼働"] },
  { key: "collaboration_score", label: "協調性", words: ["コミュニケーション", "チーム", "協力", "調整", "連携", "巻き込", "顧客", "信頼", "相談", "横断", "橋渡し"] },
] as const;
const BROAD = ["全社", "部門横断", "部門", "組織全体", "大口"];
const TEAM = ["チーム", "複数", "後輩", "新人", "メンバー", "2名", "2件", "案件"];
const WEAK = ["改善が望まれる", "改善の余地", "課題", "不足", "遅れ", "ミス", "低下"];

export function scoreComments(prompt: string): string {
  const boss = prompt.match(/【上司コメント】\s*([\s\S]*?)\s*【自己評価コメント】/)?.[1]?.trim() ?? "";
  const self = prompt.match(/【自己評価コメント】\s*([\s\S]*?)\s*以下のJSON/)?.[1]?.trim() ?? "";
  const text = boss === "(なし)" ? "" : boss;
  const selfText = self === "(なし)" ? "" : self;
  const broad = BROAD.some((w) => text.includes(w));
  const team = TEAM.some((w) => text.includes(w));
  const weak = WEAK.some((w) => text.includes(w));
  const h = hash(text + selfText);
  const strong: string[] = [];
  const quiet: string[] = [];
  const scores: Record<string, number> = {};
  AXES.forEach((axis, i) => {
    const hits = axis.words.filter((w) => text.includes(w));
    const selfHits = axis.words.filter((w) => selfText.includes(w)).length;
    let s: number;
    if (hits.length === 0) {
      s = selfHits > 0 ? 3 : ((h >> (i * 3)) % 3 === 0 ? 2 : 3);
      quiet.push(axis.label);
    } else {
      s = hits.length >= 2 || team ? 4 : 3;
      if (broad && hits.length >= 2) s = 5;
      strong.push(`${axis.label}（「${hits[0]}」）`);
    }
    if (weak && hits.length > 0 && s > 2) s -= 1;
    if (text.length < 20) s = Math.min(s, 3);
    scores[axis.key] = s;
  });
  const reasoning = strong.length
    ? `【サンプル】${strong.slice(0, 2).join("、")}について具体的な行動が書かれているため、その軸を高めに採点しました。` +
      (quiet.length ? `${quiet.slice(0, 2).join("・")}はコメントに記述が少ないため、標準前後としています。` : "")
    : "【サンプル】コメントに具体的な行動や成果の記述が少ないため、各軸とも標準前後で採点しました。";
  return JSON.stringify({ ...scores, reasoning });
}

// ------------------------------------------------------------ simulation/match
function matchReason(p: string): string {
  const name = field(p, "社員").replace(/（.*$/, "");
  const to = field(p, "異動先");
  const matched = skillsOf(field(p, "マッチしたスキル"));
  const missing = skillsOf(field(p, "不足スキル"));
  const evalScore = num(field(p, "平均評価スコア"));
  const tenure = num(field(p, "勤続年数"));
  const match = num(field(p, "総合マッチ度"));
  const fit = matched.length >= 4 ? "高い" : matched.length >= 2 ? "一定程度ある" : "限られている";
  const verdict = match >= 70 ? "有力な候補です" : match >= 50 ? "育成を前提に検討できる候補です" : "ほかの候補と比べて慎重に判断すべき候補です";
  const has = matched.length
    ? `${to}で求められるスキルのうち${matched.slice(0, 3).join("・")}${matched.length > 3 ? "など" : ""}を保有しており、スキル面の適合は${fit}といえます。`
    : `${to}で求められるスキルとの重なりは少なく、スキル面の適合は${fit}といえます。`;
  return [
    `【サンプル】${name}さんは${has}`,
    `平均評価 ${Number.isFinite(evalScore) ? evalScore.toFixed(1) : "-"} と勤続 ${Number.isFinite(tenure) ? tenure : "-"} 年の経験は、異動先での立ち上がりを後押しする材料です。`,
    missing.length ? `一方で${missing.slice(0, 3).join("・")}は不足しているため、異動後の研修や OJT で補う必要があります。` : "不足しているスキルはなく、早い段階で戦力になることが見込めます。",
    `総合マッチ度は ${Number.isFinite(match) ? match : "-"}% で、${verdict}。`,
  ].join("");
}

// ------------------------------------------------------------ simulation/compare
interface Person { name: string; grade: string; evalScore: number; tenure: number; skills: string[] }
function parsePeer(line: string): Person | null {
  const m = line.match(/^(.+?)\((\w+)\)\s*役職:\S*\s*評価:([\d.]+)\/5\.0\s*勤続:(\d+)年\s*スキル:(.*)$/);
  if (!m) return null;
  return { name: m[1], grade: m[2], evalScore: Number(m[3]), tenure: Number(m[4]), skills: skillsOf(m[5]) };
}
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

function compare(p: string): string {
  if (p.includes("【異動先メンバー】")) {
    const head = p.match(/異動候補者「(.+?)（(\w+)）保有スキル:(.*?) 評価:([\d.]+)\/5\.0 勤続:(\d+)年」/);
    const to = p.match(/以下は(.+?)の\w+ランク社員/)?.[1] ?? "異動先";
    const peers = (p.split("【異動先メンバー】")[1] ?? "").split("\n").map((l) => parsePeer(l.trim())).filter((x): x is Person => !!x);
    if (!head || peers.length === 0) return generic();
    const cand: Person = { name: head[1], grade: head[2], skills: skillsOf(head[3]), evalScore: Number(head[4]), tenure: Number(head[5]) };
    const teamEval = avg(peers.map((x) => x.evalScore));
    const teamTenure = avg(peers.map((x) => x.tenure));
    const counts = new Map<string, number>();
    peers.forEach((x) => x.skills.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1)));
    const common = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s]) => s);
    const fresh = cand.skills.filter((s) => !counts.has(s));
    const shared = cand.skills.filter((s) => counts.has(s));
    const diff = cand.evalScore - teamEval;
    const rating = diff >= 0.2 && fresh.length > 0 ? "高い" : diff >= -0.3 ? "妥当" : "慎重な判断が必要";
    return [
      "【サンプル】",
      `**(1) 既存メンバーの特徴**　${to}の${cand.grade}は ${peers.length} 名で、平均評価 ${teamEval.toFixed(2)}、平均勤続 ${teamTenure.toFixed(1)} 年です。${common.length ? `${common.join("・")}を持つメンバーが多く、` : ""}経験の厚いチームといえます。`,
      "",
      `**(2) 候補者の強み・弱み**　${cand.name}さんは評価 ${cand.evalScore.toFixed(2)} でチーム平均を${diff >= 0 ? `${diff.toFixed(2)} 上回り` : `${Math.abs(diff).toFixed(2)} 下回り`}ます。${shared.length ? `${shared.slice(0, 2).join("・")}はチームと共通の土台になります。` : ""}${cand.tenure < teamTenure ? "勤続はチーム平均より短く、業務の引き継ぎに時間を見込む必要があります。" : "勤続はチーム平均と同等以上で、早く業務に慣れることが見込めます。"}`,
      "",
      `**(3) チームへの補完効果**　${fresh.length ? `チームに少ない${fresh.slice(0, 3).join("・")}を持ち込める点が補完になります。` : "スキル構成は既存メンバーと重なるため、補完よりも即戦力としての増員効果が中心です。"}`,
      "",
      `**(4) 総合評価**　配置の妥当性は「${rating}」と判断します。${rating === "慎重な判断が必要" ? "評価面の差を踏まえ、育成計画とあわせて検討してください。" : "異動後 3 か月は 1on1 で立ち上がりを確認すると、効果を早く出せます。"}`,
    ].join("\n");
  }
  const name = (field(p, "氏名") || field(p, "社員")).replace(/（.*$/, "");
  const to = p.match(/【異動先 (.+?) の同ランク社員】/)?.[1] ?? p.match(/異動先(.+?)への配置/)?.[1] ?? field(p, "異動先");
  const skills = skillsOf(field(p, "保有スキル"));
  const evalScore = num(field(p, "平均評価"));
  const tenure = num(field(p, "勤続"));
  if (p.includes("【異動先") && p.includes("同ランク社員】")) {
    const peerBlock = p.split("同ランク社員】")[1] ?? "";
    const peerName = field(peerBlock, "氏名").replace(/（.*$/, "");
    const peerEval = num(field(peerBlock, "平均評価"));
    const peerSkills = skillsOf(field(peerBlock, "保有スキル"));
    const fresh = skills.filter((s) => !peerSkills.includes(s));
    return `【サンプル】${name}さん（評価 ${evalScore.toFixed(1)}）と${to}の${peerName}さん（評価 ${Number.isFinite(peerEval) ? peerEval.toFixed(1) : "-"}）を比べると、${evalScore >= peerEval ? `${name}さんの評価が上回っており、即戦力として期待できます。` : `評価は${peerName}さんが上回るため、${name}さんには立ち上がりの支援が必要です。`}${fresh.length ? `${fresh.slice(0, 2).join("・")}は${peerName}さんにないスキルで、役割を分けやすい組み合わせです。` : "スキルが重なるため、担当領域を分けて重複を避けるとよいでしょう。"}勤続 ${tenure} 年の経験を踏まえると、配置は妥当と考えられます。`;
  }
  return `【サンプル】${to}には同じ等級の社員がいないため、${name}さんはその等級の役割を一人で担う前提になります。保有スキル（${skills.slice(0, 3).join("・") || "なし"}）と平均評価 ${Number.isFinite(evalScore) ? evalScore.toFixed(1) : "-"}、勤続 ${tenure} 年の経験から、${evalScore >= 3.5 ? "役割を任せられる水準です。" : "上位者による支援体制を用意したうえでの配置をおすすめします。"}`;
}

// ------------------------------------------------------------ chain-simulation/ai-comment
function chainComment(p: string): string {
  const cand = p.split("【候補者情報】")[1] ?? p;
  const name = field(cand, "氏名").replace(/（.*$/, "");
  const evalScore = num(field(cand, "平均評価"));
  const tenure = num(field(cand, "勤続"));
  const skills = skillsOf(field(cand, "スキル"));
  const riskText = field(cand, "離職リスク");
  const risk = riskText.startsWith("high") ? "high" : riskText.startsWith("medium") ? "medium" : riskText.startsWith("low") ? "low" : "unknown";
  const prev = p.includes("【前任者情報】") ? p.split("【前任者情報】")[1].split("【候補者情報】")[0] : "";
  const prevName = prev ? field(prev, "氏名").replace(/（.*$/, "") : "";
  const prevEval = prev ? num(field(prev, "平均評価")) : NaN;
  let mark = evalScore >= 3.8 ? 2 : evalScore >= 3.2 ? 1 : 0;
  if (risk === "high") mark = Math.max(0, mark - 1);
  const marks = ["△", "○", "◎"];
  return [
    `【サンプル】1. 強み: ${skills.length ? `${skills.slice(0, 3).join("・")}を持ち、` : ""}勤続 ${Number.isFinite(tenure) ? tenure : "-"} 年の経験と平均評価 ${Number.isFinite(evalScore) ? evalScore.toFixed(1) : "-"} から、空席ポジションの業務を担える素地があります。`,
    prevName
      ? `2. 前任者との比較: 前任の${prevName}さん（平均評価 ${Number.isFinite(prevEval) ? prevEval.toFixed(1) : "-"}）と比べ、評価は${evalScore >= prevEval ? "同等以上" : "やや下回る"}水準です。${evalScore >= prevEval ? "引き継ぎ後も業務品質を保てる見込みです。" : "引き継ぎ期間を長めに取ると安心です。"}`
      : "2. 前任者との比較: 前任者の情報がないため、等級の期待水準と照らして判断しています。",
    `3. 懸念点: ${risk === "high" ? "離職リスクが高いため、異動の打診時にキャリアの意向を確認してください。" : risk === "medium" ? "離職リスクが中程度のため、異動後の 1on1 で定着状況を確認してください。" : "離職リスクは低く、大きな懸念はありません。"}`,
    `4. 総合評価: 推薦度 ${marks[mark]}`,
  ].join("\n");
}

// ------------------------------------------------------------ attrition/retention
const MEASURES: Record<string, { name: string; body: string; when: string; owner: string }> = {
  MONTHS_SINCE_PROMOTION: { name: "キャリアパス面談", body: "次の等級に上がるための要件と時期を、本人と上司で具体的に確認します。", when: "1ヶ月以内", owner: "直属上司" },
  RISK_SIGNAL_COUNT: { name: "1on1 の頻度を上げる", body: "1on1 で出ている懸念を放置しないよう、当面は隔週で状況を確認します。", when: "即時", owner: "直属上司" },
  SENTIMENT_AVG: { name: "業務負荷の見直し", body: "担当業務と残業の状況を確認し、偏りがあれば配分を調整します。", when: "即時", owner: "直属上司" },
  SENTIMENT_TREND: { name: "コンディションの定期確認", body: "1on1 の雰囲気が下がり続けているため、産業医や人事面談の利用を案内します。", when: "1ヶ月以内", owner: "人事部" },
  COMMUTE_TIME_MINUTES: { name: "働く場所の柔軟化", body: "通勤負荷を下げるため、在宅勤務の日数や近い拠点への異動を検討します。", when: "3ヶ月以内", owner: "人事部" },
  PREVIOUS_COMPANY_COUNT: { name: "メンターの任命", body: "社内の人脈づくりを支援するため、他部署のメンターを付けます。", when: "1ヶ月以内", owner: "人事部" },
  SELF_EVAL_GAP: { name: "評価のすり合わせ面談", body: "自己評価と上司評価の差について、根拠を示しながら認識を合わせます。", when: "1ヶ月以内", owner: "直属上司" },
  PEER_COLLAB_SCORE: { name: "チーム内の役割の明確化", body: "周囲との協働を進めやすいよう、チーム内での役割と期待を言語化します。", when: "3ヶ月以内", owner: "直属上司" },
  AVG_EVAL_SCORE: { name: "育成計画の作成", body: "評価の伸び悩みを解消するため、強みを生かせる業務と研修を組み合わせます。", when: "3ヶ月以内", owner: "直属上司" },
  EVAL_TREND: { name: "目標設定の見直し", body: "評価が下がり傾向のため、達成可能な目標に分けて成功体験を積めるようにします。", when: "1ヶ月以内", owner: "直属上司" },
  EVAL_CATEGORY_LATEST: { name: "フィードバックの強化", body: "直近の評価内容を具体的な行動に落として伝え、改善を支援します。", when: "即時", owner: "直属上司" },
  TENURE_MONTHS: { name: "中期のキャリア対話", body: "在籍年数に応じた次の挑戦（異動・プロジェクト）を一緒に検討します。", when: "3ヶ月以内", owner: "人事部" },
  TEAM_SIZE: { name: "チーム体制の見直し", body: "上司の管理人数が負担になっていないか確認し、必要ならサブリーダーを置きます。", when: "3ヶ月以内", owner: "経営層" },
  CAREER_CHANGE_COUNT: { name: "配置の安定化", body: "異動が続いているため、当面は今の部署で専門性を深められる計画を立てます。", when: "3ヶ月以内", owner: "人事部" },
};
const LABELS: Record<string, string> = {
  TENURE_MONTHS: "勤続月数", AVG_EVAL_SCORE: "平均評価スコア", EVAL_TREND: "評価推移", RISK_SIGNAL_COUNT: "リスクシグナル数",
  CAREER_CHANGE_COUNT: "キャリア変更回数", SENTIMENT_AVG: "感情スコア平均", SENTIMENT_TREND: "感情トレンド",
  MONTHS_SINCE_PROMOTION: "昇進後経過月数", TEAM_SIZE: "チーム人数", PREVIOUS_COMPANY_COUNT: "前職数",
  COMMUTE_TIME_MINUTES: "通勤時間", SELF_EVAL_GAP: "自己評価ギャップ", PEER_COLLAB_SCORE: "ピア協調性", EVAL_CATEGORY_LATEST: "最新評価カテゴリ",
};

function retention(p: string): string {
  const factors = [...p.matchAll(/([A-Z_]+)\(SHAP=(-?[\d.]+), 値=(-?[\d.]+)\)/g)].map((m) => ({ f: m[1], shap: Number(m[2]) }));
  const picked = factors.filter((x) => x.shap > 0 && MEASURES[x.f]).slice(0, 4);
  for (const f of ["RISK_SIGNAL_COUNT", "MONTHS_SINCE_PROMOTION", "SENTIMENT_AVG"]) {
    if (picked.length >= 3) break;
    if (!picked.some((x) => x.f === f)) picked.push({ f, shap: 0 });
  }
  const name = field(p, "氏名");
  const lines = [`【サンプル】${name}さんの主なリスク要因に合わせた施策です。`, ""];
  picked.forEach((x, i) => {
    const m = MEASURES[x.f];
    lines.push(`${i + 1}. **${m.name}**: ${m.body}`);
    lines.push(`   - 期待効果: 「${LABELS[x.f] ?? x.f}」によるリスクを下げる`);
    lines.push(`   - 実施時期: ${m.when}`);
    lines.push(`   - 担当: ${m.owner}`);
  });
  return lines.join("\n");
}

function generic(): string {
  return "【サンプル】サンプル版では、この生成結果は省略しています。";
}

export function completeSample(prompt: string): string {
  if (prompt.includes("5軸のスコア")) return scoreComments(prompt);
  if (prompt.includes("配置マッチ度の根拠")) return matchReason(prompt);
  if (prompt.includes("玉突き人事シミュレーション")) return chainComment(prompt);
  if (prompt.includes("リテンション施策")) return retention(prompt);
  if (prompt.includes("人事コンサルタント")) return compare(prompt);
  return generic();
}
