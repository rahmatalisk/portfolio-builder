"use client";

/**
 * Sends a "view" when the public page opens, and a "project_click" when a
 * visitor clicks any link marked with data-project-id. Renders nothing.
 *
 * It is only placed on the PUBLIC page, so the editor preview never counts.
 */
import { useEffect } from "react";

function send(data: Record<string, string | undefined>) {
  const body = JSON.stringify(data);
  // sendBeacon still delivers when the click opens another page.
  const queued = typeof navigator.sendBeacon === "function" && navigator.sendBeacon("/api/track", body);
  if (!queued) void fetch("/api/track", { method: "POST", body, keepalive: true });
}

export function AnalyticsTracker({ username }: { username: string }) {
  useEffect(() => {
    send({ username, type: "view", referrer: document.referrer });

    // One listener for the whole page ("event delegation").
    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement).closest<HTMLElement>("[data-project-id]");
      if (link) send({ username, type: "project_click", projectId: link.dataset.projectId });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [username]);

  return null;
}
