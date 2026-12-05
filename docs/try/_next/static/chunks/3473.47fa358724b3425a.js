"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[3473],{33473:(E,T,R)=>{R.r(T),R.d(T,{GET:()=>_});var A=R(35945),e=R(91829),S=R(23413);async function _(){if(!await (0,S.Ht)())return A.R.json({error:"認証が必要です"},{status:401});try{let E=await (0,e.P)(`
      SELECT
        TO_CHAR(h.QUERY_START_TIME, 'YYYY-MM-DD HH24:MI:SS') AS QUERY_TIME,
        h.USER_NAME,
        obj.value:objectName::STRING AS TABLE_NAME,
        ARRAY_TO_STRING(
          ARRAY_AGG(DISTINCT col.value:columnName::STRING) WITHIN GROUP (ORDER BY col.value:columnName::STRING),
          ', '
        ) AS COLUMNS_ACCESSED,
        h.QUERY_ID
      FROM SNOWFLAKE.ACCOUNT_USAGE.ACCESS_HISTORY h,
        LATERAL FLATTEN(input => h.DIRECT_OBJECTS_ACCESSED) obj,
        LATERAL FLATTEN(input => obj.value:columns) col
      WHERE h.QUERY_START_TIME > DATEADD('day', -7, CURRENT_TIMESTAMP())
        AND obj.value:objectName::STRING LIKE 'HR_ANALYTICS%'
      GROUP BY h.QUERY_START_TIME, h.USER_NAME, obj.value:objectName::STRING, h.QUERY_ID
      ORDER BY h.QUERY_START_TIME DESC
      LIMIT 50
    `);return A.R.json(E)}catch(E){return console.error("Access history error:",E),A.R.json({error:"Failed to fetch access history"},{status:500})}}}}]);