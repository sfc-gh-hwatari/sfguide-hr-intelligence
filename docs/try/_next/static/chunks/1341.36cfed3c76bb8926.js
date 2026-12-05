"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1341],{39171:(e,a,r)=>{r.d(a,{$R:()=>d,C2:()=>p,TK:()=>S,W:()=>R,ae:()=>l,ap:()=>E,e2:()=>_,h9:()=>o,i_:()=>c,p5:()=>A,pA:()=>O});var t=r(78571);let o=["growth","expertise","leadership","problem_solving","collaboration"],E={growth:"成長性",expertise:"専門性",leadership:"リーダーシップ",problem_solving:"課題解決力",collaboration:"協調性"},_=.001,i=[{min:1,grade:"S",label:"期待を大きく超える"},{min:.4,grade:"A",label:"期待を超える"},{min:-.4,grade:"B",label:"期待通り"},{min:-1,grade:"C",label:"期待をやや下回る"},{min:-1/0,grade:"D",label:"期待を大きく下回る"}];function n(e){return Math.round(10*e)/10}function s(e){return Math.round(100*e)/100}function l(e,a){let r=o.map(r=>{let t=e[r],{expected:o,weight:E}=a[r],_=t-o;return{axis:r,actual:t,expected:o,gap:_,weight:E,weightedGap:_*E}}),t=r.reduce((e,a)=>e+a.weightedGap,0),E=r.reduce((e,a)=>e+a.actual*a.weight,0),_=o.reduce((a,r)=>a+e[r],0)/o.length;return{expectationGap:s(t),compositeWeighted:n(E),compositeRaw:n(_),perAxis:r}}function d(e){for(let a of i)if(e>=a.min)return a.grade;return"D"}function p(e){for(let a of i)if(e>=a.min)return a.label;return i[i.length-1].label}function O(e){let a=t.Rn.indexOf(e);return a<=0?null:t.Rn[a-1]}function R(e,a,r){let t=O(a);if(!t||!r)return{nextGrade:t,readiness:"n_a",axesMet:0,axesTotal:o.length,shortfalls:[]};let E=[],_=0;for(let a of o){let t=e[a],o=r[a].expected;t>=o?_++:E.push({axis:a,actual:t,required:o,gap:s(t-o)})}return{nextGrade:t,readiness:_===o.length?"ready":_===o.length-1?"conditional":"not_ready",axesMet:_,axesTotal:o.length,shortfalls:E}}let S={ready:"昇格可",conditional:"条件付き",not_ready:"時期尚早",n_a:"対象外"};function A(e,a,r){let t=Object.keys(a);if(0===t.length||r<=0)return t.map(r=>({grade:r,targetRatio:a[r]??0,targetCount:0,actualCount:e[r]??0,delta:e[r]??0}));let o=t.map(t=>{let o=a[t]??0;return{grade:t,targetRatio:o,targetCount:Math.round(o*r),actualCount:e[t]??0,delta:0}}),E=r-o.reduce((e,a)=>e+a.targetCount,0);if(0!==E){let e=o.reduce((e,a)=>a.targetCount>e.targetCount?a:e,o[0]);e.targetCount+=E}for(let e of o)e.delta=e.actualCount-e.targetCount;return o}function c(e){return Math.abs(Object.values(e).reduce((e,a)=>e+a,0)-1)<_}},78571:(e,a,r)=>{r.d(a,{CO:()=>i,GY:()=>o,Rn:()=>E,gg:()=>_,lC:()=>s,z1:()=>n});let t={hr_admin:"HR_ADMIN",admin:"HR_ADMIN",hr_manager:"HR_MANAGER",manager:"HR_MANAGER",hr_viewer:"HR_VIEWER",viewer:"HR_VIEWER",line_manager:"LINE_MANAGER"};function o(e){let a=t[String(e??"").trim().toLowerCase()];return a||(console.warn(`[auth] unknown role ${JSON.stringify(e)}; falling back to HR_VIEWER`),"HR_VIEWER")}let E=["E1","D1","D2","M1","M2","S1","S2","J1","J2","J3"],_={E1:"役員",D1:"本部長級",D2:"部長級",M1:"課長級",M2:"課長代理級",S1:"係長級",S2:"副主任級",J1:"一般（上級）",J2:"一般（中級）",J3:"一般（初級）"},i={ATTRITION_AUC:.937,RELATIONSHIP_RMSE:.081,TRANSFER_FIT_RMSE:.0373},n={TENURE_MONTHS:"勤続月数",AVG_EVAL_SCORE:"平均評価スコア",EVAL_TREND:"評価推移",RISK_SIGNAL_COUNT:"リスクシグナル数",CAREER_CHANGE_COUNT:"キャリア変更回数",SENTIMENT_AVG:"感情スコア平均",SENTIMENT_TREND:"感情トレンド",MONTHS_SINCE_PROMOTION:"昇進後経過月数",TEAM_SIZE:"チーム人数",PREVIOUS_COMPANY_COUNT:"前職数",COMMUTE_TIME_MINUTES:"通勤時間(分)",SELF_EVAL_GAP:"自己評価ギャップ",PEER_COLLAB_SCORE:"ピア協調性",EVAL_CATEGORY_LATEST:"最新評価カテゴリ"},s={TENURE_MONTHS:"入社からの経過月数。短いと早期離職リスク、長すぎるとマンネリ化リスクの指標",AVG_EVAL_SCORE:"直近の人事評価スコアの平均値（1〜5）。低いと不満蓄積の可能性",EVAL_TREND:"評価スコアの変化傾向。負の値は評価低下を示し、モチベーション低下と相関",RISK_SIGNAL_COUNT:"1on1メモや面談記録から検出されたリスクシグナルの数",CAREER_CHANGE_COUNT:"過去の部署異動・職種変更の回数。多いと定着しにくい傾向",SENTIMENT_AVG:"1on1メモのテキストから算出した感情スコアの平均（-1〜1）",SENTIMENT_TREND:"感情スコアの変化傾向。負の値は感情の悪化を示す",MONTHS_SINCE_PROMOTION:"最後の昇進からの経過月数。長いと昇進停滞による不満の指標",TEAM_SIZE:"所属チームの人数。極端に大きい/小さいとストレス要因になりうる",PREVIOUS_COMPANY_COUNT:"転職回数。多いほど再度の転職リスクが高い傾向",COMMUTE_TIME_MINUTES:"自宅から職場までの通勤時間（分）。長いと離職リスク上昇",SELF_EVAL_GAP:"自己評価と上司評価の乖離。大きいと不満や認識ギャップの指標",PEER_COLLAB_SCORE:"同僚からの協調性評価スコア。低いとチーム内の人間関係に課題",EVAL_CATEGORY_LATEST:"直近の評価カテゴリ（S/A/B/C/D）を数値化した値",ONEONONE_SENTIMENT_AVG:"1on1面談テキストから算出した感情スコアの平均",AGE_DIFF:"上司との年齢差（歳）。大きいとコミュニケーションギャップの可能性",EVAL_GAP:"上司と部下の評価スコア差。大きいと評価の公平性に課題",PAIR_TENURE_MONTHS:"現在の上司-部下ペアとしての継続月数。短いと関係構築途上",SUBORDINATE_LEADERSHIP_SCORE:"部下から見た上司のリーダーシップ評価スコア"}},91341:(e,a,r)=>{r.d(a,{$B:()=>_,LO:()=>i,ov:()=>s,vI:()=>n,zn:()=>E});var t=r(16757),o=r(39171);async function E(){return new Map((await (0,t.E)(`SELECT grade AS "GRADE",
      growth_expected AS "GROWTH_EXPECTED", growth_weight AS "GROWTH_WEIGHT",
      expertise_expected AS "EXPERTISE_EXPECTED", expertise_weight AS "EXPERTISE_WEIGHT",
      leadership_expected AS "LEADERSHIP_EXPECTED", leadership_weight AS "LEADERSHIP_WEIGHT",
      problem_solving_expected AS "PROBLEM_SOLVING_EXPECTED", problem_solving_weight AS "PROBLEM_SOLVING_WEIGHT",
      collaboration_expected AS "COLLABORATION_EXPECTED", collaboration_weight AS "COLLABORATION_WEIGHT"
     FROM hr.grade_score_standards`)).map(e=>[e.GRADE,{growth:{expected:Number(e.GROWTH_EXPECTED),weight:Number(e.GROWTH_WEIGHT)},expertise:{expected:Number(e.EXPERTISE_EXPECTED),weight:Number(e.EXPERTISE_WEIGHT)},leadership:{expected:Number(e.LEADERSHIP_EXPECTED),weight:Number(e.LEADERSHIP_WEIGHT)},problem_solving:{expected:Number(e.PROBLEM_SOLVING_EXPECTED),weight:Number(e.PROBLEM_SOLVING_WEIGHT)},collaboration:{expected:Number(e.COLLABORATION_EXPECTED),weight:Number(e.COLLABORATION_WEIGHT)}}]))}async function _(e){let a=await E(),r=await (0,t.E)(`SELECT eqs.id AS "ID", eqs.evaluation_id AS "EVALUATION_ID", eqs.period AS "PERIOD",
       eqs.growth_score AS "GROWTH_SCORE", eqs.expertise_score AS "EXPERTISE_SCORE",
       eqs.leadership_score AS "LEADERSHIP_SCORE", eqs.problem_solving_score AS "PROBLEM_SOLVING_SCORE",
       eqs.collaboration_score AS "COLLABORATION_SCORE", pos.grade AS "POSITION_GRADE"
     FROM hr.eval_quantified_scores eqs
     JOIN hr.employees e ON eqs.employee_id = e.employee_id
     JOIN hr.positions pos ON e.position_id = pos.position_id
     WHERE ($1::text IS NULL OR eqs.period = $1)
       AND eqs.growth_score IS NOT NULL`,[e]),_=0,i=0;for(let e of r){let r=a.get(e.POSITION_GRADE);if(!r){i++;continue}let E={growth:Number(e.GROWTH_SCORE),expertise:Number(e.EXPERTISE_SCORE),leadership:Number(e.LEADERSHIP_SCORE),problem_solving:Number(e.PROBLEM_SOLVING_SCORE),collaboration:Number(e.COLLABORATION_SCORE)},n=(0,o.ae)(E,r),s=(0,o.$R)(n.expectationGap),l=(0,o.pA)(e.POSITION_GRADE),d=l?a.get(l)??null:null,p=(0,o.W)(E,e.POSITION_GRADE,d);await (0,t.E)(`UPDATE hr.eval_quantified_scores SET
         composite_score = $2, composite_raw = $3, expectation_gap = $4, standard_grade = $5,
         next_grade = $6, next_grade_axes_met = $7, promotion_readiness = $8,
         promotion_shortfalls = $9, ai_recommended_grade = $5, updated_at = NOW()
       WHERE id = $1`,[e.ID,n.compositeWeighted,n.compositeRaw,n.expectationGap,s,p.nextGrade,p.axesMet,p.readiness,JSON.stringify(p.shortfalls)]),_++}let n=[...new Set(r.map(e=>e.PERIOD))];for(let e of n)await (0,t.E)(`WITH ranked AS (
         SELECT eqs.id,
           RANK() OVER (PARTITION BY e.dept_id
                        ORDER BY COALESCE(eqs.manual_composite, eqs.expectation_gap) DESC NULLS LAST) AS d_rank,
           RANK() OVER (PARTITION BY pos.grade
                        ORDER BY COALESCE(eqs.manual_composite, eqs.expectation_gap) DESC NULLS LAST) AS g_rank
         FROM hr.eval_quantified_scores eqs
         JOIN hr.employees e ON eqs.employee_id = e.employee_id
         JOIN hr.positions pos ON e.position_id = pos.position_id
         WHERE eqs.period = $1
       )
       UPDATE hr.eval_quantified_scores SET dept_rank = ranked.d_rank, grade_rank = ranked.g_rank
       FROM ranked WHERE eval_quantified_scores.id = ranked.id`,[e]);return{updated:_,skipped:i,periods:n}}async function i(e){await (0,t.E)(`WITH ranked AS (
       SELECT eqs.id,
         RANK() OVER (PARTITION BY e.dept_id
                      ORDER BY COALESCE(eqs.manual_composite, eqs.expectation_gap) DESC NULLS LAST) AS d_rank,
         RANK() OVER (PARTITION BY pos.grade
                      ORDER BY COALESCE(eqs.manual_composite, eqs.expectation_gap) DESC NULLS LAST) AS g_rank
       FROM hr.eval_quantified_scores eqs
       JOIN hr.employees e ON eqs.employee_id = e.employee_id
       JOIN hr.positions pos ON e.position_id = pos.position_id
       WHERE eqs.period = $1
     )
     UPDATE hr.eval_quantified_scores SET dept_rank = ranked.d_rank, grade_rank = ranked.g_rank
     FROM ranked WHERE eval_quantified_scores.id = ranked.id`,[e])}async function n(e,a){let r=a??await E(),_=r.get(e.positionGrade)??null,i=e.effective,n=_?(0,o.ae)(i,_):null,s=(0,o.pA)(e.positionGrade),l=s?r.get(s)??null:null,d=(0,o.W)(i,e.positionGrade,l),p=Math.round(Object.values(i).reduce((e,a)=>e+a,0)/5*10)/10,O=n?n.expectationGap:null,R=null===O?null:(0,o.$R)(O),S=R;return e.ai&&_&&(S=(0,o.$R)((0,o.ae)(e.ai,_).expectationGap)),await (0,t.E)(`INSERT INTO hr.eval_quantified_scores
       (evaluation_id, employee_id, period,
        growth_score, expertise_score, leadership_score, problem_solving_score, collaboration_score,
        composite_score, composite_raw, expectation_gap, standard_grade,
        next_grade, next_grade_axes_met, promotion_readiness, promotion_shortfalls,
        ai_recommended_grade, ai_reasoning, model_version)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     ON CONFLICT (evaluation_id) DO UPDATE SET
       growth_score = EXCLUDED.growth_score, expertise_score = EXCLUDED.expertise_score,
       leadership_score = EXCLUDED.leadership_score, problem_solving_score = EXCLUDED.problem_solving_score,
       collaboration_score = EXCLUDED.collaboration_score, composite_score = EXCLUDED.composite_score,
       composite_raw = EXCLUDED.composite_raw, expectation_gap = EXCLUDED.expectation_gap,
       standard_grade = EXCLUDED.standard_grade, next_grade = EXCLUDED.next_grade,
       next_grade_axes_met = EXCLUDED.next_grade_axes_met,
       promotion_readiness = EXCLUDED.promotion_readiness,
       promotion_shortfalls = EXCLUDED.promotion_shortfalls,
       ai_recommended_grade = EXCLUDED.ai_recommended_grade,
       ai_reasoning = COALESCE(EXCLUDED.ai_reasoning, hr.eval_quantified_scores.ai_reasoning),
       model_version = COALESCE(EXCLUDED.model_version, hr.eval_quantified_scores.model_version),
       updated_at = NOW()`,[e.evaluationId,e.employeeId,e.period,i.growth,i.expertise,i.leadership,i.problem_solving,i.collaboration,n?n.compositeWeighted:p,p,O,R,d.nextGrade,d.axesMet,d.readiness,JSON.stringify(d.shortfalls),S,e.reasoning??null,e.modelVersion??null]),{expectationGap:O,standardGrade:R}}async function s(e,a){let r=await (0,t.E)(`SELECT axis AS "AXIS", manager_score AS "MANAGER_SCORE", ai_score AS "AI_SCORE"
     FROM hr.eval_axis_overrides WHERE evaluation_id = $1`,[e]),o={...a};for(let E of r){let r=E.AXIS,_=a[r];if(Number(E.MANAGER_SCORE)===_){await (0,t.E)("DELETE FROM hr.eval_axis_overrides WHERE evaluation_id = $1 AND axis = $2",[e,r]);continue}o[r]=Number(E.MANAGER_SCORE),(null===E.AI_SCORE||Number(E.AI_SCORE)!==_)&&await (0,t.E)(`UPDATE hr.eval_axis_overrides SET ai_score = $3, ai_changed = true
         WHERE evaluation_id = $1 AND axis = $2`,[e,r,_])}return o}}}]);