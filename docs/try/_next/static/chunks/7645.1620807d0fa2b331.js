"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[7645],{7645:(e,a,t)=>{t.r(a),t.d(a,{POST:()=>i});var r=t(35945),s=t(16757),o=t(23413);async function i(e){let a=await (0,o.Ht)(),t=(0,o.cl)(a,["HR_ADMIN","HR_MANAGER"]);if(!t.ok)return r.R.json(t.body,{status:t.status});let i=t.user,_=await s.d.connect();try{let{scenarioId:a,label:t,effectiveDate:s,force:o}=await e.json();if(!a||!t||!s)return r.R.json({error:"scenarioId, label, effectiveDate are required"},{status:400});await _.query("BEGIN");let{rows:[n]}=await _.query("SELECT status, scenario_name FROM hr.whatif_scenarios WHERE scenario_id = $1 FOR UPDATE",[a]);if(!n)return await _.query("ROLLBACK"),r.R.json({error:"シナリオが見つかりません"},{status:404});if("approved"!==n.status)return await _.query("ROLLBACK"),r.R.json({error:"承認済みのシナリオのみ確定できます"},{status:400});let{rows:d}=await _.query(`WITH target_emps AS (
         SELECT employee_id FROM hr.whatif_scenario_actions
         WHERE scenario_id = $1 AND status = 'approved'
       )
       SELECT a.employee_id,
              e.last_name || ' ' || e.first_name AS employee_name,
              'whatif' AS source, s.scenario_name AS source_name
       FROM hr.whatif_scenario_actions a
       JOIN hr.whatif_scenarios s ON a.scenario_id = s.scenario_id
       JOIN hr.employees e ON a.employee_id = e.employee_id
       WHERE a.employee_id IN (SELECT employee_id FROM target_emps)
         AND a.scenario_id <> $1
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
         AND c.status IN ('approved', 'confirmed')
         AND st.status = 'approved'`,[a]);if(d.length>0&&!o)return await _.query("ROLLBACK"),r.R.json({error:"他のシナリオで既に確定/承認済みの社員が含まれています",code:"DUPLICATE_EMPLOYEE",conflicts:d.map(e=>({employeeId:e.employee_id,employeeName:e.employee_name,source:"chain"===e.source?"玉突きシミュレーション":"異動シナリオ",sourceName:e.source_name}))},{status:409});let{rows:p}=await _.query(`SELECT a.action_id, a.employee_id, a.action_type, a.from_dept_id, a.to_dept_id,
              e.last_name || ' ' || e.first_name AS employee_name, e.employee_code,
              fd.dept_name AS from_dept_name, fd.dept_code AS from_dept_code,
              td.dept_name AS to_dept_name, td.dept_code AS to_dept_code,
              -- 保存時の等級を優先する。現職位の等級は保存後に変わりうるうえ、
              -- 着任等級（昇格先）は現職位からは分からない
              COALESCE(a.from_grade, p.grade) AS from_grade,
              COALESCE(a.to_grade, CASE WHEN a.action_type = 'transfer' THEN COALESCE(a.from_grade, p.grade) END) AS to_grade
       FROM hr.whatif_scenario_actions a
       JOIN hr.employees e ON a.employee_id = e.employee_id
       LEFT JOIN hr.departments fd ON a.from_dept_id = fd.dept_id
       LEFT JOIN hr.departments td ON a.to_dept_id = td.dept_id
       LEFT JOIN hr.positions p ON e.position_id = p.position_id
       WHERE a.scenario_id = $1 AND a.status = 'approved'
       ORDER BY a.action_id`,[a]),{rows:[c]}=await _.query(`INSERT INTO hr.scenario_snapshots (label, effective_date, snapshot_type, source_id, confirmed_by, data_json)
       VALUES ($1, $2, 'whatif', $3, $4, $5)
       RETURNING snapshot_id`,[t,s,a,i.displayName,JSON.stringify({scenario:n.scenario_name,actions:p,...d.length>0?{forcedOverrideConflicts:d}:{}})]);return await _.query("UPDATE hr.whatif_scenarios SET status = 'confirmed', resolved_at = NOW() WHERE scenario_id = $1",[a]),await _.query("COMMIT"),r.R.json({success:!0,snapshotId:c.snapshot_id,...d.length>0?{forcedWithConflicts:d.length}:{}})}catch(e){return await _.query("ROLLBACK"),console.error("Confirm error:",e),r.R.json({error:"確定に失敗しました"},{status:500})}finally{_.release()}}}}]);