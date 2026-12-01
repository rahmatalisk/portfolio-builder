"use client";

/**
 * A thin loading bar at the top of the screen. It starts when a link to
 * another page of this site is clicked and finishes when the address changes.
 */
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteProgress() {
  const page = `${usePathname()}?${useSearchParams().toString()}`;
  // The page a click started from, and a counter so each load animates afresh.
  const [load, setLoad] = useState<{ from: string; id: number } | null>(null);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      // New tab, download, right click… these do not change this page.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const to = new URL(link.href);
      // Other sites, files from the API and jumps within the same page.
      if (to.origin !== location.origin || to.pathname.startsWith("/api/")) return;
      if (to.pathname === location.pathname && to.search === location.search) return;

      const from = `${location.pathname}?${new URLSearchParams(location.search).toString()}`;
      setLoad((last) => ({ from, id: (last?.id ?? 0) + 1 }));
    }
    // "capture": run before Next.js takes over the click.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!load) return null;
  const state = load.from === page ? "loading" : "done";
  return <div key={`${load.id}-${state}`} className="route-progress" data-state={state} aria-hidden="true" />;
}
