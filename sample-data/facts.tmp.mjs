import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const t0 = Date.now();
const db = await PGlite.create({ loadDataDir: new Blob([readFileSync(process.argv[2])]) });
console.log("load ms", Date.now() - t0);
const one = async (sql) => (await db.query(sql)).rows;
console.log(await one(`select (select count(*) from hr.employees) emp, (select count(*) from hr.employees where status='active') active,
 (select count(*) from hr.departments where level=1) honbu, (select count(*) from hr.departments where level=2) depts,
 (select count(*) from hr.evaluations) evals, (select count(*) from hr.evaluations where period='2025-H2') evals_h2,
 (select count(*) from hr.one_on_one_notes) notes, (select count(*) from hr_lake.prediction_results where risk_label='high') high,
 (select count(*) from hr_lake.prediction_results where risk_label='medium') medium, (select count(*) from hr.positions where is_vacant) vacant`));
