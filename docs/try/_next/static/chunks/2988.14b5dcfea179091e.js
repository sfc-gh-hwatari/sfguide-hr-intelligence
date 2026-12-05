"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[2988],{92988:(e,t,d)=>{d.r(t),d.d(t,{GET:()=>i});var r=d(35945),_=d(16757),E=d(23413);async function i(e){if(!await (0,E.Ht)())return r.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:t}=new URL(e.url),d=t.get("honbu")||"",E=t.get("dept_id")||"",i="WHERE e.status = 'active'",p=[],a=1,s="",n=[],A=1;if(E){let e=Number(E);if(isNaN(e))return r.R.json({error:"Invalid dept_id"},{status:400});i+=` AND e.dept_id = $${a++}`,p.push(e)}else if(d){let e=Number(d);if(isNaN(e))return r.R.json({error:"Invalid honbu"},{status:400});i+=` AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${a} OR parent_dept_id = $${a+1})`,p.push(e,e),a+=2,s=`WHERE d.dept_id = $${A} OR d.parent_dept_id = $${A+1}`,n.push(e,e),A+=2}let R=`SELECT e.employee_id AS "EMPLOYEE_ID",
      e.last_name || e.first_name AS "NAME",
      e.dept_id AS "DEPT_ID", e.position_id AS "POSITION_ID",
      e.manager_id AS "MANAGER_ID", e.salary AS "SALARY",
      d.dept_name AS "DEPT_NAME", p.title AS "POSITION_TITLE", p.grade AS "GRADE",
      EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.birth_date))::int AS "AGE",
      EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE_YEARS",
      e.entry_type AS "ENTRY_TYPE"
    FROM hr.employees e
    LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
    LEFT JOIN hr.positions p ON e.position_id = p.position_id
    ${i}
    ORDER BY p.grade, e.employee_id
    LIMIT 5000`,o=`SELECT d.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME",
      d.dept_code AS "DEPT_CODE", d.parent_dept_id AS "PARENT_DEPT_ID", d.level AS "LEVEL",
      COUNT(e.employee_id) AS "EMP_COUNT"
    FROM hr.departments d
    LEFT JOIN hr.employees e ON d.dept_id = e.dept_id AND e.status = 'active'
    ${s}
    GROUP BY d.dept_id, d.dept_name, d.dept_code, d.parent_dept_id, d.level
    ORDER BY d.level, d.dept_name`,[T,N]=await Promise.all([(0,_.E)(R,p),(0,_.E)(o,n)]);return r.R.json({employees:T,departments:N})}catch(e){return console.error("Org tree error:",e),r.R.json({error:"Failed to fetch org data"},{status:500})}}}}]);