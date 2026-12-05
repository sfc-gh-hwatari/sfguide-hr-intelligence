"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1842],{21842:(e,t,r)=>{r.r(t),r.d(t,{POST:()=>l});var o=r(35945),i=r(16757),n=r(23413),a=r(91341),s=r(35636);async function l(e){let t=await (0,n.Ht)(),r=(0,n.cl)(t,["HR_ADMIN","HR_MANAGER"]);if(!r.ok)return o.R.json(r.body,{status:r.status});let l=r.user;try{let t,{evaluation_ids:r,dept_id:n,period:_}=await e.json(),p=`
      SELECT ev.evaluation_id AS "EVALUATION_ID", ev.employee_id AS "EMPLOYEE_ID",
        ev.period AS "PERIOD", ev.score AS "SCORE", ev.grade AS "GRADE",
        ev.comment AS "COMMENT", ev.self_comment AS "SELF_COMMENT",
        e.last_name || e.first_name AS "NAME", e.dept_id AS "DEPT_ID",
        p.grade AS "POSITION_GRADE"
      FROM hr.evaluations ev
      JOIN hr.employees e ON ev.employee_id = e.employee_id
      JOIN hr.positions p ON e.position_id = p.position_id`;if(r&&r.length>0){let e=r.map((e,t)=>`$${t+1}`).join(",");t=await (0,i.E)(`${p} WHERE ev.evaluation_id IN (${e})`,r)}else{if(!n||!_)return o.R.json({error:"evaluation_ids または dept_id+period が必要です"},{status:400});t=await (0,i.E)(`${p}
         WHERE e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $1)
           AND ev.period = $2`,[n,_])}let E=t.filter(e=>e.COMMENT||e.SELF_COMMENT);if(0===E.length)return o.R.json({processed:0,skipped:t.length,results:[]});let c=await (0,a.zn)(),d=new Map,u=[];for(let e=0;e<E.length;e+=30){let t=E.slice(e,e+30);try{for(let[e,r]of(await (0,s.gq)(t)))d.set(e,r)}catch(r){let t=r.message;console.error(`[quantify] chunk ${e/30} failed:`,t),u.push(t)}}let O=[],h=new Set;for(let e of E){let t=d.get(e.EVALUATION_ID);if(!t)continue;c.has(e.POSITION_GRADE)||h.add(e.POSITION_GRADE);let r=(0,s.K7)(t),o=await (0,a.ov)(e.EVALUATION_ID,r),n=await (0,a.vI)({evaluationId:e.EVALUATION_ID,employeeId:e.EMPLOYEE_ID,period:e.PERIOD,positionGrade:e.POSITION_GRADE,ai:r,effective:o,reasoning:t.reasoning,modelVersion:s.jT},c);await (0,i.E)("UPDATE hr.eval_quantified_scores SET ai_input_comment = $2 WHERE evaluation_id = $1",[e.EVALUATION_ID,e.COMMENT]),O.push({evaluation_id:e.EVALUATION_ID,employee_id:e.EMPLOYEE_ID,name:e.NAME,position_grade:e.POSITION_GRADE,scores:o,expectation_gap:n.expectationGap??0,standard_grade:n.standardGrade??"-"})}if(O.length>0)for(let e of[...new Set(E.map(e=>e.PERIOD))])await (0,a.LO)(e);return console.log(`[quantify] ${l.username} processed ${O.length}/${E.length} in ${Math.ceil(E.length/30)} batches`),o.R.json({processed:O.length,skipped:t.length-E.length,failed:E.length-O.length,batches:Math.ceil(E.length/30),missing_standards:[...h],chunk_errors:u,results:O})}catch(e){return console.error("Quantify error:",e),o.R.json({error:"定量化処理に失敗しました"},{status:500})}}},35636:(e,t,r)=>{r.d(t,{K7:()=>s,gq:()=>l,jT:()=>i});var o=r(91829);let i="claude-haiku-4-5",n=`全社共通の絶対スケールで採点してください。等級や役職による下駄履かせ・補正は一切しないでください。
同じ行動に対しては、新卒でも部長でも同じ点数をつけてください。

各軸のアンカー:
1 = ほぼ発揮されていない
2 = 部分的に発揮。担当業務の範囲内で受動的
3 = 担当業務を自律的に遂行できる標準的な水準
4 = チーム・複数案件に影響を与える水準
5 = 部門や全社に影響を与える卓越した水準`;function a(e){let t="number"==typeof e?e:Number(e);return Number.isFinite(t)?Math.max(1,Math.min(5,Math.round(t))):3}function s(e){return{growth:e.growth_score,expertise:e.expertise_score,leadership:e.leadership_score,problem_solving:e.problem_solving_score,collaboration:e.collaboration_score}}async function l(e){let t=e.map((e,t)=>`(${t+1}::int, ?)`).join(", "),r=e.map(e=>`あなたは人事評価の専門家です。以下の評価コメントを分析し、5軸のスコア(1-5)をJSON形式で回答してください。

${n}

【上司コメント】
${e.COMMENT||"(なし)"}

【自己評価コメント】
${e.SELF_COMMENT||"(なし)"}

以下のJSONのみを出力してください。他のテキストは不要です:
{"growth_score":1-5,"expertise_score":1-5,"leadership_score":1-5,"problem_solving_score":1-5,"collaboration_score":1-5,"reasoning":"採点根拠を日本語1-2文で。軸は成長性・専門性・リーダーシップ・課題解決力・協調性と日本語で書き、英語のキー名は書かない"}`),s=await (0,o.P)(`SELECT idx AS "IDX", SNOWFLAKE.CORTEX.COMPLETE('${i}', prompt) AS "RESPONSE"
     FROM (VALUES ${t}) AS t(idx, prompt)`,r),l=new Map;for(let t of s){let r=e[Number(t.IDX)-1];if(!r)continue;let o=function(e){let t=e.match(/\{[\s\S]*\}/);if(!t)return null;try{let e=JSON.parse(t[0]);return{growth_score:a(e.growth_score),expertise_score:a(e.expertise_score),leadership_score:a(e.leadership_score),problem_solving_score:a(e.problem_solving_score),collaboration_score:a(e.collaboration_score),reasoning:"string"==typeof e.reasoning?e.reasoning:""}}catch{return null}}(t.RESPONSE||"");if(!o){console.error(`[ai-scoring] LLM parse failed for eval ${r.EVALUATION_ID}`);continue}l.set(r.EVALUATION_ID,o)}return l}}}]);