"use client";

/**
 * A short logo screen (about one second) when the home page is first opened.
 * It is pure CSS (see "Motion" in globals.css), never blocks clicks, and is
 * hidden for people who prefer less motion.
 */
import { useEffect, useState } from "react";

// Stays true while the tab is open, so coming back to "/" does not replay it.
let alreadyShown = false;

export function Splash() {
  const [show] = useState(() => !alreadyShown);
  useEffect(() => {
    alreadyShown = true;
  }, []);

  if (!show) return null;
  return (
    <div className="splash" aria-hidden="true">
      <span className="splash-logo inline-flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
        <svg viewBox="0 0 24 24" className="size-9 text-primary">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M12 2a10 10 0 0 1 0 20Z" fill="currentColor" />
        </svg>
        Portfolio Builder
      </span>
      <span className="h-1 w-40 overflow-hidden rounded-full bg-primary/20">
        <span className="splash-bar block h-full bg-primary" />
      </span>
    </div>
  );
}
