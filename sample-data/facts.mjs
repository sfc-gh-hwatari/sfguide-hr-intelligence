// Prints the figures the pack page quotes, read from the shipped sample database (and how long
// PGlite takes to load it), so the page can be checked after the data is rebuilt.
//   node facts.mjs
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";

const archive = path.resolve(import.meta.dirname, "../hr-app-v2/public/sample/hr-sample.tgz");
const t0 = Date.now();
const db = await PGlite.create({ loadDataDir: new Blob([readFileSync(archive)]) });
console.log(`archive ${(readFileSync(archive).length / 1e6).toFixed(1)} MB, loaded in ${Date.now() - t0} ms`);
const [row] = (await db.query(`SELECT
  (SELECT COUNT(*) FROM hr.employees)::int AS employees,
  (SELECT COUNT(*) FROM hr.employees WHERE status = 'active')::int AS active,
  (SELECT COUNT(*) FROM hr.departments WHERE level = 1)::int AS headquarters,
  (SELECT COUNT(*) FROM hr.departments WHERE level = 2)::int AS departments,
  (SELECT COUNT(*) FROM hr.evaluations)::int AS evaluations,
  (SELECT COUNT(*) FROM hr.evaluations WHERE period = '2025-H2')::int AS evaluations_2025h2,
  (SELECT COUNT(*) FROM hr.one_on_one_notes)::int AS one_on_one_notes,
  (SELECT COUNT(*) FROM hr_lake.prediction_results WHERE risk_label = 'high')::int AS high_risk,
  (SELECT COUNT(*) FROM hr_lake.prediction_results WHERE risk_label = 'medium')::int AS medium_risk,
  (SELECT COUNT(*) FROM hr.positions WHERE is_vacant)::int AS vacant_positions`)).rows;
console.log(row);
await db.close();
