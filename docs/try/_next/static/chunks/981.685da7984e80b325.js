"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[981],{30981:(e,r,a)=>{a.r(r),a.d(r,{POST:()=>l});var t=a(35945),o=a(16757),n=a(23413),i=a(64362),s=a(35636),_=a(91341);async function l(e,r){let a=await (0,n.Ht)(),l=(0,n.cl)(a,["LINE_MANAGER"]);if(!l.ok)return t.R.json(l.body,{status:l.status});let E=Number((await r.params).id),u=Number.isInteger(E)?await (0,i.nL)(l.user,E):null;if(!u)return t.R.json({error:"評価が見つかりません"},{status:404});if(!(0,i.Xl)((0,i.LP)(u)))return t.R.json({error:"提出済みのため再採点できません"},{status:409});try{let{comment:r}=await e.json().catch(()=>({})),a=(r??u.COMMENT??"").trim();if(a.length<20)return t.R.json({error:"上長コメントを20文字以上で書いてから採点してください（具体的な行動・成果があると精度が上がります）"},{status:400});await (0,o.E)("UPDATE hr.evaluations SET comment = $2, updated_at = NOW() WHERE evaluation_id = $1",[u.EVALUATION_ID,a]);let n=(await (0,s.gq)([{EVALUATION_ID:u.EVALUATION_ID,COMMENT:a,SELF_COMMENT:u.SELF_COMMENT}])).get(u.EVALUATION_ID);if(!n)return t.R.json({error:"AIの応答を読み取れませんでした。もう一度お試しください"},{status:502});let i=(0,s.K7)(n),l=await (0,_.ov)(u.EVALUATION_ID,i),E=await (0,_.vI)({evaluationId:u.EVALUATION_ID,employeeId:u.EMPLOYEE_ID,period:u.PERIOD,positionGrade:u.POSITION_GRADE,ai:i,effective:l,reasoning:n.reasoning,modelVersion:s.jT});return await (0,_.LO)(u.PERIOD),await (0,o.E)("UPDATE hr.eval_quantified_scores SET ai_input_comment = $2 WHERE evaluation_id = $1",[u.EVALUATION_ID,a]),t.R.json({ok:!0,ai:i,effective:l,standard_grade:E.standardGrade})}catch(e){return console.error("my-team ai-score error:",e),t.R.json({error:"AI採点に失敗しました"},{status:500})}}},35636:(e,r,a)=>{a.d(r,{K7:()=>s,gq:()=>_,jT:()=>o});var t=a(91829);let o="claude-haiku-4-5",n=`全社共通の絶対スケールで採点してください。等級や役職による下駄履かせ・補正は一切しないでください。
同じ行動に対しては、新卒でも部長でも同じ点数をつけてください。

各軸のアンカー:
1 = ほぼ発揮されていない
2 = 部分的に発揮。担当業務の範囲内で受動的
3 = 担当業務を自律的に遂行できる標準的な水準
4 = チーム・複数案件に影響を与える水準
5 = 部門や全社に影響を与える卓越した水準`;function i(e){let r="number"==typeof e?e:Number(e);return Number.isFinite(r)?Math.max(1,Math.min(5,Math.round(r))):3}function s(e){return{growth:e.growth_score,expertise:e.expertise_score,leadership:e.leadership_score,problem_solving:e.problem_solving_score,collaboration:e.collaboration_score}}async function _(e){let r=e.map((e,r)=>`(${r+1}::int, ?)`).join(", "),a=e.map(e=>`あなたは人事評価の専門家です。以下の評価コメントを分析し、5軸のスコア(1-5)をJSON形式で回答してください。

${n}

【上司コメント】
${e.COMMENT||"(なし)"}

【自己評価コメント】
${e.SELF_COMMENT||"(なし)"}

以下のJSONのみを出力してください。他のテキストは不要です:
{"growth_score":1-5,"expertise_score":1-5,"leadership_score":1-5,"problem_solving_score":1-5,"collaboration_score":1-5,"reasoning":"採点根拠を日本語1-2文で。軸は成長性・専門性・リーダーシップ・課題解決力・協調性と日本語で書き、英語のキー名は書かない"}`),s=await (0,t.P)(`SELECT idx AS "IDX", SNOWFLAKE.CORTEX.COMPLETE('${o}', prompt) AS "RESPONSE"
     FROM (VALUES ${r}) AS t(idx, prompt)`,a),_=new Map;for(let r of s){let a=e[Number(r.IDX)-1];if(!a)continue;let t=function(e){let r=e.match(/\{[\s\S]*\}/);if(!r)return null;try{let e=JSON.parse(r[0]);return{growth_score:i(e.growth_score),expertise_score:i(e.expertise_score),leadership_score:i(e.leadership_score),problem_solving_score:i(e.problem_solving_score),collaboration_score:i(e.collaboration_score),reasoning:"string"==typeof e.reasoning?e.reasoning:""}}catch{return null}}(r.RESPONSE||"");if(!t){console.error(`[ai-scoring] LLM parse failed for eval ${a.EVALUATION_ID}`);continue}_.set(a.EVALUATION_ID,t)}return _}},64362:(e,r,a)=>{a.d(r,{Hv:()=>i,LP:()=>_,LW:()=>c,Nk:()=>d,Xl:()=>l,_m:()=>u,nL:()=>E,sm:()=>s});var t=a(16757),o=a(91341),n=a(39171);let i={"2025-H2":"2026-10-02"},s="2025-H2";function _(e){return"completed"===e.STATUS||"confirmed"===e.STATUS?"completed":"submitted"===e.STATUS?"submitted":e.RETURN_REASON?"returned":e.AI_SCORED?"ai_scored":e.COMMENT&&e.COMMENT.trim()?"draft":"not_started"}function l(e){return"submitted"!==e&&"completed"!==e}async function E(e,r){return(await (0,t.E)(`SELECT ev.evaluation_id AS "EVALUATION_ID", ev.employee_id AS "EMPLOYEE_ID",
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
     WHERE ev.evaluation_id = $1 AND ev.evaluator_id = $2`,[r,e.employeeId]))[0]??null}async function u(e){let[r]=await (0,t.E)(`SELECT growth_score, expertise_score, leadership_score, problem_solving_score, collaboration_score,
       ai_reasoning, ai_recommended_grade, standard_grade, expectation_gap, ai_input_comment
     FROM hr.eval_quantified_scores WHERE evaluation_id = $1`,[e]),a=new Map((await (0,t.E)(`SELECT axis AS "AXIS", ai_score AS "AI_SCORE", manager_score AS "MANAGER_SCORE",
       reason AS "REASON", ai_changed AS "AI_CHANGED"
     FROM hr.eval_axis_overrides WHERE evaluation_id = $1`,[e])).map(e=>[e.AXIS,e]));return{axes:n.h9.map(e=>{let t=r?Number(r[`${e}_score`]):null,o=a.get(e);return{axis:e,ai:o?null===o.AI_SCORE?null:Number(o.AI_SCORE):t,effective:t,reason:o?.REASON??null,aiChanged:o?.AI_CHANGED??!1}}),reasoning:r?.ai_reasoning??null,aiRecommended:r?.ai_recommended_grade??null,standardGrade:r?.standard_grade??null,expectationGap:r?.expectation_gap===null||r?.expectation_gap===void 0?null:Number(r.expectation_gap),aiInputComment:r?.ai_input_comment??null}}function d(e){return e.some(e=>null===e.ai)?null:Object.fromEntries(e.map(e=>[e.axis,e.ai]))}async function c(e){return(await (0,o.zn)()).get(e)??null}}}]);