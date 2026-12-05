"use client";
// Shown while the sample database downloads and PGlite starts (also the prerendered HTML).
import { Database, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import type { BootState } from "./db";

const mb = (n: number) => (n / 1e6).toFixed(1);

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="hr-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#29b5e8" />
          <stop offset="1" stopColor="#1a56db" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#hr-mark)" />
      <circle cx="15" cy="15" r="4.2" fill="#fff" />
      <circle cx="26.5" cy="17" r="3.4" fill="#fff" opacity=".75" />
      <path d="M7.5 30c1.2-5 4.2-7.5 7.5-7.5s6.3 2.5 7.5 7.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M21.8 25.6c1.2-2.3 2.9-3.4 4.7-3.4 2.6 0 4.6 2.2 5.5 6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".75" />
    </svg>
  );
}

export function BootScreen({ state }: { state: BootState }) {
  const pct = state.total ? Math.min(100, Math.round((state.loaded / state.total) * 100)) : 0;
  const starting = state.phase === "start" || state.phase === "ready";
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#e8f6fd,transparent_60%),linear-gradient(180deg,#f8fbfd,#eef3f8)] p-6">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-sky-200/30 blur-3xl" />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/90 p-8 shadow-[0_30px_80px_-40px_rgba(15,42,63,0.45)] backdrop-blur">
        <div className="flex items-center gap-3">
          <BrandMark />
          <div>
            <p className="text-lg font-bold tracking-tight text-slate-900">HR Intelligence</p>
            <p className="text-xs font-medium text-slate-500">サンプル版 · ブラウザだけで動きます</p>
          </div>
        </div>

        {state.phase === "error" ? (
          <div className="mt-7 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-semibold">サンプルを起動できませんでした</p>
            <p className="mt-1 text-xs leading-relaxed">{state.error}</p>
            <button onClick={() => window.location.reload()} className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700">
              再読み込み
            </button>
          </div>
        ) : (
          <div className="mt-7 space-y-4">
            <Step done={starting} active={!starting} icon={<Database className="h-4 w-4" />}
              title="サンプルデータを読み込んでいます"
              detail={state.total ? `${mb(state.loaded)} / ${mb(state.total)} MB` : "社員 15,213 名・評価 44,426 件"} />
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-600 transition-[width] duration-300" style={{ width: `${starting ? 100 : pct}%` }} />
            </div>
            <Step done={state.phase === "ready"} active={starting} icon={<Sparkles className="h-4 w-4" />}
              title="ブラウザの中で Postgres を起動しています" detail="PGlite（WebAssembly 版の Postgres）" />
          </div>
        )}

        <div className="mt-7 flex gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p>社員・評価などのデータはすべて架空です。入力した内容はこのタブの中だけにあり、再読み込みすると初期状態に戻ります。</p>
        </div>
      </div>
    </div>
  );
}

function Step({ done, active, icon, title, detail }: { done: boolean; active: boolean; icon: React.ReactNode; title: string; detail: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? "bg-emerald-100 text-emerald-700" : active ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-400"}`}>
        {active && !done ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      </div>
      <div className="min-w-0">
        <p className={`text-sm font-semibold ${done || active ? "text-slate-900" : "text-slate-400"}`}>{title}</p>
        <p className="text-xs text-slate-500">{detail}</p>
      </div>
    </div>
  );
}
