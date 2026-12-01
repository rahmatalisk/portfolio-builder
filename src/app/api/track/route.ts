/**
 * POST /api/track  { username, type: "view" | "project_click", projectId?, referrer? }
 *
 * Called by <AnalyticsTracker> on public portfolio pages.
 * It always answers "204 No Content": visitors never need a response,
 * and bots learn nothing from it.
 */
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { findPortfolioByUsername, isPortfolioPublic } from "@/lib/portfolio";
import { rateLimit } from "@/lib/rate-limit";
import { detectDevice, getClientIp, hashIp, isBot } from "@/lib/request";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";

const trackSchema = z.object({
  username: z.string().min(1).max(40),
  type: z.enum(["view", "project_click"]),
  projectId: z.string().max(50).optional(),
  referrer: z.string().max(500).optional(),
});

const done = () => new Response(null, { status: 204 });

/** "https://www.linkedin.com/feed/" → "linkedin.com". Our own site → "". */
function referrerHost(referrer: string | undefined, request: Request) {
  if (!referrer) return "";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host === new URL(request.url).hostname ? "" : host;
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent") ?? "";
  if (isBot(userAgent)) return done();

  // sendBeacon sends plain text, so read text and parse it ourselves.
  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return done();
  }
  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) return done();
  const { username, type, projectId, referrer } = parsed.data;

  const portfolio = await findPortfolioByUsername(username);
  if (!portfolio || !isPortfolioPublic(portfolio)) return done();

  // Do not count the owner looking at their own page.
  const session = await auth.api.getSession({ headers: request.headers });
  if (session?.user.id === portfolio.userId) return done();

  // Count one view per visitor per 30 minutes, so refreshing does not inflate
  // the numbers. Clicks: at most 30 per visitor per hour.
  const visitor = hashIp(getClientIp(request.headers));
  const limit =
    type === "view"
      ? await rateLimit(`view:${visitor}:${portfolio.userId}`, 1, 30 * 60)
      : await rateLimit(`click:${visitor}:${portfolio.userId}`, 30, 60 * 60);
  if (!limit.ok) return done();

  // A click must belong to a project that really exists in this portfolio.
  if (type === "project_click" && !portfolio.projects.some((p) => p.id === projectId)) return done();

  await connectDB();
  await AnalyticsEvent.create({
    userId: portfolio.userId,
    type,
    projectId: type === "project_click" ? projectId : "",
    device: detectDevice(userAgent),
    referrer: type === "view" ? referrerHost(referrer, request) : "",
  });

  return done();
}
