"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[3271],{39171:(e,t,a)=>{a.d(t,{$R:()=>S,C2:()=>d,TK:()=>N,W:()=>R,ae:()=>A,ap:()=>s,e2:()=>n,h9:()=>E,i_:()=>T,p5:()=>O,pA:()=>l});var r=a(78571);let E=["growth","expertise","leadership","problem_solving","collaboration"],s={growth:"成長性",expertise:"専門性",leadership:"リーダーシップ",problem_solving:"課題解決力",collaboration:"協調性"},n=.001,i=[{min:1,grade:"S",label:"期待を大きく超える"},{min:.4,grade:"A",label:"期待を超える"},{min:-.4,grade:"B",label:"期待通り"},{min:-1,grade:"C",label:"期待をやや下回る"},{min:-1/0,grade:"D",label:"期待を大きく下回る"}];function _(e){return Math.round(10*e)/10}function o(e){return Math.round(100*e)/100}function A(e,t){let a=E.map(a=>{let r=e[a],{expected:E,weight:s}=t[a],n=r-E;return{axis:a,actual:r,expected:E,gap:n,weight:s,weightedGap:n*s}}),r=a.reduce((e,t)=>e+t.weightedGap,0),s=a.reduce((e,t)=>e+t.actual*t.weight,0),n=E.reduce((t,a)=>t+e[a],0)/E.length;return{expectationGap:o(r),compositeWeighted:_(s),compositeRaw:_(n),perAxis:a}}function S(e){for(let t of i)if(e>=t.min)return t.grade;return"D"}function d(e){for(let t of i)if(e>=t.min)return t.label;return i[i.length-1].label}function l(e){let t=r.Rn.indexOf(e);return t<=0?null:r.Rn[t-1]}function R(e,t,a){let r=l(t);if(!r||!a)return{nextGrade:r,readiness:"n_a",axesMet:0,axesTotal:E.length,shortfalls:[]};let s=[],n=0;for(let t of E){let r=e[t],E=a[t].expected;r>=E?n++:s.push({axis:t,actual:r,required:E,gap:o(r-E)})}return{nextGrade:r,readiness:n===E.length?"ready":n===E.length-1?"conditional":"not_ready",axesMet:n,axesTotal:E.length,shortfalls:s}}let N={ready:"昇格可",conditional:"条件付き",not_ready:"時期尚早",n_a:"対象外"};function O(e,t,a){let r=Object.keys(t);if(0===r.length||a<=0)return r.map(a=>({grade:a,targetRatio:t[a]??0,targetCount:0,actualCount:e[a]??0,delta:e[a]??0}));let E=r.map(r=>{let E=t[r]??0;return{grade:r,targetRatio:E,targetCount:Math.round(E*a),actualCount:e[r]??0,delta:0}}),s=a-E.reduce((e,t)=>e+t.targetCount,0);if(0!==s){let e=E.reduce((e,t)=>t.targetCount>e.targetCount?t:e,E[0]);e.targetCount+=s}for(let e of E)e.delta=e.actualCount-e.targetCount;return E}function T(e){return Math.abs(Object.values(e).reduce((e,t)=>e+t,0)-1)<n}},78571:(e,t,a)=>{a.d(t,{CO:()=>i,GY:()=>E,Rn:()=>s,gg:()=>n,lC:()=>o,z1:()=>_});let r={hr_admin:"HR_ADMIN",admin:"HR_ADMIN",hr_manager:"HR_MANAGER",manager:"HR_MANAGER",hr_viewer:"HR_VIEWER",viewer:"HR_VIEWER",line_manager:"LINE_MANAGER"};function E(e){let t=r[String(e??"").trim().toLowerCase()];return t||(console.warn(`[auth] unknown role ${JSON.stringify(e)}; falling back to HR_VIEWER`),"HR_VIEWER")}let s=["E1","D1","D2","M1","M2","S1","S2","J1","J2","J3"],n={E1:"役員",D1:"本部長級",D2:"部長級",M1:"課長級",M2:"課長代理級",S1:"係長級",S2:"副主任級",J1:"一般（上級）",J2:"一般（中級）",J3:"一般（初級）"},i={ATTRITION_AUC:.937,RELATIONSHIP_RMSE:.081,TRANSFER_FIT_RMSE:.0373},_={TENURE_MONTHS:"勤続月数",AVG_EVAL_SCORE:"平均評価スコア",EVAL_TREND:"評価推移",RISK_SIGNAL_COUNT:"リスクシグナル数",CAREER_CHANGE_COUNT:"キャリア変更回数",SENTIMENT_AVG:"感情スコア平均",SENTIMENT_TREND:"感情トレンド",MONTHS_SINCE_PROMOTION:"昇進後経過月数",TEAM_SIZE:"チーム人数",PREVIOUS_COMPANY_COUNT:"前職数",COMMUTE_TIME_MINUTES:"通勤時間(分)",SELF_EVAL_GAP:"自己評価ギャップ",PEER_COLLAB_SCORE:"ピア協調性",EVAL_CATEGORY_LATEST:"最新評価カテゴリ"},o={TENURE_MONTHS:"入社からの経過月数。短いと早期離職リスク、長すぎるとマンネリ化リスクの指標",AVG_EVAL_SCORE:"直近の人事評価スコアの平均値（1〜5）。低いと不満蓄積の可能性",EVAL_TREND:"評価スコアの変化傾向。負の値は評価低下を示し、モチベーション低下と相関",RISK_SIGNAL_COUNT:"1on1メモや面談記録から検出されたリスクシグナルの数",CAREER_CHANGE_COUNT:"過去の部署異動・職種変更の回数。多いと定着しにくい傾向",SENTIMENT_AVG:"1on1メモのテキストから算出した感情スコアの平均（-1〜1）",SENTIMENT_TREND:"感情スコアの変化傾向。負の値は感情の悪化を示す",MONTHS_SINCE_PROMOTION:"最後の昇進からの経過月数。長いと昇進停滞による不満の指標",TEAM_SIZE:"所属チームの人数。極端に大きい/小さいとストレス要因になりうる",PREVIOUS_COMPANY_COUNT:"転職回数。多いほど再度の転職リスクが高い傾向",COMMUTE_TIME_MINUTES:"自宅から職場までの通勤時間（分）。長いと離職リスク上昇",SELF_EVAL_GAP:"自己評価と上司評価の乖離。大きいと不満や認識ギャップの指標",PEER_COLLAB_SCORE:"同僚からの協調性評価スコア。低いとチーム内の人間関係に課題",EVAL_CATEGORY_LATEST:"直近の評価カテゴリ（S/A/B/C/D）を数値化した値",ONEONONE_SENTIMENT_AVG:"1on1面談テキストから算出した感情スコアの平均",AGE_DIFF:"上司との年齢差（歳）。大きいとコミュニケーションギャップの可能性",EVAL_GAP:"上司と部下の評価スコア差。大きいと評価の公平性に課題",PAIR_TENURE_MONTHS:"現在の上司-部下ペアとしての継続月数。短いと関係構築途上",SUBORDINATE_LEADERSHIP_SCORE:"部下から見た上司のリーダーシップ評価スコア"}},93271:(e,t,a)=>{a.r(t),a.d(t,{GET:()=>i,PATCH:()=>_});var r=a(35945),E=a(16757),s=a(23413),n=a(39171);async function i(e,t){let a=await (0,s.Ht)(),i=(0,s.cl)(a,["HR_ADMIN","HR_MANAGER"]);if(!i.ok)return r.R.json(i.body,{status:i.status});try{let{id:e}=await t.params,a=Number(e);if(!Number.isInteger(a))return r.R.json({error:"session_id が不正です"},{status:400});let s=await (0,E.E)(`SELECT cs.session_id AS "SESSION_ID", cs.session_name AS "SESSION_NAME",
         cs.period AS "PERIOD", cs.scope_dept_id AS "SCOPE_DEPT_ID", d.dept_name AS "DEPT_NAME",
         cs.scope_grade AS "SCOPE_GRADE",
         cs.target_distribution AS "TARGET_DISTRIBUTION", cs.status AS "STATUS",
         cs.facilitator AS "FACILITATOR", cs.notes AS "NOTES", cs.finalized_at AS "FINALIZED_AT"
       FROM hr.calibration_sessions cs
       LEFT JOIN hr.departments d ON cs.scope_dept_id = d.dept_id
       WHERE cs.session_id = $1`,[a]);if(0===s.length)return r.R.json({error:"調整会議が見つかりません"},{status:404});let i=s[0],_=await (0,E.E)(`SELECT ev.evaluation_id AS "EVALUATION_ID", e.employee_id AS "EMPLOYEE_ID",
         e.last_name || e.first_name AS "NAME", e.employee_code AS "EMPLOYEE_CODE",
         d.dept_name AS "DEPT_NAME", pos.grade AS "POSITION_GRADE", pos.title AS "POSITION_TITLE",
         eqs.growth_score AS "GROWTH_SCORE", eqs.expertise_score AS "EXPERTISE_SCORE",
         eqs.leadership_score AS "LEADERSHIP_SCORE", eqs.problem_solving_score AS "PROBLEM_SOLVING_SCORE",
         eqs.collaboration_score AS "COLLABORATION_SCORE",
         eqs.composite_score AS "COMPOSITE_SCORE", eqs.composite_raw AS "COMPOSITE_RAW",
         eqs.expectation_gap AS "EXPECTATION_GAP", eqs.standard_grade AS "STANDARD_GRADE",
         eqs.manual_grade AS "MANUAL_GRADE", eqs.manual_composite AS "MANUAL_COMPOSITE",
         eqs.dept_rank AS "DEPT_RANK", eqs.grade_rank AS "GRADE_RANK",
         eqs.next_grade AS "NEXT_GRADE", eqs.next_grade_axes_met AS "NEXT_GRADE_AXES_MET",
         eqs.promotion_readiness AS "PROMOTION_READINESS", eqs.promotion_shortfalls AS "PROMOTION_SHORTFALLS",
         eqs.ai_reasoning AS "AI_REASONING", ev.comment AS "COMMENT",
         ca.after_grade AS "ADJUSTED_GRADE", ca.reason AS "ADJUSTMENT_REASON",
         ev.grade_reason AS "MANAGER_GRADE_REASON",
         (SELECT json_agg(json_build_object('axis', o.axis, 'ai', o.ai_score, 'manager', o.manager_score,
                                            'reason', o.reason, 'by', o.updated_by) ORDER BY o.axis)
          FROM hr.eval_axis_overrides o WHERE o.evaluation_id = ev.evaluation_id) AS "MANAGER_OVERRIDES"
       FROM hr.evaluations ev
       JOIN hr.employees e ON ev.employee_id = e.employee_id
       JOIN hr.positions pos ON e.position_id = pos.position_id
       LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
       LEFT JOIN hr.eval_quantified_scores eqs ON eqs.evaluation_id = ev.evaluation_id
       LEFT JOIN LATERAL (
         SELECT after_grade, reason FROM hr.calibration_adjustments
         WHERE session_id = $1 AND evaluation_id = ev.evaluation_id
         ORDER BY created_at DESC LIMIT 1
       ) ca ON TRUE
       WHERE ev.period = $2
         AND ($3::int IS NULL OR e.dept_id IN (
               SELECT dept_id FROM hr.departments WHERE dept_id = $3 OR parent_dept_id = $3))
         AND ($4::text IS NULL OR pos.grade = $4)
         -- 調整できるのは定量化済みの人だけ。未定量化を含めると全社で1万件超・数MBになる
         AND eqs.evaluation_id IS NOT NULL
       ORDER BY eqs.expectation_gap DESC NULLS LAST`,[a,i.PERIOD,i.SCOPE_DEPT_ID,i.SCOPE_GRADE]),[{total:o}]=await (0,E.E)(`SELECT COUNT(*)::int AS total
       FROM hr.evaluations ev
       JOIN hr.employees e ON ev.employee_id = e.employee_id
       JOIN hr.positions pos ON e.position_id = pos.position_id
       WHERE ev.period = $1
         AND ($2::int IS NULL OR e.dept_id IN (
               SELECT dept_id FROM hr.departments WHERE dept_id = $2 OR parent_dept_id = $2))
         AND ($3::text IS NULL OR pos.grade = $3)`,[i.PERIOD,i.SCOPE_DEPT_ID,i.SCOPE_GRADE]),A={};for(let e of _){let t=e.ADJUSTED_GRADE??e.MANUAL_GRADE??e.STANDARD_GRADE;t&&(A[t]=(A[t]??0)+1)}let S=Object.values(A).reduce((e,t)=>e+t,0),d=(0,n.p5)(A,i.TARGET_DISTRIBUTION,S);return r.R.json({session:i,members:_,distribution:d,summary:{total:o,graded:S,ungraded:o-S,adjusted:_.filter(e=>e.ADJUSTED_GRADE).length,aligned:d.every(e=>0===e.delta)},readiness_labels:n.TK})}catch(e){return console.error("Calibration detail error:",e),r.R.json({error:"調整会議の詳細取得に失敗しました"},{status:500})}}async function _(e,t){let a=await (0,s.Ht)(),n=(0,s.cl)(a,["HR_ADMIN"]);if(!n.ok)return r.R.json(n.body,{status:n.status});let i=n.user;try{let{id:a}=await t.params,s=Number(a),{status:n,notes:_,target_distribution:o}=await e.json(),A=await (0,E.E)('SELECT status AS "STATUS" FROM hr.calibration_sessions WHERE session_id = $1',[s]);if(0===A.length)return r.R.json({error:"調整会議が見つかりません"},{status:404});if("finalized"===A[0].STATUS)return r.R.json({error:"確定済みの調整会議は変更できません"},{status:409});if(n&&!["draft","in_review","finalized"].includes(n))return r.R.json({error:"status が不正です"},{status:400});let[{written_back:S}]=await (0,E.E)(`WITH upd AS (
         UPDATE hr.calibration_sessions SET
           status = COALESCE($2, status),
           notes = COALESCE($3, notes),
           target_distribution = COALESCE($4::jsonb, target_distribution),
           finalized_at = CASE WHEN $2 = 'finalized' THEN NOW() ELSE finalized_at END
         WHERE session_id = $1
         RETURNING session_id
       ),
       latest AS (
         SELECT DISTINCT ON (evaluation_id) evaluation_id, after_grade
         FROM hr.calibration_adjustments
         WHERE session_id = $1 AND $2 = 'finalized'
         ORDER BY evaluation_id, created_at DESC
       ),
       wb AS (
         UPDATE hr.evaluations ev SET grade = latest.after_grade, updated_at = NOW()
         FROM latest
         WHERE ev.evaluation_id = latest.evaluation_id AND ev.grade IS DISTINCT FROM latest.after_grade
         RETURNING ev.evaluation_id
       )
       SELECT (SELECT COUNT(*) FROM wb)::int AS written_back`,[s,n??null,_??null,o?JSON.stringify(o):null]);return console.log(`[calibration] ${i.username} updated session ${s}`+(n?` -> ${n}`:"")+(S?` (wrote back ${S} grades)`:"")),r.R.json({ok:!0,written_back:S})}catch(e){return console.error("Calibration PATCH error:",e),r.R.json({error:"調整会議の更新に失敗しました"},{status:500})}}}}]);