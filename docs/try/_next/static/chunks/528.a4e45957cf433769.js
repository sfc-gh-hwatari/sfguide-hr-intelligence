"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[528],{50528:(E,N,r)=>{r.r(N),r.d(N,{GET:()=>I});var e=r(35945),_=r(16757),A=r(91829),S=r(80814),O=r(23413);async function T(E){let N=null!==E?"AND e.DEPT_ID IN (SELECT DEPT_ID FROM HR_ANALYTICS.STAGING.DEPARTMENTS WHERE DEPT_ID = ? OR PARENT_DEPT_ID = ?)":"",r=null!==E?[E,E]:[];return{rows:await (0,A.P)(`
    SELECT d.DEPT_ID, d.DEPT_NAME, d.PARENT_DEPT_ID,
      COUNT(*) AS PAIR_COUNT,
      ROUND(AVG(rr.RELATIONSHIP_SCORE), 3) AS AVG_SCORE,
      SUM(CASE WHEN rr.RELATIONSHIP_SCORE >= 0.6 THEN 1 ELSE 0 END) AS GOOD_COUNT,
      SUM(CASE WHEN rr.RELATIONSHIP_SCORE >= 0.3 AND rr.RELATIONSHIP_SCORE < 0.6 THEN 1 ELSE 0 END) AS WARN_COUNT,
      SUM(CASE WHEN rr.RELATIONSHIP_SCORE < 0.3 THEN 1 ELSE 0 END) AS ALERT_COUNT
    FROM HR_ANALYTICS.PUBLIC.RELATIONSHIP_RESULTS rr
    JOIN HR_ANALYTICS.STAGING.EMPLOYEES e ON rr.EMPLOYEE_ID = e.EMPLOYEE_ID
    JOIN HR_ANALYTICS.STAGING.DEPARTMENTS d ON e.DEPT_ID = d.DEPT_ID
    WHERE e.STATUS = 'active' ${N}
    GROUP BY d.DEPT_ID, d.DEPT_NAME, d.PARENT_DEPT_ID
    HAVING COUNT(*) >= 3
    ORDER BY AVG_SCORE ASC
  `,r),alertPairs:await (0,A.P)(`
    SELECT
      m.LAST_NAME || m.FIRST_NAME AS MANAGER_NAME,
      e.LAST_NAME || e.FIRST_NAME AS EMPLOYEE_NAME,
      d.DEPT_NAME, rr.RELATIONSHIP_SCORE,
      rf.ONEONONE_FREQ, rf.ONEONONE_SENTIMENT_AVG,
      rf.EVAL_COMMENT_SENTIMENT, rf.EVAL_GAP,
      rf.PAIR_TENURE_MONTHS, rf.SPAN_OF_CONTROL
    FROM HR_ANALYTICS.PUBLIC.RELATIONSHIP_RESULTS rr
    JOIN HR_ANALYTICS.STAGING.EMPLOYEES e ON rr.EMPLOYEE_ID = e.EMPLOYEE_ID
    JOIN HR_ANALYTICS.STAGING.EMPLOYEES m ON rr.MANAGER_ID = m.EMPLOYEE_ID
    JOIN HR_ANALYTICS.STAGING.DEPARTMENTS d ON e.DEPT_ID = d.DEPT_ID
    LEFT JOIN HR_ANALYTICS.PUBLIC.RELATIONSHIP_FEATURES rf
      ON rr.EMPLOYEE_ID = rf.EMPLOYEE_ID AND rr.MANAGER_ID = rf.MANAGER_ID
    WHERE e.STATUS = 'active' AND rr.RELATIONSHIP_SCORE < 0.3 ${N}
    ORDER BY rr.RELATIONSHIP_SCORE ASC LIMIT 10
  `,r)}}async function t(E){let N=null!==E?"AND e.dept_id IN (SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $1)":"",r=null!==E?[E]:[];return{rows:await (0,_.E)(`
    SELECT d.dept_id AS "DEPT_ID", d.dept_name AS "DEPT_NAME", d.parent_dept_id AS "PARENT_DEPT_ID",
      COUNT(*)::int AS "PAIR_COUNT",
      ROUND(AVG(rr.relationship_score)::numeric, 3)::float AS "AVG_SCORE",
      SUM(CASE WHEN rr.relationship_score >= 0.6 THEN 1 ELSE 0 END)::int AS "GOOD_COUNT",
      SUM(CASE WHEN rr.relationship_score >= 0.3 AND rr.relationship_score < 0.6 THEN 1 ELSE 0 END)::int AS "WARN_COUNT",
      SUM(CASE WHEN rr.relationship_score < 0.3 THEN 1 ELSE 0 END)::int AS "ALERT_COUNT"
    FROM hr_lake.relationship_results rr
    JOIN hr.employees e ON rr.employee_id = e.employee_id
    JOIN hr.departments d ON e.dept_id = d.dept_id
    WHERE e.status = 'active' ${N}
    GROUP BY d.dept_id, d.dept_name, d.parent_dept_id
    HAVING COUNT(*) >= 3
    ORDER BY "AVG_SCORE" ASC
  `,r),alertPairs:await (0,_.E)(`
    SELECT
      m.last_name || m.first_name AS "MANAGER_NAME",
      e.last_name || e.first_name AS "EMPLOYEE_NAME",
      d.dept_name AS "DEPT_NAME",
      rr.relationship_score AS "RELATIONSHIP_SCORE",
      NULL::float AS "ONEONONE_FREQ", NULL::float AS "ONEONONE_SENTIMENT_AVG",
      NULL::float AS "EVAL_COMMENT_SENTIMENT", NULL::float AS "EVAL_GAP",
      NULL::float AS "PAIR_TENURE_MONTHS", NULL::float AS "SPAN_OF_CONTROL"
    FROM hr_lake.relationship_results rr
    JOIN hr.employees e ON rr.employee_id = e.employee_id
    JOIN hr.employees m ON rr.manager_id = m.employee_id
    JOIN hr.departments d ON e.dept_id = d.dept_id
    WHERE e.status = 'active' AND rr.relationship_score < 0.3 ${N}
    ORDER BY rr.relationship_score ASC LIMIT 10
  `,r)}}async function I(E){if(!await (0,O.Ht)())return e.R.json({error:"認証が必要です"},{status:401});try{let{searchParams:N}=new URL(E.url),r=N.get("honbu")||"",_=r?Number(r):null,A=await (0,S.I)(),O=performance.now(),{rows:I,alertPairs:R}="pg_lake"===A?await t(_):await T(_),a=Math.round(performance.now()-O);return e.R.json({departments:I,alertPairs:R,_meta:{dataPath:A,ms:a}})}catch(E){return console.error("Heatmap error:",E),e.R.json({error:"Failed to fetch heatmap"},{status:500})}}},80814:(E,N,r)=>{r.d(N,{I:()=>e});async function e(){return"pg_lake"}}}]);