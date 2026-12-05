"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[7387],{42830:(e,E,t)=>{t.d(E,{AS:()=>S,Wy:()=>n,b_:()=>p,px:()=>i});var r=t(16757),_=t(23413);function i(e,E){return null!==E?(0,_.JK)(e,E)?{ok:!0,honbuIds:[E]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function p(e,E){return!e.deptScope||(await (0,r.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[E,e.deptScope])).length>0}async function S(e,E){return!e.deptScope||(await (0,r.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[E,e.deptScope])).length>0}async function n(e,E){return!e.deptScope||(await (0,r.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[E,e.deptScope])).length>0}},80814:(e,E,t)=>{t.d(E,{I:()=>r});async function r(){return"pg_lake"}},87387:(e,E,t)=>{t.r(E),t.d(E,{GET:()=>I});var r=t(35945),_=t(16757),i=t(91829),p=t(80814),S=t(23413),n=t(42830);async function N(e,E,t){let r=e?e.map(()=>"?").join(","):"",_=e?[...e,...e]:[],p=e?`AND e.DEPT_ID IN (SELECT DEPT_ID FROM HR_ANALYTICS.STAGING.DEPARTMENTS WHERE DEPT_ID IN (${r}) OR PARENT_DEPT_ID IN (${r}))`:"",[S,n,N]=await Promise.all([(0,i.P)(`
      SELECT pr.EMPLOYEE_ID, pr.RISK_SCORE, pr.RISK_LABEL, pr.MODEL_VERSION,
        e.LAST_NAME, e.FIRST_NAME, d.DEPT_NAME, p.TITLE AS POSITION_TITLE, p.GRADE,
        DATEDIFF('year', e.HIRE_DATE, CURRENT_DATE()) AS TENURE_YEARS
      FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr
      JOIN HR_ANALYTICS.STAGING.EMPLOYEES e ON pr.EMPLOYEE_ID = e.EMPLOYEE_ID
      JOIN HR_ANALYTICS.STAGING.DEPARTMENTS d ON e.DEPT_ID = d.DEPT_ID
      JOIN HR_ANALYTICS.STAGING.POSITIONS p ON e.POSITION_ID = p.POSITION_ID
      WHERE e.STATUS = 'active' ${p}
      ORDER BY pr.RISK_SCORE DESC
      LIMIT ? OFFSET ?
    `,[..._,E,t]),(0,i.P)(`
      SELECT COUNT(*) AS CNT
      FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr
      JOIN HR_ANALYTICS.STAGING.EMPLOYEES e ON pr.EMPLOYEE_ID = e.EMPLOYEE_ID
      WHERE e.STATUS = 'active' ${p}
    `,_),(0,i.P)(`
      SELECT pr.RISK_LABEL, COUNT(*) AS CNT
      FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr
      JOIN HR_ANALYTICS.STAGING.EMPLOYEES e ON pr.EMPLOYEE_ID = e.EMPLOYEE_ID
      WHERE e.STATUS = 'active' ${p}
      GROUP BY pr.RISK_LABEL
    `,_)]);return{predictions:S,total:n[0]?.CNT||0,riskDist:N}}async function d(e,E,t){let r=E=>e?`AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = ANY($${E}::int[]) OR parent_dept_id = ANY($${E}::int[]))`:"",i=r(3),p=e?[e]:[],[S,n,N]=await Promise.all([(0,_.E)(`
      SELECT pr.employee_id AS "EMPLOYEE_ID", pr.risk_score AS "RISK_SCORE",
        pr.risk_label AS "RISK_LABEL", pr.model_version AS "MODEL_VERSION",
        e.last_name AS "LAST_NAME", e.first_name AS "FIRST_NAME",
        d.dept_name AS "DEPT_NAME", p.title AS "POSITION_TITLE", p.grade AS "GRADE",
        EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE_YEARS"
      FROM hr_lake.prediction_results pr
      JOIN hr.employees e ON pr.employee_id = e.employee_id
      JOIN hr.departments d ON e.dept_id = d.dept_id
      JOIN hr.positions p ON e.position_id = p.position_id
      WHERE e.status = 'active' ${i}
      ORDER BY pr.risk_score DESC
      LIMIT $1 OFFSET $2
    `,e?[E,t,e]:[E,t]),(0,_.E)(`
      SELECT COUNT(*)::int AS "CNT"
      FROM hr_lake.prediction_results pr
      JOIN hr.employees e ON pr.employee_id = e.employee_id
      WHERE e.status = 'active' ${r(1)}
    `,p),(0,_.E)(`
      SELECT pr.risk_label AS "RISK_LABEL", COUNT(*)::int AS "CNT"
      FROM hr_lake.prediction_results pr
      JOIN hr.employees e ON pr.employee_id = e.employee_id
      WHERE e.status = 'active' ${r(1)}
      GROUP BY pr.risk_label
    `,p)]);return{predictions:S,total:n[0]?.CNT||0,riskDist:N}}async function I(e){let E=await (0,S.Ht)();if(!E)return r.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:t}=new URL(e.url),_=t.get("honbu")||"",i=Math.min(Number(t.get("limit")||"200"),500),S=Number(t.get("offset")||"0"),I=_?Number(_):null,T=(0,n.px)(E,I);if(!T.ok)return r.R.json({error:"アクセス権限がありません"},{status:403});let A=await (0,p.I)(),R=performance.now(),{predictions:a,total:o,riskDist:O}="pg_lake"===A?await d(T.honbuIds,i,S):await N(T.honbuIds,i,S),s=Math.round(performance.now()-R);return r.R.json({data:a,total:o,riskDistribution:{high:O.find(e=>"high"===e.RISK_LABEL)?.CNT||0,medium:O.find(e=>"medium"===e.RISK_LABEL)?.CNT||0,low:O.find(e=>"low"===e.RISK_LABEL)?.CNT||0},_meta:{dataPath:A,ms:s}})}catch(e){return console.error("Attrition API error:",e),r.R.json({error:"Failed to fetch attrition data"},{status:500})}}}}]);