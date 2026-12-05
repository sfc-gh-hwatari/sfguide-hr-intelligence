"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[5094],{35094:(e,t,r)=>{r.r(t),r.d(t,{GET:()=>a});var n=r(35945),p=r(16757),d=r(23413),i=r(42830);async function a(e){let t=await (0,d.Ht)();if(!t)return n.R.json({error:"Unauthorized"},{status:401});let{searchParams:r}=new URL(e.url),a=r.get("honbu");if(!a)return n.R.json({error:"honbu required"},{status:400});let s=(0,i.px)(t,Number(a));if(!s.ok)return n.R.json({error:"アクセス権限がありません"},{status:403});let o=[s.honbuIds??[Number(a)]],_="\uFEFF社員番号,氏名,部署,等級,リスクスコア,リスクレベル,主要因1,主要因2,主要因3\n"+(await (0,p.E)(`SELECT e.employee_code, e.last_name || ' ' || e.first_name AS name,
            d.dept_name, p.grade,
            pr.risk_score, pr.risk_label,
            top.factors
     FROM hr_lake.prediction_results pr
     JOIN hr.employees e ON pr.employee_id = e.employee_id
     LEFT JOIN hr.departments d ON e.dept_id = d.dept_id
     LEFT JOIN hr.positions p ON e.position_id = p.position_id
     -- 主要因は SHAP の絶対値の大きい順に 3 つ（model_type は shap_results 側の列）
     LEFT JOIN LATERAL (
       SELECT array_agg(f.feature_name ORDER BY f.abs_shap DESC) AS factors
       FROM (SELECT s.feature_name, ABS(s.shap_value) AS abs_shap
             FROM hr_lake.shap_results s
             WHERE s.prediction_id = pr.id AND s.model_type = 'attrition'
             ORDER BY ABS(s.shap_value) DESC LIMIT 3) f
     ) top ON TRUE
     WHERE e.status = 'active'
       AND (d.dept_id = ANY($1::int[]) OR d.parent_dept_id = ANY($1::int[]))
     ORDER BY pr.risk_score DESC`,o)).map(e=>{let t=Array.isArray(e.factors)?e.factors:[];return[e.employee_code,e.name,e.dept_name||"",e.grade||"",null!=e.risk_score?Number(e.risk_score).toFixed(3):"",e.risk_label||"",t[0]||"",t[1]||"",t[2]||""].map(e=>`"${String(e).replace(/"/g,'""')}"`).join(",")}).join("\n");return new n.R(_,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="attrition_risk_${new Date().toISOString().slice(0,10)}.csv"`}})}},42830:(e,t,r)=>{r.d(t,{AS:()=>a,Wy:()=>s,b_:()=>i,px:()=>d});var n=r(16757),p=r(23413);function d(e,t){return null!==t?(0,p.JK)(e,t)?{ok:!0,honbuIds:[t]}:{ok:!1}:{ok:!0,honbuIds:e.deptScope&&e.deptScope.length>0?e.deptScope:null}}async function i(e,t){return!e.deptScope||(await (0,n.E)(`SELECT 1 FROM hr.departments
     WHERE dept_id = $1 AND (dept_id = ANY($2::int[]) OR parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function a(e,t){return!e.deptScope||(await (0,n.E)(`SELECT 1 FROM hr.employees e
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE e.employee_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}async function s(e,t){return!e.deptScope||(await (0,n.E)(`SELECT 1 FROM hr.evaluations ev
     JOIN hr.employees e ON ev.employee_id = e.employee_id
     JOIN hr.departments d ON e.dept_id = d.dept_id
     WHERE ev.evaluation_id = $1
       AND (d.dept_id = ANY($2::int[]) OR d.parent_dept_id = ANY($2::int[]))`,[t,e.deptScope])).length>0}}}]);