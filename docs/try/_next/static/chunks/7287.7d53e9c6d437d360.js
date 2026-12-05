"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[7287],{42830:(e,t,r)=>{r.d(t,{AS:()=>p,Wy:()=>a,b_:()=>o,px:()=>i});var d=r(16757),n=r(23413);function i(e,t){return null!==t?(0,n.JK)(e,t)?{ok:!0,honbuIds:[t]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function o(e,t){return!e.deptScope||(await (0,d.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function p(e,t){return!e.deptScope||(await (0,d.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function a(e,t){return!e.deptScope||(await (0,d.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}},47287:(e,t,r)=>{r.r(t),r.d(t,{GET:()=>p});var d=r(35945),n=r(16757),i=r(23413),o=r(42830);async function p(e){let t=await (0,i.Ht)();if(!t)return d.R.json({error:"Unauthorized"},{status:401});let{searchParams:r}=new URL(e.url),p=r.get("honbu");if(!p)return d.R.json({error:"honbu required"},{status:400});let a=(0,o.px)(t,Number(p));if(!a.ok)return d.R.json({error:"アクセス権限がありません"},{status:403});let _=[a.honbuIds??[Number(p)]],s=await (0,n.E)(`WITH current_risks AS (
       SELECT e.employee_id, pr.risk_label,
              pr.risk_score, e.hire_date
       FROM hr_lake.prediction_results pr
       JOIN hr.employees e ON pr.employee_id = e.employee_id
       LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
       WHERE e.status = 'active'
         AND (d.dept_id = ANY($1::int[]) OR d.parent_dept_id = ANY($1::int[]))
     ),
     months AS (
       SELECT to_char(d, 'YYYY-MM') AS month, d AS month_date
       FROM generate_series(
         date_trunc('month', CURRENT_DATE) - interval '5 months',
         date_trunc('month', CURRENT_DATE),
         interval '1 month'
       ) AS d
     )
     SELECT m.month,
            COUNT(*) FILTER (WHERE cr.risk_label = 'high') AS high,
            COUNT(*) FILTER (WHERE cr.risk_label = 'medium') AS medium,
            COUNT(*) FILTER (WHERE cr.risk_label = 'low') AS low
     FROM months m
     CROSS JOIN current_risks cr
     WHERE cr.hire_date <= m.month_date + interval '1 month'
     GROUP BY m.month
     ORDER BY m.month`,_);return d.R.json(s)}}}]);