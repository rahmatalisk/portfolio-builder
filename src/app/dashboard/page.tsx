import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon, ExternalLinkIcon, FileDownIcon } from "lucide-react";
import { CopyButton } from "@/components/dashboard/copy-button";
import { QrCard } from "@/components/dashboard/qr-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getQuickStats } from "@/lib/analytics";
import { getCompleteness } from "@/lib/completeness";
import { countUnreadMessages } from "@/lib/dashboard";
import { getOrCreatePortfolio, isPortfolioPublic } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage() {
  const user = await requireUser();
  const portfolio = await getOrCreatePortfolio(user);
  const firstName = user.name.split(" ")[0];

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const publicUrl = `${appUrl}/u/${portfolio.username}`;
  const isLive = isPortfolioPublic(portfolio);

  const [week, unread] = await Promise.all([getQuickStats(user.id), countUnreadMessages(user.id)]);
  const quickStats = [
    { label: "Views, last 7 days", value: week.views, href: "/dashboard/analytics?days=7" },
    { label: "Project clicks, last 7 days", value: week.clicks, href: "/dashboard/analytics?days=7" },
    { label: "Unread messages", value: unread, href: "/dashboard/messages" },
  ];

  const { score, checks, tips } = getCompleteness(portfolio, portfolio.status);

  return (
    <div className="mx-auto grid max-w-3xl gap-8">
      <header className="grid gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">Hi {firstName}, welcome in.</h1>
        <p className="text-lg text-muted-foreground">
          {score === 100 ? "Your portfolio is complete. Time to share it." : tips[0] && `Next: ${tips[0].tip}`}
        </p>
      </header>

      {/* Your link */}
      <section className="grid gap-4 rounded-2xl border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Your link</h2>
          <Badge variant={isLive ? "default" : "secondary"}>
            {isLive ? "Live" : portfolio.isPrivate ? "Private" : "Draft"}
          </Badge>
        </div>
        <p className="font-heading text-2xl font-semibold tracking-tight break-all sm:text-3xl">/u/{portfolio.username}</p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={publicUrl} />
          <Link href={`/u/${portfolio.username}`} target="_blank" className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}>
            <ExternalLinkIcon /> Open page
          </Link>
          <a href={`/api/resume/${portfolio.username}`} className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}>
            <FileDownIcon /> Resume PDF
          </a>
          <Link href="/dashboard/editor" className={cn(buttonVariants(), "h-9 px-3")}>
            Edit portfolio <ArrowRightIcon />
          </Link>
        </div>
        {!isLive && (
          <p className="text-sm text-muted-foreground">
            Visitors see a “not found” page until you publish{portfolio.isPrivate ? " and turn off private mode" : ""}.
          </p>
        )}
      </section>

      {/* Completeness score */}
      <section className="grid gap-6 rounded-2xl border bg-card p-6 sm:grid-cols-[11rem_1fr]">
        <div className="grid content-start gap-3">
          <h2 className="text-lg font-semibold">Completeness</h2>
          <p className="font-heading text-6xl font-semibold tracking-tight tabular-nums">
            {score}
            <span className="text-2xl text-muted-foreground">%</span>
          </p>
          {/* A simple meter: the filled part is the score. */}
          <div
            role="meter"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Portfolio completeness"
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${score}%` }} />
          </div>
        </div>

        <div className="grid content-start gap-3">
          {tips.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground">Biggest wins first</p>
              <ul className="grid gap-2">
                {tips.slice(0, 4).map((tip) => (
                  <li key={tip.key} className="flex items-start justify-between gap-3 rounded-xl border p-3">
                    <div className="grid gap-0.5">
                      <p className="text-sm">{tip.tip}</p>
                      <p className="text-xs text-muted-foreground">+{tip.points - tip.earned} points</p>
                    </div>
                    <Link
                      href={tip.tab ? `/dashboard/editor?tab=${tip.tab}` : "/dashboard/editor"}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 shrink-0 px-3")}
                    >
                      Fix
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted-foreground">Every check passes. Share your link and watch the analytics.</p>
          )}
          {/* What is already done */}
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {checks
              .filter((c) => c.earned === c.points)
              .map((c) => (
                <li key={c.key} className="inline-flex items-center gap-1">
                  <CheckIcon className="size-3.5 text-primary" /> {c.label}
                </li>
              ))}
          </ul>
        </div>
      </section>

      {/* Last 7 days at a glance; each tile opens its full page. */}
      <div className="grid gap-3 sm:grid-cols-3">
        {quickStats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="grid gap-1 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/25"
          >
            <span className="text-sm text-muted-foreground">{stat.label}</span>
            <span className="font-heading text-3xl font-semibold tabular-nums">{stat.value}</span>
          </Link>
        ))}
      </div>

      <QrCard url={publicUrl} username={portfolio.username} />
    </div>
  );
}
