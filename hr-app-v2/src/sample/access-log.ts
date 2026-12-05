// What the governance screen shows as ACCOUNT_USAGE.ACCESS_HISTORY in the sample: the tables
// and columns the API handlers actually read in this tab, newest first.
import { readCookies } from "./cookies";

export interface AccessRow { QUERY_TIME: string; USER_NAME: string; TABLE_NAME: string; COLUMNS_ACCESSED: string; QUERY_ID: string }

const MAX = 200;
const rows: AccessRow[] = [];
let seq = 0;

function currentUser(): string {
  const raw = readCookies().get("hr-session");
  try {
    const json = new TextDecoder().decode(Uint8Array.from(atob((raw ?? "").split(".")[0]), (c) => c.charCodeAt(0)));
    return `HR_APP (${JSON.parse(json).username})`;
  } catch {
    return "HR_APP";
  }
}

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export function logAccess(sql: string) {
  if (!/^\s*(WITH|SELECT)/i.test(sql)) return;
  const tables = new Map<string, string>();
  for (const m of sql.matchAll(/\b(hr|hr_lake)\.([a-z_]+)(?:\s+(?:AS\s+)?([a-z]{1,3})\b)?/gi)) {
    tables.set(`${m[1]}.${m[2]}`.toLowerCase(), (m[3] ?? "").toLowerCase());
  }
  if (tables.size === 0) return;
  const now = new Date();
  const user = currentUser();
  for (const [table, alias] of tables) {
    const cols = new Set<string>();
    if (alias) for (const c of sql.matchAll(new RegExp(`\\b${alias}\\.([a-z_]+)`, "gi"))) cols.add(c[1].toUpperCase());
    const [schema, name] = table.split(".");
    rows.unshift({
      QUERY_TIME: stamp(now),
      USER_NAME: user,
      TABLE_NAME: `HR_ANALYTICS.${schema === "hr_lake" ? "PUBLIC" : "STAGING"}.${name.toUpperCase()}`,
      COLUMNS_ACCESSED: [...cols].sort().join(", ") || "*",
      QUERY_ID: `01b${(now.getTime() % 1e9).toString(16)}-0000-${(++seq).toString(16).padStart(4, "0")}`,
    });
  }
  rows.length = Math.min(rows.length, MAX);
}

export function recentAccess(limit = 50): AccessRow[] {
  return rows.slice(0, limit);
}
