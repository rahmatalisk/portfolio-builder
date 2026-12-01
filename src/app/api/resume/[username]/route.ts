/**
 * GET /api/resume/<username> → downloads the portfolio as a resume PDF.
 * Anyone can download a PUBLIC portfolio's resume; the owner can always
 * download their own (even a draft).
 */
import { auth } from "@/lib/auth";
import { findPortfolioByUsername, isPortfolioPublic } from "@/lib/portfolio";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/request";
import { renderResumePdf } from "@/lib/resume-pdf";
import { findUserById } from "@/lib/users";

export async function GET(request: Request, { params }: RouteContext<"/api/resume/[username]">) {
  const { username } = await params;
  const portfolio = await findPortfolioByUsername(username);
  if (!portfolio) return new Response("Not found", { status: 404 });

  // Banned users' pages are hidden, and so is their resume.
  const owner = await findUserById(portfolio.userId);
  if (!owner || owner.banned) return new Response("Not found", { status: 404 });

  const session = await auth.api.getSession({ headers: request.headers });
  const isOwner = session?.user.id === portfolio.userId;
  if (!isPortfolioPublic(portfolio) && !isOwner) return new Response("Not found", { status: 404 });

  // Making a PDF takes some server work: max 20 per visitor per hour.
  const limit = await rateLimit(`resume:${hashIp(getClientIp(request.headers))}`, 20, 60 * 60);
  if (!limit.ok) return new Response("Too many downloads. Try again later.", { status: 429 });

  const pdf = await renderResumePdf(portfolio);

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      // "attachment" = download it, with a nice file name
      "Content-Disposition": `attachment; filename="${portfolio.username}-resume.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
