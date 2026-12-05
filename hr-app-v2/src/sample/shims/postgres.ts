// Sample build stand-in for "@/lib/postgres": same exports, backed by the in-tab PGlite.
import { enqueue, run } from "../db";
import { logAccess } from "../access-log";

type QueryResultRow = Record<string, unknown>;

export async function pgQuery<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]): Promise<T[]> {
  logAccess(sql);
  const result = await enqueue(() => run(sql, params));
  return result.rows as T[];
}

interface PoolClient {
  query<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]): Promise<{ rows: T[]; rowCount: number }>;
  release(): void;
}

// A dedicated connection: holds the statement queue until release(), so the statements of a
// BEGIN ... COMMIT block never interleave with other requests.
function connect(): Promise<PoolClient> {
  return new Promise((resolveClient) => {
    enqueue(() => new Promise<void>((released) => {
      let done = false;
      resolveClient({
        async query<T extends QueryResultRow>(sql: string, params?: unknown[]) {
          logAccess(sql);
          const r = await run(sql, params);
          return { rows: r.rows as T[], rowCount: r.affectedRows ?? r.rows.length };
        },
        release() {
          if (!done) { done = true; released(); }
        },
      });
    }));
  });
}

export const pool = {
  connect,
  async query<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]) {
    return { rows: await pgQuery<T>(sql, params) };
  },
  on() {},
};
