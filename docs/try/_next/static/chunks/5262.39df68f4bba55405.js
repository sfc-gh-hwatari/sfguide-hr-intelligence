"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[5262],{39548:(e,t,r)=>{r.d(t,{Hh:()=>o,MV:()=>_,js:()=>d,nU:()=>s});var a=r(39171);let n=["S","A","B","C","D"],o=5;function i(e,t){let r=n.indexOf(e),a=n.indexOf(t);return r<0||a<0?1/0:Math.abs(r-a)}function d(e){return n.filter(t=>1>=i(t,e))}function s(e,t){let r={...e},n=[];for(let s of a.h9){var i,d;let _=t[s];if(!_)continue;let E=Number(_.score);if(!Number.isInteger(E)||E<1||E>5){return{ok:!1,error:`${i=s,a.ap[i]}は 1〜5 の整数で入力してください`}}if(E!==e[s]){if(!_.reason||_.reason.trim().length<o){return{ok:!1,error:`${d=s,a.ap[d]}を AI の ${e[s]} から ${E} に変えた理由を${o}文字以上で入力してください`}}n.push(s)}r[s]=E}return{ok:!0,effective:r,changed:n}}function _(e,t,r){if(!n.includes(e))return"グレードは S/A/B/C/D から選んでください";let a=i(e,t);return a>1?`推奨グレード ${t} から変えられるのは1段階までです。それ以上は軸のスコアを見直してください`:a>0&&(!r||r.trim().length<o)?`推奨 ${t} から ${e} に変える理由を${o}文字以上で入力してください`:null}},42830:(e,t,r)=>{r.d(t,{AS:()=>d,Wy:()=>s,b_:()=>i,px:()=>o});var a=r(16757),n=r(23413);function o(e,t){return null!==t?(0,n.JK)(e,t)?{ok:!0,honbuIds:[t]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function i(e,t){return!e.deptScope||(await (0,a.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function d(e,t){return!e.deptScope||(await (0,a.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function s(e,t){return!e.deptScope||(await (0,a.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}},55262:(e,t,r)=>{r.r(t),r.d(t,{GET:()=>E,PUT:()=>u});var a=r(35945),n=r(16757),o=r(23413),i=r(42830),d=r(64362),s=r(39548);let _=`
  SELECT ev.evaluation_id AS "EVALUATION_ID", ev.employee_id AS "EMPLOYEE_ID",
    ev.evaluator_id AS "EVALUATOR_ID", ev.period AS "PERIOD",
    ev.score AS "SCORE", ev.grade AS "GRADE", ev.comment AS "COMMENT",
    ev.self_comment AS "SELF_COMMENT", ev.self_score AS "SELF_SCORE",
    ev.status AS "STATUS", ev.grade_reason AS "GRADE_REASON", ev.created_at AS "CREATED_AT", ev.updated_at AS "UPDATED_AT",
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
  WHERE ev.evaluation_id = $1
`;async function E(e,{params:t}){let r=await (0,o.Ht)();if(!r)return a.R.json({error:"認証が必要です"},{status:401});try{let{id:e}=await t;if(!await (0,i.Wy)(r,Number(e)))return a.R.json({error:"Evaluation not found"},{status:404});let o=await (0,n.E)(_,[Number(e)]);if(0===o.length)return a.R.json({error:"Evaluation not found"},{status:404});return a.R.json(o[0])}catch(e){return console.error("Evaluation detail error:",e),a.R.json({error:"Failed to fetch evaluation"},{status:500})}}async function u(e,{params:t}){let r=await (0,o.Ht)(),E=(0,o.cl)(r,["HR_ADMIN","HR_MANAGER"]);if(!E.ok)return a.R.json(E.body,{status:E.status});try{let{id:r}=await t,o=Number(r);if(!Number.isInteger(o))return a.R.json({error:"評価IDが不正です"},{status:400});if(!await (0,i.Wy)(E.user,o))return a.R.json({error:"Evaluation not found"},{status:404});let u=await e.json();if(void 0!==u.GRADE&&u.GRADE){let{standardGrade:e}=await (0,d._m)(o);if(e){let t=(0,s.MV)(u.GRADE,e,u.GRADE_REASON);if(t)return a.R.json({error:t},{status:400});u.GRADE===e&&(u.GRADE_REASON=null)}}let l={SCORE:"score",GRADE:"grade",GRADE_REASON:"grade_reason",COMMENT:"comment",SELF_COMMENT:"self_comment",STATUS:"status"},A=[],p=[],S=1;for(let e of["SCORE","GRADE","GRADE_REASON","COMMENT","SELF_COMMENT","STATUS"])void 0!==u[e]&&(A.push(`${l[e]} = $${S++}`),p.push(u[e]));if(0===A.length)return a.R.json({error:"No fields to update"},{status:400});A.push("updated_at = NOW()"),p.push(o),await (0,n.E)(`UPDATE hr.evaluations SET ${A.join(", ")} WHERE evaluation_id = $${S}`,p);let c=await (0,n.E)(_,[o]);return a.R.json(c[0]||{success:!0})}catch(e){return console.error("Evaluation update error:",e),a.R.json({error:"Failed to update evaluation"},{status:500})}}},64362:(e,t,r)=>{r.d(t,{Hv:()=>i,LP:()=>s,LW:()=>A,Nk:()=>l,Xl:()=>_,_m:()=>u,nL:()=>E,sm:()=>d});var a=r(16757),n=r(91341),o=r(39171);let i={"2025-H2":"2026-10-02"},d="2025-H2";function s(e){return"completed"===e.STATUS||"confirmed"===e.STATUS?"completed":"submitted"===e.STATUS?"submitted":e.RETURN_REASON?"returned":e.AI_SCORED?"ai_scored":e.COMMENT&&e.COMMENT.trim()?"draft":"not_started"}function _(e){return"submitted"!==e&&"completed"!==e}async function E(e,t){return(await (0,a.E)(`SELECT ev.evaluation_id AS "EVALUATION_ID", ev.employee_id AS "EMPLOYEE_ID",
       ev.evaluator_id AS "EVALUATOR_ID", ev.period AS "PERIOD", ev.status AS "STATUS",
       ev.comment AS "COMMENT", ev.self_comment AS "SELF_COMMENT", ev.self_score AS "SELF_SCORE",
       ev.grade AS "GRADE", ev.grade_reason AS "GRADE_REASON",
       ev.return_reason AS "RETURN_REASON", ev.returned_at AS "RETURNED_AT", ev.submitted_at AS "SUBMITTED_AT",
       e.last_name || e.first_name AS "NAME", e.employee_code AS "EMPLOYEE_CODE",
       p.grade AS "POSITION_GRADE", p.title AS "POSITION_TITLE", d.dept_name AS "DEPT_NAME",
       (eqs.evaluation_id IS NOT NULL) AS "AI_SCORED"
     FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.positions p ON e.position_id = p.position_id
     LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
     LEFT JOIN hr.eval_quantified_scores eqs ON eqs.evaluation_id = ev.evaluation_id
     WHERE ev.evaluation_id = $1 AND ev.evaluator_id = $2`,[t,e.employeeId]))[0]??null}async function u(e){let[t]=await (0,a.E)(`SELECT growth_score, expertise_score, leadership_score, problem_solving_score, collaboration_score,
       ai_reasoning, ai_recommended_grade, standard_grade, expectation_gap, ai_input_comment
     FROM hr.eval_quantified_scores WHERE evaluation_id = $1`,[e]),r=new Map((await (0,a.E)(`SELECT axis AS "AXIS", ai_score AS "AI_SCORE", manager_score AS "MANAGER_SCORE",
       reason AS "REASON", ai_changed AS "AI_CHANGED"
     FROM hr.eval_axis_overrides WHERE evaluation_id = $1`,[e])).map(e=>[e.AXIS,e]));return{axes:o.h9.map(e=>{let a=t?Number(t[`${e}_score`]):null,n=r.get(e);return{axis:e,ai:n?null===n.AI_SCORE?null:Number(n.AI_SCORE):a,effective:a,reason:n?.REASON??null,aiChanged:n?.AI_CHANGED??!1}}),reasoning:t?.ai_reasoning??null,aiRecommended:t?.ai_recommended_grade??null,standardGrade:t?.standard_grade??null,expectationGap:t?.expectation_gap===null||t?.expectation_gap===void 0?null:Number(t.expectation_gap),aiInputComment:t?.ai_input_comment??null}}function l(e){return e.some(e=>null===e.ai)?null:Object.fromEntries(e.map(e=>[e.axis,e.ai]))}async function A(e){return(await (0,n.zn)()).get(e)??null}}}]);