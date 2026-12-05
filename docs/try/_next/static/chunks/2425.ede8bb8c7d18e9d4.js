"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[2425],{12425:(e,E,r)=>{r.r(E),r.d(E,{GET:()=>A});var t=r(35945),R=r(16757),_=r(23413);let a={HR_ADMIN_ROLE:3,HR_MANAGER_ROLE:2,HR_VIEWER_ROLE:1};async function A(e){let E=await (0,_.Ht)();if(!E)return t.R.json({error:"認証が必要です"},{status:401});try{var r;let{searchParams:_}=new URL(e.url),A=(r=E.role,"HR_ADMIN"===r?"HR_ADMIN_ROLE":"HR_MANAGER"===r?"HR_MANAGER_ROLE":"HR_VIEWER_ROLE"),o=_.get("role")||A,n=(a[o]??0)<=(a[A]??0)?o:A,s=(await (0,R.E)(`SELECT e.employee_id AS "EMPLOYEE_ID", e.employee_code AS "EMPLOYEE_CODE",
        e.last_name || e.first_name AS "NAME",
        e.email AS "EMAIL", e.salary AS "SALARY",
        d.dept_name AS "DEPT_NAME", p.grade AS "GRADE"
      FROM hr.employees e
      LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
      LEFT JOIN hr.positions p ON e.position_id = p.position_id
      WHERE e.status = 'active'
      ORDER BY e.employee_id
      LIMIT 10`)).map(e=>{let E={...e};return"HR_MANAGER_ROLE"===n?E.SALARY=0:"HR_VIEWER_ROLE"===n&&(E.SALARY=0,E.EMAIL="***"),E});return t.R.json({role:n,data:s})}catch(e){return console.error("Governance error:",e),t.R.json({error:"Failed to fetch governance data"},{status:500})}}}}]);