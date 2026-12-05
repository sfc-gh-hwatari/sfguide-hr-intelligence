"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[7206],{42830:(e,t,E)=>{E.d(t,{AS:()=>d,Wy:()=>p,b_:()=>n,px:()=>_});var r=E(16757),i=E(23413);function _(e,t){return null!==t?(0,i.JK)(e,t)?{ok:!0,honbuIds:[t]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function n(e,t){return!e.deptScope||(await (0,r.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function d(e,t){return!e.deptScope||(await (0,r.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function p(e,t){return!e.deptScope||(await (0,r.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}},57206:(e,t,E)=>{E.r(t),E.d(t,{POST:()=>s});var r=E(35945),i=E(16757),_=E(91829),n=E(80814),d=E(42830),p=E(23413);async function a(e,t){if("pg_lake"===t){let[t,E,r]=await Promise.all([(0,i.E)(`
        SELECT e.last_name || e.first_name AS "NAME",
          d.dept_name AS "DEPT_NAME", p.grade AS "GRADE",
          ROUND(EXTRACT(EPOCH FROM AGE(CURRENT_DATE, e.hire_date)) / (365.25 * 86400), 1)::float AS "TENURE_YEARS"
        FROM hr.employees e
        JOIN hr.departments d ON e.dept_id = d.dept_id
        JOIN hr.positions p ON e.position_id = p.position_id
        WHERE e.employee_id = $1
      `,[e]),(0,i.E)(`
        SELECT s.feature_name AS "FEATURE_NAME", s.shap_value AS "SHAP_VALUE",
          s.feature_value AS "FEATURE_VALUE"
        FROM hr_lake.shap_results s
        JOIN hr_lake.prediction_results pr ON s.prediction_id = pr.id
        WHERE pr.employee_id = $1 AND s.model_type = 'attrition'
        ORDER BY s.shap_value DESC LIMIT 5
      `,[e]),(0,i.E)(`
        SELECT risk_score AS "RISK_SCORE", risk_label AS "RISK_LABEL"
        FROM hr_lake.prediction_results WHERE employee_id = $1
      `,[e])]);return{emp:t[0],shapData:E,risk:r[0]}}let[E,r,n]=await Promise.all([(0,i.E)(`
      SELECT e.last_name || e.first_name AS "NAME",
        d.dept_name AS "DEPT_NAME", p.grade AS "GRADE",
        ROUND(EXTRACT(EPOCH FROM AGE(CURRENT_DATE, e.hire_date)) / (365.25 * 86400), 1)::float AS "TENURE_YEARS"
      FROM hr.employees e
      JOIN hr.departments d ON e.dept_id = d.dept_id
      JOIN hr.positions p ON e.position_id = p.position_id
      WHERE e.employee_id = $1
    `,[e]),(0,_.P)(`
      SELECT s.FEATURE_NAME, s.SHAP_VALUE, s.FEATURE_VALUE
      FROM HR_ANALYTICS.PUBLIC.SHAP_RESULTS s
      JOIN HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr ON s.PREDICTION_ID = pr.ID
      WHERE pr.EMPLOYEE_ID = ? AND s.MODEL_TYPE = 'attrition'
      ORDER BY s.SHAP_VALUE DESC LIMIT 5
    `,[e]),(0,_.P)(`
      SELECT RISK_SCORE, RISK_LABEL FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS WHERE EMPLOYEE_ID = ?
    `,[e])]);return{emp:E[0],shapData:r,risk:n[0]}}async function s(e){let t=await (0,p.Ht)();if(!t)return r.R.json({error:"認証が必要です"},{status:401});try{let{employeeId:E}=await e.json();if(!E)return r.R.json({error:"employeeId required"},{status:400});if(!await (0,d.AS)(t,Number(E)))return r.R.json({error:"アクセス権限がありません"},{status:403});let i=await (0,n.I)(),{emp:p,shapData:s,risk:o}=await a(Number(E),i),R=s.map(e=>`${e.FEATURE_NAME}(SHAP=${Number(e.SHAP_VALUE).toFixed(3)}, 値=${Number(e.FEATURE_VALUE).toFixed(2)})`).join(", "),A=`あなたは人事コンサルタントです。以下の社員の離職リスク分析結果に基づき、具体的なリテンション施策を3〜5つ提案してください。

社員情報:
- 氏名: ${p?.NAME||"不明"}
- 部署: ${p?.DEPT_NAME||"不明"}
- 等級: ${p?.GRADE||"不明"}
- 勤続: ${p?.TENURE_YEARS||"不明"}年
- 離職リスクスコア: ${o?(100*Number(o.RISK_SCORE)).toFixed(1)+"%":"不明"}
- リスクレベル: ${o?.RISK_LABEL||"不明"}

主要リスク要因（SHAP値上位）:
${R||"データなし"}

各施策について以下の形式で回答してください:
1. **施策名**: 具体的な施策の説明（1〜2文）
   - 期待効果: どのリスク要因に対処するか
   - 実施時期: 即時/1ヶ月以内/3ヶ月以内
   - 担当: 直属上司/人事部/経営層`,S=await (0,_.P)(`
      SELECT SNOWFLAKE.CORTEX.COMPLETE('claude-haiku-4-5', ?) AS RESPONSE
    `,[A]);return r.R.json({suggestion:S[0]?.RESPONSE||"施策を生成できませんでした。",employee:p||null,riskScore:o?.RISK_SCORE||null,riskLabel:o?.RISK_LABEL||null,_meta:{dataPath:i}})}catch(e){return console.error("Retention suggestion error:",e),r.R.json({error:"Failed to generate retention suggestion"},{status:500})}}},80814:(e,t,E)=>{E.d(t,{I:()=>r});async function r(){return"pg_lake"}}}]);