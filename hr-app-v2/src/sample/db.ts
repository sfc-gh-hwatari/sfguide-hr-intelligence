// The sample's "database server": a PGlite instance in this tab, loaded from
// public/sample/hr-sample.tgz (built by sample-data/build.mjs). Changes live until the page reloads.
import { asset } from "./config";

type Row = Record<string, unknown>;
type Result = { rows: Row[]; affectedRows?: number; fields: { name: string }[] };
interface PGliteLike {
  query(sql: string, params?: unknown[]): Promise<Result>;
  exec(sql: string): Promise<Result[]>;
}

export type BootPhase = "download" | "start" | "ready" | "error";
export interface BootState { phase: BootPhase; loaded: number; total: number; error?: string }

let state: BootState = { phase: "download", loaded: 0, total: 0 };
const listeners = new Set<(s: BootState) => void>();
function update(patch: Partial<BootState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l(state));
}
export function onBoot(listener: (s: BootState) => void): () => void {
  listeners.add(listener);
  listener(state);
  return () => listeners.delete(listener);
}

// node-postgres (what the app is written against, on a UTC server) returns DATE and
// TIMESTAMP as Dates at UTC, TIMESTAMPTZ as Dates, NUMERIC as strings. PGlite does the same
// except that it parses TIMESTAMP in the browser's time zone; these keep the app's view equal.
const isoTimestamp = (v: string) => {
  const m = v.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(\.\d+)?([+-]\d{2})?(?::?(\d{2}))?$/);
  if (!m) return new Date(v);
  const frac = m[3] ? m[3].slice(0, 4) : "";
  const zone = m[4] ? `${m[4]}:${m[5] ?? "00"}` : "Z";
  return new Date(`${m[1]}T${m[2]}${frac}${zone}`);
};
const PARSERS = { 1114: isoTimestamp, 1184: isoTimestamp };

let ready: Promise<PGliteLike> | null = null;
export function getDb(): Promise<PGliteLike> {
  ready ??= boot().catch((err) => {
    update({ phase: "error", error: (err as Error).message });
    throw err;
  });
  return ready;
}

// Keeps the PGlite module out of the bundler: it is served as-is from public/sample/pglite.
const importUrl = new Function("u", "return import(u)") as (u: string) => Promise<{ PGlite: { create(o: object): Promise<PGliteLike> } }>;

async function download(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url}: HTTP ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  update({ total });
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    loaded += value.length;
    update({ loaded });
  }
  return new Blob(parts as BlobPart[]);
}

async function boot(): Promise<PGliteLike> {
  const [{ PGlite }, data] = await Promise.all([
    importUrl(new URL(asset("/sample/pglite/index.js"), window.location.href).href),
    download(asset("/sample/hr-sample.tgz")),
  ]);
  update({ phase: "start" });
  const db = await PGlite.create({ loadDataDir: data, parsers: PARSERS, relaxedDurability: true });
  update({ phase: "ready" });
  return db;
}

// One statement at a time, in arrival order. pool.connect() takes the whole queue for the
// length of a transaction, as a dedicated node-postgres connection would.
let tail: Promise<unknown> = Promise.resolve();
export function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = tail.then(job, job);
  tail = run.then(() => undefined, () => undefined);
  return run;
}

export async function run(sql: string, params?: unknown[]): Promise<Result> {
  const db = await getDb();
  const values = params?.map((v) => (v === undefined ? null : v));
  try {
    return await db.query(sql, values);
  } catch (err) {
    // node-postgres sends parameterless SQL with the simple protocol, which allows several statements.
    if (!values?.length && /multiple commands/i.test((err as Error).message)) {
      const all = await db.exec(sql);
      return all[all.length - 1] ?? { rows: [], fields: [] };
    }
    throw err;
  }
}
