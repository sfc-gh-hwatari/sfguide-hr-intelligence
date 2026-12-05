"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1996],{1996:(e,d,t)=>{t.r(d),t.d(d,{GET:()=>E});var _=t(35945),p=t(16757),r=t(23413);async function E(e){let d=await (0,r.Ht)();if(!d)return _.R.json({error:"認証が必要です"},{status:401});try{let t,{searchParams:r}=new URL(e.url),E=r.get("level"),n=r.get("parent_id"),i=r.get("order_by"),a=[],A="WHERE 1=1",s=1;null!==E&&""!==E&&(A+=` AND d.level = $${s++}`,a.push(Number(E))),n&&(A+=` AND d.parent_dept_id = $${s++}`,a.push(Number(n))),d.deptScope&&d.deptScope.length>0&&(A+=` AND (d.dept_id = ANY($${s}::int[]) OR d.parent_dept_id = ANY($${s}::int[]))`,a.push(d.deptScope),s++),t="emp_count"===i?`
        SELECT d.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME", d.dept_code AS "DEPT_CODE",
          d.parent_dept_id AS "PARENT_DEPT_ID", d.level AS "LEVEL", d.is_active AS "IS_ACTIVE",
          COALESCE(ec.emp_count, 0) AS "EMP_COUNT"
        FROM hr.departments d
        LEFT JOIN (
          SELECT COALESCE(dd.parent_dept_id, dd.dept_id) AS honbu_id,
            COUNT(e.employee_id) AS emp_count
          FROM hr.employees e
          JOIN hr.departments dd ON e.dept_id = dd.dept_id
          WHERE e.status = 'active'
          GROUP BY honbu_id
        ) ec ON ec.honbu_id = d.dept_id
        ${A}
        ORDER BY "EMP_COUNT" DESC
      `:`
        SELECT d.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME", d.dept_code AS "DEPT_CODE",
          d.parent_dept_id AS "PARENT_DEPT_ID", d.level AS "LEVEL", d.is_active AS "IS_ACTIVE"
        FROM hr.departments d
        ${A}
        ORDER BY d.dept_id
      `;let o=await (0,p.E)(t,a);return _.R.json(o)}catch(e){return console.error("Departments error:",e),_.R.json({error:"Failed to fetch departments"},{status:500})}}}}]);