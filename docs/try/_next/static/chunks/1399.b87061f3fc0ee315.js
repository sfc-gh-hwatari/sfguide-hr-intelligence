"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1399],{21399:(e,t,r)=>{r.r(t),r.d(t,{GET:()=>E,PUT:()=>n});var a=r(35945),i=r(16757),d=r(91829),o=r(23413);async function E(e){if(!await (0,o.Ht)())return a.R.json({error:"認証が必要です"},{status:401});try{let t,{searchParams:r}=new URL(e.url),o=r.get("dept_id"),E=r.get("honbu_id"),n=r.get("period")||"2025-H2",s=r.get("mode")||"primary",_="true"===r.get("depts_only");if(!o&&!E)return a.R.json({error:"dept_id or honbu_id required"},{status:400});if(_&&E){let e=await (0,i.E)(`SELECT dept_id AS "DEPT_ID", dept_name AS "DEPT_NAME"
         FROM hr.departments
         WHERE parent_dept_id = $1 AND dept_id != $1
         ORDER BY dept_name`,[Number(E)]);return a.R.json({depts:e})}if(t="secondary"===s&&E?(await (0,i.E)("SELECT dept_id FROM hr.departments WHERE dept_id = $1 OR parent_dept_id = $2",[Number(E),Number(E)])).map(e=>e.dept_id):[Number(o)],0===t.length)return a.R.json({employees:[],currentEvals:[],history:[],distribution:[],attritionRisks:[],depts:[]});let p=t.map((e,t)=>`$${t+1}`).join(","),l="secondary"===s&&E?(0,i.E)(`
          SELECT dept_id AS "DEPT_ID", dept_name AS "DEPT_NAME"
          FROM hr.departments
          WHERE dept_id IN (${p})
          ORDER BY dept_name
        `,t):Promise.resolve([]),[m,u]=await Promise.all([(0,i.E)(`
        SELECT e.employee_id AS "EMPLOYEE_ID",
          e.last_name || e.first_name AS "NAME",
          e.employee_code AS "EMPLOYEE_CODE",
          e.dept_id AS "DEPT_ID",
          d.dept_name AS "DEPT_NAME",
          p.grade AS "GRADE",
          p.title AS "POSITION_TITLE",
          e.manager_id AS "MANAGER_ID",
          mgr.last_name || mgr.first_name AS "MANAGER_NAME"
        FROM hr.employees e
        JOIN hr.departments d ON e.dept_id = d.dept_id
        LEFT JOIN hr.positions p ON e.position_id = p.position_id
        LEFT JOIN hr.employees mgr ON e.manager_id = mgr.employee_id
        WHERE e.status = 'active'
          AND e.dept_id IN (${p})
        ORDER BY d.dept_name, p.grade, e.last_name
      `,t),l]),R=m.map(e=>e.EMPLOYEE_ID);if(0===R.length)return a.R.json({employees:[],currentEvals:[],history:[],distribution:[],attritionRisks:[],depts:u});let A=R.map((e,t)=>`$${t+2}`).join(","),S=R.map((e,t)=>`$${t+1}`).join(","),v=t.map((e,t)=>`$${t+2}`).join(","),[N,O,c,T]=await Promise.all([(0,i.E)(`
        SELECT ev.evaluation_id AS "EVALUATION_ID",
          ev.employee_id AS "EMPLOYEE_ID",
          ev.score AS "SCORE",
          ev.grade AS "GRADE",
          ev.comment AS "COMMENT",
          ev.self_score AS "SELF_SCORE",
          ev.self_comment AS "SELF_COMMENT",
          ev.status AS "STATUS",
          mgr.last_name || mgr.first_name AS "EVALUATOR_NAME"
        FROM hr.evaluations ev
        LEFT JOIN hr.employees mgr ON ev.evaluator_id = mgr.employee_id
        WHERE ev.period = $1
          AND ev.employee_id IN (${A})
      `,[n,...R]),(0,i.E)(`
        SELECT ev.employee_id AS "EMPLOYEE_ID",
          ev.period AS "PERIOD",
          ev.score AS "SCORE",
          ev.grade AS "GRADE"
        FROM hr.evaluations ev
        WHERE ev.employee_id IN (${S})
        ORDER BY ev.period
      `,[...R]),(0,i.E)(`
        SELECT e.dept_id AS "DEPT_ID",
          d.dept_name AS "DEPT_NAME",
          ev.grade AS "GRADE",
          COUNT(*)::int AS "COUNT"
        FROM hr.evaluations ev
        JOIN hr.employees e ON ev.employee_id = e.employee_id
        JOIN hr.departments d ON e.dept_id = d.dept_id
        WHERE ev.period = $1
          AND e.dept_id IN (${v})
        GROUP BY e.dept_id, d.dept_name, ev.grade
        ORDER BY d.dept_name, ev.grade
      `,[n,...t]),(async()=>{try{return await (0,d.P)(`
            SELECT EMPLOYEE_ID, RISK_SCORE, RISK_LABEL
            FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS
            WHERE EMPLOYEE_ID IN (${R.map(()=>"?").join(",")})
          `,R)}catch{return[]}})()]);return a.R.json({employees:m,currentEvals:N,history:O,distribution:c,attritionRisks:T,depts:u})}catch(t){console.error("Batch evaluation error:",t);let e=t instanceof Error?t.message+"\n"+t.stack:String(t);return a.R.json({error:"Failed to fetch batch data",detail:e},{status:500})}}async function n(e){if(!await (0,o.Ht)())return a.R.json({error:"認証が必要です"},{status:401});try{let{evaluations:t,period:r}=await e.json();if(!t?.length||!r)return a.R.json({error:"evaluations and period required"},{status:400});let d=[];for(let e of t){if(null==e.score||!e.grade)continue;let t=await (0,i.E)(`
        SELECT evaluation_id FROM hr.evaluations
        WHERE employee_id = $1 AND period = $2
      `,[e.employee_id,r]);if(t.length>0)await (0,i.E)(`
          UPDATE hr.evaluations
          SET score = $1, grade = $2, comment = $3, status = $4, evaluator_id = $5, updated_at = NOW()
          WHERE employee_id = $6 AND period = $7
        `,[e.score,e.grade,e.comment||null,e.status,e.evaluator_id,e.employee_id,r]),d.push({employee_id:e.employee_id,evaluation_id:t[0].evaluation_id,action:"updated"});else{let t=await (0,i.E)(`
          INSERT INTO hr.evaluations (employee_id, evaluator_id, period, score, grade, comment, status)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING evaluation_id
        `,[e.employee_id,e.evaluator_id,r,e.score,e.grade,e.comment||null,e.status]);d.push({employee_id:e.employee_id,evaluation_id:t[0]?.evaluation_id,action:"created"})}}return a.R.json({success:!0,results:d})}catch(e){return console.error("Batch evaluation save error:",e),a.R.json({error:"Failed to save evaluations"},{status:500})}}}}]);