#!/usr/bin/env python3
"""
Sample build: reproduces the ML results of the Live demo on a local Postgres (PGlite)
and stores them in the hr_lake schema the app reads on its pg_lake data path.

The Live demo computes these in Snowflake:
  scripts/build_feature_tables.py  -> ATTRITION_FEATURES / RELATIONSHIP_FEATURES /
                                      DEPT_CULTURE_VECTORS / TRANSFER_FIT_FEATURES
  scripts/ml_pipeline_v3.py        -> synthetic labels, GridSearchCV (XGBoost / LightGBM),
                                      inference, SHAP, evidence (Cortex AI_COMPLETE), similar cases
  scripts/sync_ml_to_pg_lake.py    -> copies the results into Postgres hr_lake.*

Here the feature SQL is ported from Snowflake to Postgres, and the labels, models and
hyper-parameter grids are the same. Differences from the Live run:
  - Feature Store / Model Registry / Model Monitor are not used (plain local training).
  - SHAP uses the TreeSHAP built into XGBoost / LightGBM (pred_contribs), the same values
    shap.TreeExplainer returns for these models.
  - Random draws (label noise, the 2,000-pair relationship SHAP sample, similar-case
    outcomes) use a fixed seed instead of Snowflake RANDOM().
  - The evidence text (Cortex AI_COMPLETE in the Live demo) is a fixed Japanese template
    filled from the SHAP factors, marked 【サンプル】.
  - transfer_fit_results keeps the top 5 targets per employee (the only rows the app reads).
    The Live pg_lake sync does not copy this table; the sample adds it.

  POSTGRES_HOST=127.0.0.1 POSTGRES_PORT=55432 POSTGRES_USER=postgres python build_ml_results.py
"""
import json
import os
import time
from datetime import date, datetime

import numpy as np
import pandas as pd
import psycopg2
from psycopg2.extras import execute_values

AS_OF = date(2026, 10, 1)          # "CURRENT_DATE()" of the ML run
VERSION = "V20261001"
GENERATED_AT = datetime(2026, 10, 1, 9, 0, 0)
SEED = 42
rng = np.random.RandomState(SEED)

CONN = dict(
    host=os.getenv("POSTGRES_HOST", "127.0.0.1"),
    port=int(os.getenv("POSTGRES_PORT", "55432")),
    dbname=os.getenv("POSTGRES_DB", "postgres"),
    user=os.getenv("POSTGRES_USER", "postgres"),
    password=os.getenv("POSTGRES_PASSWORD", "x"),
    sslmode="disable",
)

ATTRITION_NUM_COLS = [
    "TENURE_MONTHS", "AVG_EVAL_SCORE", "EVAL_TREND",
    "RISK_SIGNAL_COUNT", "CAREER_CHANGE_COUNT", "SENTIMENT_AVG", "SENTIMENT_TREND",
    "MONTHS_SINCE_PROMOTION", "TEAM_SIZE", "PREVIOUS_COMPANY_COUNT",
    "COMMUTE_TIME_MINUTES", "SELF_EVAL_GAP", "PEER_COLLAB_SCORE", "EVAL_CATEGORY_LATEST",
]
REL_FEATURES_COLS = [
    "ONEONONE_FREQ", "ONEONONE_SENTIMENT_AVG", "ONEONONE_SENTIMENT_TREND",
    "EVAL_COMMENT_SENTIMENT", "EVAL_SCORE_TREND", "EVAL_GAP",
    "PAIR_TENURE_MONTHS", "SPAN_OF_CONTROL", "AGE_DIFF",
    "SUBORDINATE_LEADERSHIP_SCORE", "SUBORDINATE_COMMUNICATION_SCORE",
]
TF_FEATURES_COLS = [
    "SKILL_MATCH_RATE", "SKILL_GAP_COUNT", "TRANSFER_COUNT",
    "TARGET_AVG_TENURE", "MGR_RELATIONSHIP_SCORE", "EVAL_TREND",
    "CULTURE_SIMILARITY", "GRADE_DIFF", "AGE", "SENTIMENT_TREND",
]

# Japanese labels, same as FEATURE_LABELS in hr-app-v2/src/lib/types.ts (+ relationship features)
LABELS = {
    "TENURE_MONTHS": "勤続月数", "AVG_EVAL_SCORE": "平均評価スコア", "EVAL_TREND": "評価推移",
    "RISK_SIGNAL_COUNT": "リスクシグナル数", "CAREER_CHANGE_COUNT": "キャリア変更回数",
    "SENTIMENT_AVG": "感情スコア平均", "SENTIMENT_TREND": "感情トレンド",
    "MONTHS_SINCE_PROMOTION": "昇進後経過月数", "TEAM_SIZE": "チーム人数",
    "PREVIOUS_COMPANY_COUNT": "前職数", "COMMUTE_TIME_MINUTES": "通勤時間(分)",
    "SELF_EVAL_GAP": "自己評価ギャップ", "PEER_COLLAB_SCORE": "ピア協調性",
    "EVAL_CATEGORY_LATEST": "最新評価カテゴリ",
    "ONEONONE_FREQ": "1on1頻度", "ONEONONE_SENTIMENT_AVG": "1on1感情スコア平均",
    "ONEONONE_SENTIMENT_TREND": "1on1感情トレンド", "EVAL_COMMENT_SENTIMENT": "評価コメントの感情",
    "EVAL_SCORE_TREND": "評価スコア推移", "EVAL_GAP": "評価ギャップ",
    "PAIR_TENURE_MONTHS": "ペア継続月数", "SPAN_OF_CONTROL": "上司の管理人数",
    "AGE_DIFF": "年齢差", "SUBORDINATE_LEADERSHIP_SCORE": "部下から見たリーダーシップ",
    "SUBORDINATE_COMMUNICATION_SCORE": "部下から見たコミュニケーション",
}

# Snowflake DATEDIFF('month', a, b): month boundaries crossed.
DM = "((EXTRACT(YEAR FROM {b})::int - EXTRACT(YEAR FROM {a})::int) * 12 + (EXTRACT(MONTH FROM {b})::int - EXTRACT(MONTH FROM {a})::int))"
ASOF = f"DATE '{AS_OF.isoformat()}'"


def dm(a, b=ASOF):
    return DM.format(a=a, b=b)


ATTRITION_SQL = f"""
WITH emp_base AS (
    SELECT e.employee_id, e.dept_id, e.manager_id,
           {dm('e.hire_date')} AS tenure_months,
           {dm('COALESCE(e.last_promotion_date, e.hire_date)')} AS months_since_promo,
           COALESCE(e.commute_time_minutes, 30) AS commute,
           COALESCE(ep.previous_company_count, 0) AS prev_companies
    FROM hr.employees e
    LEFT JOIN hr.employee_profiles ep ON e.employee_id = ep.employee_id
    WHERE e.status = 'active'
),
eval_numbered AS (
    SELECT employee_id, score::float8 AS score, self_score::float8 AS self_score,
           ROW_NUMBER() OVER (PARTITION BY employee_id ORDER BY period) AS rn
    FROM hr.evaluations
),
eval_stats AS (
    SELECT employee_id, AVG(score) AS avg_score,
           REGR_SLOPE(score, rn::float8) AS eval_trend_slope,
           AVG(score - self_score) AS self_gap
    FROM eval_numbered GROUP BY employee_id
),
note_numbered AS (
    SELECT oa.employee_id, oa.sentiment_score::float8 AS sentiment_score,
           ROW_NUMBER() OVER (PARTITION BY oa.employee_id ORDER BY n.note_date) AS rn
    FROM hr.oneonone_analysis oa
    JOIN hr.one_on_one_notes n ON oa.note_id = n.note_id
),
note_stats AS (
    SELECT employee_id, AVG(sentiment_score) AS sent_avg, REGR_SLOPE(sentiment_score, rn::float8) AS sent_trend
    FROM note_numbered GROUP BY employee_id
),
risk_counts AS (
    SELECT employee_id, COUNT(*) AS risk_cnt
    FROM hr.oneonone_analysis
    WHERE risk_signals IS NOT NULL AND jsonb_array_length(risk_signals) > 0
    GROUP BY employee_id
),
career_stats AS (
    SELECT employee_id, COUNT(*) AS transfer_count
    FROM hr.career_history WHERE transfer_type != 'hire'
    GROUP BY employee_id
),
team_sizes AS (
    SELECT manager_id, COUNT(*) AS team_size
    FROM hr.employees WHERE status = 'active' AND manager_id IS NOT NULL
    GROUP BY manager_id
),
peer_collab AS (
    SELECT employee_id, AVG(collaboration_score)::float8 AS avg_collab
    FROM hr.peer_feedback GROUP BY employee_id
),
eval_cat_latest AS (
    SELECT ea.employee_id, ea.category
    FROM hr.evaluation_analysis ea
    INNER JOIN (
        SELECT employee_id, MAX(evaluation_id) AS max_eid
        FROM hr.evaluation_analysis GROUP BY employee_id
    ) latest ON ea.employee_id = latest.employee_id AND ea.evaluation_id = latest.max_eid
)
SELECT
    eb.employee_id AS "EMPLOYEE_ID",
    eb.tenure_months AS "TENURE_MONTHS",
    COALESCE(es.avg_score, 3.0) AS "AVG_EVAL_SCORE",
    COALESCE(es.eval_trend_slope, 0.0) AS "EVAL_TREND",
    COALESCE(rc.risk_cnt, 0) AS "RISK_SIGNAL_COUNT",
    COALESCE(cs.transfer_count, 0) AS "CAREER_CHANGE_COUNT",
    COALESCE(ns.sent_avg, 0.0) AS "SENTIMENT_AVG",
    COALESCE(ns.sent_trend, 0.0) AS "SENTIMENT_TREND",
    eb.months_since_promo AS "MONTHS_SINCE_PROMOTION",
    COALESCE(ts.team_size, 1) AS "TEAM_SIZE",
    eb.prev_companies AS "PREVIOUS_COMPANY_COUNT",
    eb.commute AS "COMMUTE_TIME_MINUTES",
    COALESCE(es.self_gap, 0.0) AS "SELF_EVAL_GAP",
    COALESCE(pc.avg_collab, 3.0) AS "PEER_COLLAB_SCORE",
    CASE COALESCE(ecl.category, 'stable')
        WHEN 'critical' THEN 0 WHEN 'declining' THEN 1 WHEN 'stable' THEN 2 WHEN 'growth' THEN 3 ELSE 2
    END AS "EVAL_CATEGORY_LATEST",
    eb.dept_id AS "DEPT_ID"
FROM emp_base eb
LEFT JOIN eval_stats es ON eb.employee_id = es.employee_id
LEFT JOIN note_stats ns ON eb.employee_id = ns.employee_id
LEFT JOIN risk_counts rc ON eb.employee_id = rc.employee_id
LEFT JOIN career_stats cs ON eb.employee_id = cs.employee_id
LEFT JOIN team_sizes ts ON eb.manager_id = ts.manager_id
LEFT JOIN peer_collab pc ON eb.employee_id = pc.employee_id
LEFT JOIN eval_cat_latest ecl ON eb.employee_id = ecl.employee_id
ORDER BY eb.employee_id
"""

RELATIONSHIP_SQL = f"""
WITH pairs AS (
    SELECT e.employee_id, e.manager_id, e.dept_id, e.hire_date, e.birth_date
    FROM hr.employees e
    WHERE e.status = 'active' AND e.manager_id IS NOT NULL
),
mgr_info AS (
    SELECT employee_id, hire_date AS mgr_hire, birth_date AS mgr_birth FROM hr.employees
),
note_numbered2 AS (
    SELECT oa.employee_id, oa.manager_id, oa.sentiment_score::float8 AS sentiment_score,
           ROW_NUMBER() OVER (PARTITION BY oa.employee_id, oa.manager_id ORDER BY n.note_date) AS rn
    FROM hr.oneonone_analysis oa
    JOIN hr.one_on_one_notes n ON oa.note_id = n.note_id
),
note_agg AS (
    SELECT employee_id, manager_id, COUNT(*) AS note_cnt,
           AVG(sentiment_score) AS avg_sent, REGR_SLOPE(sentiment_score, rn::float8) AS sent_trend
    FROM note_numbered2 GROUP BY employee_id, manager_id
),
self_avg AS (
    SELECT employee_id, AVG(self_score)::float8 AS avg_self FROM hr.evaluations GROUP BY employee_id
),
eval_numbered_r AS (
    SELECT ev.employee_id, ev.evaluator_id, ev.score::float8 AS score, sa.avg_self,
           ROW_NUMBER() OVER (PARTITION BY ev.employee_id, ev.evaluator_id ORDER BY ev.period) AS rn
    FROM hr.evaluations ev
    LEFT JOIN self_avg sa ON sa.employee_id = ev.employee_id
    WHERE ev.evaluator_id IS NOT NULL
),
eval_agg AS (
    SELECT employee_id, evaluator_id,
           AVG(score) AS avg_eval,
           AVG(score - avg_self) AS avg_gap,
           REGR_SLOPE(score, rn::float8) AS eval_trend
    FROM eval_numbered_r GROUP BY employee_id, evaluator_id
),
peer_sub AS (
    SELECT employee_id, AVG(leadership_score)::float8 AS sub_lead, AVG(communication_score)::float8 AS sub_comm
    FROM hr.peer_feedback WHERE reviewer_relation = 'subordinate'
    GROUP BY employee_id
),
span AS (
    SELECT manager_id, COUNT(*) AS span
    FROM hr.employees WHERE status = 'active' AND manager_id IS NOT NULL
    GROUP BY manager_id
)
SELECT
    p.manager_id AS "MANAGER_ID",
    p.employee_id AS "EMPLOYEE_ID",
    COALESCE(na.note_cnt, 0)::float8 / GREATEST({dm('p.hire_date')}, 1) AS "ONEONONE_FREQ",
    COALESCE(na.avg_sent, 0.0) AS "ONEONONE_SENTIMENT_AVG",
    COALESCE(na.sent_trend, 0.0) AS "ONEONONE_SENTIMENT_TREND",
    COALESCE(ea.avg_eval, 3.0) / 5.0 AS "EVAL_COMMENT_SENTIMENT",
    COALESCE(ea.eval_trend, 0.0) AS "EVAL_SCORE_TREND",
    COALESCE(ea.avg_gap, 0.0) AS "EVAL_GAP",
    {dm('GREATEST(p.hire_date, COALESCE(mi.mgr_hire, p.hire_date))')} AS "PAIR_TENURE_MONTHS",
    COALESCE(sp.span, 1) AS "SPAN_OF_CONTROL",
    ABS(EXTRACT(YEAR FROM COALESCE(mi.mgr_birth, p.birth_date))::int - EXTRACT(YEAR FROM p.birth_date)::int) AS "AGE_DIFF",
    COALESCE(ps.sub_lead, 3.0) / 5.0 AS "SUBORDINATE_LEADERSHIP_SCORE",
    COALESCE(ps.sub_comm, 3.0) / 5.0 AS "SUBORDINATE_COMMUNICATION_SCORE"
FROM pairs p
LEFT JOIN mgr_info mi ON p.manager_id = mi.employee_id
LEFT JOIN note_agg na ON p.employee_id = na.employee_id AND p.manager_id = na.manager_id
LEFT JOIN eval_agg ea ON p.employee_id = ea.employee_id AND p.manager_id = ea.evaluator_id
LEFT JOIN peer_sub ps ON p.manager_id = ps.employee_id
LEFT JOIN span sp ON p.manager_id = sp.manager_id
ORDER BY p.employee_id
"""

# Pieces for TRANSFER_FIT_FEATURES (employees x 50 vacant positions), joined in pandas.
TF_EMP_SQL = f"""
WITH emp_skills AS (
    SELECT employee_id, COUNT(DISTINCT skill_id) AS skill_cnt FROM hr.employee_skills GROUP BY employee_id
),
career AS (
    SELECT employee_id, COUNT(*) AS transfer_cnt, AVG(performance_after)::float8 AS avg_perf_after
    FROM hr.career_history WHERE transfer_type != 'hire' GROUP BY employee_id
),
eval_numbered_tf AS (
    SELECT employee_id, score::float8 AS score, ROW_NUMBER() OVER (PARTITION BY employee_id ORDER BY period) AS rn
    FROM hr.evaluations
),
eval_trend AS (
    SELECT employee_id, REGR_SLOPE(score, rn::float8) AS trend FROM eval_numbered_tf GROUP BY employee_id
),
sent_numbered_tf AS (
    SELECT oa.employee_id, oa.sentiment_score::float8 AS s,
           ROW_NUMBER() OVER (PARTITION BY oa.employee_id ORDER BY n.note_date) AS rn
    FROM hr.oneonone_analysis oa JOIN hr.one_on_one_notes n ON oa.note_id = n.note_id
),
sent_trend AS (
    SELECT employee_id, REGR_SLOPE(s, rn::float8) AS trend FROM sent_numbered_tf GROUP BY employee_id
)
SELECT e.employee_id, e.dept_id, p.grade AS current_grade,
       EXTRACT(YEAR FROM {ASOF})::int - EXTRACT(YEAR FROM e.birth_date)::int AS age,
       COALESCE(esk.skill_cnt, 0) AS skill_cnt,
       COALESCE(c.transfer_cnt, 0) AS transfer_cnt,
       COALESCE(c.avg_perf_after, 3.0) AS avg_perf_after,
       COALESCE(et.trend, 0.0) AS eval_trend,
       COALESCE(st.trend, 0.0) AS sent_trend
FROM hr.employees e
LEFT JOIN hr.positions p ON e.position_id = p.position_id
LEFT JOIN emp_skills esk ON e.employee_id = esk.employee_id
LEFT JOIN career c ON e.employee_id = c.employee_id
LEFT JOIN eval_trend et ON e.employee_id = et.employee_id
LEFT JOIN sent_trend st ON e.employee_id = st.employee_id
WHERE e.status = 'active'
ORDER BY e.employee_id
"""
DEPT_CULTURE_SQL = """
SELECT d.dept_id, COALESCE(ds.avg_sent, 0)::float8 AS avg_sentiment
FROM hr.departments d
LEFT JOIN (
    SELECT e.dept_id, AVG(oa.sentiment_score) AS avg_sent
    FROM hr.oneonone_analysis oa JOIN hr.employees e ON oa.employee_id = e.employee_id
    GROUP BY e.dept_id
) ds ON d.dept_id = ds.dept_id
"""
DEPT_SKILLS_SQL = """
SELECT e.dept_id, COUNT(DISTINCT es.skill_id) AS dept_skill_cnt
FROM hr.employee_skills es JOIN hr.employees e ON es.employee_id = e.employee_id
GROUP BY e.dept_id
"""
DEPT_TENURE_SQL = f"""
SELECT dept_id, AVG({dm('hire_date')})::float8 AS avg_tenure
FROM hr.employees WHERE status = 'active' GROUP BY dept_id
"""
VACANT_SQL = """
SELECT position_id, dept_id, grade FROM hr.positions WHERE is_vacant = TRUE ORDER BY position_id LIMIT 50
"""
SENTIMENT_EVIDENCE_SQL = """
WITH emp_sentiment AS (
    SELECT employee_id, AVG(sentiment_score)::float8 AS current_score, COUNT(*) AS note_count
    FROM hr.oneonone_analysis GROUP BY employee_id HAVING COUNT(*) >= 3
),
sent_numbered AS (
    SELECT oa.employee_id, oa.sentiment_score::float8 AS s,
           ROW_NUMBER() OVER (PARTITION BY oa.employee_id ORDER BY n.note_date) AS rn
    FROM hr.oneonone_analysis oa JOIN hr.one_on_one_notes n ON oa.note_id = n.note_id
),
sent_trend AS (
    SELECT employee_id, REGR_SLOPE(s, rn::float8) AS trend FROM sent_numbered GROUP BY employee_id
),
dept_avg AS (
    SELECT e.dept_id, AVG(oa.sentiment_score)::float8 AS dept_avg
    FROM hr.oneonone_analysis oa JOIN hr.employees e ON oa.employee_id = e.employee_id
    GROUP BY e.dept_id
)
SELECT es.employee_id, es.current_score, COALESCE(st.trend, 0) AS trend, COALESCE(da.dept_avg, 0) AS dept_avg
FROM emp_sentiment es
LEFT JOIN sent_trend st ON es.employee_id = st.employee_id
LEFT JOIN hr.employees emp ON es.employee_id = emp.employee_id
LEFT JOIN dept_avg da ON emp.dept_id = da.dept_id
WHERE ABS(es.current_score) > 0.1
ORDER BY es.employee_id
"""


def fetch_df(cur, sql):
    cur.execute(sql)
    cols = [d[0] for d in cur.description]
    return pd.DataFrame(cur.fetchall(), columns=cols)


def num(df, cols):
    for c in cols:
        df[c] = pd.to_numeric(df[c]).astype(float)
    return df


# ---------------------------------------------------------------- evidence text (sample)
def fmt_val(feature, value):
    if feature in ("SENTIMENT_AVG", "SENTIMENT_TREND", "EVAL_TREND", "SELF_EVAL_GAP", "ONEONONE_SENTIMENT_AVG",
                   "ONEONONE_SENTIMENT_TREND", "EVAL_SCORE_TREND", "EVAL_GAP", "ONEONONE_FREQ",
                   "EVAL_COMMENT_SENTIMENT", "SUBORDINATE_LEADERSHIP_SCORE", "SUBORDINATE_COMMUNICATION_SCORE"):
        return f"{value:.2f}"
    if feature in ("AVG_EVAL_SCORE", "PEER_COLLAB_SCORE"):
        return f"{value:.1f}"
    return f"{value:.0f}"


def attrition_summary(score, label, factors):
    up = [f for f in factors if f["shap"] > 0][:2]
    down = [f for f in factors if f["shap"] < 0][:1]
    label_ja = {"high": "高", "medium": "中", "low": "低"}[label]
    parts = [f"【サンプル】離職リスクは {score * 100:.1f}%（{label_ja}）と推定されました。"]
    if up:
        names = "、".join(f"「{LABELS.get(f['feature'], f['feature'])}」（{fmt_val(f['feature'], f['value'])}）" for f in up)
        parts.append(f"リスクを押し上げている主な要因は {names} です。")
    if down:
        f = down[0]
        parts.append(f"一方で「{LABELS.get(f['feature'], f['feature'])}」（{fmt_val(f['feature'], f['value'])}）はリスクを下げる方向に働いています。")
    return "".join(parts)


def relationship_summary(score, label, factors):
    top = factors[:2]
    names = "、".join(f"「{LABELS.get(f['feature'], f['feature'])}」" for f in top)
    direction = "高めている" if top and top[0]["shap"] > 0 else "下げている"
    advice = {"良好": "今の関わり方を続けると良さそうです。", "普通": "1on1 の頻度と内容を見直す余地があります。",
              "要改善": "1on1 の頻度を上げ、評価の伝え方を確認することをおすすめします。"}[label]
    return f"【サンプル】上司と部下の関係性スコアは {score:.2f}（{label}）です。主に {names} がスコアを{direction}要因です。{advice}"


def sentiment_summary(score, trend, gap):
    trend_ja = {"improving": "改善", "declining": "悪化", "stable": "横ばい"}[trend]
    side = "高い" if gap >= 0 else "低い"
    tone = "前向きな発言が多い" if score > 0.2 else ("慎重な発言が目立つ" if score < 0 else "おおむね落ち着いている")
    return (f"【サンプル】1on1 の感情スコアの平均は {score:.2f} で、部門平均より {abs(gap):.2f} {side}水準です。"
            f"直近の推移は{trend_ja}傾向で、{tone}状態と読み取れます。")


def main():
    t_all = time.time()
    conn = psycopg2.connect(**CONN)
    conn.autocommit = True
    cur = conn.cursor()

    # ------------------------------------------------------------ features
    t0 = time.time()
    att = num(fetch_df(cur, ATTRITION_SQL), ATTRITION_NUM_COLS)
    rel = num(fetch_df(cur, RELATIONSHIP_SQL), REL_FEATURES_COLS)
    print(f"features: attrition {len(att):,}, relationship {len(rel):,} ({time.time() - t0:.1f}s)")

    emp = fetch_df(cur, TF_EMP_SQL)
    emp = num(emp, ["age", "skill_cnt", "transfer_cnt", "avg_perf_after", "eval_trend", "sent_trend"])
    culture = num(fetch_df(cur, DEPT_CULTURE_SQL), ["avg_sentiment"]).set_index("dept_id")["avg_sentiment"]
    dskills = num(fetch_df(cur, DEPT_SKILLS_SQL), ["dept_skill_cnt"]).set_index("dept_id")["dept_skill_cnt"]
    dtenure = num(fetch_df(cur, DEPT_TENURE_SQL), ["avg_tenure"]).set_index("dept_id")["avg_tenure"]
    vacant = fetch_df(cur, VACANT_SQL)
    tf = emp.merge(vacant.rename(columns={"dept_id": "target_dept_id", "grade": "target_grade"}), how="cross")
    tf = tf[tf["dept_id"] != tf["target_dept_id"]].copy()
    d_cnt = tf["target_dept_id"].map(dskills)
    tf["SKILL_MATCH_RATE"] = np.minimum(tf["skill_cnt"] / np.maximum(d_cnt.fillna(1), 1), 1.0)
    tf["SKILL_GAP_COUNT"] = np.maximum(d_cnt.fillna(0) - tf["skill_cnt"], 0)
    tf["TRANSFER_COUNT"] = tf["transfer_cnt"]
    tf["TARGET_AVG_TENURE"] = tf["target_dept_id"].map(dtenure).fillna(24)
    tf["MGR_RELATIONSHIP_SCORE"] = tf["avg_perf_after"]
    tf["EVAL_TREND"] = tf["eval_trend"]
    tf["CULTURE_SIMILARITY"] = 1.0 - (tf["dept_id"].map(culture).fillna(0) - tf["target_dept_id"].map(culture).fillna(0)).abs()
    cur_g, tgt_g = tf["current_grade"].fillna(""), tf["target_grade"].fillna("")
    tf["GRADE_DIFF"] = [abs(ord(a[0]) - ord(b[0])) if a and b else 0 for a, b in zip(cur_g, tgt_g)]
    tf["AGE"] = tf["age"]
    tf["SENTIMENT_TREND"] = tf["sent_trend"]
    tf = tf.rename(columns={"employee_id": "EMPLOYEE_ID", "position_id": "TARGET_POSITION_ID"}).reset_index(drop=True)
    print(f"features: transfer_fit {len(tf):,} (employees x {len(vacant)} vacant positions)")

    # ------------------------------------------------------------ synthetic labels (same formulas as ml_pipeline_v3.py)
    a = att
    att_label = (
        0.3 - a.AVG_EVAL_SCORE * 0.12 + a.RISK_SIGNAL_COUNT * 0.15 - a.SENTIMENT_AVG * 0.2
        + a.MONTHS_SINCE_PROMOTION * 0.003 + a.PREVIOUS_COMPANY_COUNT * 0.08 - a.PEER_COLLAB_SCORE * 0.05
        - a.TENURE_MONTHS * 0.002 + a.COMMUTE_TIME_MINUTES * 0.002 + a.SELF_EVAL_GAP * 0.1
        - a.EVAL_CATEGORY_LATEST * 0.1 + rng.normal(0, 0.15, len(a))
    ) > 0
    y_att = att_label.astype(int)
    r = rel
    y_rel = np.clip(
        r.ONEONONE_SENTIMENT_AVG * 0.25 + r.EVAL_COMMENT_SENTIMENT * 0.15 + r.ONEONONE_FREQ * 0.1
        + r.SUBORDINATE_LEADERSHIP_SCORE * 0.2 + r.SUBORDINATE_COMMUNICATION_SCORE * 0.15 - r.EVAL_GAP.abs() * 0.08
        + r.ONEONONE_SENTIMENT_TREND * 0.05 - r.AGE_DIFF.abs() * 0.002 + rng.normal(0, 0.08, len(r)), 0, 1)
    tf_train = tf.sample(n=min(50000, len(tf)), random_state=SEED)
    t = tf_train
    y_tf = np.clip(
        t.SKILL_MATCH_RATE * 0.25 + t.MGR_RELATIONSHIP_SCORE / 5.0 * 0.15 + t.EVAL_TREND * 0.1
        + t.CULTURE_SIMILARITY * 0.2 - t.SKILL_GAP_COUNT * 0.02 - t.GRADE_DIFF * 0.05
        + t.TRANSFER_COUNT * 0.03 + t.SENTIMENT_TREND * 0.05 + rng.normal(0, 0.08, len(t)), 0, 1)
    print(f"labels: attrition positive rate {y_att.mean():.3f}")

    # ------------------------------------------------------------ training (same grids as ml_pipeline_v3.py)
    from lightgbm import LGBMRegressor
    from sklearn.model_selection import GridSearchCV
    from xgboost import XGBClassifier, XGBRegressor

    t0 = time.time()
    X_att = att[ATTRITION_NUM_COLS].astype(float)
    grid_att = GridSearchCV(
        XGBClassifier(random_state=42, eval_metric="logloss", tree_method="hist"),
        {"n_estimators": [200, 400], "max_depth": [3, 5], "learning_rate": [0.03, 0.1],
         "min_child_weight": [3, 6], "subsample": [0.7, 0.9]},
        cv=5, scoring="roc_auc", n_jobs=-1)
    grid_att.fit(X_att, y_att)
    att_model = grid_att.best_estimator_
    print(f"ATTRITION_MODEL: CV AUC {grid_att.best_score_:.4f} {grid_att.best_params_} ({time.time() - t0:.0f}s)")

    t0 = time.time()
    X_rel = rel[REL_FEATURES_COLS].astype(float)
    grid_rel = GridSearchCV(
        LGBMRegressor(random_state=42, verbose=-1),
        {"n_estimators": [200, 400], "max_depth": [3, 5], "learning_rate": [0.03, 0.1],
         "num_leaves": [31, 56], "min_child_samples": [20, 50]},
        cv=5, scoring="neg_root_mean_squared_error", n_jobs=-1)
    grid_rel.fit(X_rel, y_rel)
    rel_model = grid_rel.best_estimator_
    print(f"RELATIONSHIP_MODEL: CV RMSE {-grid_rel.best_score_:.4f} {grid_rel.best_params_} ({time.time() - t0:.0f}s)")

    t0 = time.time()
    tf_model = XGBRegressor(n_estimators=200, max_depth=5, learning_rate=0.1, subsample=0.8,
                            colsample_bytree=0.8, random_state=42, tree_method="hist")
    tf_model.fit(tf_train[TF_FEATURES_COLS].astype(float), y_tf)
    print(f"TRANSFER_FIT_MODEL trained ({time.time() - t0:.0f}s)")

    # ------------------------------------------------------------ inference
    risk = att_model.predict_proba(X_att)[:, 1]
    pred = pd.DataFrame({
        "id": np.arange(1, len(att) + 1), "employee_id": att.EMPLOYEE_ID.astype(int),
        "risk_score": risk.astype(float),
    })
    pred["risk_label"] = np.where(risk >= 0.7, "high", np.where(risk >= 0.4, "medium", "low"))
    rel_pred = rel_model.predict(X_rel)
    rres = pd.DataFrame({
        "id": np.arange(1, len(rel) + 1), "manager_id": rel.MANAGER_ID.astype(int),
        "employee_id": rel.EMPLOYEE_ID.astype(int), "relationship_score": np.clip(rel_pred, 0, 1),
    })
    rres["composite_label"] = np.select([rel_pred >= 0.7, rel_pred >= 0.5, rel_pred >= 0.3], [3, 2, 1], 0)
    tf["FIT_SCORE"] = np.clip(tf_model.predict(tf[TF_FEATURES_COLS].astype(float)), 0, 1)
    top5 = (tf.sort_values(["EMPLOYEE_ID", "FIT_SCORE", "TARGET_POSITION_ID"], ascending=[True, False, True])
              .groupby("EMPLOYEE_ID").head(5).reset_index(drop=True))
    print(f"risk labels: {pred.risk_label.value_counts().to_dict()}")

    # ------------------------------------------------------------ SHAP (TreeSHAP built into the boosters)
    import xgboost as xgb
    t0 = time.time()
    contrib = att_model.get_booster().predict(xgb.DMatrix(X_att, feature_names=ATTRITION_NUM_COLS), pred_contribs=True)[:, :-1]
    shap_rows = []
    for i in range(len(att)):
        pid = int(pred.id.iat[i])
        for j, f in enumerate(ATTRITION_NUM_COLS):
            shap_rows.append((pid, "attrition", f, float(contrib[i, j]), float(X_att.iat[i, j])))
    sample_idx = np.sort(rng.choice(len(rel), size=min(2000, len(rel)), replace=False))
    Xs = X_rel.iloc[sample_idx]
    rcontrib = rel_model.predict(Xs, pred_contrib=True)[:, :-1]
    rel_shap_ids = []
    for k, i in enumerate(sample_idx):
        pid = int(rres.id.iat[i])
        rel_shap_ids.append(i)
        for j, f in enumerate(REL_FEATURES_COLS):
            shap_rows.append((pid, "relationship", f, float(rcontrib[k, j]), float(Xs.iat[k, j])))
    print(f"SHAP rows: {len(shap_rows):,} ({time.time() - t0:.0f}s)")

    # ------------------------------------------------------------ evidence (Cortex text replaced by templates)
    evidence = []
    for i in range(len(att)):
        score = float(pred.risk_score.iat[i])
        if score < 0.4:
            continue
        order = np.argsort(-np.abs(contrib[i]))[:5]
        factors = [{"feature": ATTRITION_NUM_COLS[j], "shap": round(float(contrib[i, j]), 4),
                    "value": round(float(X_att.iat[i, j]), 2)} for j in order]
        label = pred.risk_label.iat[i]
        doc = {"score": round(score, 4), "risk_label": label, "shap_factors": factors,
               "ai_summary": attrition_summary(score, label, factors)}
        evidence.append((int(pred.employee_id.iat[i]), "attrition", int(pred.id.iat[i]),
                         json.dumps(doc, ensure_ascii=False), GENERATED_AT))
    for k, i in enumerate(sample_idx):
        score = float(rres.relationship_score.iat[i])
        if not (score < 0.3 or score >= 0.6):
            continue
        order = np.argsort(-np.abs(rcontrib[k]))[:5]
        factors = [{"feature": REL_FEATURES_COLS[j], "shap": round(float(rcontrib[k, j]), 4),
                    "value": round(float(Xs.iat[k, j]), 2)} for j in order]
        label = "良好" if score >= 0.7 else ("普通" if score >= 0.4 else "要改善")
        doc = {"score": round(score, 4), "manager_id": int(rres.manager_id.iat[i]), "label": label,
               "shap_factors": factors, "ai_summary": relationship_summary(score, label, factors)}
        evidence.append((int(rres.employee_id.iat[i]), "relationship", int(rres.id.iat[i]),
                         json.dumps(doc, ensure_ascii=False), GENERATED_AT))
    sent = fetch_df(cur, SENTIMENT_EVIDENCE_SQL)
    for row in sent.itertuples(index=False):
        cs, tr, da = float(row.current_score), float(row.trend), float(row.dept_avg)
        trend = "improving" if tr > 0.01 else ("declining" if tr < -0.01 else "stable")
        doc = {"current_score": round(cs, 3), "trend": trend, "trend_slope": round(tr, 4),
               "dept_comparison": {"dept_avg": round(da, 3), "gap": round(cs - da, 3)},
               "ai_summary": sentiment_summary(cs, trend, cs - da)}
        evidence.append((int(row.employee_id), "sentiment", None, json.dumps(doc, ensure_ascii=False), GENERATED_AT))
    tf_ev = tf[tf.FIT_SCORE >= 0.6].head(5000)
    for row in tf_ev.itertuples(index=False):
        doc = {"fit_score": round(float(row.FIT_SCORE), 4), "target_position_id": int(row.TARGET_POSITION_ID)}
        evidence.append((int(row.EMPLOYEE_ID), "transfer_fit", None, json.dumps(doc), GENERATED_AT))

    # ------------------------------------------------------------ similar cases (same similarity as ml_pipeline_v3.py)
    hr_ = att.loc[pred.risk_label.values == "high", ["EMPLOYEE_ID", "AVG_EVAL_SCORE", "SENTIMENT_AVG",
                                                      "MONTHS_SINCE_PROMOTION", "RISK_SIGNAL_COUNT"]].reset_index(drop=True)
    similar = []
    ids = hr_.EMPLOYEE_ID.to_numpy()
    ev_, se_, mo_, rk_ = (hr_[c].to_numpy() for c in ["AVG_EVAL_SCORE", "SENTIMENT_AVG", "MONTHS_SINCE_PROMOTION", "RISK_SIGNAL_COUNT"])
    for i in range(len(hr_)):
        mask = ids > ids[i]
        if not mask.any():
            continue
        part = np.abs(ev_[i] - ev_[mask]) / 5.0 * 0.3 + np.abs(se_[i] - se_[mask]) / 2.0 * 0.3
        simv = 1.0 - (part + np.abs(mo_[i] - mo_[mask]) / 120.0 * 0.2 + np.abs(rk_[i] - rk_[mask]) / 10.0 * 0.2)
        cand = np.argsort(part, kind="stable")[:2]
        for c in cand:
            if simv[c] > 0.7:
                outcome = "left" if rng.randint(0, 3) == 0 else "stayed"
                similar.append(("attrition", int(ids[i]), int(ids[mask][c]), round(float(simv[c]), 4), outcome,
                                json.dumps(["high_risk", "similar_profile"]), GENERATED_AT))

    # ------------------------------------------------------------ write hr_lake (same columns as sync_ml_to_pg_lake.py)
    t0 = time.time()
    cur.execute("DROP SCHEMA IF EXISTS hr_lake CASCADE")
    cur.execute("CREATE SCHEMA hr_lake")
    cur.execute("""CREATE TABLE hr_lake.prediction_results (id BIGINT, employee_id BIGINT, run_date DATE,
                   risk_score DOUBLE PRECISION, risk_label TEXT, model_version TEXT)""")
    cur.execute("""CREATE TABLE hr_lake.relationship_results (id BIGINT, manager_id BIGINT, employee_id BIGINT,
                   relationship_score DOUBLE PRECISION, composite_label BIGINT, model_version TEXT)""")
    cur.execute("""CREATE TABLE hr_lake.shap_results (prediction_id BIGINT, model_type TEXT, feature_name TEXT,
                   shap_value DOUBLE PRECISION, feature_value DOUBLE PRECISION)""")
    cur.execute("""CREATE TABLE hr_lake.evidence_store (employee_id BIGINT, score_type TEXT, prediction_id BIGINT,
                   evidence_json TEXT, generated_at TIMESTAMP)""")
    cur.execute("""CREATE TABLE hr_lake.similar_cases (score_type TEXT, source_employee_id BIGINT, similar_employee_id BIGINT,
                   similarity_score DOUBLE PRECISION, outcome TEXT, common_factors TEXT, computed_at TIMESTAMP)""")
    cur.execute("""CREATE TABLE hr_lake.transfer_fit_results (id BIGINT, employee_id BIGINT, target_position_id BIGINT,
                   fit_score DOUBLE PRECISION, model_version TEXT)""")
    B = 5000

    def put(sql, rows):
        for k in range(0, len(rows), B):
            execute_values(cur, sql, rows[k:k + B], page_size=B)

    put("INSERT INTO hr_lake.prediction_results VALUES %s",
        [(int(p.id), int(p.employee_id), AS_OF, float(p.risk_score), p.risk_label, VERSION) for p in pred.itertuples()])
    put("INSERT INTO hr_lake.relationship_results VALUES %s",
        [(int(x.id), int(x.manager_id), int(x.employee_id), float(x.relationship_score), int(x.composite_label), VERSION)
         for x in rres.itertuples()])
    put("INSERT INTO hr_lake.shap_results VALUES %s", shap_rows)
    put("INSERT INTO hr_lake.evidence_store VALUES %s", evidence)
    put("INSERT INTO hr_lake.similar_cases VALUES %s", similar)
    put("INSERT INTO hr_lake.transfer_fit_results VALUES %s",
        [(k + 1, int(x.EMPLOYEE_ID), int(x.TARGET_POSITION_ID), float(x.FIT_SCORE), VERSION)
         for k, x in enumerate(top5.itertuples())])
    # Iceberg tables in pg_lake have no indexes; these only make the browser queries fast.
    for stmt in [
        "CREATE INDEX ON hr_lake.prediction_results (employee_id)",
        "CREATE INDEX ON hr_lake.prediction_results (id)",
        "CREATE INDEX ON hr_lake.relationship_results (employee_id)",
        "CREATE INDEX ON hr_lake.relationship_results (id)",
        "CREATE INDEX ON hr_lake.shap_results (prediction_id, model_type)",
        "CREATE INDEX ON hr_lake.evidence_store (employee_id, score_type)",
        "CREATE INDEX ON hr_lake.similar_cases (source_employee_id)",
        "CREATE INDEX ON hr_lake.transfer_fit_results (employee_id)",
    ]:
        cur.execute(stmt)
    cur.execute("ANALYZE")
    print(f"hr_lake written ({time.time() - t0:.0f}s)")
    for tbl in ["prediction_results", "relationship_results", "shap_results", "evidence_store",
                "similar_cases", "transfer_fit_results"]:
        cur.execute(f"SELECT COUNT(*) FROM hr_lake.{tbl}")
        print(f"  hr_lake.{tbl}: {cur.fetchone()[0]:,}")
    cur.execute("SELECT score_type, COUNT(*) FROM hr_lake.evidence_store GROUP BY 1 ORDER BY 1")
    print("  evidence:", dict(cur.fetchall()))
    cur.close()
    conn.close()
    print(f"done ({time.time() - t_all:.0f}s)")


if __name__ == "__main__":
    main()
