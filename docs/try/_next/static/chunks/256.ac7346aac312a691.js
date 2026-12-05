"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[256],{256:(e,i,r)=>{r.r(i),r.d(i,{GET:()=>l});var s=r(35945),t=r(16757),E=r(91829),a=r(23413);async function l(e){if(!await (0,a.Ht)())return s.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:i}=new URL(e.url),r=i.get("employee_id"),a=i.get("to_dept_id");if(!r||!a)return s.R.json({error:"employee_id and to_dept_id are required"},{status:400});let l=Number(r),o=Number(a);if(isNaN(l)||isNaN(o))return s.R.json({error:"Invalid parameters"},{status:400});let[n,_,d,N,A]=await Promise.all([(0,t.E)(`
        SELECT s.skill_name AS "SKILL_NAME", es.proficiency AS "PROFICIENCY", s.category AS "CATEGORY"
        FROM hr.employee_skills es
        JOIN hr.skills s ON es.skill_id = s.skill_id
        WHERE es.employee_id = $1
        ORDER BY es.proficiency DESC
      `,[l]),(0,t.E)(`
        SELECT s.skill_name AS "SKILL_NAME", ROUND(AVG(es.proficiency)::numeric, 1)::float AS "AVG_PROF"
        FROM hr.employee_skills es
        JOIN hr.employees e ON es.employee_id = e.employee_id
        JOIN hr.skills s ON es.skill_id = s.skill_id
        WHERE e.dept_id = $1 AND e.status = 'active' AND es.proficiency >= 3
        GROUP BY s.skill_name
        ORDER BY "AVG_PROF" DESC LIMIT 8
      `,[o]),(0,t.E)(`
        SELECT ROUND(AVG(score)::numeric, 2)::float AS "AVG_SCORE"
        FROM hr.evaluations WHERE employee_id = $1
      `,[l]),(0,t.E)(`
        SELECT EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE",
          p.grade AS "GRADE", d.dept_name AS "DEPT_NAME",
          e.last_name || e.first_name AS "NAME"
        FROM hr.employees e
        JOIN hr.positions p ON e.position_id = p.position_id
        JOIN hr.departments d ON e.dept_id = d.dept_id
        WHERE e.employee_id = $1
      `,[l]),(0,t.E)(`
        SELECT dept_name AS "DEPT_NAME" FROM hr.departments WHERE dept_id = $1
      `,[o])]),R=_.map(e=>e.SKILL_NAME),p=new Set(n.map(e=>e.SKILL_NAME)),m=R.filter(e=>p.has(e)),O=R.filter(e=>!p.has(e)),S=R.length>0?Math.round(m.length/R.length*100):50,u=d[0]?.AVG_SCORE||3,h=Math.min(100,Math.round(u/5*100)),c=N[0]?.TENURE||0,M=c>=3?Math.min(100,60+3*c):Math.max(20,20*c),C=Math.round(.5*S+.3*h+.2*M),L=N[0]?.NAME||"不明",I=N[0]?.GRADE||"不明",T=N[0]?.DEPT_NAME||"不明",y=A[0]?.DEPT_NAME||"不明",$=`あなたは人事コンサルタントです。以下の異動候補について、配置マッチ度の根拠を日本語で3〜4文で簡潔に述べてください。

社員: ${L}（${I}）
現在の部署: ${T}
異動先: ${y}
保有スキル: ${n.map(e=>`${e.SKILL_NAME}(${e.PROFICIENCY})`).join(", ")}
異動先で求められるスキル: ${R.join(", ")}
マッチしたスキル: ${m.join(", ")||"なし"}
不足スキル: ${O.join(", ")||"なし"}
平均評価スコア: ${Number(u).toFixed(1)}/5.0
勤続年数: ${c}年
総合マッチ度: ${C}%

根拠を述べてください:`,k=await (0,E.P)(`
      SELECT SNOWFLAKE.CORTEX.COMPLETE('claude-haiku-4-5', ?) AS REASON
    `,[$]),f=k[0]?.REASON||"AI分析結果を取得できませんでした。",D={matchScore:C,skillScore:S,evalScore:h,tenureScore:M,matchedSkills:m,missingSkills:O,empSkills:n.map(e=>({name:e.SKILL_NAME,proficiency:e.PROFICIENCY})),requiredSkills:R,avgEvalScore:u,tenureYears:c,reason:f};return s.R.json(D)}catch(e){return console.error("Match error:",e),s.R.json({error:"Failed to compute match"},{status:500})}}}}]);