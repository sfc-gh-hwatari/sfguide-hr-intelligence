"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1646],{81646:(e,a,r)=>{r.r(a),r.d(a,{GET:()=>_,PUT:()=>i});var s=r(35945),o=r(16757),t=r(23413);async function _(e){let a=await (0,t.Ht)();if(!a)return s.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:r}=new URL(e.url),_=r.get("honbu"),i=r.get("dept_id"),n=r.get("period"),E=r.get("grade"),d=r.get("sort_by")||"composite",A="asc"===r.get("order")?"ASC":"DESC";if(!n)return s.R.json({error:"period は必須です"},{status:400});let l=[n],p=2,S="";if(i){let e=Number(i);if(isNaN(e))return s.R.json({error:"Invalid dept_id"},{status:400});S=`AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${p} OR parent_dept_id = $${p+1})`,l.push(e,e),p+=2}else if(_){let e=Number(_);if(isNaN(e))return s.R.json({error:"Invalid honbu"},{status:400});S=`AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${p} OR parent_dept_id = $${p+1})`,l.push(e,e),p+=2}let R=(0,t.is)(a);if(R){let e=R.map(e=>(l.push(e),`$${p++}`)).join(",");S+=` AND e.dept_id IN (${e})`}let O="";E&&(O=`AND pos.grade = $${p}`,l.push(E),p++);let u={gap:"eqs.expectation_gap",composite:"COALESCE(eqs.manual_composite, eqs.composite_score)",growth:"eqs.growth_score",expertise:"eqs.expertise_score",leadership:"eqs.leadership_score",problem_solving:"eqs.problem_solving_score",collaboration:"eqs.collaboration_score",eval_score:"ev.score",dept_rank:"eqs.dept_rank",grade_rank:"eqs.grade_rank"},N=u[d]||u.gap,T=await (0,o.E)(`
      SELECT
        e.employee_id AS "EMPLOYEE_ID",
        e.last_name || e.first_name AS "NAME",
        e.employee_code AS "EMPLOYEE_CODE",
        d.dept_name AS "DEPT_NAME",
        pos.grade AS "GRADE",
        pos.title AS "POSITION_TITLE",
        ev.evaluation_id AS "EVALUATION_ID",
        ev.score AS "EVAL_SCORE",
        ev.grade AS "EVAL_GRADE",
        ev.comment AS "COMMENT",
        ev.self_comment AS "SELF_COMMENT",
        ev.status AS "EVAL_STATUS",
        eqs.growth_score AS "GROWTH",
        eqs.expertise_score AS "EXPERTISE",
        eqs.leadership_score AS "LEADERSHIP",
        eqs.problem_solving_score AS "PROBLEM_SOLVING",
        eqs.collaboration_score AS "COLLABORATION",
        eqs.composite_score AS "AI_COMPOSITE",
        eqs.ai_recommended_grade AS "AI_GRADE",
        eqs.ai_reasoning AS "AI_REASONING",
        eqs.manual_composite AS "MANUAL_COMPOSITE",
        eqs.manual_grade AS "MANUAL_GRADE",
        eqs.manual_note AS "MANUAL_NOTE",
        eqs.dept_rank AS "DEPT_RANK",
        eqs.grade_rank AS "GRADE_RANK",
        eqs.composite_raw AS "COMPOSITE_RAW",
        eqs.expectation_gap AS "EXPECTATION_GAP",
        eqs.standard_grade AS "STANDARD_GRADE",
        eqs.next_grade AS "NEXT_GRADE",
        eqs.next_grade_axes_met AS "NEXT_GRADE_AXES_MET",
        eqs.promotion_readiness AS "PROMOTION_READINESS",
        eqs.promotion_shortfalls AS "PROMOTION_SHORTFALLS",
        gss.growth_expected AS "EXP_GROWTH",
        gss.expertise_expected AS "EXP_EXPERTISE",
        gss.leadership_expected AS "EXP_LEADERSHIP",
        gss.problem_solving_expected AS "EXP_PROBLEM_SOLVING",
        gss.collaboration_expected AS "EXP_COLLABORATION",
        ea.extracted_strengths AS "STRENGTHS",
        ea.extracted_improvements AS "IMPROVEMENTS",
        ea.sentiment_score AS "SENTIMENT",
        ea.category AS "CATEGORY",
        ev.grade_reason AS "MANAGER_GRADE_REASON",
        ev.return_reason AS "RETURN_REASON",
        (SELECT json_agg(json_build_object('axis', o.axis, 'ai', o.ai_score, 'manager', o.manager_score,
                                           'reason', o.reason, 'by', o.updated_by) ORDER BY o.axis)
         FROM hr.eval_axis_overrides o WHERE o.evaluation_id = ev.evaluation_id) AS "MANAGER_OVERRIDES"
      FROM hr.evaluations ev
      JOIN hr.employees e ON ev.employee_id = e.employee_id
      JOIN hr.departments d ON e.dept_id = d.dept_id
      JOIN hr.positions pos ON e.position_id = pos.position_id
      LEFT JOIN hr.eval_quantified_scores eqs ON ev.evaluation_id = eqs.evaluation_id
      LEFT JOIN hr.grade_score_standards gss ON pos.grade = gss.grade
      LEFT JOIN hr.evaluation_analysis ea ON ev.evaluation_id = ea.evaluation_id
      WHERE ev.period = $1 AND e.status = 'active'
        ${S}
        ${O}
      ORDER BY ${N} ${A} NULLS LAST, e.last_name
    `,l),c={},m={},I=0,g=0,v=0,L=0;for(let e of T){let a=e.STANDARD_GRADE||e.MANUAL_GRADE||e.EVAL_GRADE||"?";c[a]=(c[a]||0)+1;let r=e.MANUAL_COMPOSITE??e.AI_COMPOSITE;null!=r&&(I+=Number(r),g++);let s=e.EXPECTATION_GAP;null!=s&&(v+=Number(s),L++);let o=e.PROMOTION_READINESS;o&&(m[o]=(m[o]||0)+1)}let q=await (0,o.E)("SELECT DISTINCT period FROM hr.evaluations WHERE period IS NOT NULL ORDER BY period DESC LIMIT 12"),D=await (0,o.E)("SELECT DISTINCT period FROM hr.eval_quantified_scores ORDER BY period DESC");return s.R.json({availablePeriods:q.map(e=>e.period),quantifiedPeriods:D.map(e=>e.period),employees:T,summary:{total:T.length,gradeDistribution:c,readinessDistribution:m,avgComposite:g>0?Math.round(I/g*10)/10:null,avgExpectationGap:L>0?Math.round(v/L*100)/100:null,quantified:g,unquantified:T.length-g}})}catch(e){return console.error("Cross-review error:",e),s.R.json({error:"横断レビューデータの取得に失敗しました"},{status:500})}}async function i(e){let a=await (0,t.Ht)();if(!a||"HR_ADMIN"!==a.role&&"HR_MANAGER"!==a.role)return s.R.json({error:"権限がありません"},{status:403});try{let{updates:a}=await e.json();if(!a||!Array.isArray(a))return s.R.json({error:"updates 配列が必要です"},{status:400});let r=0;for(let e of a)await (0,o.E)(`
        UPDATE hr.eval_quantified_scores
        SET manual_composite = $1, manual_grade = $2, manual_note = $3, updated_at = NOW()
        WHERE evaluation_id = $4
      `,[e.manual_composite??null,e.manual_grade??null,e.manual_note??null,e.evaluation_id]),r++;if(r>0)for(let{period:e}of(await (0,o.E)(`
        SELECT DISTINCT period FROM hr.eval_quantified_scores
        WHERE evaluation_id = ANY($1)
      `,[a.map(e=>e.evaluation_id)])))await (0,o.E)(`
          WITH ranked AS (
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
          FROM ranked WHERE eval_quantified_scores.id = ranked.id
        `,[e]);return s.R.json({updated:r})}catch(e){return console.error("Cross-review update error:",e),s.R.json({error:"更新に失敗しました"},{status:500})}}}}]);