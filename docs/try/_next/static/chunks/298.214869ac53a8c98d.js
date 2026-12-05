"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[298],{47917:(e,r,t)=>{t.r(r),t.d(r,{POST:()=>o});var s=t(35945),a=t(16757),i=t(23413);async function o(e){let r=await (0,i.Ht)(),t=(0,i.cl)(r,["HR_ADMIN"]);if(!t.ok)return s.R.json(t.body,{status:t.status});let o=t.user;try{let{scenarioId:r}=await e.json();if(!r)return s.R.json({error:"scenarioId is required"},{status:400});let[t]=await (0,a.E)("SELECT status FROM hr.whatif_scenarios WHERE scenario_id = $1",[r]);if(!t)return s.R.json({error:"シナリオが見つかりません"},{status:404});if("pending_review"!==t.status)return s.R.json({error:`現在のステータス(${t.status})では最終承認できません`},{status:400});let i=await (0,a.E)(`SELECT COUNT(*) AS cnt FROM hr.whatif_scenario_actions
       WHERE scenario_id = $1 AND status IN ('pending', 'rejected')`,[r]);if(Number(i[0].cnt)>0)return s.R.json({error:"未レビューまたは差し戻し中のアクションがあります"},{status:400});let n=await a.d.connect();try{await n.query("BEGIN"),await n.query(`UPDATE hr.whatif_scenarios
         SET status = 'approved', resolved_at = NOW(), reviewer_id = $1
         WHERE scenario_id = $2`,[o.employeeId,r]),await n.query(`INSERT INTO hr.transfer_requests
          (employee_id, from_dept_id, to_dept_id, from_position_id, to_position_id, reason, status, requested_by, approved_by, resolved_at)
         SELECT
           a.employee_id, a.from_dept_id, a.to_dept_id, a.from_position_id, a.to_position_id,
           s.description, 'approved', $1, $1, NOW()
         FROM hr.whatif_scenario_actions a
         JOIN hr.whatif_scenarios s ON a.scenario_id = s.scenario_id
         WHERE a.scenario_id = $2 AND a.status = 'approved' AND a.to_dept_id IS NOT NULL`,[o.employeeId,r]),await n.query("COMMIT")}catch(e){throw await n.query("ROLLBACK"),e}finally{n.release()}return s.R.json({success:!0,scenarioId:r})}catch(e){return console.error("Approve scenario error:",e),s.R.json({error:"最終承認に失敗しました"},{status:500})}}}}]);