"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1080],{51080:(e,t,r)=>{r.r(t),r.d(t,{GET:()=>i});var p=r(35945),d=r(16757),s=r(23413);async function i(e){let t=await (0,s.Ht)();if(!t)return p.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:r}=new URL(e.url),i=r.get("period")||"",a=r.get("status")||"",o=r.get("honbu")||"",E=r.get("grade")||"",_=r.get("search")||"",N=r.get("employee_id")||"",m=Math.min(Number(r.get("limit"))||50,200),n=Number(r.get("offset"))||0,u="WHERE 1=1",l=[],A=1;if(N&&(u+=` AND ev.employee_id = $${A++}`,l.push(Number(N))),i&&(u+=` AND ev.period = $${A++}`,l.push(i)),a&&(u+=` AND ev.status = $${A++}`,l.push(a)),o){if(!(0,s.JK)(t,Number(o)))return p.R.json({error:"アクセス権限がありません"},{status:403});u+=` AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${A} OR parent_dept_id = $${A+1})`,l.push(Number(o),Number(o)),A+=2}else if(t.deptScope){let e=t.deptScope.map(()=>`$${A++}`).join(",");u+=` AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id IN (${e}) OR parent_dept_id IN (${e}))`,l.push(...t.deptScope)}let O=r.get("dept_id")||"";O&&(u+=` AND e.dept_id = $${A++}`,l.push(Number(O))),E&&(u+=` AND ev.grade = $${A++}`,l.push(E)),_&&(u+=` AND (e.last_name || e.first_name) ILIKE $${A++}`,l.push(`%${_}%`));let S=[...l],h=`
      SELECT COUNT(*) AS "TOTAL"
      FROM hr.evaluations ev
      JOIN hr.employees e ON ev.employee_id = e.employee_id
      ${u}
    `,T=`
      SELECT ev.evaluation_id AS "EVALUATION_ID", ev.employee_id AS "EMPLOYEE_ID",
        ev.period AS "PERIOD", ev.score AS "SCORE", ev.grade AS "GRADE", ev.status AS "STATUS", ev.return_reason AS "RETURN_REASON",
        SUBSTR(ev.comment, 1, 100) AS "COMMENT",
        e.last_name || e.first_name AS "EMPLOYEE_NAME",
        e.employee_code AS "EMPLOYEE_CODE",
        d.dept_name AS "DEPT_NAME",
        p.title AS "POSITION_TITLE",
        p.grade AS "POSITION_GRADE",
        m.last_name || m.first_name AS "EVALUATOR_NAME"
      FROM hr.evaluations ev
      JOIN hr.employees e ON ev.employee_id = e.employee_id
      LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
      LEFT JOIN hr.positions p ON e.position_id = p.position_id
      LEFT JOIN hr.employees m ON ev.evaluator_id = m.employee_id
      ${u}
      ORDER BY ev.period DESC, e.employee_id
      LIMIT $${A++} OFFSET $${A++}
    `;l.push(m,n);let[$,v]=await Promise.all([(0,d.E)(h,S),(0,d.E)(T,l)]),R=Number($[0]?.TOTAL||0);return p.R.json({data:v,total:R,limit:m,offset:n,hasMore:n+m<R})}catch(e){return console.error("Evaluations error:",e),p.R.json({error:"Failed to fetch evaluations"},{status:500})}}}}]);