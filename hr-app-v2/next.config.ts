import path from "node:path";
import type { NextConfig } from "next";

// `npm run build:try` / `npm run dev:sample` set NEXT_PUBLIC_SAMPLE_MODE=1: a static export for
// GitHub Pages (served under /<repo>/try) whose only page is src/app/page.sample.tsx. The original
// API route handlers are bundled into that page and called in the browser (src/sample/api.ts).
// The imports below are swapped for the browser stand-ins in src/sample/shims, but only when the
// importing file is the app's own code (src/, outside src/sample): Next.js keeps its own modules.
// This needs webpack (`next build --webpack`): Turbopack does not let next/link and
// next/navigation be aliased.
const sample = process.env.NEXT_PUBLIC_SAMPLE_MODE === "1";
const SRC = path.resolve("src") + path.sep;
const SAMPLE = path.resolve("src/sample") + path.sep;
const shim = (f: string) => path.resolve("src/sample/shims", f);

const SWAPS: Record<string, string> = {
  "@/lib/postgres": shim("postgres.ts"),      // node-postgres -> PGlite in the tab
  "@/lib/sf-client": shim("sf-client.ts"),    // Snowflake SDK / Cortex -> sample answers
  "@/lib/session": shim("session.ts"),        // signed cookie -> unsigned sample cookie
  "@/lib/data-path": shim("data-path.ts"),    // always the pg_lake branch
  "next/server": shim("next-server.ts"),
  "next/headers": shim("next-headers.ts"),
  "next/navigation": shim("next-navigation.ts"), // one page: the router lives in the browser
  "next/link": shim("next-link.tsx"),
};

const nextConfig: NextConfig = sample
  ? {
      reactCompiler: true,
      output: "export",
      basePath: "/sfguide-hr-intelligence/try",
      trailingSlash: true,
      // Two entries: with a single one, the webpack app loader receives a string (Next.js 16.4).
      pageExtensions: ["sample.tsx", "sample.ts"],
      images: { unoptimized: true },
      devIndicators: false,
      webpack(config, { webpack }) {
        config.plugins.push(new webpack.NormalModuleReplacementPlugin(/.*/, (resource: { request: string; contextInfo?: { issuer?: string } }) => {
          const target = SWAPS[resource.request];
          const issuer = resource.contextInfo?.issuer ?? "";
          if (target && issuer.startsWith(SRC) && !issuer.startsWith(SAMPLE)) resource.request = target;
        }));
        return config;
      },
    }
  : {
      reactCompiler: true,
      // `output: "standalone"` removed as cleanup, not as a fix. The Snowflake App
      // Runtime builder launches the app with `npm start` (i.e. `next start`), and
      // Next.js only *warns* about standalone there ("next start does not work with
      // output: standalone") - it still serves fine. Standalone's dependency
      // tracing buys nothing on SAR anyway: the builder tarballs the whole
      // workspace, node_modules included.
      serverExternalPackages: ["snowflake-sdk"],
    };

export default nextConfig;
