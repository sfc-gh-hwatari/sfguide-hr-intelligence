// Sample build stand-in for "@/lib/sf-client" (Snowflake connection).
//  - SNOWFLAKE.CORTEX.COMPLETE      -> rule-based sample answers (sample/ai.ts)
//  - CORTEX.SEARCH_PREVIEW          -> keyword search over the sample database (sample/search.ts)
//  - ACCOUNT_USAGE.ACCESS_HISTORY   -> what this tab has read (sample/access-log.ts)
//  - anything else (a few plain SELECTs on the ML result tables) runs on the sample database,
//    after mapping HR_ANALYTICS.PUBLIC.* to hr_lake.* and HR_ANALYTICS.STAGING.* to hr.*.
import { completeSample } from "../ai";
import { recentAccess } from "../access-log";
import { talentSearch } from "../search";
import { pgQuery } from "./postgres";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Long enough that the app's "generating" states show, as they do with Cortex.
const thinking = () => sleep(700 + Math.random() * 600);

const upperKeys = (row: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [k.toUpperCase(), v]));

export async function query<T>(sql: string, binds?: unknown[]): Promise<T[]> {
  if (/CORTEX\.COMPLETE/i.test(sql)) {
    await thinking();
    const prompts = (binds ?? []).map(String);
    if (/FROM\s*\(\s*VALUES/i.test(sql)) {
      // lib/ai-scoring.ts scores several comments in one statement: (idx, prompt) rows.
      return prompts.map((p, i) => ({ IDX: i + 1, RESPONSE: completeSample(p) })) as T[];
    }
    const alias = sql.match(/COMPLETE\s*\([^)]*\)\s+AS\s+"?(\w+)"?/i)?.[1] ?? "RESULT";
    return [{ [alias]: completeSample(prompts[0] ?? "") }] as T[];
  }
  if (/CORTEX\.SEARCH_PREVIEW/i.test(sql)) {
    await sleep(300);
    const params = JSON.parse(String(binds?.[0] ?? "{}")) as { query?: string; limit?: number };
    return [{ RESULT: { results: await talentSearch(params.query ?? "", params.limit ?? 10) } }] as T[];
  }
  if (/ACCESS_HISTORY/i.test(sql)) {
    return recentAccess(50) as T[];
  }
  let i = 0;
  const pg = sql
    .replace(/HR_ANALYTICS\.PUBLIC\.(\w+)/gi, (_, t: string) => `hr_lake.${t.toLowerCase()}`)
    .replace(/HR_ANALYTICS\.STAGING\.(\w+)/gi, (_, t: string) => `hr.${t.toLowerCase()}`)
    .replace(/::STRING\b/gi, "::text")
    .replace(/\?/g, () => `$${++i}`);
  const rows = await pgQuery(pg, binds);
  return rows.map(upperKeys) as T[];
}

export async function queryWithRole<T>(sql: string): Promise<T[]> {
  return query<T>(sql);
}

export function getSpcsToken(): string {
  return "";
}

export function getPoolStats() {
  return { size: 1, maxSize: 1, busy: 0, idle: 1, stale: 0, down: 0, waiting: 0, connectionTtlMs: 0 };
}

export async function healthCheck(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  return { ok: true, latencyMs: 0 };
}

export async function closePool(): Promise<void> {}
