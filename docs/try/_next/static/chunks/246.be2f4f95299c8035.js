"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[246],{80246:(t,e,a)=>{a.r(e),a.d(e,{GET:()=>_});var s=a(35945),n=a(16757),o=a(23413);async function _(){if(!await (0,o.Ht)())return s.R.json({error:"Unauthorized"},{status:401});let t=await (0,n.E)(`SELECT snapshot_id, label, effective_date::text AS effective_date, snapshot_type, source_id, confirmed_by, confirmed_at,
            jsonb_array_length(CASE
              WHEN snapshot_type = 'whatif' THEN data_json->'actions'
              WHEN snapshot_type = 'chain' THEN data_json->'steps'
              ELSE '[]'::jsonb END) AS item_count
     FROM hr.scenario_snapshots
     ORDER BY confirmed_at DESC
     LIMIT 100`);return s.R.json(t)}}}]);