import type { Metadata } from "next";
import Link from "next/link";
import {
  BanIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  EyeIcon,
  InboxIcon,
  LayoutTemplateIcon,
  NotebookPenIcon,
  SearchIcon,
  ServerCogIcon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react";
import type { ObjectId } from "mongodb";
import { UserActions } from "@/components/admin/user-actions";
import { PageHeader, Panel, StatTile } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdminStats, getServiceStatus } from "@/lib/admin";
import { authDb, connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { cn, formatDateTime, nameInitials } from "@/lib/utils";
import { Portfolio } from "@/models/Portfolio";

export const metadata: Metadata = { title: "Admin panel" };

const PAGE_SIZE = 25;

type UserRow = {
  _id: ObjectId;
  name: string;
  email: string;
  role?: string | null;
  banned?: boolean | null;
  banReason?: string | null;
  emailVerified: boolean;
  createdAt: Date;
};

/** Makes user text safe to use inside a MongoDB regex search. */
function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin(); // the layout checks too; pages double-check
  const { q, page: rawPage } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const page = Math.max(1, Number(rawPage) || 1);

  await connectDB();
  const users = authDb.collection<UserRow>("user");

  // Search by name or email (case-insensitive).
  const filter = query
    ? { $or: [{ name: { $regex: escapeRegex(query), $options: "i" } }, { email: { $regex: escapeRegex(query), $options: "i" } }] }
    : {};

  const [stats, matching, rows] = await Promise.all([
    getAdminStats(),
    users.countDocuments(filter),
    users
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .toArray(),
  ]);

  // Portfolio usernames for the users on this page (one query, not one per user).
  const ids = rows.map((u) => u._id.toString());
  const userPortfolios = await Portfolio.find({ userId: { $in: ids } })
    .select({ userId: 1, username: 1, status: 1 })
    .lean<{ userId: string; username: string; status: string }[]>();
  const portfolioOf = new Map(userPortfolios.map((p) => [p.userId, p]));

  const services = getServiceStatus();
  const pages = Math.max(1, Math.ceil(matching / PAGE_SIZE));
  const pageLink = (p: number) => `?${new URLSearchParams({ ...(query && { q: query }), page: String(p) })}`;

  const statIcons = [UsersIcon, BanIcon, LayoutTemplateIcon, EyeIcon, InboxIcon, NotebookPenIcon];

  /** The status badges of one user (used by the table and by the phone cards). */
  const statusBadges = (user: UserRow) => (
    <div className="flex flex-wrap gap-1.5">
      {user.role === "admin" && <Badge>Admin</Badge>}
      {user.banned ? (
        <Badge variant="destructive" title={user.banReason ?? undefined} className="h-auto min-h-5 whitespace-normal">
          Banned{user.banReason ? `: ${user.banReason}` : ""}
        </Badge>
      ) : (
        <Badge variant="secondary">{user.emailVerified ? "Active" : "Not verified"}</Badge>
      )}
    </div>
  );

  const portfolioLink = (id: string) => {
    const portfolio = portfolioOf.get(id);
    return portfolio ? (
      <div className="grid">
        <Link href={`/u/${portfolio.username}`} target="_blank" className="break-all text-primary hover:underline">
          /u/{portfolio.username}
        </Link>
        <span className="text-xs text-muted-foreground">{portfolio.status}</span>
      </div>
    ) : (
      <span className="text-muted-foreground">None yet</span>
    );
  };

  return (
    <div className="mx-auto grid grid-cols-1 max-w-6xl gap-6 sm:gap-8">
      <PageHeader icon={ShieldIcon} eyebrow="Admin" title="Admin panel" description="Totals across the whole app, and every account." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat, i) => (
          <StatTile key={stat.label} label={stat.label} value={stat.value.toLocaleString("en")} hint={stat.note} icon={statIcons[i]} stacked />
        ))}
      </div>

      {/* Service status: what is configured in the environment variables */}
      <Panel title="Services" icon={ServerCogIcon} description="Which outside services are set up (never shows a key).">
        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <li key={service.name} className="flex items-start gap-3 rounded-xl border bg-background/60 p-3">
              {service.ok ? (
                <CircleCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-label="Set up" />
              ) : (
                <CircleAlertIcon
                  className={cn("mt-0.5 size-5 shrink-0", service.required ? "text-destructive" : "text-muted-foreground")}
                  aria-label="Not set up"
                />
              )}
              <div className="min-w-0 text-sm">
                <p className="font-medium">{service.name}</p>
                <p className="text-xs break-words text-muted-foreground">{service.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h2 className="font-heading text-xl font-semibold">Users ({matching})</h2>
          {/* A plain GET form: the search ends up in the URL (?q=...) */}
          <form className="flex w-full gap-2 sm:w-auto" role="search">
            <Input name="q" defaultValue={query} placeholder="Search name or email" aria-label="Search users" className="h-10 min-w-0 flex-1 bg-card sm:w-64 sm:flex-none" />
            <button type="submit" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-3.5")}>
              <SearchIcon /> Search
            </button>
          </form>
        </div>

        {rows.length === 0 && (
          <div className="surface px-4 py-10 text-center text-muted-foreground">No users match “{query}”.</div>
        )}

        {/* Phones: one card per user */}
        <ul className="grid gap-3 md:hidden">
          {rows.map((user) => {
            const id = user._id.toString();
            return (
              <li key={id} className={cn("surface grid gap-4 p-4", user.banned && "border-destructive/30 bg-destructive/5")}>
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#1e5a44] to-[#0f221b] font-heading text-sm font-semibold text-white">
                    {nameInitials(user.name) || "?"}
                  </span>
                  <div className="grid min-w-0 flex-1 gap-0.5">
                    <p className="font-medium break-words">{user.name}</p>
                    <p className="text-sm break-all text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                {statusBadges(user)}
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div className="grid gap-0.5">
                    <dt className="text-xs text-muted-foreground">Portfolio</dt>
                    <dd>{portfolioLink(id)}</dd>
                  </div>
                  <div className="grid gap-0.5">
                    <dt className="text-xs text-muted-foreground">Joined</dt>
                    <dd>{formatDateTime(user.createdAt)}</dd>
                  </div>
                </dl>
                <div className="border-t pt-3 max-md:[&>div]:justify-start">
                  <UserActions userId={id} name={user.name} banned={Boolean(user.banned)} role={user.role ?? "user"} isSelf={id === admin.id} />
                </div>
              </li>
            );
          })}
        </ul>

        {/* Tablets and computers: a table */}
        {rows.length > 0 && (
          <div className="surface hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b bg-muted/40 text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Portfolio</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((user) => {
                  const id = user._id.toString();
                  return (
                    <tr key={id} className={cn("transition-colors hover:bg-muted/30", user.banned && "bg-destructive/5")}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#1e5a44] to-[#0f221b] font-heading text-xs font-semibold text-white">
                            {nameInitials(user.name) || "?"}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium">{user.name}</p>
                            <p className="text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{statusBadges(user)}</td>
                      <td className="px-4 py-3">{portfolioLink(id)}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(user.createdAt)}</td>
                      <td className="px-4 py-3">
                        <UserActions userId={id} name={user.name} banned={Boolean(user.banned)} role={user.role ?? "user"} isSelf={id === admin.id} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-between gap-3 text-sm">
            <span className="text-muted-foreground">
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              {page > 1 && <Link href={pageLink(page - 1)} className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>Previous</Link>}
              {page < pages && <Link href={pageLink(page + 1)} className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>Next</Link>}
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
