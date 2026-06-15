"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Global route-transition loader.
 *
 * The App Router exposes no navigation events, so we detect the *start* of a
 * navigation by intercepting clicks on internal links (capture phase) and the
 * *end* by watching for the committed pathname / query to change. While active,
 * a full-screen overlay (above the navbar) blocks all interaction so the user
 * can't double-click or navigate again mid-transition.
 *
 * Because there is no `loading.tsx`, the App Router only commits the new route
 * once the destination page is ready — so hiding on route change matches
 * "until the page is loaded".
 */
function Overlay() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  // Route committed (path or query changed) -> the new page is ready.
  useEffect(() => {
    setLoading(false);
  }, [pathname, searchParams]);

  // Detect navigation start via internal-link clicks.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      // Ignore clicks that don't actually change the route.
      const current = window.location.pathname + window.location.search;
      const destination = url.pathname + url.search;
      if (destination === current) return;

      setLoading(true);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Clear on back/forward and bfcache restore.
  useEffect(() => {
    const clear = () => setLoading(false);
    window.addEventListener("popstate", clear);
    window.addEventListener("pageshow", clear);
    return () => {
      window.removeEventListener("popstate", clear);
      window.removeEventListener("pageshow", clear);
    };
  }, []);

  // Safety net: never let the overlay get stuck.
  useEffect(() => {
    if (!loading) return;
    const timeout = window.setTimeout(() => setLoading(false), 12000);
    return () => window.clearTimeout(timeout);
  }, [loading]);

  if (!loading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading page"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-slate-950/45 backdrop-blur-sm"
    >
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-4 border-white/25" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-brand-500 border-r-accent-400" />
        <div className="gradient-brand absolute inset-[6px] flex items-center justify-center rounded-full text-[10px] font-bold text-white">
          TA
        </div>
      </div>
      <p className="text-sm font-semibold text-white">Loading…</p>
    </div>
  );
}

export function RouteLoadingOverlay() {
  return (
    <Suspense fallback={null}>
      <Overlay />
    </Suspense>
  );
}
