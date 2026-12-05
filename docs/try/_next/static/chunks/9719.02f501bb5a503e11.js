"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[9719],{19719:(t,s,e)=>{e.r(s),e.d(s,{GET:()=>n});var a=e(35945),i=e(16757),r=e(23413);async function n(){if(!await (0,r.Ht)())return a.R.json({error:"Unauthorized"},{status:401});let t=await (0,i.E)(`SELECT s.simulation_id, s.simulation_name, s.trigger_type, s.status,
            s.created_at, s.finalized_at, s.submitted_at,
            COUNT(st.step_order) AS step_count,
            COUNT(st.step_order) FILTER (WHERE st.status = 'rejected') AS rejected_count,
            COUNT(st.step_order) FILTER (WHERE st.status = 'approved') AS approved_count
     FROM hr.chain_simulations s
     LEFT JOIN hr.chain_simulation_steps st ON s.simulation_id = st.simulation_id
     GROUP BY s.simulation_id
     ORDER BY s.created_at DESC
     LIMIT 50`);return a.R.json(t)}}}]);