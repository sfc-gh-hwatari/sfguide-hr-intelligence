// Sample build stand-in for "next/server" (see next.config.ts): the parts the route
// handlers and src/middleware.ts use, on top of the browser's Response.
import { readCookies, writeCookie, type CookieOptions } from "../cookies";

class ResponseCookies {
  set(name: string, value: string, options?: CookieOptions) {
    writeCookie(name, value, options);
  }
  delete(name: string) {
    writeCookie(name, "", { maxAge: 0 });
  }
}

export class NextResponse<Body = unknown> extends Response {
  readonly cookies = new ResponseCookies();
  declare readonly __body?: Body;

  static json<T>(body: T, init?: ResponseInit): NextResponse<T> {
    const headers = new Headers(init?.headers);
    if (!headers.has("content-type")) headers.set("content-type", "application/json");
    return new NextResponse<T>(JSON.stringify(body), { ...init, headers });
  }

  static redirect(url: string | URL, init?: number | ResponseInit): NextResponse {
    const status = typeof init === "number" ? init : init?.status ?? 307;
    return new NextResponse(null, { status, headers: { location: String(url) } });
  }

  static next(): NextResponse {
    return new NextResponse(null, { headers: { "x-middleware-next": "1" } });
  }
}

class RequestCookies {
  get(name: string) {
    const value = readCookies().get(name);
    return value === undefined ? undefined : { name, value };
  }
  getAll() {
    return [...readCookies()].map(([name, value]) => ({ name, value }));
  }
  has(name: string) {
    return readCookies().has(name);
  }
}

export class NextRequest extends Request {
  readonly nextUrl: URL;
  readonly cookies = new RequestCookies();
  constructor(input: string | URL | Request, init?: RequestInit) {
    super(input, init);
    this.nextUrl = new URL(this.url);
  }
}
