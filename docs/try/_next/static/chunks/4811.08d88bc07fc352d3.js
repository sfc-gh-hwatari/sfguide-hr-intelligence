"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[4811],{64811:(e,t,n)=>{n.r(t),n.d(t,{GET:()=>r});var i=n(35945),a=n(16757),s=n(23413);async function r(e){if(!await (0,s.Ht)())return i.R.json({error:"認証が必要です"},{status:401});let{searchParams:t}=new URL(e.url),n=t.get("q")||"",r=Math.min(Number(t.get("limit"))||10,30);if(n.length<1)return i.R.json([]);let p=await (0,a.E)(`SELECT e.employee_id, e.last_name || ' ' || e.first_name AS name,
            d.dept_name, p.grade, p.title AS position_name
     FROM hr.employees e
     LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
     LEFT JOIN hr.positions p ON e.position_id = p.position_id
     WHERE e.status = 'active'
       AND (e.last_name || ' ' || e.first_name ILIKE $1
            OR e.employee_code ILIKE $1)
     ORDER BY e.last_name, e.first_name
     LIMIT $2`,[`%${n}%`,r]);return i.R.json(p)}}}]);