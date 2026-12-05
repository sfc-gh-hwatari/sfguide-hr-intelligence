"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[3635],{42830:(E,e,t)=>{t.d(e,{AS:()=>n,Wy:()=>A,b_:()=>a,px:()=>S});var _=t(16757),r=t(23413);function S(E,e){return null!==e?(0,r.JK)(E,e)?{ok:!0,honbuIds:[e]}:{ok:!1}:{ok:!0,honbuIds:E.deptScope&&E.deptScope.length>0?E.deptScope:null}}async function a(E,e){return!E.deptScope||(await (0,_.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[e,E.deptScope])).length>0}async function n(E,e){return!E.deptScope||(await (0,_.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[e,E.deptScope])).length>0}async function A(E,e){return!E.deptScope||(await (0,_.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[e,E.deptScope])).length>0}},80814:(E,e,t)=>{t.d(e,{I:()=>_});async function _(){return"pg_lake"}},83635:(E,e,t)=>{t.r(e),t.d(e,{GET:()=>i});var _=t(35945),r=t(16757),S=t(91829),a=t(80814),n=t(42830),A=t(23413);async function R(E){let e=await (0,S.P)(`
    SELECT RISK_SCORE, RISK_LABEL, MODEL_VERSION, RUN_DATE
    FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS WHERE EMPLOYEE_ID = ?
  `,[E]),t=await (0,S.P)(`
    SELECT s.FEATURE_NAME, s.SHAP_VALUE, s.FEATURE_VALUE
    FROM HR_ANALYTICS.PUBLIC.SHAP_RESULTS s
    JOIN HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr ON s.PREDICTION_ID = pr.ID
    WHERE pr.EMPLOYEE_ID = ? AND s.MODEL_TYPE = 'attrition'
    ORDER BY ABS(s.SHAP_VALUE) DESC LIMIT 10
  `,[E]),_=await (0,S.P)(`
    SELECT EVIDENCE_JSON::STRING AS EVIDENCE_JSON
    FROM HR_ANALYTICS.PUBLIC.EVIDENCE_STORE
    WHERE EMPLOYEE_ID = ? AND SCORE_TYPE = 'attrition'
    ORDER BY GENERATED_AT DESC LIMIT 1
  `,[E]),r=[];return 0===t.length&&(r=await (0,S.P)(`
      SELECT f.key AS FEATURE_NAME, f.value::FLOAT AS FEATURE_VALUE
      FROM HR_ANALYTICS.PUBLIC.ATTRITION_FEATURES,
        LATERAL FLATTEN(input => OBJECT_CONSTRUCT(
          'TENURE_MONTHS', TENURE_MONTHS, 'AVG_EVAL_SCORE', AVG_EVAL_SCORE,
          'EVAL_TREND', EVAL_TREND, 'SENTIMENT_AVG', SENTIMENT_AVG,
          'SENTIMENT_TREND', SENTIMENT_TREND, 'MONTHS_SINCE_PROMOTION', MONTHS_SINCE_PROMOTION,
          'CAREER_CHANGE_COUNT', CAREER_CHANGE_COUNT, 'RISK_SIGNAL_COUNT', RISK_SIGNAL_COUNT,
          'SELF_EVAL_GAP', SELF_EVAL_GAP, 'PEER_COLLAB_SCORE', PEER_COLLAB_SCORE
        )) f
      WHERE EMPLOYEE_ID = ?
    `,[E])),{prediction:e[0]||null,shapValues:t,evidence:_,featureSummary:r}}async function N(E){let e=await (0,r.E)(`
    SELECT risk_score AS "RISK_SCORE", risk_label AS "RISK_LABEL",
      model_version AS "MODEL_VERSION", run_date AS "RUN_DATE"
    FROM hr_lake.prediction_results WHERE employee_id = $1
  `,[E]),t=await (0,r.E)(`
    SELECT s.feature_name AS "FEATURE_NAME", s.shap_value AS "SHAP_VALUE",
      s.feature_value AS "FEATURE_VALUE"
    FROM hr_lake.shap_results s
    JOIN hr_lake.prediction_results pr ON s.prediction_id = pr.id
    WHERE pr.employee_id = $1 AND s.model_type = 'attrition'
    ORDER BY ABS(s.shap_value) DESC LIMIT 10
  `,[E]),_=await (0,r.E)(`
    SELECT evidence_json AS "EVIDENCE_JSON"
    FROM hr_lake.evidence_store
    WHERE employee_id = $1 AND score_type = 'attrition'
    ORDER BY generated_at DESC LIMIT 1
  `,[E]);return{prediction:e[0]||null,shapValues:t,evidence:_,featureSummary:[]}}async function i(E,{params:e}){let t=await (0,A.Ht)();if(!t)return _.R.json({error:"認証が必要です"},{status:401});try{let{id:E}=await e,r=Number(E);if(!await (0,n.AS)(t,r))return _.R.json({error:"アクセス権限がありません"},{status:403});let S=await (0,a.I)(),A=performance.now(),{prediction:i,shapValues:T,evidence:O,featureSummary:d}="pg_lake"===S?await N(r):await R(r),p=Math.round(performance.now()-A);return _.R.json({prediction:i,shapValues:T,evidence:O[0]?.EVIDENCE_JSON?JSON.parse(O[0].EVIDENCE_JSON):null,featureSummary:d,_meta:{dataPath:S,ms:p}})}catch(E){return console.error("Attrition detail error:",E),_.R.json({error:"Failed to fetch attrition detail"},{status:500})}}}}]);