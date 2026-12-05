"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[4846],{42830:(e,t,r)=>{r.d(t,{AS:()=>i,Wy:()=>d,b_:()=>s,px:()=>a});var n=r(16757),o=r(23413);function a(e,t){return null!==t?(0,o.JK)(e,t)?{ok:!0,honbuIds:[t]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function s(e,t){return!e.deptScope||(await (0,n.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function i(e,t){return!e.deptScope||(await (0,n.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function d(e,t){return!e.deptScope||(await (0,n.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}},44846:(e,t,r)=>{r.r(t),r.d(t,{DELETE:()=>_,GET:()=>i,POST:()=>d,PUT:()=>u});var n=r(35945),o=r(16757),a=r(23413),s=r(42830);async function i(e,{params:t}){let r=await (0,a.Ht)();if(!r)return n.R.json({error:"認証が必要です"},{status:401});try{let{id:a}=await t,i=Number(a);if(!await (0,s.AS)(r,i))return n.R.json({error:"Employee not found"},{status:404});let{searchParams:d}=new URL(e.url),u=d.get("category")||"",_=Math.min(Number(d.get("limit"))||50,200),E=Number(d.get("offset"))||0,c="WHERE n.employee_id = $1",l=[i],p=2;u&&(c+=` AND n.category = $${p++}`,l.push(u));let R=await (0,o.E)(`
      SELECT COUNT(*) AS "TOTAL" FROM hr.one_on_one_notes n ${c}
    `,l),N=await (0,o.E)(`
      SELECT n.note_id AS "NOTE_ID", n.employee_id AS "EMPLOYEE_ID",
        n.manager_id AS "MANAGER_ID", n.note_date AS "NOTE_DATE",
        n.content AS "CONTENT", n.category AS "CATEGORY",
        n.is_private AS "IS_PRIVATE", n.created_at AS "CREATED_AT",
        m.last_name || m.first_name AS "MANAGER_NAME"
      FROM hr.one_on_one_notes n
      LEFT JOIN hr.employees m ON n.manager_id = m.employee_id
      ${c}
      ORDER BY n.note_date DESC
      LIMIT $${p++} OFFSET $${p++}
    `,[...l,_,E]),A=Number(R[0]?.TOTAL||0);return n.R.json({notes:N,total:A,hasMore:E+_<A})}catch(e){return console.error("Notes fetch error:",e),n.R.json({error:"Failed to fetch notes"},{status:500})}}async function d(e,{params:t}){let r=(0,a.cl)(await (0,a.Ht)(),["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return n.R.json(r.body,{status:r.status});try{let{id:a}=await t,i=Number(a);if(!await (0,s.AS)(r.user,i))return n.R.json({error:"Employee not found"},{status:404});let{manager_id:d,note_date:u,content:_,category:E,is_private:c}=await e.json();if(!d||!u||!_)return n.R.json({error:"manager_id, note_date, content required"},{status:400});let l=await (0,o.E)(`
      INSERT INTO hr.one_on_one_notes (employee_id, manager_id, note_date, content, category, is_private)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING note_id
    `,[i,Number(d),u,_,E||null,c||!1]);return n.R.json({success:!0,noteId:l[0]?.note_id},{status:201})}catch(e){return console.error("Note create error:",e),n.R.json({error:"Failed to create note"},{status:500})}}async function u(e,{params:t}){let r=(0,a.cl)(await (0,a.Ht)(),["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return n.R.json(r.body,{status:r.status});try{let{id:a}=await t,i=Number(a);if(!await (0,s.AS)(r.user,i))return n.R.json({error:"Employee not found"},{status:404});let{note_id:d,content:u,category:_,is_private:E}=await e.json();if(!d||!u)return n.R.json({error:"note_id and content required"},{status:400});return await (0,o.E)(`
      UPDATE hr.one_on_one_notes SET content = $1, category = $2, is_private = $3
      WHERE note_id = $4 AND employee_id = $5
    `,[u,_||null,E||!1,Number(d),i]),n.R.json({success:!0})}catch(e){return console.error("Note update error:",e),n.R.json({error:"Failed to update note"},{status:500})}}async function _(e,{params:t}){let r=(0,a.cl)(await (0,a.Ht)(),["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return n.R.json(r.body,{status:r.status});try{let{id:a}=await t,i=Number(a);if(!await (0,s.AS)(r.user,i))return n.R.json({error:"Employee not found"},{status:404});let{searchParams:d}=new URL(e.url),u=d.get("note_id");if(!u)return n.R.json({error:"note_id required"},{status:400});return await (0,o.E)("DELETE FROM hr.one_on_one_notes WHERE note_id = $1 AND employee_id = $2",[Number(u),i]),n.R.json({success:!0})}catch(e){return console.error("Note delete error:",e),n.R.json({error:"Failed to delete note"},{status:500})}}}}]);