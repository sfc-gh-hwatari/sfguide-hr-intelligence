"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[2972],{22972:(e,E,r)=>{r.r(E),r.d(E,{GET:()=>t,POST:()=>I});var T=r(35945),s=r(91829),R=r(23413);let _='HR_ANALYTICS.FEATURE_STORE."ATTRITION_FEATURES_FV$V20260315"',A=[_,'HR_ANALYTICS.FEATURE_STORE."RELATIONSHIP_FEATURES_FV$V20260315"'],S=["TENURE_MONTHS","AVG_EVAL_SCORE","EVAL_TREND","RISK_SIGNAL_COUNT","CAREER_CHANGE_COUNT","SENTIMENT_AVG","SENTIMENT_TREND","MONTHS_SINCE_PROMOTION","TEAM_SIZE","PREVIOUS_COMPANY_COUNT","COMMUTE_TIME_MINUTES","SELF_EVAL_GAP","PEER_COLLAB_SCORE","EVAL_CATEGORY_LATEST"];async function t(){if(!await (0,R.Ht)())return T.R.json({error:"認証が必要です"},{status:401});try{let[e,E,r]=await Promise.all([(0,s.P)(`
        SELECT MAX(REFRESH_END_TIME) AS LAST_REFRESH
        FROM TABLE(HR_ANALYTICS.INFORMATION_SCHEMA.DYNAMIC_TABLE_REFRESH_HISTORY(
          NAME => '${_}'))
        WHERE STATE = 'SUCCEEDED'
      `).catch(e=>(console.error("[ml/refresh] feature age failed:",e.message),[])),(0,s.P)(`
        SELECT MAX(UPDATED_AT) AS LAST_UPDATED FROM HR_ANALYTICS.STAGING.EVALUATIONS
      `).catch(e=>(console.error("[ml/refresh] eval age failed:",e.message),[])),(0,s.P)(`
        SELECT MAX(RUN_DATE) AS LAST_RUN FROM HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS
      `).catch(e=>(console.error("[ml/refresh] pred age failed:",e.message),[]))]),R=e[0]?.LAST_REFRESH??null,A=E[0]?.LAST_UPDATED??null,S=r[0]?.LAST_RUN??null,t=!!A&&!!R&&new Date(A).getTime()>new Date(R).getTime();return T.R.json({stale:t,featuresComputedAt:R,evaluationsUpdatedAt:A,predictionsRunAt:S,message:t?"評価が更新されています。離職リスクスコアは最新の評価を反映していません。":"リスクスコアは最新の評価を反映しています。"})}catch(e){return console.error("ML staleness check error:",e),T.R.json({error:"鮮度チェックに失敗しました"},{status:500})}}async function I(){let e=await (0,R.Ht)(),E=(0,R.cl)(e,["HR_ADMIN"]);if(!E.ok)return T.R.json(E.body,{status:E.status});let r=[];try{for(let e of A)try{await (0,s.P)(`ALTER DYNAMIC TABLE ${e} REFRESH`),r.push({step:`refresh ${e}`,ok:!0})}catch(T){let E=T.message;console.error(`[ml/refresh] ${e} refresh failed:`,E),r.push({step:`refresh ${e}`,ok:!1,detail:E})}let e=S.map(e=>`f.${e}`).join(", ");try{await (0,s.P)(`
        INSERT INTO HR_ANALYTICS.PUBLIC.PREDICTION_RESULTS
          (EMPLOYEE_ID, RUN_DATE, RISK_SCORE, RISK_LABEL, MODEL_VERSION, DEPT_ID)
        WITH scored AS (
          SELECT f.EMPLOYEE_ID, f.DEPT_ID,
                 HR_ANALYTICS.ML.ATTRITION_MODEL!PREDICT_PROBA(${e}
                 ):output_feature_1::FLOAT AS RISK_SCORE
          FROM ${_} f
        )
        SELECT EMPLOYEE_ID, CURRENT_DATE(), RISK_SCORE,
               CASE WHEN RISK_SCORE >= 0.7 THEN 'high'
                    WHEN RISK_SCORE >= 0.4 THEN 'medium'
                    ELSE 'low' END,
               'sql-inference-refresh', DEPT_ID
        FROM scored
      `),r.push({step:"sql inference",ok:!0})}catch(E){let e=E.message;console.error("[ml/refresh] sql inference failed:",e),r.push({step:"sql inference",ok:!1,detail:e})}let E=r.filter(e=>!e.ok);return T.R.json({success:0===E.length,steps:r,message:0===E.length?"特徴量を更新し、リスクスコアを再計算しました。":`${E.length}件のステップが失敗しました。詳細はstepsを確認してください。`},{status:0===E.length?200:207})}catch(e){return console.error("ML refresh error:",e),T.R.json({error:"再推論に失敗しました",steps:r},{status:500})}}}}]);