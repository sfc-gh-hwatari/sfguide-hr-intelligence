"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[3353],{3353:(e,t,s)=>{s.r(t),s.d(t,{POST:()=>r});var a=s(35945),i=s(16757),o=s(23413);async function r(e){let t=await (0,o.Ht)(),s=(0,o.cl)(t,["HR_ADMIN","HR_MANAGER"]);if(!s.ok)return a.R.json(s.body,{status:s.status});let r=s.user,n=await i.d.connect();try{let{simulationId:t,label:s,effectiveDate:i,force:o}=await e.json();if(!t||!s||!i)return a.R.json({error:"simulationId, label, effectiveDate are required"},{status:400});await n.query("BEGIN");let{rows:[_]}=await n.query("SELECT status, simulation_name FROM hr.chain_simulations WHERE simulation_id = $1 FOR UPDATE",[t]);if(!_)return await n.query("ROLLBACK"),a.R.json({error:"Not found"},{status:404});if("approved"!==_.status)return await n.query("ROLLBACK"),a.R.json({error:"承認済みのチェーンのみ確定できます"},{status:400});let{rows:d}=await n.query(`WITH target_emps AS (
         SELECT employee_id FROM hr.chain_simulation_steps
         WHERE simulation_id = $1 AND status = 'approved'
       )
       SELECT a.employee_id,
              e.last_name || ' ' || e.first_name AS employee_name,
              'whatif' AS source, s.scenario_name AS source_name
       FROM hr.whatif_scenario_actions a
       JOIN hr.whatif_scenarios s ON a.scenario_id = s.scenario_id
       JOIN hr.employees e ON a.employee_id = e.employee_id
       WHERE a.employee_id IN (SELECT employee_id FROM target_emps)
         AND s.status IN ('approved', 'confirmed')
         AND a.status = 'approved'
       UNION ALL
       SELECT st.employee_id,
              e.last_name || ' ' || e.first_name AS employee_name,
              'chain' AS source, c.simulation_name AS source_name
       FROM hr.chain_simulation_steps st
       JOIN hr.chain_simulations c ON st.simulation_id = c.simulation_id
       JOIN hr.employees e ON st.employee_id = e.employee_id
       WHERE st.employee_id IN (SELECT employee_id FROM target_emps)
         AND st.simulation_id <> $1
         AND c.status IN ('approved', 'confirmed')
         AND st.status = 'approved'`,[t]);if(d.length>0&&!o)return await n.query("ROLLBACK"),a.R.json({error:"他のシナリオで既に確定/承認済みの社員が含まれています",code:"DUPLICATE_EMPLOYEE",conflicts:d.map(e=>({employeeId:e.employee_id,employeeName:e.employee_name,source:"chain"===e.source?"玉突きシミュレーション":"異動シナリオ",sourceName:e.source_name}))},{status:409});let{rows:m}=await n.query(`SELECT st.step_order, st.employee_id, st.from_dept_id, st.to_dept_id, st.match_score, st.ai_comment,
              e.last_name || ' ' || e.first_name AS employee_name, e.employee_code,
              fd.dept_name AS from_dept_name, fd.dept_code AS from_dept_code,
              td.dept_name AS to_dept_name, td.dept_code AS to_dept_code,
              p.grade
       FROM hr.chain_simulation_steps st
       JOIN hr.employees e ON st.employee_id = e.employee_id
       LEFT JOIN hr.departments fd ON st.from_dept_id = fd.dept_id
       LEFT JOIN hr.departments td ON st.to_dept_id = td.dept_id
       LEFT JOIN hr.positions p ON e.position_id = p.position_id
       WHERE st.simulation_id = $1
       ORDER BY st.step_order`,[t]),{rows:[p]}=await n.query(`INSERT INTO hr.scenario_snapshots (label, effective_date, snapshot_type, source_id, confirmed_by, data_json)
       VALUES ($1, $2, 'chain', $3, $4, $5)
       RETURNING snapshot_id`,[s,i,t,r.displayName,JSON.stringify({simulation:_.simulation_name,steps:m,...d.length>0?{forcedOverrideConflicts:d}:{}})]);return await n.query("UPDATE hr.chain_simulations SET status = 'confirmed', resolved_at = NOW() WHERE simulation_id = $1",[t]),await n.query("COMMIT"),a.R.json({success:!0,snapshotId:p.snapshot_id,...d.length>0?{forcedWithConflicts:d.length}:{}})}catch(e){return await n.query("ROLLBACK"),console.error("Chain confirm error:",e),a.R.json({error:"確定に失敗しました"},{status:500})}finally{n.release()}}}}]);