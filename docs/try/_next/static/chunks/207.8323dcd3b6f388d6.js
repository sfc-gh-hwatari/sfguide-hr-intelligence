"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[207],{70207:(e,E,t)=>{t.r(E),t.d(E,{GET:()=>R});var d=t(35945),i=t(16757),r=t(91829),p=t(80814),_=t(23413);async function R(e){let E=await (0,_.Ht)();if(!E)return d.R.json({error:"認証が必要です"},{status:401});try{let t,R,{searchParams:N}=new URL(e.url),a=N.get("honbu")||"",T=N.get("period")||"",O=N.get("drillDept")?Number(N.get("drillDept")):null,s=a?Number(a):null;if(null!==s&&!(0,_.JK)(E,s))return d.R.json({error:"アクセス権限がありません"},{status:403});let A="",n=[],o=1;null!==s&&(A=`AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${o} OR parent_dept_id = $${o+1})`,n.push(s,s),o+=2);let S=[],l=1;T?(t=`ev.period = $${l++}`,S.push(T)):t="ev.period = (SELECT MAX(period) FROM hr.evaluations)";let I="";null!==s&&(I=`AND ev.employee_id IN (SELECT employee_id FROM hr.employees WHERE dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${l} OR parent_dept_id = $${l+1}))`,S.push(s,s),l+=2);let D=(0,i.E)(`
      WITH base AS (
        SELECT e.employee_id, e.gender, e.birth_date, e.hire_date, e.dept_id,
               e.position_id, d.dept_name, p.grade
        FROM hr.employees e
        JOIN hr.departments d ON e.dept_id = d.dept_id
        JOIN hr.positions p ON e.position_id = p.position_id
        WHERE e.status = 'active' ${A}
      )
      SELECT
        (SELECT COUNT(*) FROM base) AS "headcount",
        (SELECT COUNT(*) FROM base WHERE gender = 'M') AS "male",
        (SELECT COUNT(*) FROM base WHERE gender = 'F') AS "female",
        (SELECT ROUND(AVG(EXTRACT(YEAR FROM AGE(CURRENT_DATE, hire_date)))::numeric, 1) FROM base) AS "avgTenure"
    `,n),C=!1;if(O){let e=await (0,i.E)("SELECT COUNT(*)::int AS cnt FROM hr.departments WHERE parent_dept_id = $1",[O]);Number(e[0]?.cnt)>0?R=(0,i.E)(`
          SELECT d.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME", COUNT(e.employee_id)::int AS "COUNT"
          FROM hr.employees e
          JOIN hr.departments d ON e.dept_id = d.dept_id
          JOIN hr.positions p ON e.position_id = p.position_id
          WHERE e.status = 'active'
            AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE parent_dept_id = $1)
          GROUP BY d.dept_id, d.dept_name ORDER BY "COUNT" DESC LIMIT 10
        `,[O]):(C=!0,R=(0,i.E)(`
          SELECT 0 AS "DEPT_ID", p.grade AS "DEPT_NAME", COUNT(*)::int AS "COUNT"
          FROM hr.employees e
          JOIN hr.positions p ON e.position_id = p.position_id
          WHERE e.status = 'active' AND e.dept_id = $1
          GROUP BY p.grade ORDER BY "COUNT" DESC
        `,[O]))}else R=(0,i.E)(`
        SELECT d.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME", COUNT(e.employee_id)::int AS "COUNT"
        FROM hr.employees e
        JOIN hr.departments d ON e.dept_id = d.dept_id
        JOIN hr.positions p ON e.position_id = p.position_id
        WHERE e.status = 'active' ${A}
        GROUP BY d.dept_id, d.dept_name ORDER BY "COUNT" DESC LIMIT 10
      `,n);let u=(0,i.E)(`
      SELECT p.grade AS "GRADE", COUNT(*)::int AS "COUNT"
      FROM hr.employees e
      JOIN hr.positions p ON e.position_id = p.position_id
      WHERE e.status = 'active' ${A}
      GROUP BY p.grade ORDER BY p.grade
    `,n),m=(0,i.E)(`
      SELECT
        CASE
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.birth_date)) < 30 THEN '20代'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.birth_date)) < 40 THEN '30代'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.birth_date)) < 50 THEN '40代'
          WHEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.birth_date)) < 60 THEN '50代'
          ELSE '60代'
        END AS "AGE_BUCKET",
        COUNT(*)::int AS "COUNT"
      FROM hr.employees e
      WHERE e.status = 'active' ${A} AND e.birth_date IS NOT NULL
      GROUP BY "AGE_BUCKET" ORDER BY "AGE_BUCKET"
    `,n),h=(0,i.E)(`
      SELECT ev.grade AS "GRADE", COUNT(*)::int AS "COUNT"
      FROM hr.evaluations ev
      WHERE ${t} ${I}
      GROUP BY ev.grade
    `,S),M=T?"ev.period = $1":"ev.period = (SELECT MAX(period) FROM hr.evaluations)",L="",U=[...T?[T]:[]],P=U.length+1;null!==s&&(L=`AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $${P} OR parent_dept_id = $${P+1})`,U.push(s,s),P+=2);let H=(0,i.E)(`
      SELECT ev.employee_id AS "EMPLOYEE_ID", e.last_name || e.first_name AS "NAME",
        ev.period AS "PERIOD", ev.score AS "SCORE", ev.grade AS "GRADE", d.dept_name AS "DEPT_NAME"
      FROM hr.evaluations ev
      JOIN hr.employees e ON ev.employee_id = e.employee_id
      JOIN hr.departments d ON e.dept_id = d.dept_id
      WHERE ${M} ${L}
      ORDER BY ev.score DESC LIMIT 10
    `,U),v=await (0,p.I)(),F=null!==s?[s,s]:[],c=null!==s?"AND e.DEPT_ID IN (SELECT DEPT_ID FROM HR_ANALYTICS.STAGING.DEPARTMENTS WHERE DEPT_ID = ? OR PARENT_DEPT_ID = ?)":"",Y="pg_lake"===v?(0,i.E)(`
          SELECT pr.employee_id AS "EMPLOYEE_ID", e.last_name || e.first_name AS "NAME",
            d.dept_name AS "DEPT_NAME", p.grade AS "GRADE",
            pr.risk_score AS "RISK_SCORE", pr.risk_label AS "RISK_LABEL"
          FROM hr_lake.prediction_results pr
          JOIN hr.employees e ON pr.employee_id = e.employee_id
          JOIN hr.departments d ON e.dept_id = d.dept_id
          JOIN hr.positions p ON e.position_id = p.position_id
          WHERE pr.risk_label IN ('high', 'medium') AND e.status = 'active'
            ${null!==s?"AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $1)":""}
          ORDER BY pr.risk_score DESC LIMIT 5
        `,null!==s?[s]:[]):(0,r.P)(`
          SELECT pr.EMPLOYEE_ID, e.LAST_NAME || e.FIRST_NAME AS NAME,
            d.DEPT_NAME, p.GRADE, pr.RISK_SCORE, pr.RISK_LABEL
          FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS pr
          JOIN HR_ANALYTICS.STAGING.EMPLOYEES e ON pr.EMPLOYEE_ID = e.EMPLOYEE_ID
          JOIN HR_ANALYTICS.STAGING.DEPARTMENTS d ON e.DEPT_ID = d.DEPT_ID
          JOIN HR_ANALYTICS.STAGING.POSITIONS p ON e.POSITION_ID = p.POSITION_ID
          WHERE pr.RISK_LABEL IN ('high', 'medium') AND e.STATUS = 'active' ${c}
          ORDER BY pr.RISK_SCORE DESC LIMIT 5
        `,F),[$,b,G,g,W,y,B]=await Promise.all([D,R,u,m,h,H,Y]),J=$[0]||{};return d.R.json({headcount:Number(J.headcount)||0,genderRatio:{male:Number(J.male)||0,female:Number(J.female)||0},avgTenure:Number(J.avgTenure)||0,deptDistribution:b,gradeDistribution:G,evalDistribution:W,ageDistribution:g,recentEvals:y,attritionAlerts:B,...O?{drillIsLeaf:C}:{}})}catch(e){return console.error("Dashboard error:",e),d.R.json({error:"Failed to fetch dashboard"},{status:500})}}},80814:(e,E,t)=>{t.d(E,{I:()=>d});async function d(){return"pg_lake"}}}]);