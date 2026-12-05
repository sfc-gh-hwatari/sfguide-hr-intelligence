// Stand-in for the Cortex Search service TALENT_SEARCH_SERVICE (sql/setup_search_and_agent.sql).
// The Live service searches name, department, title, grade and skills by meaning; the sample
// matches the words of the query against the same columns and ranks by how many match.
import { pgQuery } from "./shims/postgres";

const STOP = /(を|が|は|の|に|で|と|や|も|へ|から|まで|探して|教えて|ください|いる|ある|できる|得意な?|経験の?|候補|人材|社員|ですか|\?|？|。|、)/g;

export async function talentSearch(query: string, limit = 10) {
  const words = query.replace(STOP, " ").split(/\s+/).map((w) => w.trim()).filter((w) => w.length >= 2 || /^[A-Za-z+]+$/.test(w));
  if (words.length === 0) return [];
  const rows = await pgQuery<{ EMPLOYEE_ID: string; EMPLOYEE_NAME: string; DEPT_NAME: string; POSITION_TITLE: string; GRADE: string; SKILLS_TEXT: string; HITS: number }>(`
    WITH docs AS (
      SELECT e.employee_code, e.last_name || e.first_name AS name, d.dept_name, p.title, p.grade,
        COALESCE(string_agg(s.skill_name || '(' || es.proficiency || ')', ', ' ORDER BY es.proficiency DESC), '') AS skills,
        COALESCE(AVG(ev.score), 0) AS avg_score
      FROM hr.employees e
      JOIN hr.departments d ON d.dept_id = e.dept_id
      LEFT JOIN hr.positions p ON p.position_id = e.position_id
      LEFT JOIN hr.employee_skills es ON es.employee_id = e.employee_id
      LEFT JOIN hr.skills s ON s.skill_id = es.skill_id
      LEFT JOIN LATERAL (SELECT AVG(score) AS score FROM hr.evaluations x WHERE x.employee_id = e.employee_id) ev ON TRUE
      WHERE e.status = 'active'
      GROUP BY e.employee_code, e.last_name, e.first_name, d.dept_name, p.title, p.grade
    )
    SELECT employee_code AS "EMPLOYEE_ID", name AS "EMPLOYEE_NAME", dept_name AS "DEPT_NAME",
      title AS "POSITION_TITLE", grade AS "GRADE", skills AS "SKILLS_TEXT",
      (SELECT COUNT(*) FROM unnest($1::text[]) w
        WHERE (name || ' ' || dept_name || ' ' || COALESCE(title, '') || ' ' || COALESCE(grade, '') || ' ' || skills) ILIKE '%' || w || '%')::int AS "HITS"
    FROM docs
    ORDER BY "HITS" DESC, avg_score DESC
    LIMIT $2
  `, [words, limit]);
  return rows.filter((r) => r.HITS > 0).map(({ HITS: _hits, ...r }) => r);
}
