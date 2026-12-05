// Builds the database the browser sample loads into PGlite: hr-app-v2/public/sample/hr-sample.tgz
//
//   cd sample-data
//   npm ci
//   python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
//   PYTHON=.venv/bin/python node build.mjs            # all steps (about 5 minutes)
//   PYTHON=.venv/bin/python node build.mjs --from=3   # step 3 only, reusing .work/
//
// 1. Runs the original setup unchanged (sql/setup_postgres.sql, then scripts/generate_data.py,
//    generate_ml_inputs.py, setup_line_manager_demo.py and setup_score_standards.js, in the order of
//    the original README) against a PGlite work database (.work/pgdata) served on 127.0.0.1:55432.
// 2. Reproduces the ML results into hr_lake.* (build_ml_results.py; see its header for what differs
//    from the Live pipeline).
// 3. Copies every table into a fresh PGlite with wal_level = minimal and COPY ... FREEZE, so the
//    archive carries no WAL and the browser never writes hint-bit WAL when it reads the tables, and
//    writes it with dumpDataDir("gzip"). The three ML input tables no screen reads are left empty.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const HERE = import.meta.dirname;
const ROOT = path.resolve(HERE, "..");
const WORK = path.join(HERE, ".work/pgdata");
const OUT = path.join(ROOT, "hr-app-v2/public/sample/hr-sample.tgz");
const PORT = 55432;
const PYTHON = process.env.PYTHON || "python3";
const FROM = Number(process.argv.find((a) => a.startsWith("--from="))?.split("=")[1] ?? 1);
const EMPTIED = ["hr.peer_feedback", "hr.oneonone_analysis", "hr.employee_profiles"];
// wal_skip_threshold = 0: at COMMIT, new tables and indexes are synced to their files instead of
// being written whole into the WAL (the default does that for anything under 2MB).
const CONF = ["wal_level = minimal", "max_wal_senders = 0", "wal_skip_threshold = 0", "min_wal_size = 32MB", "max_wal_size = 64MB"];
const SETUP_SQL = readFileSync(path.join(ROOT, "sql/setup_postgres.sql"), "utf8");
const pgEnv = {
  POSTGRES_HOST: "127.0.0.1", POSTGRES_PORT: String(PORT), POSTGRES_DB: "postgres",
  POSTGRES_USER: "postgres", POSTGRES_PASSWORD: "postgres",
};
const t0 = Date.now();
const elapsed = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`;
const rowsOf = async (db, sql) => (await db.query(sql)).rows;

function run(cmd, args, env = {}) {
  // Async on purpose: the socket server answering the child runs in this process.
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: HERE, stdio: "inherit", env: { ...process.env, ...env } });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited with ${code}`))));
  });
}

if (FROM <= 2) {
  console.log("== 1. original setup (work database)");
  rmSync(path.dirname(WORK), { recursive: true, force: true });
  mkdirSync(path.dirname(WORK), { recursive: true });
  const work = await PGlite.create({ dataDir: WORK });
  await work.exec(SETUP_SQL);
  const server = new PGLiteSocketServer({ db: work, port: PORT, host: "127.0.0.1" });
  await server.start();
  try {
    for (const script of ["generate_data.py", "generate_ml_inputs.py", "setup_line_manager_demo.py"]) {
      await run(PYTHON, ["run_original.py", path.join(ROOT, "scripts", script)], pgEnv);
    }
    await run("node", ["-r", "./no-ssl.cjs", path.join(ROOT, "scripts/setup_score_standards.js")],
      { ...pgEnv, NODE_PATH: path.join(HERE, "node_modules") });
    console.log(`== 2. ML results (${elapsed()})`);
    await run(PYTHON, ["build_ml_results.py"], pgEnv);
  } finally {
    await server.stop();
  }
  await work.close();
}

if (!existsSync(WORK)) throw new Error(`${WORK} not found: run without --from first`);
console.log(`== 3. shipped database (${elapsed()})`);
const work = await PGlite.create({ dataDir: WORK });
const tables = await rowsOf(work, `
  SELECT n.nspname || '.' || c.relname AS name, n.nspname AS schema, c.relname AS rel
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname IN ('hr', 'hr_lake') AND c.relkind = 'r' ORDER BY 1`);
const lakeDDL = await rowsOf(work, `
  SELECT c.relname AS rel, string_agg(quote_ident(a.attname) || ' ' || format_type(a.atttypid, a.atttypmod), ', ' ORDER BY a.attnum) AS cols
  FROM pg_attribute a JOIN pg_class c ON a.attrelid = c.oid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'hr_lake' AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped
  GROUP BY c.relname ORDER BY c.relname`);
const lakeIndexes = (await rowsOf(work, `SELECT indexdef FROM pg_indexes WHERE schemaname = 'hr_lake' ORDER BY indexname`)).map((r) => r.indexdef);
const sequences = await rowsOf(work, `SELECT schemaname || '.' || sequencename AS seq, last_value FROM pg_sequences WHERE schemaname = 'hr' AND last_value IS NOT NULL`);
const exported = new Map();
for (const t of tables) {
  const n = Number((await rowsOf(work, `SELECT COUNT(*) AS n FROM ${t.name}`))[0].n);
  const blob = n > 0 && !EMPTIED.includes(t.name) ? (await work.query(`COPY ${t.name} TO '/dev/blob'`)).blob : null;
  exported.set(t.name, { n, blob });
}
await work.close();
console.log(`  exported ${tables.length} tables (${elapsed()})`);

const ship = await PGlite.create({ postgresqlconf: CONF });
const walMB = async () => Number((await rowsOf(ship, `SELECT pg_wal_lsn_diff(pg_current_wal_lsn(), '0/0') AS b`))[0].b) / 1e6;
await ship.exec(SETUP_SQL);
await ship.exec("SET search_path TO public");
await ship.exec("CREATE SCHEMA hr_lake");
const walBefore = await walMB();
// Rows go into tables without indexes, truncated (or created) in the same transaction and loaded
// with COPY ... FREEZE: with wal_level = minimal nothing of it is written to the WAL, and reading
// the frozen rows later sets no hint bits (no full-page WAL in the browser either). The keys and
// indexes of sql/setup_postgres.sql are then rebuilt from their own definitions.
const keyDefs = await rowsOf(ship, `
  SELECT quote_ident(n.nspname) || '.' || quote_ident(c.relname) AS tbl, quote_ident(k.conname) AS name, k.contype, pg_get_constraintdef(k.oid) AS def
  FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'hr' AND k.contype IN ('p', 'u', 'f') ORDER BY CASE k.contype WHEN 'f' THEN 0 ELSE 1 END, k.oid`);
const indexDefs = (await rowsOf(ship, `
  SELECT quote_ident(n.nspname) || '.' || quote_ident(x.relname) AS name, pg_get_indexdef(i.indexrelid) AS def
  FROM pg_index i JOIN pg_class x ON x.oid = i.indexrelid JOIN pg_namespace n ON n.oid = x.relnamespace
  WHERE n.nspname = 'hr' AND NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conindid = i.indexrelid)`));
await ship.exec("BEGIN");
await ship.exec("SET LOCAL session_replication_role = replica");
for (const k of keyDefs) await ship.exec(`ALTER TABLE ${k.tbl} DROP CONSTRAINT ${k.name}`); // foreign keys first
for (const i of indexDefs) await ship.exec(`DROP INDEX ${i.name}`);
await ship.exec(`TRUNCATE ${tables.filter((t) => t.schema === "hr").map((t) => t.name).join(", ")}`);
for (const d of lakeDDL) await ship.exec(`CREATE TABLE hr_lake.${d.rel} (${d.cols})`);
for (const t of tables) {
  const { blob } = exported.get(t.name);
  if (blob) await ship.query(`COPY ${t.name} FROM '/dev/blob' WITH (FREEZE)`, [], { blob });
}
for (const k of [...keyDefs].reverse()) await ship.exec(`ALTER TABLE ${k.tbl} ADD CONSTRAINT ${k.name} ${k.def}`); // keys, then FKs
for (const i of indexDefs) await ship.exec(i.def);
for (const def of lakeIndexes) await ship.exec(def);
for (const s of sequences) await ship.query(`SELECT setval($1, $2, true)`, [s.seq, s.last_value]);
await ship.exec("COMMIT");
console.log(`  data copied, ${keyDefs.length} keys and ${indexDefs.length + lakeIndexes.length} indexes rebuilt (${elapsed()})`);
await ship.exec("ANALYZE");

for (const t of tables) {
  const n = Number((await rowsOf(ship, `SELECT COUNT(*) AS n FROM ${t.name}`))[0].n);
  const expected = EMPTIED.includes(t.name) ? 0 : exported.get(t.name).n;
  if (n !== expected) throw new Error(`${t.name}: ${n} rows, expected ${expected}`);
}
await ship.exec("CHECKPOINT");
console.log(`  WAL written while loading: ${((await walMB()) - walBefore).toFixed(2)} MB`);
const size = (await rowsOf(ship, `SELECT pg_size_pretty(pg_database_size(current_database())) AS s`))[0].s;
const archive = await ship.dumpDataDir("gzip");
mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, Buffer.from(await archive.arrayBuffer()));
await ship.close();
console.log(`database ${size}, archive ${(archive.size / 1e6).toFixed(1)} MB -> ${path.relative(ROOT, OUT)} (${elapsed()})`);
for (const t of tables) {
  const { n } = exported.get(t.name);
  console.log(`  ${t.name.padEnd(34)} ${String(EMPTIED.includes(t.name) ? 0 : n).padStart(8)}${EMPTIED.includes(t.name) ? `  (emptied; ${n} in the work database)` : ""}`);
}
