"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1630],{42830:(e,t,r)=>{r.d(t,{AS:()=>o,Wy:()=>a,b_:()=>n,px:()=>p});var d=r(16757),i=r(23413);function p(e,t){return null!==t?(0,i.JK)(e,t)?{ok:!0,honbuIds:[t]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function n(e,t){return!e.deptScope||(await (0,d.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function o(e,t){return!e.deptScope||(await (0,d.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function a(e,t){return!e.deptScope||(await (0,d.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}},51630:(e,t,r)=>{r.r(t),r.d(t,{GET:()=>a,POST:()=>o});var d=r(35945),i=r(16757),p=r(23413),n=r(42830);async function o(e){let t=await (0,p.Ht)(),r=(0,p.cl)(t,["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return d.R.json(r.body,{status:r.status});try{let{EMPLOYEE_CODE:t,FIRST_NAME:p,LAST_NAME:o,EMAIL:a,PHONE:s,HIRE_DATE:_,BIRTH_DATE:E,GENDER:l,DEPT_ID:u,POSITION_ID:m,MANAGER_ID:N,SALARY:$,EMPLOYMENT_TYPE:A,COMMUTE_TIME_MINUTES:S}=await e.json();if(!t||!p||!o||!_||!u)return d.R.json({error:"必須項目が不足しています"},{status:400});if(!await (0,n.b_)(r.user,Number(u)))return d.R.json({error:"アクセス権限がありません"},{status:403});if((await (0,i.E)("SELECT employee_id FROM hr.employees WHERE employee_code = $1",[t])).length>0)return d.R.json({error:"この社員番号は既に使用されています"},{status:409});let R=(await (0,i.E)(`INSERT INTO hr.employees (
        employee_code, first_name, last_name, email, phone,
        hire_date, birth_date, gender, dept_id, position_id, manager_id,
        status, salary, employment_type, commute_time_minutes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'active',$12,$13,$14)
      RETURNING employee_id`,[t,p,o,a||"",s||"",_,E||null,l||null,Number(u),m?Number(m):null,N?Number(N):null,$?Number($):null,A||null,S?Number(S):null]))[0].employee_id;return await (0,i.E)(`INSERT INTO hr.career_history (employee_id, dept_id, position_id, start_date, transfer_type, reason)
       VALUES ($1, $3, $4, $2, 'hire', '入社配属')`,[R,_,Number(u),m?Number(m):null]),d.R.json({EMPLOYEE_ID:R,message:"登録完了"},{status:201})}catch(e){return console.error("Employee create error:",e),d.R.json({error:"社員登録に失敗しました"},{status:500})}}async function a(e){let t=await (0,p.Ht)();if(!t)return d.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:r}=new URL(e.url),n=r.get("q")||"",o=r.get("dept")||"",a=r.get("honbu")||"",s=r.get("status")||"active",_=Math.min(Number(r.get("limit"))||50,200),E=Number(r.get("offset"))||0,l="WHERE 1=1",u=[],m=1;if(s&&(l+=` AND e.status = $${m++}`,u.push(s)),a){if(!(0,p.JK)(t,Number(a)))return d.R.json({error:"アクセス権限がありません"},{status:403});l+=` AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${m} OR parent_dept_id = $${m+1})`,u.push(Number(a),Number(a)),m+=2}else if(t.deptScope){let e=t.deptScope.map(()=>`$${m++}`).join(",");l+=` AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id IN (${e}) OR parent_dept_id IN (${e}))`,u.push(...t.deptScope)}if(o&&(l+=` AND e.dept_id = $${m++}`,u.push(Number(o))),n){let e=`%${n}%`;l+=` AND (e.last_name ILIKE $${m} OR e.first_name ILIKE $${m+1} OR e.employee_code ILIKE $${m+2})`,u.push(e,e,e),m+=3}let N=[...u];u.push(_,E);let $=`SELECT COUNT(*) AS "TOTAL" FROM hr.employees e ${l}`,A=`
      SELECT e.employee_id AS "EMPLOYEE_ID", e.employee_code AS "EMPLOYEE_CODE",
        e.first_name AS "FIRST_NAME", e.last_name AS "LAST_NAME",
        e.email AS "EMAIL", e.hire_date AS "HIRE_DATE", e.birth_date AS "BIRTH_DATE",
        e.gender AS "GENDER", e.dept_id AS "DEPT_ID",
        e.position_id AS "POSITION_ID", e.manager_id AS "MANAGER_ID",
        e.status AS "STATUS", e.salary AS "SALARY",
        d.dept_name AS "DEPT_NAME", p.title AS "POSITION_TITLE", p.grade AS "GRADE"
      FROM hr.employees e
      LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
      LEFT JOIN hr.positions p ON e.position_id = p.position_id
      ${l}
      ORDER BY e.employee_id
      LIMIT $${m++} OFFSET $${m++}
    `,[S,R]=await Promise.all([(0,i.E)($,N),(0,i.E)(A,u)]),h=Number(S[0]?.TOTAL||0);return d.R.json({data:R,total:h,limit:_,offset:E,hasMore:E+_<h})}catch(e){return console.error("Employees error:",e),d.R.json({error:"Failed to fetch employees"},{status:500})}}}}]);