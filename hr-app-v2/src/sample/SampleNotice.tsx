"use client";
// Replaces the data-path toggle at the bottom of the sidebar in the sample build.
import { ExternalLink, FlaskConical, RotateCcw } from "lucide-react";
import { PACK_PAGE } from "./config";

export default function SampleNotice() {
  return (
    <div className="mt-2 rounded-lg border border-sky-200 bg-gradient-to-b from-sky-50 to-white p-2.5 text-[11px] leading-relaxed text-slate-600">
      <div className="flex items-center gap-1.5 font-semibold text-sky-800">
        <FlaskConical className="h-3.5 w-3.5" />
        サンプル版（ブラウザ内で動作）
      </div>
      <p className="mt-1">データは架空、AI の出力はサンプルです。再読み込みで初期状態に戻ります。</p>
      <div className="mt-2 flex gap-1.5">
        <a href={PACK_PAGE} className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-50">
          説明ページ <ExternalLink className="h-3 w-3" />
        </a>
        <button onClick={() => window.location.reload()} className="inline-flex items-center justify-center gap-1 rounded-md border bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-50" title="サンプルデータを初期状態に戻す">
          <RotateCcw className="h-3 w-3" /> 初期化
        </button>
      </div>
    </div>
  );
}
