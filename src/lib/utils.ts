// `cn()` joins Tailwind class names and removes conflicts (used by shadcn/ui).
export { cn } from "cn";

/** Dates are shown in Bangladesh time, even though Vercel's servers use UTC. */
export const APP_TIME_ZONE = "Asia/Dhaka";

/** "30 Nov 2026, 14:05" */
export function formatDateTime(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: APP_TIME_ZONE,
  }).format(new Date(date));
}

/**
 * Only allow redirects to pages on OUR site (e.g. "/dashboard").
 * Blocks "open redirect" tricks like ?next=https://evil.com or ?next=//evil.com
 */
export function safeRedirect(path: unknown, fallback = "/dashboard") {
  if (typeof path !== "string") return fallback;
  if (!path.startsWith("/") || path.startsWith("//")) return fallback;
  // Browsers silently drop tabs and new lines, and treat "\" like "/",
  // so "/<tab>/evil.com" would become "//evil.com". Refuse those characters.
  if (/[\u0000-\u001f\u007f\\]/.test(path)) return fallback;
  return path;
}
