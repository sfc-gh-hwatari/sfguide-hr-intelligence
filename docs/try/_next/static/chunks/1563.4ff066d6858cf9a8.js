"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1563],{1563:(t,e,r)=>{r.r(e),r.d(e,{GET:()=>a});var n=r(35945),p=r(16757),s=r(23413);async function a(t){if(!await (0,s.Ht)())return n.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:e}=new URL(t.url),r=e.get("honbu")||"",s="true"===e.get("vacant"),a="WHERE 1=1",d=[],i=1;if(s&&(a+=" AND p.is_vacant = true"),r){let t=Number(r);if(isNaN(t))return n.R.json({error:"Invalid honbu"},{status:400});a+=` AND p.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${i} OR parent_dept_id = $${i+1})`,d.push(t,t),i+=2}let o=`SELECT p.position_id AS "POSITION_ID", p.title AS "TITLE", p.dept_id AS "DEPT_ID",
      p.grade AS "GRADE", p.is_vacant AS "IS_VACANT", p.headcount AS "HEADCOUNT",
      d.dept_name AS "DEPT_NAME"
    FROM hr.positions p
    LEFT JOIN hr.departments d ON p.dept_id = d.dept_id
    ${a}
    ORDER BY p.grade, d.dept_name
    LIMIT 500`,_=await (0,p.E)(o,d);return n.R.json(_)}catch(t){return console.error("Positions error:",t),n.R.json({error:"Failed to fetch positions"},{status:500})}}}}]);