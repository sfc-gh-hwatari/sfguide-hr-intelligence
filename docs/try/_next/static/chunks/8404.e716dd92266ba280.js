"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[8404],{18404:(e,t,a)=>{a.r(t),a.d(t,{GET:()=>s,PUT:()=>_});var r=a(35945),i=a(16757),o=a(23413);async function s(e,{params:t}){if(!await (0,o.Ht)())return r.R.json({error:"Unauthorized"},{status:401});let{id:a}=await t,[_]=await (0,i.E)(`SELECT scenario_id, scenario_name, created_by, created_at, status, reviewer_id, submitted_at, resolved_at
     FROM hr.whatif_scenarios WHERE scenario_id = $1`,[Number(a)]);if(!_)return r.R.json({error:"Not found"},{status:404});let n=await (0,i.E)(`SELECT a.action_id, a.employee_id, a.action_type, a.from_dept_id, a.to_dept_id,
            a.status AS action_status, a.reviewer_comment, a.reviewed_at, a.revised_from_id,
            -- 画面の他の箇所（組織ツリー等）と同じく姓名を空白なしで連結する
            e.last_name || e.first_name AS employee_name,
            e.salary, e.position_id, a.match_score, a.match_reason,
            e.employee_code,
            fd.dept_name AS from_dept_name,
            td.dept_name AS to_dept_name,
            COALESCE(a.from_grade, p.grade) AS grade,
            a.to_grade,
            COALESCE(ev.avg_eval, 0) AS avg_eval,
            EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.hire_date))::int AS tenure_years,
            COALESCE(pr.risk_score, 0) AS attrition_risk
     FROM hr.whatif_scenario_actions a
     JOIN hr.employees e ON a.employee_id = e.employee_id
     LEFT JOIN hr.departments fd ON a.from_dept_id = fd.dept_id
     LEFT JOIN hr.departments td ON a.to_dept_id = td.dept_id
     LEFT JOIN hr.positions p ON e.position_id = p.position_id
     LEFT JOIN (SELECT employee_id, ROUND(AVG(score)::numeric, 2)::float AS avg_eval FROM hr.evaluations GROUP BY employee_id) ev ON ev.employee_id = e.employee_id
     -- prediction_results keeps one row per run; take only the latest so
     -- actions are not duplicated
     LEFT JOIN LATERAL (
       SELECT risk_score FROM hr_lake.prediction_results
       WHERE employee_id = e.employee_id ORDER BY run_date DESC LIMIT 1
     ) pr ON TRUE
     WHERE a.scenario_id = $1 AND a.status != 'revised'
     ORDER BY a.action_id`,[Number(a)]);return r.R.json({scenario:_,actions:n})}async function _(e,{params:t}){if(!await (0,o.Ht)())return r.R.json({error:"Unauthorized"},{status:401});let{id:a}=await t,s=Number(a);try{let{scenarioName:t,actions:a}=await e.json(),[o]=await (0,i.E)("SELECT status FROM hr.whatif_scenarios WHERE scenario_id = $1",[s]);if(!o)return r.R.json({error:"Not found"},{status:404});if("draft"!==o.status&&"revision_requested"!==o.status)return r.R.json({error:`ステータス(${o.status})では編集できません`},{status:400});if(t&&await (0,i.E)("UPDATE hr.whatif_scenarios SET scenario_name = $1 WHERE scenario_id = $2",[t,s]),await (0,i.E)("DELETE FROM hr.whatif_scenario_actions WHERE scenario_id = $1 AND status != 'revised'",[s]),a&&a.length>0){let e=[],t=[],r=1;for(let i of a)e.push(`($${r++}, $${r++}, $${r++}, $${r++}, NULL, NULL, $${r++}, 'pending')`),t.push(s,i.employeeId,i.fromDeptId,i.toDeptId||null,i.type);await (0,i.E)(`INSERT INTO hr.whatif_scenario_actions (scenario_id, employee_id, from_dept_id, to_dept_id, from_position_id, to_position_id, action_type, status) VALUES ${e.join(", ")}`,t)}return await (0,i.E)("UPDATE hr.whatif_scenarios SET status = 'draft' WHERE scenario_id = $1",[s]),r.R.json({success:!0,scenarioId:s})}catch(e){return console.error("Scenario update error:",e),r.R.json({error:"更新に失敗しました"},{status:500})}}}}]);