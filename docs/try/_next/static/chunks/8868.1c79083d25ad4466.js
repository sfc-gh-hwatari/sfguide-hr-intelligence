"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[8868],{8868:(e,t,r)=>{r.r(t),r.d(t,{GET:()=>o});var a=r(35945),i=r(16757),n=r(23413);function E(e){return`"${String(e??"").replace(/"/g,'""')}"`}function s(e,t){return"\uFEFF"+e.join(",")+"\n"+t.map(e=>e.map(E).join(",")).join("\n")}async function o(e){let t=await (0,n.Ht)();if(!t)return a.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:r}=new URL(e.url),E=r.get("honbu"),o=r.get("section")||"roster";if(!E)return a.R.json({error:"honbu required"},{status:400});let _=Number(E);if(isNaN(_))return a.R.json({error:"Invalid honbu"},{status:400});let d=[_,_],N=3,p="",l=(0,n.is)(t);if(l){let e=l.map(e=>(d.push(e),`$${N++}`)).join(",");p=`AND e.dept_id IN (${e})`}let m="e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $2)";if("grade_pyramid"===o){let e=await (0,i.E)(`
        SELECT pos.grade AS grade, COUNT(*)::int AS headcount,
          ROUND(AVG(EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.birth_date)))::numeric, 1) AS avg_age,
          ROUND(AVG(EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date)))::numeric, 1) AS avg_tenure,
          COUNT(CASE WHEN e.gender = 'M' THEN 1 END)::int AS male,
          COUNT(CASE WHEN e.gender = 'F' THEN 1 END)::int AS female
        FROM hr.employees e
        JOIN hr.positions pos ON e.position_id = pos.position_id
        WHERE ${m} AND e.status = 'active' ${p}
        GROUP BY pos.grade
        ORDER BY CASE pos.grade
          WHEN 'E1' THEN 1 WHEN 'D1' THEN 2 WHEN 'D2' THEN 3 WHEN 'M1' THEN 4
          WHEN 'M2' THEN 5 WHEN 'S1' THEN 6 WHEN 'S2' THEN 7 WHEN 'J1' THEN 8
          WHEN 'J2' THEN 9 WHEN 'J3' THEN 10 ELSE 99 END
      `,d),t=s(["等級","人員数","平均年齢","平均勤続年数","男性","女性"],e.map(e=>[e.grade,e.headcount,e.avg_age,e.avg_tenure,e.male,e.female]));return new a.R(t,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="grade_pyramid_${new Date().toISOString().slice(0,10)}.csv"`}})}if("dept_summary"===o){let e=await (0,i.E)(`
        SELECT d.dept_name AS dept_name, COUNT(*)::int AS headcount,
          ROUND(AVG(ev.score)::numeric, 2) AS avg_eval,
          ROUND(AVG(EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date)))::numeric, 1) AS avg_tenure,
          COUNT(CASE WHEN pl.risk_label = 'high' THEN 1 END)::int AS high_risk,
          COUNT(CASE WHEN pl.risk_label = 'medium' THEN 1 END)::int AS medium_risk
        FROM hr.employees e
        JOIN hr.departments d ON e.dept_id = d.dept_id
        LEFT JOIN (
          SELECT employee_id, AVG(score) AS score FROM hr.evaluations GROUP BY employee_id
        ) ev ON ev.employee_id = e.employee_id
        LEFT JOIN hr_lake.prediction_results pl ON pl.employee_id = e.employee_id
        WHERE ${m} AND e.status = 'active' ${p}
        GROUP BY d.dept_name
        ORDER BY headcount DESC
      `,d),t=s(["部門","人員数","平均評価","平均勤続年数","高リスク","中リスク"],e.map(e=>[e.dept_name,e.headcount,e.avg_eval,e.avg_tenure,e.high_risk,e.medium_risk]));return new a.R(t,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="dept_summary_${new Date().toISOString().slice(0,10)}.csv"`}})}let T=await (0,i.E)(`
      SELECT e.employee_code, e.last_name || ' ' || e.first_name AS name,
        d.dept_name, pos.grade, pos.title,
        e.hire_date, e.employment_type,
        EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.birth_date))::int AS age,
        ROUND(EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::numeric, 1) AS tenure_years,
        mgr.last_name || ' ' || mgr.first_name AS manager_name,
        ev.avg_score, ev.latest_grade,
        pl.risk_score, pl.risk_label,
        rr.relationship_score
      FROM hr.employees e
      JOIN hr.departments d ON e.dept_id = d.dept_id
      JOIN hr.positions pos ON e.position_id = pos.position_id
      LEFT JOIN hr.employees mgr ON e.manager_id = mgr.employee_id
      LEFT JOIN (
        SELECT employee_id, ROUND(AVG(score)::numeric, 2) AS avg_score,
          (ARRAY_AGG(grade ORDER BY period DESC))[1] AS latest_grade
        FROM hr.evaluations GROUP BY employee_id
      ) ev ON ev.employee_id = e.employee_id
      LEFT JOIN hr_lake.prediction_results pl ON pl.employee_id = e.employee_id
      LEFT JOIN hr_lake.relationship_results rr ON rr.employee_id = e.employee_id
      WHERE ${m} AND e.status = 'active' ${p}
      ORDER BY d.dept_name, CASE pos.grade
        WHEN 'E1' THEN 1 WHEN 'D1' THEN 2 WHEN 'D2' THEN 3 WHEN 'M1' THEN 4
        WHEN 'M2' THEN 5 WHEN 'S1' THEN 6 WHEN 'S2' THEN 7 WHEN 'J1' THEN 8
        WHEN 'J2' THEN 9 WHEN 'J3' THEN 10 ELSE 99 END, e.last_name
    `,d),u="HR_ADMIN"===t.role,R=s(["社員番号","氏名","部門","等級","役職","入社日","雇用区分","年齢","勤続年数","上司","平均評価","最新グレード","離職リスク","リスクレベル","関係性スコア"],T.map(e=>[e.employee_code,e.name,e.dept_name,e.grade,e.title,e.hire_date?String(e.hire_date).slice(0,10):"",e.employment_type,e.age,e.tenure_years,e.manager_name||"",u?e.avg_score??"":"***",u?e.latest_grade??"":"***",null!=e.risk_score?Number(e.risk_score).toFixed(3):"",e.risk_label||"",null!=e.relationship_score?Number(e.relationship_score).toFixed(3):""]));return new a.R(R,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="workforce_roster_${new Date().toISOString().slice(0,10)}.csv"`}})}catch(e){return console.error("Workforce export error:",e),a.R.json({error:"エクスポートに失敗しました"},{status:500})}}}}]);