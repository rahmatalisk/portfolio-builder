import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon, EyeIcon, ExternalLinkIcon, FileDownIcon, InboxIcon, MousePointerClickIcon, SparklesIcon } from "lucide-react";
import { CopyButton } from "@/components/dashboard/copy-button";
import { QrCard } from "@/components/dashboard/qr-card";
import { PageHeader, Panel, StatTile } from "@/components/dashboard/ui";
import { buttonVariants } from "@/components/ui/button";
import { getQuickStats } from "@/lib/analytics";
import { getCompleteness } from "@/lib/completeness";
import { countUnreadMessages } from "@/lib/dashboard";
import { getOrCreatePortfolio, isPortfolioPublic } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

/** A round meter: the green arc is the score. Plain SVG, no chart library. */
function ScoreRing({ score }: { score: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      role="meter"
      aria-valuenow={score}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Portfolio completeness"
      className="relative size-32 shrink-0 sm:size-36"
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="10" className="stroke-muted" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <p className="absolute inset-0 grid place-content-center text-center font-heading text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
        <span>
          {score}
          <span className="text-lg text-muted-foreground sm:text-xl">%</span>
        </span>
      </p>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();
  const portfolio = await getOrCreatePortfolio(user);
  const firstName = user.name.split(" ")[0];

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const publicUrl = `${appUrl}/u/${portfolio.username}`;
  const isLive = isPortfolioPublic(portfolio);

  const [week, unread] = await Promise.all([getQuickStats(user.id), countUnreadMessages(user.id)]);
  const quickStats = [
    { label: "Views, last 7 days", value: week.views, href: "/dashboard/analytics?days=7", icon: EyeIcon },
    { label: "Project clicks, last 7 days", value: week.clicks, href: "/dashboard/analytics?days=7", icon: MousePointerClickIcon },
    { label: "Unread messages", value: unread, href: "/dashboard/messages", icon: InboxIcon },
  ];

  const { score, checks, tips } = getCompleteness(portfolio, portfolio.status);
  const done = checks.filter((c) => c.earned === c.points);

  return (
    <div className="mx-auto grid grid-cols-1 max-w-5xl gap-6 sm:gap-8">
      <PageHeader
        eyebrow="Overview"
        title={`Hi ${firstName}, welcome in.`}
        description={score === 100 ? "Your portfolio is complete. Time to share it." : tips[0] && `Next: ${tips[0].tip}`}
      />

      {/* Your link: the dark card */}
      {/* `bg-[#0f221b] text-[#e4eee9]` repeat the dark colours of .hero-panel, so the white text stays readable even when a dev server still serves old CSS */}
      <section className="hero-panel grid gap-5 bg-[#0f221b] p-5 text-[#e4eee9] sm:gap-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-medium tracking-wide text-white/70">Your link</h2>
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
              isLive ? "border-[#6fd3a5]/40 bg-[#6fd3a5]/15 text-[#a8ecc9]" : "border-white/20 bg-white/10 text-white/80",
            )}
          >
            <span className={cn("size-1.5 rounded-full", isLive ? "bg-[#6fd3a5] shadow-[0_0_0_3px_rgb(111_211_165/0.25)]" : "bg-amber-300")} aria-hidden="true" />
            {isLive ? "Live" : portfolio.isPrivate ? "Private" : "Draft"}
          </span>
        </div>

        <p className="font-heading text-[1.65rem] leading-tight font-semibold tracking-tight break-all sm:text-4xl">
          <span className="text-white/45">/u/</span>
          {portfolio.username}
        </p>

        <div className="flex flex-wrap gap-2">
          <CopyButton text={publicUrl} className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white" />
          <Link
            href={`/u/${portfolio.username}`}
            target="_blank"
            className={cn(buttonVariants({ variant: "outline" }), "h-10 border-white/20 bg-white/10 px-3.5 text-white hover:bg-white/20 hover:text-white")}
          >
            <ExternalLinkIcon /> Open page
          </Link>
          <a
            href={`/api/resume/${portfolio.username}`}
            className={cn(buttonVariants({ variant: "outline" }), "h-10 border-white/20 bg-white/10 px-3.5 text-white hover:bg-white/20 hover:text-white")}
          >
            <FileDownIcon /> Resume PDF
          </a>
          <Link
            href="/dashboard/editor"
            className={cn(buttonVariants(), "h-10 bg-[#6fd3a5] px-4 text-[#0c1713] shadow-[0_8px_20px_-8px_rgb(111_211_165/0.7)] hover:bg-[#8be0b8] max-sm:w-full")}
          >
            Edit portfolio <ArrowRightIcon />
          </Link>
        </div>

        {!isLive && (
          <p className="text-sm text-white/70">
            Visitors see a “not found” page until you publish{portfolio.isPrivate ? " and turn off private mode" : ""}.
          </p>
        )}
      </section>

      {/* Last 7 days at a glance; each tile opens its full page. */}
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {quickStats.map((stat) => (
          <StatTile key={stat.label} label={stat.label} value={stat.value} href={stat.href} icon={stat.icon} />
        ))}
      </div>

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Completeness score */}
        <Panel title="Completeness" icon={SparklesIcon} description={tips.length > 0 ? "Biggest wins first" : undefined} className="@container">
          <div className="grid gap-6 @lg:grid-cols-[auto_1fr] @lg:items-center">
            <div className="justify-self-center @lg:justify-self-start">
              <ScoreRing score={score} />
            </div>

            <div className="grid content-start gap-3">
              {tips.length > 0 ? (
                <ul className="grid gap-2">
                  {tips.slice(0, 4).map((tip) => (
                    <li key={tip.key} className="flex items-start justify-between gap-3 rounded-xl border bg-background/60 p-3">
                      <div className="grid min-w-0 gap-0.5">
                        <p className="text-sm">{tip.tip}</p>
                        <p className="text-xs font-medium text-primary">+{tip.points - tip.earned} points</p>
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
              ) : (
                <p className="text-muted-foreground">Every check passes. Share your link and watch the analytics.</p>
              )}
            </div>
          </div>

          {/* What is already done */}
          {done.length > 0 && (
            <ul className="flex flex-wrap gap-2 border-t pt-4 text-xs">
              {done.map((c) => (
                <li key={c.key} className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
                  <CheckIcon className="size-3.5" aria-hidden="true" /> {c.label}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <QrCard url={publicUrl} username={portfolio.username} />
      </div>
    </div>
  );
}
