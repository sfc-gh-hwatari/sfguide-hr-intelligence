"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[9347],{29347:(e,t,r)=>{r.r(t),r.d(t,{DELETE:()=>u,GET:()=>n,POST:()=>a,PUT:()=>d});var i=r(35945),s=r(16757),o=r(23413),l=r(42830);async function n(e,{params:t}){let r=await (0,o.Ht)();if(!r)return i.R.json({error:"認証が必要です"},{status:401});try{let{id:e}=await t,o=Number(e);if(!await (0,l.AS)(r,o))return i.R.json({error:"Employee not found"},{status:404});let n=await (0,s.E)(`
      SELECT es.id AS "ID", es.skill_id AS "SKILL_ID",
        s.skill_name AS "SKILL_NAME", s.category AS "CATEGORY",
        es.proficiency AS "PROFICIENCY",
        es.certified_at AS "CERTIFIED_AT"
      FROM hr.employee_skills es
      JOIN hr.skills s ON es.skill_id = s.skill_id
      WHERE es.employee_id = $1
      ORDER BY s.category, es.proficiency DESC
    `,[o]),a=await (0,s.E)(`
      SELECT skill_id AS "SKILL_ID", skill_name AS "SKILL_NAME", category AS "CATEGORY"
      FROM hr.skills ORDER BY category, skill_name
    `,[]);return i.R.json({skills:n,allSkills:a})}catch(e){return console.error("Skills fetch error:",e),i.R.json({error:"Failed to fetch skills"},{status:500})}}async function a(e,{params:t}){let r=(0,o.cl)(await (0,o.Ht)(),["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return i.R.json(r.body,{status:r.status});try{let{id:o}=await t,n=Number(o);if(!await (0,l.AS)(r.user,n))return i.R.json({error:"Employee not found"},{status:404});let{skill_id:a,proficiency:d,certified_at:u}=await e.json();if(!a||!d)return i.R.json({error:"skill_id and proficiency required"},{status:400});let c=await (0,s.E)(`
      INSERT INTO hr.employee_skills (employee_id, skill_id, proficiency, certified_at)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (employee_id, skill_id) DO UPDATE SET proficiency = $3, certified_at = $4
      RETURNING id
    `,[n,Number(a),Number(d),u||null]);return i.R.json({success:!0,id:c[0]?.id},{status:201})}catch(e){return console.error("Skill add error:",e),i.R.json({error:"Failed to add skill"},{status:500})}}async function d(e,{params:t}){let r=(0,o.cl)(await (0,o.Ht)(),["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return i.R.json(r.body,{status:r.status});try{let{id:o}=await t,n=Number(o);if(!await (0,l.AS)(r.user,n))return i.R.json({error:"Employee not found"},{status:404});let{skill_id:a,proficiency:d,certified_at:u}=await e.json();if(!a||!d)return i.R.json({error:"skill_id and proficiency required"},{status:400});return await (0,s.E)(`
      UPDATE hr.employee_skills SET proficiency = $1, certified_at = $2
      WHERE employee_id = $3 AND skill_id = $4
    `,[Number(d),u||null,n,Number(a)]),i.R.json({success:!0})}catch(e){return console.error("Skill update error:",e),i.R.json({error:"Failed to update skill"},{status:500})}}async function u(e,{params:t}){let r=(0,o.cl)(await (0,o.Ht)(),["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return i.R.json(r.body,{status:r.status});try{let{id:o}=await t,n=Number(o);if(!await (0,l.AS)(r.user,n))return i.R.json({error:"Employee not found"},{status:404});let{searchParams:a}=new URL(e.url),d=a.get("skill_id");if(!d)return i.R.json({error:"skill_id required"},{status:400});return await (0,s.E)(`
      DELETE FROM hr.employee_skills WHERE employee_id = $1 AND skill_id = $2
    `,[n,Number(d)]),i.R.json({success:!0})}catch(e){return console.error("Skill delete error:",e),i.R.json({error:"Failed to delete skill"},{status:500})}}},42830:(e,t,r)=>{r.d(t,{AS:()=>n,Wy:()=>a,b_:()=>l,px:()=>o});var i=r(16757),s=r(23413);function o(e,t){return null!==t?(0,s.JK)(e,t)?{ok:!0,honbuIds:[t]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function l(e,t){return!e.deptScope||(await (0,i.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function n(e,t){return!e.deptScope||(await (0,i.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function a(e,t){return!e.deptScope||(await (0,i.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}}}]);