import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3Icon } from "lucide-react";
import { BarList } from "@/components/analytics/bar-list";
import { DevicesChart, ViewsChart } from "@/components/analytics/charts";
import { getAnalytics } from "@/lib/analytics";
import { getOrCreatePortfolio, isPortfolioPublic } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Analytics" };

const RANGES = [7, 30, 90];

/** A titled white box around one chart or list. */
function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("grid content-start gap-4 rounded-2xl border bg-card p-5 sm:p-6", className)}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function AnalyticsPage({ searchParams }: PageProps<"/dashboard/analytics">) {
  const user = await requireUser();
  const { days: rawDays } = await searchParams;
  const days = RANGES.includes(Number(rawDays)) ? Number(rawDays) : 30;

  const portfolio = await getOrCreatePortfolio(user);
  const stats = await getAnalytics(user.id, days, portfolio.projects);

  const clickRate = stats.totalViews ? Math.round((stats.totalClicks / stats.totalViews) * 100) : 0;
  const topDevice = [...stats.devices].sort((a, b) => b.views - a.views)[0];
  const hasData = stats.totalViews > 0 || stats.totalClicks > 0;

  const tiles = [
    { label: "Page views", value: stats.totalViews.toLocaleString("en") },
    { label: "Project clicks", value: stats.totalClicks.toLocaleString("en") },
    { label: "Click rate", value: `${clickRate}%` },
    { label: "Top device", value: stats.totalViews ? topDevice.device : "–" },
  ];

  return (
    <div className="mx-auto grid max-w-5xl gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="text-4xl font-semibold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Visits to /u/{portfolio.username}. Your own visits are not counted.
          </p>
        </div>

        {/* Date range: plain links, so the range is in the URL (?days=7). */}
        <nav aria-label="Date range" className="inline-flex rounded-lg border bg-card p-1">
          {RANGES.map((range) => (
            <Link
              key={range}
              href={`?days=${range}`}
              aria-current={range === days ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground",
                range === days && "bg-primary text-primary-foreground hover:text-primary-foreground",
              )}
            >
              {range} days
            </Link>
          ))}
        </nav>
      </header>

      {/* Headline numbers */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="bg-card p-5">
            <dt className="text-sm text-muted-foreground">{tile.label}</dt>
            <dd className="mt-1 font-heading text-3xl font-semibold tabular-nums">{tile.value}</dd>
          </div>
        ))}
      </dl>

      {!hasData ? (
        <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed p-12 text-center">
          <BarChart3Icon className="size-8 text-muted-foreground" />
          <p className="font-medium">No visits in the last {days} days</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {isPortfolioPublic(portfolio)
              ? "Share your link on LinkedIn, GitHub or your CV. Visits show up here within seconds."
              : "Your portfolio is not public yet. Publish it in the editor, then share the link."}
          </p>
        </div>
      ) : (
        <>
          <Panel title="Page views per day">
            <ViewsChart data={stats.daily} />
            {/* The same numbers as a table, for screen readers and exact values. */}
            <details className="text-sm">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as table</summary>
              <table className="mt-3 w-full max-w-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-1.5 font-medium">Day</th>
                    <th className="py-1.5 text-right font-medium">Views</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.daily.map((d) => (
                    <tr key={d.date} className="border-b last:border-0">
                      <td className="py-1.5">{d.label}</td>
                      <td className="py-1.5 text-right tabular-nums">{d.views}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </Panel>

          <div className="grid gap-8 md:grid-cols-2">
            <Panel title="Devices">
              <DevicesChart data={stats.devices} />
            </Panel>
            <Panel title="Where visitors came from">
              <BarList items={stats.topReferrers} emptyText="No visits yet." />
            </Panel>
          </div>

          <Panel title="Most clicked projects">
            <BarList items={stats.topProjects} emptyText="No project links clicked yet. Add live and code links to your projects." />
          </Panel>
        </>
      )}
    </div>
  );
}
