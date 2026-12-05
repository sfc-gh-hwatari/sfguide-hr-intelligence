"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[4511],{14511:(e,E,t)=>{t.r(E),t.d(E,{GET:()=>s});var r=t(35945),i=t(16757),a=t(23413);async function s(e){if(!await (0,a.Ht)())return r.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:E}=new URL(e.url),t=E.get("dept_id");if(!t)return r.R.json({error:"dept_id is required"},{status:400});let a=Number(t);if(isNaN(a))return r.R.json({error:"Invalid dept_id"},{status:400});let s=await (0,i.E)(`SELECT dept_id AS "DEPT_ID", dept_name AS "DEPT_NAME", parent_dept_id AS "PARENT_DEPT_ID"
       FROM hr.departments WHERE dept_id = $1`,[a]),N=await (0,i.E)(`
      SELECT e.employee_id AS "EMPLOYEE_ID",
        e.last_name || e.first_name AS "NAME",
        e.employee_code AS "EMPLOYEE_CODE",
        p.grade AS "GRADE", p.title AS "POSITION_TITLE",
        e.manager_id AS "MANAGER_ID", e.status AS "STATUS",
        COALESCE(ev.avg_score, 0) AS "AVG_EVAL",
        EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE"
      FROM hr.employees e
      LEFT JOIN hr.positions p ON e.position_id = p.position_id
      LEFT JOIN (
        SELECT employee_id, ROUND(AVG(score)::numeric, 2)::float AS avg_score
        FROM hr.evaluations GROUP BY employee_id
      ) ev ON ev.employee_id = e.employee_id
      WHERE e.dept_id = $1 AND e.status = 'active'
      ORDER BY CASE p.grade
        WHEN 'E1' THEN 1 WHEN 'D1' THEN 2 WHEN 'D2' THEN 3
        WHEN 'M1' THEN 4 WHEN 'M2' THEN 5 WHEN 'S1' THEN 6
        WHEN 'S2' THEN 7 WHEN 'J1' THEN 8 WHEN 'J2' THEN 9
        WHEN 'J3' THEN 10 ELSE 99 END, e.last_name
    `,[a]);return r.R.json({department:s[0]||null,members:N})}catch(e){return console.error("Chain org error:",e),r.R.json({error:"Failed to fetch org"},{status:500})}}}}]);