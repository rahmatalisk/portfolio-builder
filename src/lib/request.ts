/**
 * Small helpers to learn about the visitor from the request headers.
 */
import "server-only";
import { createHmac } from "node:crypto";

/** The visitor's IP address (Vercel puts it in x-forwarded-for). */
export function getClientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

/**
 * We never store a raw IP address. For rate limiting we only need to know
 * "same visitor or not", so we store a keyed one-way hash (HMAC) of it.
 * The secret key means nobody can reverse it by trying all 4 billion IPv4 addresses.
 */
export function hashIp(ip: string) {
  const secret = process.env.BETTER_AUTH_SECRET ?? "dev-only-secret";
  return createHmac("sha256", secret).update(ip).digest("hex").slice(0, 16);
}

/** "mobile" | "tablet" | "desktop" from the browser's User-Agent text. */
export function detectDevice(userAgent: string) {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(userAgent)) return "tablet" as const;
  if (/Mobi|iPhone|Android/i.test(userAgent)) return "mobile" as const;
  return "desktop" as const;
}

/** Search engines and link-preview robots should not count as views. */
export function isBot(userAgent: string) {
  return userAgent === "" || /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse/i.test(userAgent);
}
