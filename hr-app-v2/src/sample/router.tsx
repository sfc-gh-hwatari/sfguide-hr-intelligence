"use client";
// The sample build is one static page; this router stands in for next/navigation and
// next/link (see next.config.ts) so the original screens navigate between each other
// without a server. URLs keep the same paths as the Live app, under BASE_PATH.
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type AnchorHTMLAttributes, type MouseEvent, type ReactNode, type Ref,
} from "react";
import { BASE_PATH } from "./config";

interface Loc { pathname: string; search: string }
interface RouterValue { loc: Loc; navigate: (href: string, replace?: boolean) => void }

const RouterContext = createContext<RouterValue | null>(null);
export const ParamsContext = createContext<Record<string, string>>({});

function readLoc(): Loc {
  if (typeof window === "undefined") return { pathname: "/", search: "" };
  let p = window.location.pathname;
  if (BASE_PATH && p.startsWith(BASE_PATH)) p = p.slice(BASE_PATH.length);
  if (!p) p = "/";
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return { pathname: p, search: window.location.search };
}

const isExternal = (href: string) => /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//");

export function toUrl(href: string): string {
  if (isExternal(href) || href.startsWith("#")) return href;
  const abs = href.startsWith("/") ? href : `${readLoc().pathname.replace(/\/[^/]*$/, "")}/${href}`;
  return BASE_PATH + abs;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState<Loc>(readLoc);
  useEffect(() => {
    const onPop = () => setLoc(readLoc());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const navigate = useCallback((href: string, replace = false) => {
    if (isExternal(href)) {
      window.location.assign(href);
      return;
    }
    const url = toUrl(href);
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setLoc(readLoc());
    if (!replace) {
      document.querySelector("main")?.scrollTo(0, 0);
      window.scrollTo(0, 0);
    }
  }, []);
  const value = useMemo(() => ({ loc, navigate }), [loc, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

const fallback: RouterValue = { loc: { pathname: "/", search: "" }, navigate: (href) => window.location.assign(toUrl(href)) };
const useRouterValue = () => useContext(RouterContext) ?? fallback;

export function useLocation(): Loc {
  return useRouterValue().loc;
}

// ---- next/navigation
export function useRouter() {
  const { navigate } = useRouterValue();
  return useMemo(() => ({
    push: (href: string) => navigate(href),
    replace: (href: string) => navigate(href, true),
    back: () => window.history.back(),
    forward: () => window.history.forward(),
    refresh: () => {},
    prefetch: () => {},
  }), [navigate]);
}

export function usePathname(): string {
  return useRouterValue().loc.pathname;
}

export function useSearchParams(): URLSearchParams {
  const { search } = useRouterValue().loc;
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function useParams<T extends Record<string, string> = Record<string, string>>(): T {
  return useContext(ParamsContext) as T;
}

export function redirect(href: string): never {
  window.location.assign(toUrl(href));
  throw new Error(`redirect: ${href}`);
}

export function notFound(): never {
  throw new Error("Not Found");
}

// ---- next/link
type Href = string | { pathname?: string; query?: Record<string, string | number | boolean | undefined> };
export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: Href; replace?: boolean; scroll?: boolean; prefetch?: boolean | null; ref?: Ref<HTMLAnchorElement>;
};

function hrefString(href: Href): string {
  if (typeof href === "string") return href;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(href.query ?? {})) if (v !== undefined) q.set(k, String(v));
  const qs = q.toString();
  return `${href.pathname ?? ""}${qs ? `?${qs}` : ""}`;
}

export function Link({ href, replace, scroll: _scroll, prefetch: _prefetch, onClick, target, children, ...rest }: LinkProps) {
  const { navigate } = useRouterValue();
  const h = hrefString(href);
  const external = isExternal(h);
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || external || (target && target !== "_self")) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(h, replace);
  };
  return <a {...rest} target={target} href={external ? h : toUrl(h)} onClick={handle}>{children}</a>;
}
