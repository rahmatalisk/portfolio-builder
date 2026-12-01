/**
 * Analytics numbers for the dashboard, using MongoDB aggregation.
 *
 * An aggregation is a list of steps ("pipeline") the database runs for us:
 *   $match  → keep only this user's events in the date range
 *   $group  → count them per day / per device / per project
 *   $sort / $limit → biggest first, top N
 */
import "server-only";
import { connectDB } from "./db";
import { APP_TIME_ZONE } from "./utils";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";

type Count = { _id: string; count: number };

const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-11-30" for a date, in Bangladesh time ("en-CA" formats as YYYY-MM-DD). */
function dayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(date);
}

/** "30 Nov" */
function dayLabel(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: APP_TIME_ZONE }).format(date);
}

export async function getAnalytics(userId: string, days: number, projects: { id: string; title: string }[]) {
  await connectDB();
  // Start of the first day, midnight in Bangladesh (UTC+6, no daylight saving).
  const firstDay = dayKey(new Date(Date.now() - (days - 1) * DAY_MS));
  const since = new Date(`${firstDay}T00:00:00+06:00`);
  const views = { userId, type: "view" as const, createdAt: { $gte: since } };
  const clicks = { userId, type: "project_click" as const, createdAt: { $gte: since } };

  const [perDay, perDevice, perProject, perReferrer, totalClicks] = await Promise.all([
    AnalyticsEvent.aggregate<Count>([
      { $match: views },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: APP_TIME_ZONE } },
          count: { $sum: 1 },
        },
      },
    ]),
    AnalyticsEvent.aggregate<Count>([{ $match: views }, { $group: { _id: "$device", count: { $sum: 1 } } }]),
    AnalyticsEvent.aggregate<Count>([
      { $match: clicks },
      { $group: { _id: "$projectId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AnalyticsEvent.aggregate<Count>([
      { $match: views },
      { $group: { _id: "$referrer", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    AnalyticsEvent.countDocuments(clicks),
  ]);

  // One entry for EVERY day, including days with 0 views (so the line has no gaps).
  const viewsByDay = new Map(perDay.map((d) => [d._id, d.count]));
  const daily = Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.now() - (days - 1 - i) * DAY_MS);
    return { date: dayKey(date), label: dayLabel(date), views: viewsByDay.get(dayKey(date)) ?? 0 };
  });
  const totalViews = daily.reduce((sum, d) => sum + d.views, 0);

  // Always show the three device types in the same order.
  const deviceCounts = new Map(perDevice.map((d) => [d._id, d.count]));
  const devices = (["mobile", "desktop", "tablet"] as const).map((device) => ({
    device: device[0].toUpperCase() + device.slice(1),
    views: deviceCounts.get(device) ?? 0,
  }));

  const titles = new Map(projects.map((p) => [p.id, p.title]));
  const topProjects = perProject.map((p) => ({ label: titles.get(p._id) ?? "Deleted project", value: p.count }));
  const topReferrers = perReferrer.map((r) => ({ label: r._id || "Direct or unknown", value: r.count }));

  return { daily, totalViews, totalClicks, devices, topProjects, topReferrers };
}

/** Small numbers for the overview page (last 7 days). */
export async function getQuickStats(userId: string) {
  await connectDB();
  const since = new Date(Date.now() - 7 * DAY_MS);
  const [views, clicks] = await Promise.all([
    AnalyticsEvent.countDocuments({ userId, type: "view", createdAt: { $gte: since } }),
    AnalyticsEvent.countDocuments({ userId, type: "project_click", createdAt: { $gte: since } }),
  ]);
  return { views, clicks };
}
