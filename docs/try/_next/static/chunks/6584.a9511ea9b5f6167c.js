"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[6584],{42830:(e,E,t)=>{t.d(E,{AS:()=>s,Wy:()=>A,b_:()=>a,px:()=>r});var _=t(16757),i=t(23413);function r(e,E){return null!==E?(0,i.JK)(e,E)?{ok:!0,honbuIds:[E]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function a(e,E){return!e.deptScope||(await (0,_.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[E,e.deptScope])).length>0}async function s(e,E){return!e.deptScope||(await (0,_.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[E,e.deptScope])).length>0}async function A(e,E){return!e.deptScope||(await (0,_.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[E,e.deptScope])).length>0}},66584:(e,E,t)=>{t.r(E),t.d(E,{GET:()=>n,PUT:()=>d});var _=t(35945),i=t(16757),r=t(91829),a=t(80814),s=t(23413),A=t(42830);async function S(e){let E=(e,E,t)=>e.catch(e=>(console.error(`[mlViaSf] ${t} failed:`,e.message),E)),[t,_,i,a,s,A,S,o]=await Promise.all([E((0,r.P)("SELECT RISK_SCORE, RISK_LABEL, MODEL_VERSION FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS WHERE EMPLOYEE_ID = ?",[e]),[],"attrition"),E((0,r.P)(`SELECT rr.RELATIONSHIP_SCORE, rr.COMPOSITE_LABEL, m.LAST_NAME || m.FIRST_NAME AS MANAGER_NAME
      FROM HR_ANALYTICS.PUBLIC.RELATIONSHIP_RESULTS rr
      JOIN HR_ANALYTICS.STAGING.EMPLOYEES m ON rr.MANAGER_ID = m.EMPLOYEE_ID
      WHERE rr.EMPLOYEE_ID = ?`,[e]),[],"relationship"),E((0,r.P)(`SELECT tf.FIT_SCORE, tf.TARGET_POSITION_ID,
      p.TITLE AS TARGET_POSITION_TITLE, d.DEPT_NAME AS TARGET_DEPT_NAME
      FROM HR_ANALYTICS.PUBLIC.TRANSFER_FIT_RESULTS tf
      JOIN HR_ANALYTICS.STAGING.POSITIONS p ON tf.TARGET_POSITION_ID = p.POSITION_ID
      JOIN HR_ANALYTICS.STAGING.DEPARTMENTS d ON p.DEPT_ID = d.DEPT_ID
      WHERE tf.EMPLOYEE_ID = ? ORDER BY tf.FIT_SCORE DESC LIMIT 5`,[e]),[],"transferFit"),E((0,r.P)(`SELECT s.FEATURE_NAME, s.SHAP_VALUE, s.FEATURE_VALUE
      FROM HR_ANALYTICS.PUBLIC.SHAP_RESULTS s
      JOIN HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr ON s.PREDICTION_ID = pr.ID
      WHERE pr.EMPLOYEE_ID = ? AND s.MODEL_TYPE = 'attrition'
      ORDER BY ABS(s.SHAP_VALUE) DESC LIMIT 10`,[e]),[],"shapAttrition"),E((0,r.P)(`SELECT s.FEATURE_NAME, s.SHAP_VALUE, s.FEATURE_VALUE
      FROM HR_ANALYTICS.PUBLIC.SHAP_RESULTS s
      JOIN HR_ANALYTICS.PUBLIC.RELATIONSHIP_RESULTS rr ON s.PREDICTION_ID = rr.ID
      WHERE rr.EMPLOYEE_ID = ? AND s.MODEL_TYPE = 'relationship'
      ORDER BY ABS(s.SHAP_VALUE) DESC LIMIT 10`,[e]),[],"shapRelationship"),E((0,r.P)(`SELECT EVIDENCE_JSON::STRING AS EVIDENCE_JSON
      FROM HR_ANALYTICS.PUBLIC.EVIDENCE_STORE
      WHERE EMPLOYEE_ID = ? AND SCORE_TYPE = 'attrition' LIMIT 1`,[e]),[],"evidenceAttrition"),E((0,r.P)(`SELECT EVIDENCE_JSON::STRING AS EVIDENCE_JSON
      FROM HR_ANALYTICS.PUBLIC.EVIDENCE_STORE
      WHERE EMPLOYEE_ID = ? AND SCORE_TYPE = 'relationship' LIMIT 1`,[e]),[],"evidenceRelationship"),E((0,r.P)(`SELECT sc.SIMILAR_EMPLOYEE_ID, sc.SIMILARITY_SCORE, sc.OUTCOME, sc.COMMON_FACTORS,
      e.LAST_NAME || e.FIRST_NAME AS SIM_NAME, e.EMPLOYEE_CODE AS SIM_CODE
      FROM HR_ANALYTICS.PUBLIC.SIMILAR_CASES sc
      JOIN HR_ANALYTICS.STAGING.EMPLOYEES e ON sc.SIMILAR_EMPLOYEE_ID = e.EMPLOYEE_ID
      WHERE sc.SOURCE_EMPLOYEE_ID = ? AND sc.SCORE_TYPE = 'attrition'
      ORDER BY sc.SIMILARITY_SCORE DESC LIMIT 5`,[e]),[],"similarCases")]);return{attritionPrediction:t,relationship:_,transferFit:i,shapFactors:a,relationshipShap:s,attritionEvidence:A,relationshipEvidence:S,similarCases:o}}async function o(e){let E=(e,E,t)=>e.catch(e=>(console.error(`[mlViaPgLake] ${t} failed:`,e.message),E)),[t,_,r,a,s,A,S,o]=await Promise.all([E((0,i.E)(`SELECT risk_score AS "RISK_SCORE", risk_label AS "RISK_LABEL", model_version AS "MODEL_VERSION"
      FROM hr_lake.prediction_results WHERE employee_id = $1`,[e]),[],"attrition"),E((0,i.E)(`SELECT rr.relationship_score AS "RELATIONSHIP_SCORE", rr.composite_label AS "COMPOSITE_LABEL",
      m.last_name || m.first_name AS "MANAGER_NAME"
      FROM hr_lake.relationship_results rr
      JOIN hr.employees m ON rr.manager_id = m.employee_id
      WHERE rr.employee_id = $1`,[e]),[],"relationship"),E((0,i.E)(`SELECT tf.fit_score AS "FIT_SCORE", tf.target_position_id AS "TARGET_POSITION_ID",
      p.title AS "TARGET_POSITION_TITLE", d.dept_name AS "TARGET_DEPT_NAME"
      FROM hr_lake.transfer_fit_results tf
      JOIN hr.positions p ON tf.target_position_id = p.position_id
      JOIN hr.departments d ON p.dept_id = d.dept_id
      WHERE tf.employee_id = $1 ORDER BY tf.fit_score DESC LIMIT 5`,[e]),[],"transferFit"),E((0,i.E)(`SELECT s.feature_name AS "FEATURE_NAME", s.shap_value AS "SHAP_VALUE", s.feature_value AS "FEATURE_VALUE"
      FROM hr_lake.shap_results s
      JOIN hr_lake.prediction_results pr ON s.prediction_id = pr.id
      WHERE pr.employee_id = $1 AND s.model_type = 'attrition'
      ORDER BY ABS(s.shap_value) DESC LIMIT 10`,[e]),[],"shapAttrition"),E((0,i.E)(`SELECT s.feature_name AS "FEATURE_NAME", s.shap_value AS "SHAP_VALUE", s.feature_value AS "FEATURE_VALUE"
      FROM hr_lake.shap_results s
      JOIN hr_lake.relationship_results rr ON s.prediction_id = rr.id
      WHERE rr.employee_id = $1 AND s.model_type = 'relationship'
      ORDER BY ABS(s.shap_value) DESC LIMIT 10`,[e]),[],"shapRelationship"),E((0,i.E)(`SELECT evidence_json AS "EVIDENCE_JSON"
      FROM hr_lake.evidence_store
      WHERE employee_id = $1 AND score_type = 'attrition' LIMIT 1`,[e]),[],"evidenceAttrition"),E((0,i.E)(`SELECT evidence_json AS "EVIDENCE_JSON"
      FROM hr_lake.evidence_store
      WHERE employee_id = $1 AND score_type = 'relationship' LIMIT 1`,[e]),[],"evidenceRelationship"),E((0,i.E)(`SELECT sc.similar_employee_id AS "SIMILAR_EMPLOYEE_ID", sc.similarity_score AS "SIMILARITY_SCORE",
      sc.outcome AS "OUTCOME", sc.common_factors AS "COMMON_FACTORS",
      e.last_name || e.first_name AS "SIM_NAME", e.employee_code AS "SIM_CODE"
      FROM hr_lake.similar_cases sc
      JOIN hr.employees e ON sc.similar_employee_id = e.employee_id
      WHERE sc.source_employee_id = $1 AND sc.score_type = 'attrition'
      ORDER BY sc.similarity_score DESC LIMIT 5`,[e]),[],"similarCases")]);return{attritionPrediction:t,relationship:_,transferFit:r,shapFactors:a,relationshipShap:s,attritionEvidence:A,relationshipEvidence:S,similarCases:o}}async function n(e,{params:E}){let t=await (0,s.Ht)();if(!t)return _.R.json({error:"認証が必要です"},{status:401});try{let{id:r}=await E,s=Number(r);if(!await (0,A.AS)(t,s))return _.R.json({error:"Employee not found"},{status:404});let n=new URL(e.url).searchParams.get("section"),T=await (0,i.E)(`
      SELECT e.employee_id AS "EMPLOYEE_ID", e.employee_code AS "EMPLOYEE_CODE",
        e.first_name AS "FIRST_NAME", e.last_name AS "LAST_NAME",
        e.email AS "EMAIL", e.phone AS "PHONE",
        e.hire_date AS "HIRE_DATE", e.birth_date AS "BIRTH_DATE",
        e.gender AS "GENDER", e.dept_id AS "DEPT_ID",
        e.position_id AS "POSITION_ID", e.manager_id AS "MANAGER_ID",
        e.status AS "STATUS", e.salary AS "SALARY",
        e.employment_type AS "EMPLOYMENT_TYPE",
        e.commute_time_minutes AS "COMMUTE_TIME_MINUTES",
        e.last_promotion_date AS "LAST_PROMOTION_DATE",
        e.created_at AS "CREATED_AT", e.updated_at AS "UPDATED_AT",
        d.dept_name AS "DEPT_NAME", d.parent_dept_id AS "PARENT_DEPT_ID",
        p.title AS "POSITION_TITLE", p.grade AS "GRADE",
        m.last_name || m.first_name AS "MANAGER_NAME"
      FROM hr.employees e
      LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
      LEFT JOIN hr.positions p ON e.position_id = p.position_id
      LEFT JOIN hr.employees m ON e.manager_id = m.employee_id
      WHERE e.employee_id = $1
    `,[s]);if(0===T.length)return _.R.json({error:"Employee not found"},{status:404});let d=T[0],I=d.DEPT_ID,[p,N,R,l,O]=await Promise.all([(0,i.E)(`
        SELECT s.skill_name AS "SKILL_NAME", s.category AS "CATEGORY", es.proficiency AS "PROFICIENCY"
        FROM hr.employee_skills es
        JOIN hr.skills s ON es.skill_id = s.skill_id
        WHERE es.employee_id = $1
        ORDER BY es.proficiency DESC
      `,[s]),(0,i.E)(`
        SELECT evaluation_id AS "EVALUATION_ID", employee_id AS "EMPLOYEE_ID",
          evaluator_id AS "EVALUATOR_ID", period AS "PERIOD", score AS "SCORE",
          grade AS "GRADE", comment AS "COMMENT", self_comment AS "SELF_COMMENT",
          self_score AS "SELF_SCORE", status AS "STATUS",
          created_at AS "CREATED_AT", updated_at AS "UPDATED_AT"
        FROM hr.evaluations WHERE employee_id = $1
        ORDER BY period DESC
      `,[s]),(0,i.E)(`
        SELECT note_id AS "NOTE_ID", employee_id AS "EMPLOYEE_ID",
          manager_id AS "MANAGER_ID", note_date AS "NOTE_DATE",
          content AS "CONTENT", category AS "CATEGORY", is_private AS "IS_PRIVATE",
          created_at AS "CREATED_AT"
        FROM hr.one_on_one_notes WHERE employee_id = $1
        ORDER BY note_date DESC LIMIT 20
      `,[s]),(0,i.E)(`
        SELECT e.employee_id AS "EMPLOYEE_ID", e.last_name || e.first_name AS "NAME",
          e.employee_code AS "EMPLOYEE_CODE", p.grade AS "GRADE", p.title AS "TITLE",
          e.manager_id AS "MANAGER_ID"
        FROM hr.employees e
        LEFT JOIN hr.positions p ON e.position_id = p.position_id
        WHERE e.dept_id = $1 AND e.status = 'active'
        ORDER BY CASE p.grade
          WHEN 'E1' THEN 1 WHEN 'D1' THEN 2 WHEN 'D2' THEN 3
          WHEN 'M1' THEN 4 WHEN 'M2' THEN 5 WHEN 'S1' THEN 6
          WHEN 'S2' THEN 7 WHEN 'J1' THEN 8 WHEN 'J2' THEN 9
          WHEN 'J3' THEN 10 ELSE 99 END, e.last_name
      `,[I]),(0,i.E)(`
        SELECT e.employee_id AS "EMPLOYEE_ID", e.last_name || e.first_name AS "NAME",
          e.employee_code AS "EMPLOYEE_CODE", p.grade AS "GRADE", p.title AS "TITLE",
          e.manager_id AS "MANAGER_ID", e.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME"
        FROM hr.employees e
        LEFT JOIN hr.positions p ON e.position_id = p.position_id
        JOIN hr.departments d ON e.dept_id = d.dept_id
        WHERE d.parent_dept_id = $1 AND e.status = 'active'
        ORDER BY d.dept_name, CASE p.grade
          WHEN 'E1' THEN 1 WHEN 'D1' THEN 2 WHEN 'D2' THEN 3
          WHEN 'M1' THEN 4 WHEN 'M2' THEN 5 WHEN 'S1' THEN 6
          WHEN 'S2' THEN 7 WHEN 'J1' THEN 8 WHEN 'J2' THEN 9
          WHEN 'J3' THEN 10 ELSE 99 END, e.last_name
      `,[I])]),D=await (0,i.E)(`
      SELECT ch.history_id AS "HISTORY_ID", ch.dept_id AS "DEPT_ID",
        ch.position_id AS "POSITION_ID", ch.manager_id AS "MANAGER_ID",
        ch.start_date AS "START_DATE", ch.end_date AS "END_DATE",
        ch.transfer_type AS "TRANSFER_TYPE", ch.reason AS "REASON",
        ch.performance_after AS "PERFORMANCE_AFTER",
        d.dept_name AS "DEPT_NAME", p.title AS "POSITION_TITLE",
        COALESCE(m.last_name || m.first_name, '') AS "MANAGER_NAME"
      FROM hr.career_history ch
      LEFT JOIN hr.departments d ON ch.dept_id = d.dept_id
      LEFT JOIN hr.positions p ON ch.position_id = p.position_id
      LEFT JOIN hr.employees m ON ch.manager_id = m.employee_id
      WHERE ch.employee_id = $1
      ORDER BY ch.start_date DESC
    `,[s]).catch(e=>(console.error("[careerHistory] query failed:",e.message),[]));if("basic"===n)return _.R.json({employee:d,skills:p,evaluations:N,notes:R,careerHistory:D,orgChart:{deptColleagues:l,subDeptColleagues:O}});if("ml"===n){let e=await (0,a.I)(),E=performance.now(),t="pg_lake"===e?await o(s):await S(s),i=Math.round(performance.now()-E),r=e=>{if(0===e.length)return null;try{return JSON.parse(e[0].EVIDENCE_JSON)}catch{return null}};return _.R.json({attrition:t.attritionPrediction[0]||null,relationship:t.relationship[0]||null,transferFit:t.transferFit,shapFactors:t.shapFactors,relationshipShap:t.relationshipShap,attritionEvidence:r(t.attritionEvidence),relationshipEvidence:r(t.relationshipEvidence),similarCases:t.similarCases,_meta:{dataPath:e,ms:i}})}let m=await (0,a.I)(),L="pg_lake"===m?await o(s):await S(s);return _.R.json({employee:d,skills:p,evaluations:N,notes:R,careerHistory:D,orgChart:{deptColleagues:l,subDeptColleagues:O},mlInsights:{attrition:L.attritionPrediction[0]||null,relationship:L.relationship[0]||null}})}catch(e){return console.error("Employee detail error:",e),_.R.json({error:"Failed to fetch employee"},{status:500})}}let T={FIRST_NAME:"first_name",LAST_NAME:"last_name",EMAIL:"email",PHONE:"phone",GENDER:"gender",BIRTH_DATE:"birth_date",HIRE_DATE:"hire_date",DEPT_ID:"dept_id",POSITION_ID:"position_id",MANAGER_ID:"manager_id",STATUS:"status",SALARY:"salary",EMPLOYMENT_TYPE:"employment_type",COMMUTE_TIME_MINUTES:"commute_time_minutes",LAST_PROMOTION_DATE:"last_promotion_date"};async function d(e,{params:E}){let t=await (0,s.Ht)(),r=(0,s.cl)(t,["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return _.R.json(r.body,{status:r.status});try{let{id:a}=await E,s=Number(a);if(isNaN(s))return _.R.json({error:"Invalid employee id"},{status:400});let{updated_at:S,...o}=await e.json(),[n]=await (0,i.E)("SELECT updated_at, dept_id, position_id FROM hr.employees WHERE employee_id = $1",[s]);if(!n||!await (0,A.AS)(r.user,s))return _.R.json({error:"Employee not found"},{status:404});if(null!=o.DEPT_ID&&!await (0,A.b_)(r.user,Number(o.DEPT_ID)))return _.R.json({error:"アクセス権限がありません"},{status:403});if(S&&new Date(S).getTime()!==new Date(n.updated_at).getTime())return _.R.json({error:"他のユーザーが更新済みです。画面を再読み込みしてください。",code:"STALE_WRITE"},{status:409});"SALARY"in o&&"HR_ADMIN"!==t.role&&delete o.SALARY;let d=[],I=[],p=1;for(let[e,E]of Object.entries(o)){let t=T[e];t&&(d.push(`${t} = $${p}`),I.push(""===E?null:E),p++)}if(0===d.length)return _.R.json({error:"更新対象のフィールドがありません"},{status:400});I.push(s);let N=await (0,i.E)(`UPDATE hr.employees SET ${d.join(", ")}, updated_at = NOW()
       WHERE employee_id = $${p}
       RETURNING employee_id AS "EMPLOYEE_ID", dept_id AS "DEPT_ID",
                 position_id AS "POSITION_ID", updated_at AS "UPDATED_AT"`,I),R=null!=o.DEPT_ID?Number(o.DEPT_ID):n.dept_id,l=null!=o.POSITION_ID?Number(o.POSITION_ID):n.position_id;if(R!==n.dept_id||l!==n.position_id)try{await (0,i.E)(`UPDATE hr.career_history SET end_date = CURRENT_DATE
           WHERE employee_id = $1 AND end_date IS NULL`,[s]),await (0,i.E)(`INSERT INTO hr.career_history (employee_id, dept_id, position_id, manager_id, start_date, transfer_type, reason)
           VALUES ($1, $2, $3, (SELECT manager_id FROM hr.employees WHERE employee_id = $1), CURRENT_DATE, 'transfer', $4)`,[s,R,l,`画面編集による更新 (${t.displayName})`])}catch(e){console.error("[employees PUT] career_history insert failed:",e.message)}return _.R.json({success:!0,employee:N[0]})}catch(e){return console.error("Employee update error:",e),_.R.json({error:"更新に失敗しました"},{status:500})}}},80814:(e,E,t)=>{t.d(E,{I:()=>_});async function _(){return"pg_lake"}}}]);