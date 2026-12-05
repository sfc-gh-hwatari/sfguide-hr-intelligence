"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[3153],{93153:(e,t,i)=>{i.r(t),i.d(t,{GET:()=>d});var s=i(35945),r=i(16757),_=i(23413);let l={E1:"役員",D1:"本部長",D2:"部長",M1:"次長",M2:"課長",S1:"課長補佐",S2:"主査",J1:"主任",J2:"主事",J3:"新卒"};async function d(e){if(!await (0,_.Ht)())return s.R.json({error:"認証が必要です"},{status:401});try{let t,i,{searchParams:_}=new URL(e.url),d=_.get("dept_id"),E=_.get("grade"),a=_.get("honbu")||"",p=Math.min(Number(_.get("limit")||"20"),30),n=Number(_.get("min_score")||"0"),N=Number(_.get("min_tenure")||"0"),A=Number(_.get("min_eval")||"0"),o=_.get("grade_filter")||"",m=_.get("entry_type")||"",S=_.get("dept_filter")||"",O=_.get("manager_id")||"";if(!d||!E)return s.R.json({error:"dept_id and grade are required"},{status:400});let u=Number(d);if(isNaN(u))return s.R.json({error:"Invalid dept_id"},{status:400});let R=(i=(t=["E1","D1","D2","M1","M2","S1","S2","J1","J2","J3"]).indexOf(E))<0||i>=t.length-1?E:t[i+1],T=[u,E,R],h=4,L="";if(a){let e=Number(a);if(isNaN(e))return s.R.json({error:"Invalid honbu"},{status:400});L=`AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${h} OR parent_dept_id = $${h+1})`,T.push(e,e),h+=2}let $="AND p.grade IN ($2, $3)";if(o){let e=o.split(",").filter(e=>l[e]);if(e.length>0){let t=e.map(e=>(T.push(e),`$${h++}`)).join(",");$=`AND p.grade IN (${t})`}}let I="";("new_grad"===m||"mid_career"===m)&&(I=`AND e.entry_type = $${h}`,T.push(m),h++);let C="";if(S){let e=Number(S);isNaN(e)||(C=`AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${h} OR parent_dept_id = $${h+1})`,T.push(e,e),h+=2)}let D="";if(O){let e=Number(O);!isNaN(e)&&(D=`AND e.manager_id = $${h}`,T.push(e),h++)}T.push(u);let g=h++;T.push(n);let M=h++;T.push(N);let c=h++;T.push(A);let f=h++;T.push(p);let y=h++,k=(await (0,r.E)(`
      WITH dept_top_skills AS (
        SELECT s.skill_name
        FROM hr.employee_skills es
        JOIN hr.employees e ON es.employee_id = e.employee_id
        JOIN hr.skills s ON es.skill_id = s.skill_id
        WHERE e.dept_id = $1 AND e.status = 'active' AND es.proficiency >= 3
        GROUP BY s.skill_name
        ORDER BY AVG(es.proficiency) DESC
        LIMIT 5
      ),
      candidates AS (
        SELECT e.employee_id AS "EMPLOYEE_ID",
          e.last_name || e.first_name AS "NAME",
          e.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME",
          p.grade AS "GRADE", p.title AS "POSITION_TITLE",
          COALESCE(ev.avg_score, 3.0) AS "AVG_EVAL",
          EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE",
          COALESCE(sm.skill_match, 0) AS "SKILL_MATCH",
          e.entry_type AS "ENTRY_TYPE",
          e.salary AS "SALARY",
          e.position_id AS "POSITION_ID",
          e.manager_id AS "MANAGER_ID",
          mgr.last_name || mgr.first_name AS "MANAGER_NAME"
        FROM hr.employees e
        JOIN hr.departments d ON e.dept_id = d.dept_id
        JOIN hr.positions p ON e.position_id = p.position_id
        LEFT JOIN hr.employees mgr ON e.manager_id = mgr.employee_id
        LEFT JOIN (
          SELECT employee_id, ROUND(AVG(score)::numeric, 2)::float AS avg_score
          FROM hr.evaluations GROUP BY employee_id
        ) ev ON ev.employee_id = e.employee_id
        LEFT JOIN (
          SELECT es2.employee_id, COUNT(DISTINCT dts.skill_name)::int AS skill_match
          FROM hr.employee_skills es2
          JOIN hr.skills s2 ON es2.skill_id = s2.skill_id
          JOIN dept_top_skills dts ON dts.skill_name = s2.skill_name
          WHERE es2.proficiency >= 2
          GROUP BY es2.employee_id
        ) sm ON sm.employee_id = e.employee_id
        WHERE e.status = 'active'
          ${$}
          ${L}
          ${I}
          ${C}
          ${D}
          AND e.dept_id != $${g}
      ),
      scored AS (
        SELECT *,
          ROUND(
            (LEAST("SKILL_MATCH", 5)::float / 5.0) * 50 +
            (LEAST("AVG_EVAL", 5)::float / 5.0) * 30 +
            LEAST("TENURE"::float / 10.0, 1) * 20
          )::int AS "COMPOSITE_SCORE",
          ROUND((LEAST("SKILL_MATCH", 5)::float / 5.0) * 100)::int AS "SKILL_PCT",
          ROUND((LEAST("AVG_EVAL", 5)::float / 5.0) * 100)::int AS "EVAL_PCT",
          ROUND(LEAST("TENURE"::float / 10.0, 1) * 100)::int AS "TENURE_PCT"
        FROM candidates
      )
      SELECT * FROM scored
      WHERE "COMPOSITE_SCORE" >= $${M}
        AND "TENURE" >= $${c}
        AND "AVG_EVAL" >= $${f}
      ORDER BY "COMPOSITE_SCORE" DESC
      LIMIT $${y}
    `,T)).map(e=>{let t,i,s,r,_;return{...e,REASON:(t=[],i=Number(e.SKILL_MATCH)||0,s=Number(e.AVG_EVAL)||0,r=Number(e.TENURE)||0,(_=Math.round(Math.min(i,5)/5*100))>=80?t.push(`対象部署で求められるスキル${i}/5件を保有（適合率${_}%）`):_>=40&&t.push(`スキル適合${i}/5件（${_}%）`),s>=4?t.push(`高評価（平均${s.toFixed(1)}）`):s>=3.5&&t.push(`評価${s.toFixed(1)}`),r>=10?t.push(`勤続${r}年のベテラン`):r>=5&&t.push(`勤続${r}年`),0===t.length&&t.push("総合スコアに基づく推薦"),t.join("。"))}});return s.R.json(k)}catch(e){return console.error("Candidates error:",e),s.R.json({error:"Failed to fetch candidates"},{status:500})}}}}]);