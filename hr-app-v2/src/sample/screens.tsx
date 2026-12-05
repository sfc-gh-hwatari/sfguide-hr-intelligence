"use client";
// The original screens (src/app/(authenticated)/**/page.tsx and login), loaded on demand and
// matched against the path the same way the Next.js App Router does.
import { lazy, type ComponentType, type LazyExoticComponent } from "react";

// Screens take no props, except my-team/evaluations/[id], which reads params like a server page.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Page = LazyExoticComponent<ComponentType<any>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const screen = (load: () => Promise<{ default: ComponentType<any> }>): Page => lazy(load);

const SCREENS: [string, Page][] = [
  ["/", screen(() => import("@/app/(authenticated)/page"))],
  ["/agent", screen(() => import("@/app/(authenticated)/agent/page"))],
  ["/attrition", screen(() => import("@/app/(authenticated)/attrition/page"))],
  ["/chain-simulation", screen(() => import("@/app/(authenticated)/chain-simulation/page"))],
  ["/employees", screen(() => import("@/app/(authenticated)/employees/page"))],
  ["/employees/new", screen(() => import("@/app/(authenticated)/employees/new/page"))],
  ["/employees/[id]", screen(() => import("@/app/(authenticated)/employees/[id]/page"))],
  ["/employees/[id]/notes", screen(() => import("@/app/(authenticated)/employees/[id]/notes/page"))],
  ["/employees/[id]/skills", screen(() => import("@/app/(authenticated)/employees/[id]/skills/page"))],
  ["/evaluations", screen(() => import("@/app/(authenticated)/evaluations/page"))],
  ["/evaluations/new", screen(() => import("@/app/(authenticated)/evaluations/new/page"))],
  ["/evaluations/batch", screen(() => import("@/app/(authenticated)/evaluations/batch/page"))],
  ["/evaluations/calibration", screen(() => import("@/app/(authenticated)/evaluations/calibration/page"))],
  ["/evaluations/cross-review", screen(() => import("@/app/(authenticated)/evaluations/cross-review/page"))],
  ["/evaluations/[id]", screen(() => import("@/app/(authenticated)/evaluations/[id]/page"))],
  ["/governance", screen(() => import("@/app/(authenticated)/governance/page"))],
  ["/my-team", screen(() => import("@/app/(authenticated)/my-team/page"))],
  ["/my-team/evaluations/[id]", screen(() => import("@/app/(authenticated)/my-team/evaluations/[id]/page"))],
  ["/review", screen(() => import("@/app/(authenticated)/review/page"))],
  ["/settings/score-standards", screen(() => import("@/app/(authenticated)/settings/score-standards/page"))],
  ["/simulation", screen(() => import("@/app/(authenticated)/simulation/page"))],
  ["/snapshots", screen(() => import("@/app/(authenticated)/snapshots/page"))],
  ["/workforce-overview", screen(() => import("@/app/(authenticated)/workforce-overview/page"))],
];

export const LoginPage = screen(() => import("@/app/login/page"));

const compiled = SCREENS.map(([pattern, Component]) => {
  const keys: string[] = [];
  const source = pattern.split("/").map((seg) => {
    const m = seg.match(/^\[(\w+)\]$/);
    if (!m) return seg;
    keys.push(m[1]);
    return "([^/]+)";
  }).join("/");
  return { pattern, Component, keys, regex: new RegExp(`^${source}$`), dynamic: keys.length };
}).sort((a, b) => a.dynamic - b.dynamic);

export function matchScreen(pathname: string): { Component: Page; params: Record<string, string>; pattern: string } | null {
  for (const s of compiled) {
    const m = pathname.match(s.regex);
    if (m) return { Component: s.Component, pattern: s.pattern, params: Object.fromEntries(s.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}
