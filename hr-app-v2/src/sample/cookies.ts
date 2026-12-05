// Cookie jar for the sample: what Set-Cookie / cookies() do on the server, kept in
// document.cookie under the sample's path so other pages on the same host never see it.
import { BASE_PATH } from "./config";

export interface CookieOptions { maxAge?: number; path?: string; sameSite?: string; httpOnly?: boolean; secure?: boolean }

export function readCookies(): Map<string, string> {
  const jar = new Map<string, string>();
  if (typeof document === "undefined") return jar;
  for (const part of document.cookie.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0) jar.set(part.slice(0, i), decodeURIComponent(part.slice(i + 1)));
  }
  return jar;
}

export function writeCookie(name: string, value: string, options: CookieOptions = {}) {
  if (typeof document === "undefined") return;
  const maxAge = options.maxAge ?? 60 * 60 * 8;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=${BASE_PATH || "/"}; max-age=${maxAge}; samesite=lax`;
}
