// Installed once, before any screen fetches: same-origin /api/* requests (fetch, and the CSV
// downloads opened with window.open) are answered in this tab by src/sample/api.ts.
import { BASE_PATH } from "./config";
import { handleApi } from "./api";

declare global {
  interface Window { __hrSample?: boolean }
}

function apiUrl(href: string): URL | null {
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (BASE_PATH && url.pathname.startsWith(`${BASE_PATH}/api/`)) url.pathname = url.pathname.slice(BASE_PATH.length);
  return url.pathname.startsWith("/api/") ? url : null;
}

async function download(url: URL) {
  const res = await handleApi(url, { method: "GET" });
  if (!res.ok) return;
  const name = res.headers.get("content-disposition")?.match(/filename="?([^";]+)"?/)?.[1] ?? "download.csv";
  const href = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement("a"), { href, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}

if (typeof window !== "undefined" && !window.__hrSample) {
  window.__hrSample = true;
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = apiUrl(href);
    if (!url) return originalFetch(input, init);
    if (input instanceof Request) {
      init = { method: input.method, headers: input.headers, body: input.method === "GET" ? undefined : await input.text(), ...init };
    }
    return handleApi(url, init ?? {});
  };
  const originalOpen = window.open.bind(window);
  window.open = (target?: string | URL, name?: string, features?: string) => {
    const url = target ? apiUrl(String(target)) : null;
    if (!url) return originalOpen(target, name, features);
    void download(url);
    return null;
  };
}

export {};
