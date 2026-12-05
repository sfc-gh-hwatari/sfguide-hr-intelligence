// Answers /api/* in the browser: runs src/middleware.ts, then the original route handler
// (or the sample agent), as Next.js would on the server.
import { middleware } from "@/middleware";
import { NextRequest } from "./shims/next-server";
import { ROUTES, type RouteModule } from "./routes.generated";
import * as agent from "./agent";

type Handler = (req: Request, ctx: { params: Promise<Record<string, string>> }) => Promise<Response> | Response;
interface Compiled { pattern: string; regex: RegExp; keys: string[]; load: () => Promise<RouteModule>; rank: number[] }

const compiled: Compiled[] = [...ROUTES, ["/api/agent", async () => agent as unknown as RouteModule] as [string, () => Promise<RouteModule>]]
  .map(([pattern, load]) => {
    const keys: string[] = [];
    const source = pattern.split("/").map((seg) => {
      const m = seg.match(/^\[(\w+)\]$/);
      if (!m) return seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      keys.push(m[1]);
      return "([^/]+)";
    }).join("/");
    // Static segments win over [param] ones, as in the Next.js router.
    return { pattern, regex: new RegExp(`^${source}/?$`), keys, load, rank: pattern.split("/").map((s) => (s.startsWith("[") ? 1 : 0)) };
  })
  .sort((a, b) => {
    for (let i = 0; i < Math.max(a.rank.length, b.rank.length); i++) {
      const d = (a.rank[i] ?? -1) - (b.rank[i] ?? -1);
      if (d) return d;
    }
    return 0;
  });

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function handleApi(url: URL, init: RequestInit): Promise<Response> {
  const request = new NextRequest(url, init);
  // The stand-in NextRequest has the members src/middleware.ts reads (nextUrl, cookies, url).
  const gate = await middleware(request as unknown as Parameters<typeof middleware>[0]);
  if (gate && !gate.headers.get("x-middleware-next")) return gate;

  for (const route of compiled) {
    const m = url.pathname.match(route.regex);
    if (!m) continue;
    const params = Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const mod = await route.load();
    const handler = mod[request.method.toUpperCase()] as Handler | undefined;
    if (!handler) return json({ error: "Method Not Allowed" }, 405);
    try {
      return await handler(request, { params: Promise.resolve(params) });
    } catch (err) {
      console.error(`[sample] ${request.method} ${url.pathname}`, err);
      return json({ error: "Internal Server Error", detail: (err as Error).message }, 500);
    }
  }
  return json({ error: "Not Found" }, 404);
}
