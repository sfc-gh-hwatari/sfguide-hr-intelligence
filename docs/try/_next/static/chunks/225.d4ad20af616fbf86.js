"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[225],{70225:(e,t,d)=>{d.r(t),d.d(t,{GET:()=>E});var i=d(35945),_=d(16757),r=d(80814),p=d(23413);async function E(e){if(!await (0,p.Ht)())return i.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:t}=new URL(e.url),d=t.get("honbu")||"",p=d?Number(d):null;if(!p)return i.R.json({error:"honbu parameter required"},{status:400});let E="AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $1)",o="AND p.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $1)",n=[p],s=await (0,r.I)(),a="pg_lake"===s,[O,A,N,S,h,R,T]=await Promise.all([(0,_.E)(`
        SELECT
          COUNT(*)::int AS "headcount",
          ROUND(AVG(EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date)))::numeric, 1) AS "avgTenure"
        FROM hr.employees e
        WHERE e.status = 'active' ${E}
      `,n),(0,_.E)(`
        SELECT COUNT(*)::int AS "vacantCount"
        FROM hr.positions p
        WHERE p.is_vacant = true ${o}
      `,n),(0,_.E)(`
        SELECT p.grade AS "GRADE", COUNT(*)::int AS "EMP_COUNT"
        FROM hr.employees e
        JOIN hr.positions p ON e.position_id = p.position_id
        WHERE e.status = 'active' ${E}
        GROUP BY p.grade
      `,n),(0,_.E)(`
        SELECT p.grade AS "GRADE", COUNT(*)::int AS "VACANT_COUNT"
        FROM hr.positions p
        WHERE p.is_vacant = true ${o}
        GROUP BY p.grade
      `,n),(0,_.E)(`
        WITH dept_stats AS (
          SELECT
            d.dept_id,
            d.dept_name,
            COUNT(e.employee_id)::int AS emp_count,
            ROUND(AVG(EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date)))::numeric, 1) AS avg_tenure
          FROM hr.employees e
          JOIN hr.departments d ON e.dept_id = d.dept_id
          WHERE e.status = 'active' ${E}
          GROUP BY d.dept_id, d.dept_name
        ),
        dept_vacancies AS (
          SELECT p.dept_id, COUNT(*)::int AS vacant_count
          FROM hr.positions p
          WHERE p.is_vacant = true ${o}
          GROUP BY p.dept_id
        ),
        dept_evals AS (
          SELECT e.dept_id,
            ROUND(AVG(ev.score)::numeric, 2) AS avg_eval
          FROM hr.evaluations ev
          JOIN hr.employees e ON ev.employee_id = e.employee_id
          WHERE ev.period = (SELECT MAX(period) FROM hr.evaluations)
            AND e.status = 'active' ${E}
          GROUP BY e.dept_id
        ),
        dept_risk AS (
          ${a?`
          SELECT e.dept_id,
            COUNT(CASE WHEN pr.risk_label = 'high' THEN 1 END)::int AS risk_high,
            COUNT(CASE WHEN pr.risk_label = 'medium' THEN 1 END)::int AS risk_medium
          FROM hr.employees e
          LEFT JOIN hr_lake.prediction_results pr ON pr.employee_id = e.employee_id
          WHERE e.status = 'active' ${E}
          GROUP BY e.dept_id
          `:`
          SELECT 0 AS dept_id, 0 AS risk_high, 0 AS risk_medium WHERE false
          `}
        )
        SELECT ds.dept_id AS "DEPT_ID", ds.dept_name AS "DEPT_NAME",
          ds.emp_count AS "EMP_COUNT", ds.avg_tenure AS "AVG_TENURE",
          COALESCE(dv.vacant_count, 0) AS "VACANT_COUNT",
          COALESCE(de.avg_eval, 0) AS "AVG_EVAL",
          COALESCE(dr.risk_high, 0) AS "RISK_HIGH",
          COALESCE(dr.risk_medium, 0) AS "RISK_MEDIUM"
        FROM dept_stats ds
        LEFT JOIN dept_vacancies dv ON ds.dept_id = dv.dept_id
        LEFT JOIN dept_evals de ON ds.dept_id = de.dept_id
        LEFT JOIN dept_risk dr ON ds.dept_id = dr.dept_id
        WHERE ds.emp_count > 0
        ORDER BY ds.emp_count DESC
      `,n),a?(0,_.E)(`
            SELECT e.employee_id AS "EMPLOYEE_ID",
              e.last_name || e.first_name AS "NAME",
              d.dept_name AS "DEPT_NAME",
              p.grade AS "GRADE",
              p.title AS "POSITION_TITLE",
              EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS "TENURE_YEARS",
              pr.risk_score AS "RISK_SCORE",
              pr.risk_label AS "RISK_LABEL",
              rr.relationship_score AS "REL_SCORE",
              COALESCE((SELECT ROUND(AVG(ev.score)::numeric, 2) FROM hr.evaluations ev WHERE ev.employee_id = e.employee_id), 0) AS "AVG_EVAL"
            FROM hr.employees e
            JOIN hr.departments d ON e.dept_id = d.dept_id
            JOIN hr.positions p ON e.position_id = p.position_id
            LEFT JOIN hr_lake.prediction_results pr ON pr.employee_id = e.employee_id
            LEFT JOIN hr_lake.relationship_results rr ON rr.employee_id = e.employee_id
            WHERE e.status = 'active'
              AND (pr.risk_label IN ('high','medium') OR rr.relationship_score < 0.3)
              ${E}
            ORDER BY pr.risk_score DESC NULLS LAST
            LIMIT 50
          `,n):Promise.resolve([]),a?(0,_.E)(`
            SELECT pr.risk_label AS "RISK_LABEL", COUNT(*)::int AS "CNT"
            FROM hr_lake.prediction_results pr
            JOIN hr.employees e ON pr.employee_id = e.employee_id
            WHERE e.status = 'active' ${E}
            GROUP BY pr.risk_label
          `,n):Promise.resolve([])]),m="(SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $1)",c=`(
      SELECT * FROM (
        SELECT h.history_id, h.employee_id, h.start_date AS event_date, h.transfer_type,
          CASE h.transfer_type WHEN 'promotion' THEN 'promotion' ELSE 'transfer' END AS event_type,
          LAG(h.dept_id) OVER w AS from_dept_id, h.dept_id AS to_dept_id,
          LAG(h.position_id) OVER w AS from_position_id, h.position_id AS to_position_id,
          h.reason AS notes
        FROM hr.career_history h
        WINDOW w AS (PARTITION BY h.employee_id ORDER BY h.start_date, h.history_id)
      ) ev WHERE ev.transfer_type <> 'hire'
    )`,[l,C,L]=await Promise.all([(0,_.E)(`
        SELECT ch.history_id AS "ID", ch.event_date AS "DATE", ch.event_type AS "TYPE",
          e.last_name || e.first_name AS "NAME",
          p_g.grade AS "GRADE",
          fd.dept_name AS "FROM_DEPT", td.dept_name AS "TO_DEPT",
          fp.title AS "FROM_POS", tp.title AS "TO_POS",
          ch.notes AS "NOTES"
        FROM ${c} ch
        JOIN hr.employees e ON ch.employee_id = e.employee_id
        JOIN hr.positions p_g ON e.position_id = p_g.position_id
        LEFT JOIN hr.departments fd ON ch.from_dept_id = fd.dept_id
        LEFT JOIN hr.departments td ON ch.to_dept_id = td.dept_id
        LEFT JOIN hr.positions fp ON ch.from_position_id = fp.position_id
        LEFT JOIN hr.positions tp ON ch.to_position_id = tp.position_id
        WHERE (ch.from_dept_id IN ${m} OR ch.to_dept_id IN ${m})
        ORDER BY ch.event_date DESC
        LIMIT 30
      `,n),(0,_.E)(`
        SELECT TO_CHAR(ch.event_date, 'YYYY-MM') AS "MONTH",
          ch.event_type AS "TYPE",
          COUNT(*)::int AS "COUNT"
        FROM ${c} ch
        WHERE ch.from_dept_id IN ${m}
           OR ch.to_dept_id IN ${m}
        GROUP BY TO_CHAR(ch.event_date, 'YYYY-MM'), ch.event_type
        ORDER BY "MONTH"
      `,n),(0,_.E)(`
        WITH inflow AS (
          SELECT td.dept_name AS dept, COUNT(*)::int AS cnt
          FROM ${c} ch
          JOIN hr.departments td ON ch.to_dept_id = td.dept_id
          WHERE ch.event_type = 'transfer'
            AND ch.to_dept_id IN ${m}
            AND (ch.from_dept_id IS NULL OR ch.from_dept_id NOT IN ${m})
          GROUP BY td.dept_name
        ),
        outflow AS (
          SELECT fd.dept_name AS dept, COUNT(*)::int AS cnt
          FROM ${c} ch
          JOIN hr.departments fd ON ch.from_dept_id = fd.dept_id
          WHERE ch.event_type = 'transfer'
            AND ch.from_dept_id IN ${m}
            AND (ch.to_dept_id IS NULL OR ch.to_dept_id NOT IN ${m})
          GROUP BY fd.dept_name
        ),
        internal AS (
          SELECT fd.dept_name AS from_dept, td.dept_name AS to_dept, COUNT(*)::int AS cnt
          FROM ${c} ch
          JOIN hr.departments fd ON ch.from_dept_id = fd.dept_id
          JOIN hr.departments td ON ch.to_dept_id = td.dept_id
          WHERE ch.event_type = 'transfer'
            AND ch.from_dept_id IN ${m}
            AND ch.to_dept_id IN ${m}
            AND ch.from_dept_id != ch.to_dept_id
          GROUP BY fd.dept_name, td.dept_name
        )
        SELECT 'inflow' AS "FLOW_TYPE", i.dept AS "DEPT", NULL AS "TO_DEPT", i.cnt AS "COUNT"
        FROM inflow i
        UNION ALL
        SELECT 'outflow', o.dept, NULL, o.cnt FROM outflow o
        UNION ALL
        SELECT 'internal', it.from_dept, it.to_dept, it.cnt FROM internal it
        ORDER BY "COUNT" DESC
      `,n)]),u={high:0,medium:0,low:0};for(let e of T){let t=e.RISK_LABEL,d=e.CNT;"high"===t?u.high=d:"medium"===t?u.medium=d:u.low=d}let I={};for(let e of S)I[e.GRADE]=e.VACANT_COUNT;let v={E1:0,D1:1,D2:2,M1:3,M2:4,S1:5,S2:6,J1:7,J2:8,J3:9},f=N.map(e=>({grade:e.GRADE,empCount:e.EMP_COUNT,vacantCount:I[e.GRADE]||0})).sort((e,t)=>(v[e.grade]??99)-(v[t.grade]??99)),D=O[0]||{};return i.R.json({summary:{headcount:D.headcount||0,avgTenure:D.avgTenure||0,vacantCount:A[0]?.vacantCount||0,riskHigh:u.high,riskMedium:u.medium,riskLow:u.low},gradePyramid:f,deptHeatmap:h,watchList:R,careerHistory:{recentChanges:l,monthlyFlow:C,deptFlow:L}})}catch(e){return console.error("Workforce overview error:",e),i.R.json({error:"Failed to fetch workforce overview"},{status:500})}}},80814:(e,t,d)=>{d.d(t,{I:()=>i});async function i(){return"pg_lake"}}}]);