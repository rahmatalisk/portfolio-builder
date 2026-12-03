import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3Icon, ChartColumnIcon, EyeIcon, MonitorSmartphoneIcon, MousePointerClickIcon, PercentIcon } from "lucide-react";
import { BarList } from "@/components/analytics/bar-list";
import { DevicesChart, ViewsChart } from "@/components/analytics/charts";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/dashboard/ui";
import { getAnalytics } from "@/lib/analytics";
import { getOrCreatePortfolio, isPortfolioPublic } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Analytics" };

const RANGES = [7, 30, 90];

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
    { label: "Page views", value: stats.totalViews.toLocaleString("en"), icon: EyeIcon },
    { label: "Project clicks", value: stats.totalClicks.toLocaleString("en"), icon: MousePointerClickIcon },
    { label: "Click rate", value: `${clickRate}%`, icon: PercentIcon },
    { label: "Top device", value: stats.totalViews ? topDevice.device : "–", icon: MonitorSmartphoneIcon },
  ];

  return (
    <div className="mx-auto grid grid-cols-1 max-w-5xl gap-6 sm:gap-8">
      <PageHeader
        icon={ChartColumnIcon}
        eyebrow="Analytics"
        title="Analytics"
        description={`Visits to /u/${portfolio.username}. Your own visits are not counted.`}
        actions={
          /* Date range: plain links, so the range is in the URL (?days=7). */
          <nav aria-label="Date range" className="grid w-full grid-cols-3 rounded-xl border bg-card p-1 shadow-xs sm:inline-flex sm:w-auto">
            {RANGES.map((range) => (
              <Link
                key={range}
                href={`?days=${range}`}
                aria-current={range === days ? "page" : undefined}
                className={cn(
                  "rounded-lg px-4 py-2 text-center text-sm text-muted-foreground transition-colors hover:text-foreground",
                  range === days && "bg-primary text-primary-foreground shadow-sm hover:text-primary-foreground",
                )}
              >
                {range} days
              </Link>
            ))}
          </nav>
        }
      />

      {/* Headline numbers */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {tiles.map((tile) => (
          <StatTile key={tile.label} label={tile.label} value={tile.value} icon={tile.icon} stacked />
        ))}
      </div>

      {!hasData ? (
        <EmptyState icon={BarChart3Icon} title={`No visits in the last ${days} days`}>
          {isPortfolioPublic(portfolio)
            ? "Share your link on LinkedIn, GitHub or your CV. Visits show up here within seconds."
            : "Your portfolio is not public yet. Publish it in the editor, then share the link."}
        </EmptyState>
      ) : (
        <>
          <Panel title="Page views per day" icon={EyeIcon}>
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

          <div className="grid gap-6 sm:gap-8 md:grid-cols-2">
            <Panel title="Devices" icon={MonitorSmartphoneIcon}>
              <DevicesChart data={stats.devices} />
            </Panel>
            <Panel title="Where visitors came from" icon={ChartColumnIcon}>
              <BarList items={stats.topReferrers} emptyText="No visits yet." />
            </Panel>
          </div>

          <Panel title="Most clicked projects" icon={MousePointerClickIcon}>
            <BarList items={stats.topProjects} emptyText="No project links clicked yet. Add live and code links to your projects." />
          </Panel>
        </>
      )}
    </div>
  );
}
