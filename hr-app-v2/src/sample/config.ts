// Sample build (npm run build:try / dev:sample): the whole app runs in the browser.
// The original API route handlers (src/app/api/**/route.ts) are called in the page and
// query a PGlite (Postgres in WebAssembly) loaded with the sample database.
export const SAMPLE_MODE = process.env.NEXT_PUBLIC_SAMPLE_MODE === "1";
// The static build is served from GitHub Pages under /<repo>/try.
export const BASE_PATH = SAMPLE_MODE ? "/sfguide-hr-intelligence/try" : "";
export const PACK_PAGE = "https://sfc-gh-hwatari.github.io/sfguide-hr-intelligence/";
export const ORIGINAL_DEMO = "https://github.com/Snowflake-Labs/sf-samples-jp/tree/main/demo/hr-talent-management";
export const asset = (p: string) => BASE_PATH + p;
// The sample data ends with the 2025-H2 evaluation period (the Live README asks to pick it by
// hand); the sample's period pickers count back from there instead of from today.
export const SAMPLE_TODAY = new Date(2025, 11, 1);
export const periodBase = () => (SAMPLE_MODE ? SAMPLE_TODAY : new Date());
