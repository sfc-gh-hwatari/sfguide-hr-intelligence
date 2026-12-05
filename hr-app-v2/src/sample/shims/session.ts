// Sample build stand-in for "@/lib/session". Same cookie name and payload shape as the
// original (base64 JSON + "." + signature, which src/middleware.ts reads), but unsigned:
// there is no server and no secret in the browser. The role logic is copied unchanged.
import { cookies } from "./next-headers";
import type { SessionUser } from "@/lib/types";

const COOKIE_NAME = "hr-session";

const encode = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));

export function createSessionCookie(session: SessionUser): { name: string; value: string; options: Record<string, unknown> } {
  return {
    name: COOKIE_NAME,
    value: `${encode(JSON.stringify(session))}.sample`,
    options: { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 8 },
  };
}

export async function getSession(): Promise<SessionUser | null> {
  const cookie = (await cookies()).get(COOKIE_NAME);
  if (!cookie?.value) return null;
  const parts = cookie.value.split(".");
  if (parts.length !== 2) return null;
  try {
    return JSON.parse(decode(parts[0])) as SessionUser;
  } catch {
    return null;
  }
}

export function deleteSessionCookie(): { name: string; options: Record<string, unknown> } {
  return { name: COOKIE_NAME, options: { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 0 } };
}

export function getAllowedDeptIds(session: SessionUser, requestedHonbu?: number | null): number[] | null {
  if (!session.deptScope) return null;
  if (requestedHonbu && !session.deptScope.includes(requestedHonbu)) {
    return session.deptScope;
  }
  return null;
}

export function isHonbuAllowed(session: SessionUser, honbu: number): boolean {
  if (!session.deptScope) return true;
  return session.deptScope.includes(honbu);
}

export type RoleDenial = { ok: false; body: { error: string }; status: number };
export type RoleGrant = { ok: true; user: SessionUser };
export type RoleCheck = RoleGrant | RoleDenial;

export function requireRole(session: SessionUser | null, allowed: SessionUser["role"][]): RoleCheck {
  if (!session) {
    return { ok: false, body: { error: "認証が必要です" }, status: 401 };
  }
  if (!allowed.includes(session.role)) {
    return { ok: false, body: { error: "この操作の権限がありません" }, status: 403 };
  }
  return { ok: true, user: session };
}
