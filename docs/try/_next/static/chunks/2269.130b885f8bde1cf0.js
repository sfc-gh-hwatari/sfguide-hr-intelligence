"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[2269],{52269:(e,E,i)=>{i.r(E),i.d(E,{POST:()=>A});var s=i(35945),r=i(16757),_=i(91829),l=i(80814),t=i(23413);async function A(e){if(!await (0,t.Ht)())return s.R.json({error:"認証が必要です"},{status:401});try{let{targetEmployeeId:E,candidateEmployeeId:i,vacantDeptId:t,vacantGrade:A}=await e.json();if(!i||!t)return s.R.json({error:"Missing required fields"},{status:400});let R=[(0,r.E)(`
        SELECT e.last_name || e.first_name AS "NAME", p.grade AS "GRADE", d.dept_name AS "DEPT_NAME",
          p.title AS "POSITION_TITLE",
          EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE",
          COALESCE((SELECT ROUND(AVG(ev.score)::numeric,1)::float FROM hr.evaluations ev WHERE ev.employee_id = e.employee_id), 0) AS "AVG_EVAL"
        FROM hr.employees e
        JOIN hr.positions p ON e.position_id = p.position_id
        JOIN hr.departments d ON e.dept_id = d.dept_id
        WHERE e.employee_id = $1
      `,[i]),(0,r.E)(`
        SELECT s.skill_name AS "SKILL_NAME", es.proficiency AS "PROFICIENCY"
        FROM hr.employee_skills es
        JOIN hr.skills s ON es.skill_id = s.skill_id
        WHERE es.employee_id = $1
        ORDER BY es.proficiency DESC LIMIT 5
      `,[i]),(0,r.E)(`
        SELECT dept_name AS "DEPT_NAME" FROM hr.departments WHERE dept_id = $1
      `,[t])],o=await (0,l.I)(),S="pg_lake"===o?(0,r.E)(`
          SELECT risk_label AS "RISK_LABEL", risk_score AS "RISK_SCORE"
          FROM hr_lake.prediction_results
          WHERE employee_id = $1
        `,[i]):(0,_.P)(`
          SELECT pr.RISK_LABEL, pr.RISK_SCORE
          FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr
          WHERE pr.EMPLOYEE_ID = ? AND pr.MODEL_VERSION = (
            SELECT MAX(MODEL_VERSION) FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS WHERE EMPLOYEE_ID = ?
          )
        `,[i,i]),O=null,n=null;E&&(O=(0,r.E)(`
        SELECT e.last_name || e.first_name AS "NAME", p.grade AS "GRADE", d.dept_name AS "DEPT_NAME",
          p.title AS "POSITION_TITLE",
          EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE",
          COALESCE((SELECT ROUND(AVG(ev.score)::numeric,1)::float FROM hr.evaluations ev WHERE ev.employee_id = e.employee_id), 0) AS "AVG_EVAL"
        FROM hr.employees e
        JOIN hr.positions p ON e.position_id = p.position_id
        JOIN hr.departments d ON e.dept_id = d.dept_id
        WHERE e.employee_id = $1
      `,[E]),n=(0,r.E)(`
        SELECT s.skill_name AS "SKILL_NAME", es.proficiency AS "PROFICIENCY"
        FROM hr.employee_skills es
        JOIN hr.skills s ON es.skill_id = s.skill_id
        WHERE es.employee_id = $1
        ORDER BY es.proficiency DESC LIMIT 5
      `,[E]));let[I,a,p,N]=await Promise.all([Promise.all(R),S,O||Promise.resolve(null),n||Promise.resolve(null)]),T=I[0][0],d=I[1],L=I[2][0]?.DEPT_NAME||"不明",C=a[0],M="";if(E&&p&&N){let e=p[0];e&&(M=`
【前任者情報】
氏名: ${e.NAME}（${e.GRADE}）
部署: ${e.DEPT_NAME} / ${e.POSITION_TITLE}
勤続: ${e.TENURE}年
平均評価: ${e.AVG_EVAL}/5.0
スキル: ${N.map(e=>`${e.SKILL_NAME}(L${e.PROFICIENCY})`).join(", ")}`)}let m=`あなたは大手企業の人事コンサルタントです。以下の玉突き人事シミュレーションにおける候補者の適性を評価してください。

【空席ポジション】
部署: ${L}
等級: ${A}
${M}

【候補者情報】
氏名: ${T?.NAME}（${T?.GRADE}）
部署: ${T?.DEPT_NAME} / ${T?.POSITION_TITLE}
勤続: ${T?.TENURE}年
平均評価: ${T?.AVG_EVAL}/5.0
スキル: ${d.map(e=>`${e.SKILL_NAME}(L${e.PROFICIENCY})`).join(", ")}
離職リスク: ${C?`${C.RISK_LABEL}（${(100*Number(C.RISK_SCORE)).toFixed(0)}%）`:"不明"}

以下の観点で日本語で簡潔に評価してください（合計5〜6文）:
1. 候補者の強み（スキル・経験の観点）
2. 前任者との比較（前任者情報がある場合）
3. リスクや懸念点
4. 総合評価（推薦度: ◎/○/△）`,$=await (0,_.P)(`
      SELECT SNOWFLAKE.CORTEX.COMPLETE('claude-haiku-4-5', ?) AS COMMENT
    `,[m]),P=$[0]?.COMMENT||"AI分析結果を取得できませんでした。";return s.R.json({comment:P})}catch(e){return console.error("AI comment error:",e),s.R.json({error:"Failed to generate AI comment"},{status:500})}}},80814:(e,E,i)=>{i.d(E,{I:()=>s});async function s(){return"pg_lake"}}}]);