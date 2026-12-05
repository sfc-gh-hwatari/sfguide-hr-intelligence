"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[3407],{13407:(e,a,r)=>{r.r(a),r.d(a,{GET:()=>_,POST:()=>n});var t=r(35945),s=r(16757),o=r(23413);let i=["S","A","B","C","D"];async function n(e,a){let r=await (0,o.Ht)(),n=(0,o.cl)(r,["HR_ADMIN"]);if(!n.ok)return t.R.json(n.body,{status:n.status});let _=n.user;try{let{id:r}=await a.params,o=Number(r),{evaluation_id:n,after_grade:E,reason:u}=await e.json();if(!n||!E)return t.R.json({error:"evaluation_id と after_grade は必須です"},{status:400});if(!i.includes(E))return t.R.json({error:"グレードは S/A/B/C/D で指定してください"},{status:400});if(!u||u.trim().length<5)return t.R.json({error:"調整理由は5文字以上で入力してください"},{status:400});let A=await (0,s.E)('SELECT status AS "STATUS", scope_grade AS "SCOPE_GRADE" FROM hr.calibration_sessions WHERE session_id = $1',[o]);if(0===A.length)return t.R.json({error:"調整会議が見つかりません"},{status:404});if("finalized"===A[0].STATUS)return t.R.json({error:"確定済みの調整会議は変更できません"},{status:409});let d=await (0,s.E)(`SELECT ev.employee_id AS "EMPLOYEE_ID",
         eqs.standard_grade AS "STANDARD_GRADE", eqs.manual_grade AS "MANUAL_GRADE",
         eqs.composite_score AS "COMPOSITE_SCORE", eqs.manual_composite AS "MANUAL_COMPOSITE",
         pos.grade AS "POSITION_GRADE"
       FROM hr.evaluations ev
       JOIN hr.employees e ON ev.employee_id = e.employee_id
       LEFT JOIN hr.positions pos ON e.position_id = pos.position_id
       LEFT JOIN hr.eval_quantified_scores eqs ON eqs.evaluation_id = ev.evaluation_id
       WHERE ev.evaluation_id = $1`,[n]);if(0===d.length)return t.R.json({error:"評価が見つかりません"},{status:404});let l=d[0],R=A[0].SCOPE_GRADE;if(R&&l.POSITION_GRADE!==R)return t.R.json({error:`この会議の対象は等級 ${R} です（対象者は ${l.POSITION_GRADE??"-"}）`},{status:400});let S=l.MANUAL_GRADE??l.STANDARD_GRADE,c=l.MANUAL_COMPOSITE??l.COMPOSITE_SCORE;if(S===E)return t.R.json({error:`現在のグレード（${E}）と同じです。変更するグレードを選んでください`},{status:400});return await (0,s.E)(`INSERT INTO hr.calibration_adjustments
         (session_id, evaluation_id, employee_id, before_grade, after_grade,
          before_composite, after_composite, reason, adjusted_by)
       VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)`,[o,n,l.EMPLOYEE_ID,S,E,c,u.trim(),_.username]),await (0,s.E)(`UPDATE hr.eval_quantified_scores
       SET manual_grade = $2, manual_note = $3, updated_at = NOW()
       WHERE evaluation_id = $1`,[n,E,`[調整会議] ${u.trim()}`]),console.log(`[calibration] ${_.username} adjusted eval ${n}: ${S??"-"} -> ${E}`),t.R.json({ok:!0,before_grade:S,after_grade:E})}catch(e){return console.error("Calibration adjust error:",e),t.R.json({error:"調整の記録に失敗しました"},{status:500})}}async function _(e,a){let r=await (0,o.Ht)(),i=(0,o.cl)(r,["HR_ADMIN","HR_MANAGER"]);if(!i.ok)return t.R.json(i.body,{status:i.status});try{let{id:e}=await a.params,r=await (0,s.E)(`SELECT ca.adjustment_id AS "ADJUSTMENT_ID", ca.evaluation_id AS "EVALUATION_ID",
         e.last_name || e.first_name AS "NAME", e.employee_code AS "EMPLOYEE_CODE",
         ca.before_grade AS "BEFORE_GRADE", ca.after_grade AS "AFTER_GRADE",
         ca.reason AS "REASON", ca.adjusted_by AS "ADJUSTED_BY", ca.created_at AS "CREATED_AT"
       FROM hr.calibration_adjustments ca
       JOIN hr.employees e ON ca.employee_id = e.employee_id
       WHERE ca.session_id = $1
       ORDER BY ca.created_at DESC`,[Number(e)]);return t.R.json({adjustments:r})}catch(e){return console.error("Calibration adjustments GET error:",e),t.R.json({error:"調整履歴の取得に失敗しました"},{status:500})}}}}]);