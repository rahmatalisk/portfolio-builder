/**
 * Simple fixed-window rate limiter stored in MongoDB.
 *
 *   const { ok } = await rateLimit(`upload:${userId}`, 30, 3600);
 *   if (!ok) return "Too many uploads, try again later";
 *
 * Why MongoDB and not a variable in memory? On Vercel each request can run
 * on a different server, so a counter in memory would not be shared.
 */
import "server-only";
import { connectDB } from "./db";
import { RateLimit } from "@/models/RateLimit";

export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  await connectDB();

  // Time is cut into fixed windows (e.g. 10:00–11:00). Each key + window
  // gets ONE document, so many requests at the same moment share one counter.
  const windowMs = windowSeconds * 1000;
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const id = `${key}:${windowStart}`;

  const increment = () =>
    RateLimit.findOneAndUpdate(
      { _id: id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowStart + windowMs) } },
      { upsert: true, returnDocument: "after" },
    );

  let entry;
  try {
    entry = await increment();
  } catch (error) {
    // Two requests created the same document at the same moment: the second
    // one gets a "duplicate key" error (code 11000). Trying again just adds 1.
    if ((error as { code?: number }).code !== 11000) throw error;
    entry = await increment();
  }

  const count = entry?.count ?? 1;
  return { ok: count <= limit, remaining: Math.max(0, limit - count) };
}
