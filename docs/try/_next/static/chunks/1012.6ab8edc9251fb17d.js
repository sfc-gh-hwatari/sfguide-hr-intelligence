"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1012],{71012:(e,E,_)=>{_.r(E),_.d(E,{GET:()=>o});var r=_(35945),t=_(16757),S=_(91829),N=_(80814),i=_(23413);async function o(e){if(!await (0,i.Ht)())return r.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:E}=new URL(e.url),_=E.get("dept_id");if(!_)return r.R.json({error:"dept_id is required"},{status:400});let i=E.get("grade"),o=Number(_);if(isNaN(o))return r.R.json({error:"Invalid dept_id"},{status:400});let R=await (0,N.I)();performance.now();let I=(0,t.E)(`
      SELECT e.employee_id AS "EMPLOYEE_ID",
        e.last_name || e.first_name AS "NAME",
        p.grade AS "GRADE", p.title AS "POSITION_TITLE",
        EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE_YEARS",
        COALESCE(ev.avg_score, 0)::float AS "AVG_EVAL",
        COALESCE(sk.skill_count, 0)::int AS "SKILL_COUNT"
      FROM hr.employees e
      JOIN hr.positions p ON e.position_id = p.position_id
      LEFT JOIN (
        SELECT employee_id, ROUND(AVG(score)::numeric, 2)::float AS avg_score
        FROM hr.evaluations GROUP BY employee_id
      ) ev ON ev.employee_id = e.employee_id
      LEFT JOIN (
        SELECT employee_id, COUNT(*)::int AS skill_count
        FROM hr.employee_skills GROUP BY employee_id
      ) sk ON sk.employee_id = e.employee_id
      WHERE e.dept_id = $1 AND e.status = 'active'${i?" AND p.grade = $2":""}
      ORDER BY CASE p.grade
        WHEN 'E1' THEN 1 WHEN 'D1' THEN 2 WHEN 'D2' THEN 3
        WHEN 'M1' THEN 4 WHEN 'M2' THEN 5 WHEN 'S1' THEN 6
        WHEN 'S2' THEN 7 WHEN 'J1' THEN 8 WHEN 'J2' THEN 9
        WHEN 'J3' THEN 10 ELSE 99 END,
        ev.avg_score DESC NULLS LAST
    `,i?[o,i]:[o]),s="pg_lake"===R?(0,t.E)(`
          SELECT pr.employee_id AS "EMPLOYEE_ID", pr.risk_score AS "RISK_SCORE", pr.risk_label AS "RISK_LABEL"
          FROM hr_lake.prediction_results pr
          JOIN hr.employees e ON pr.employee_id = e.employee_id
          JOIN hr.positions p ON e.position_id = p.position_id
          WHERE e.dept_id = $1 AND e.status = 'active'${i?" AND p.grade = $2":""}
        `,i?[o,i]:[o]):(0,S.P)(i?`SELECT EMPLOYEE_ID, RISK_SCORE, RISK_LABEL
               FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS
               WHERE EMPLOYEE_ID IN (
                 SELECT e.EMPLOYEE_ID FROM HR_ANALYTICS.STAGING.EMPLOYEES e
                 JOIN HR_ANALYTICS.STAGING.POSITIONS p ON e.POSITION_ID = p.POSITION_ID
                 WHERE e.DEPT_ID = ? AND e.STATUS = 'active' AND p.GRADE = ?
               )`:`SELECT EMPLOYEE_ID, RISK_SCORE, RISK_LABEL
               FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS
               WHERE EMPLOYEE_ID IN (
                 SELECT EMPLOYEE_ID FROM HR_ANALYTICS.STAGING.EMPLOYEES
                 WHERE DEPT_ID = ? AND STATUS = 'active'
               )`,i?[o,i]:[o]),[O,p]=await Promise.all([I,s]);performance.now();let A=new Map;for(let e of p)A.set(e.EMPLOYEE_ID,{RISK_SCORE:e.RISK_SCORE,RISK_LABEL:e.RISK_LABEL});let L=O.map(e=>{let E=A.get(e.EMPLOYEE_ID);return{...e,RISK_SCORE:E?.RISK_SCORE??null,RISK_LABEL:E?.RISK_LABEL??null}});return r.R.json(L)}catch(e){return console.error("Dept employees error:",e),r.R.json({error:"Failed to fetch department employees"},{status:500})}}},80814:(e,E,_)=>{_.d(E,{I:()=>r});async function r(){return"pg_lake"}}}]);