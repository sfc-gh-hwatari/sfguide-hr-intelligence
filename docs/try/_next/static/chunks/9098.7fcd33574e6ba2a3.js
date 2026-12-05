"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[9098],{29098:(a,s,t)=>{t.r(s),t.d(s,{GET:()=>c});var e=t(35945),r=t(16757),i=t(23413);async function c(){if(!await (0,i.Ht)())return e.R.json({error:"Unauthorized"},{status:401});let a=await (0,r.E)(`SELECT s.scenario_id, s.scenario_name, s.created_by, s.created_at, s.status,
            COUNT(a.action_id) FILTER (WHERE a.status != 'revised') AS action_count,
            COUNT(a.action_id) FILTER (WHERE a.status = 'rejected') AS rejected_count,
            COUNT(a.action_id) FILTER (WHERE a.status = 'approved') AS approved_count
     FROM hr.whatif_scenarios s
     LEFT JOIN hr.whatif_scenario_actions a ON s.scenario_id = a.scenario_id
     GROUP BY s.scenario_id, s.scenario_name, s.created_by, s.created_at, s.status
     ORDER BY s.created_at DESC
     LIMIT 50`);return e.R.json(a)}}}]);