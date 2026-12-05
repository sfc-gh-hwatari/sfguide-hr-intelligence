// Sample build stand-in for "@/lib/data-path". The sample database holds the ML results in
// Postgres (hr_lake, as scripts/sync_ml_to_pg_lake.py makes them), so every request takes the
// pg_lake branch; the sidebar shows the sample notice instead of the path toggle.
export async function getDataPath(): Promise<"warehouse" | "pg_lake"> {
  return "pg_lake";
}

export function isPgLake(path: string): boolean {
  return path === "pg_lake";
}
