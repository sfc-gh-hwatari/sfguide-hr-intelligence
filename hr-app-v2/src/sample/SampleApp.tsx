"use client";
// Root of the sample build: boots the sample database, then renders the original screens
// with the original layouts (login, or the authenticated layout + AppShell).
import "./install";
import "./theme.css";
import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import AuthLayout from "@/app/(authenticated)/layout";
import AppError from "@/app/error";
import { BootScreen } from "./BootScreen";
import { getDb, onBoot, type BootState } from "./db";
import { Link, ParamsContext, RouterProvider, useLocation } from "./router";
import { LoginPage, matchScreen } from "./screens";

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error
      ? <AppError error={this.state.error} reset={() => this.setState({ error: null })} />
      : this.props.children;
  }
}

function PageLoading() {
  return (
    <div className="space-y-4 p-6">
      <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />)}
      </div>
      <div className="h-72 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-lg space-y-3 p-10">
      <h2 className="text-lg font-semibold">ページが見つかりません</h2>
      <Link href="/" className="text-sm text-primary underline">ダッシュボードへ</Link>
    </div>
  );
}

// A params promise that React's use() can read without suspending.
function settled<T>(value: T): Promise<T> {
  return Object.assign(Promise.resolve(value), { status: "fulfilled", value });
}

function Screens() {
  const { pathname } = useLocation();
  const match = useMemo(() => matchScreen(pathname), [pathname]);
  const key = match ? `${match.pattern}:${JSON.stringify(match.params)}` : pathname;
  const params = useMemo(() => settled(match?.params ?? {}), [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (pathname === "/login") {
    return <Suspense fallback={null}><LoginPage /></Suspense>;
  }
  return (
    <ParamsContext.Provider value={match?.params ?? {}}>
      <AuthLayout>
        <ErrorBoundary key={key}>
          <Suspense fallback={<PageLoading />}>
            {match ? <match.Component params={params} /> : <NotFound />}
          </Suspense>
        </ErrorBoundary>
      </AuthLayout>
    </ParamsContext.Provider>
  );
}

export default function SampleApp() {
  const [boot, setBoot] = useState<BootState>({ phase: "download", loaded: 0, total: 0 });
  useEffect(() => {
    const off = onBoot(setBoot);
    getDb().catch(() => {});
    return off;
  }, []);
  if (boot.phase !== "ready") return <BootScreen state={boot} />;
  return <RouterProvider><Screens /></RouterProvider>;
}
