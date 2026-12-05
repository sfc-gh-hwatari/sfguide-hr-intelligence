"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[5983],{64362:(e,a,t)=>{t.d(a,{Hv:()=>o,LP:()=>E,LW:()=>S,Nk:()=>A,Xl:()=>s,_m:()=>l,nL:()=>d,sm:()=>_});var i=t(16757),n=t(91341),r=t(39171);let o={"2025-H2":"2026-10-02"},_="2025-H2";function E(e){return"completed"===e.STATUS||"confirmed"===e.STATUS?"completed":"submitted"===e.STATUS?"submitted":e.RETURN_REASON?"returned":e.AI_SCORED?"ai_scored":e.COMMENT&&e.COMMENT.trim()?"draft":"not_started"}function s(e){return"submitted"!==e&&"completed"!==e}async function d(e,a){return(await (0,i.E)(`SELECT ev.evaluation_id AS "EVALUATION_ID", ev.employee_id AS "EMPLOYEE_ID",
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
     WHERE ev.evaluation_id = $1 AND ev.evaluator_id = $2`,[a,e.employeeId]))[0]??null}async function l(e){let[a]=await (0,i.E)(`SELECT growth_score, expertise_score, leadership_score, problem_solving_score, collaboration_score,
       ai_reasoning, ai_recommended_grade, standard_grade, expectation_gap, ai_input_comment
     FROM hr.eval_quantified_scores WHERE evaluation_id = $1`,[e]),t=new Map((await (0,i.E)(`SELECT axis AS "AXIS", ai_score AS "AI_SCORE", manager_score AS "MANAGER_SCORE",
       reason AS "REASON", ai_changed AS "AI_CHANGED"
     FROM hr.eval_axis_overrides WHERE evaluation_id = $1`,[e])).map(e=>[e.AXIS,e]));return{axes:r.h9.map(e=>{let i=a?Number(a[`${e}_score`]):null,n=t.get(e);return{axis:e,ai:n?null===n.AI_SCORE?null:Number(n.AI_SCORE):i,effective:i,reason:n?.REASON??null,aiChanged:n?.AI_CHANGED??!1}}),reasoning:a?.ai_reasoning??null,aiRecommended:a?.ai_recommended_grade??null,standardGrade:a?.standard_grade??null,expectationGap:a?.expectation_gap===null||a?.expectation_gap===void 0?null:Number(a.expectation_gap),aiInputComment:a?.ai_input_comment??null}}function A(e){return e.some(e=>null===e.ai)?null:Object.fromEntries(e.map(e=>[e.axis,e.ai]))}async function S(e){return(await (0,n.zn)()).get(e)??null}},75983:(e,a,t)=>{t.r(a),t.d(a,{GET:()=>_});var i=t(35945),n=t(16757),r=t(23413),o=t(64362);async function _(e){let a=await (0,r.Ht)(),t=(0,r.cl)(a,["LINE_MANAGER"]);if(!t.ok)return i.R.json(t.body,{status:t.status});try{let a=new URL(e.url).searchParams.get("period")||o.sm,r=(await (0,n.E)(`SELECT ev.evaluation_id AS "EVALUATION_ID", e.employee_id AS "EMPLOYEE_ID",
         e.last_name || e.first_name AS "NAME", e.employee_code AS "EMPLOYEE_CODE",
         p.grade AS "POSITION_GRADE", p.title AS "POSITION_TITLE",
         ev.status AS "STATUS", ev.comment AS "COMMENT",
         (COALESCE(ev.self_comment, '') <> '') AS "HAS_SELF",
         (eqs.evaluation_id IS NOT NULL) AS "AI_SCORED",
         ev.return_reason AS "RETURN_REASON", ev.grade AS "FINAL_GRADE",
         eqs.standard_grade AS "STANDARD_GRADE",
         (SELECT COUNT(*)::int FROM hr.eval_axis_overrides o WHERE o.evaluation_id = ev.evaluation_id) AS "OVERRIDES",
         ev.updated_at AS "UPDATED_AT"
       FROM hr.evaluations ev
       JOIN hr.employees e ON ev.employee_id = e.employee_id
       JOIN hr.positions p ON e.position_id = p.position_id
       LEFT JOIN hr.eval_quantified_scores eqs ON eqs.evaluation_id = ev.evaluation_id
       WHERE ev.evaluator_id = $1 AND ev.period = $2
       ORDER BY e.employee_code`,[t.user.employeeId,a])).map(e=>({...e,PROGRESS:(0,o.LP)(e),COMMENT:void 0,HAS_COMMENT:!!e.COMMENT?.trim()})),_={};for(let e of r)_[e.PROGRESS]=(_[e.PROGRESS]??0)+1;return i.R.json({period:a,deadline:o.Hv[a]??null,members:r,counts:_})}catch(e){return console.error("my-team GET error:",e),i.R.json({error:"マイチームの取得に失敗しました"},{status:500})}}}}]);