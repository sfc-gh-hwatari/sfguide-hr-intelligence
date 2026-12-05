"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1226],{91226:(e,E,i)=>{i.r(E),i.d(E,{GET:()=>r});var s=i(35945),l=i(16757),t=i(91829),a=i(23413);async function r(e){if(!await (0,a.Ht)())return s.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:E}=new URL(e.url),i=E.get("employee_id"),a=E.get("to_dept_id");if(!i||!a)return s.R.json({error:"employee_id and to_dept_id are required"},{status:400});let r=Number(i),o=Number(a);if(isNaN(r)||isNaN(o))return s.R.json({error:"Invalid parameters"},{status:400});let[A,_]=await Promise.all([(0,l.E)(`
        SELECT e.last_name || e.first_name AS "NAME",
          p.grade AS "GRADE", d.dept_name AS "DEPT_NAME",
          EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE",
          COALESCE(ev.avg_score, 0)::float AS "AVG_EVAL"
        FROM hr.employees e
        JOIN hr.positions p ON e.position_id = p.position_id
        JOIN hr.departments d ON e.dept_id = d.dept_id
        LEFT JOIN (
          SELECT employee_id, ROUND(AVG(score)::numeric, 2)::float AS avg_score
          FROM hr.evaluations GROUP BY employee_id
        ) ev ON ev.employee_id = e.employee_id
        WHERE e.employee_id = $1
      `,[r]),(0,l.E)(`
        SELECT s.skill_name AS "SKILL_NAME", es.proficiency AS "PROFICIENCY"
        FROM hr.employee_skills es
        JOIN hr.skills s ON es.skill_id = s.skill_id
        WHERE es.employee_id = $1
        ORDER BY es.proficiency DESC
      `,[r])]);if(!A.length)return s.R.json({error:"Employee not found"},{status:404});let n=A[0],R=(await (0,l.E)(`
      SELECT e.employee_id AS "EMPLOYEE_ID",
        e.last_name || e.first_name AS "NAME",
        p.grade AS "GRADE", p.title AS "POSITION_TITLE",
        EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE",
        COALESCE(ev.avg_score, 0)::float AS "AVG_EVAL",
        COALESCE(sk.skills, '') AS "SKILLS"
      FROM hr.employees e
      JOIN hr.positions p ON e.position_id = p.position_id
      LEFT JOIN (
        SELECT employee_id, ROUND(AVG(score)::numeric, 2)::float AS avg_score
        FROM hr.evaluations GROUP BY employee_id
      ) ev ON ev.employee_id = e.employee_id
      LEFT JOIN (
        SELECT es2.employee_id,
          STRING_AGG(s2.skill_name || '(' || es2.proficiency || ')', ', ' ORDER BY es2.proficiency DESC) AS skills
        FROM hr.employee_skills es2
        JOIN hr.skills s2 ON es2.skill_id = s2.skill_id
        GROUP BY es2.employee_id
      ) sk ON sk.employee_id = e.employee_id
      WHERE e.dept_id = $1 AND e.status = 'active' AND p.grade = $2
      ORDER BY ev.avg_score DESC NULLS LAST
    `,[o,n.GRADE])).map(e=>({employeeId:e.EMPLOYEE_ID,name:e.NAME,grade:e.GRADE,positionTitle:e.POSITION_TITLE,tenure:e.TENURE,avgEval:e.AVG_EVAL,skills:e.SKILLS})),p=await (0,l.E)(`
      SELECT dept_name AS "DEPT_NAME" FROM hr.departments WHERE dept_id = $1
    `,[o]),d=p[0]?.DEPT_NAME||"不明",N="",S=_.map(e=>`${e.SKILL_NAME}(${e.PROFICIENCY})`).join(", ");if(0===R.length){let e=`あなたは人事コンサルタントです。以下の社員の異動先${d}への配置について、同ランク（${n.GRADE}）の社員が現在いないことを踏まえ、この社員の適性を日本語200文字以内で分析してください。

社員: ${n.NAME}（${n.GRADE}）
現部署: ${n.DEPT_NAME}
異動先: ${d}
保有スキル: ${S}
平均評価: ${n.AVG_EVAL}/5.0
勤続: ${n.TENURE}年

分析:`,E=await (0,t.P)(`
        SELECT SNOWFLAKE.CORTEX.COMPLETE('claude-haiku-4-5', ?) AS RESULT
      `,[e]);N=E[0]?.RESULT||""}else if(1===R.length){let e=R[0],E=`あなたは人事コンサルタントです。以下の異動候補者と異動先の同ランク社員を比較し、配置の妥当性を日本語300文字以内で分析してください。強み・弱み・補完関係にも言及してください。

【異動候補者】
氏名: ${n.NAME}（${n.GRADE}）
現部署: ${n.DEPT_NAME}
保有スキル: ${S}
平均評価: ${n.AVG_EVAL}/5.0
勤続: ${n.TENURE}年

【異動先 ${d} の同ランク社員】
氏名: ${e.name}（${e.grade}）
役職: ${e.positionTitle}
保有スキル: ${e.skills}
平均評価: ${e.avgEval}/5.0
勤続: ${e.tenure}年

比較分析:`,i=await (0,t.P)(`
        SELECT SNOWFLAKE.CORTEX.COMPLETE('claude-haiku-4-5', ?) AS RESULT
      `,[E]);N=i[0]?.RESULT||""}else{let e=R.map(e=>`${e.name}(${e.grade}) 役職:${e.positionTitle} 評価:${e.avgEval}/5.0 勤続:${e.tenure}年 スキル:${e.skills||"なし"}`).join("\n"),E=`あなたは人事コンサルタントです。以下は${d}の${n.GRADE}ランク社員のプロフィールです。
異動候補者「${n.NAME}（${n.GRADE}）保有スキル:${S} 評価:${n.AVG_EVAL}/5.0 勤続:${n.TENURE}年」と比較し、
(1)既存メンバーの特徴の要約 (2)候補者の強み・弱み (3)チームへの補完効果 (4)配置の総合評価 を日本語400文字以内でまとめてください。

【異動先メンバー】
${e}

分析:`,i=await (0,t.P)(`
        SELECT SNOWFLAKE.CORTEX.COMPLETE('claude-haiku-4-5', ?) AS RESULT
      `,[E]);N=i[0]?.RESULT||""}return s.R.json({employee:{name:n.NAME,grade:n.GRADE,deptName:n.DEPT_NAME,tenure:n.TENURE,avgEval:n.AVG_EVAL,skills:_.map(e=>({name:e.SKILL_NAME,proficiency:e.PROFICIENCY}))},toDeptName:d,peers:R,peerCount:R.length,aiComparison:N})}catch(e){return console.error("Compare error:",e),s.R.json({error:"Failed to compare"},{status:500})}}}}]);