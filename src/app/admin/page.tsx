import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlertIcon, CircleCheckIcon, SearchIcon } from "lucide-react";
import type { ObjectId } from "mongodb";
import { UserActions } from "@/components/admin/user-actions";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdminStats, getServiceStatus } from "@/lib/admin";
import { authDb, connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";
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

  return (
    <div className="mx-auto grid max-w-6xl gap-8">
      <header className="grid gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">Admin panel</h1>
        <p className="text-muted-foreground">Totals across the whole app, and every account.</p>
      </header>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card p-5">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="mt-1 font-heading text-3xl font-semibold tabular-nums">{stat.value.toLocaleString("en")}</dd>
            <dd className="text-xs text-muted-foreground">{stat.note}</dd>
          </div>
        ))}
      </dl>

      {/* Service status: what is configured in the environment variables */}
      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">Services</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <li key={service.name} className="flex items-start gap-3 rounded-xl border bg-card p-3">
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
                <p className="truncate text-xs text-muted-foreground">{service.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Users ({matching})</h2>
          {/* A plain GET form: the search ends up in the URL (?q=...) */}
          <form className="flex gap-2" role="search">
            <Input name="q" defaultValue={query} placeholder="Search name or email" aria-label="Search users" className="h-9 w-64 bg-card" />
            <button type="submit" className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}>
              <SearchIcon /> Search
            </button>
          </form>
        </div>

        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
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
                const portfolio = portfolioOf.get(id);
                return (
                  <tr key={id} className={cn(user.banned && "bg-destructive/5")}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{user.name}</p>
                      <p className="text-muted-foreground">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {user.role === "admin" && <Badge>Admin</Badge>}
                        {user.banned ? (
                          <Badge variant="destructive" title={user.banReason ?? undefined}>
                            Banned{user.banReason ? `: ${user.banReason}` : ""}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">{user.emailVerified ? "Active" : "Not verified"}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {portfolio ? (
                        <Link href={`/u/${portfolio.username}`} target="_blank" className="text-primary hover:underline">
                          /u/{portfolio.username}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">None yet</span>
                      )}
                      {portfolio && <p className="text-xs text-muted-foreground">{portfolio.status}</p>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      <UserActions
                        userId={id}
                        name={user.name}
                        banned={Boolean(user.banned)}
                        role={user.role ?? "user"}
                        isSelf={id === admin.id}
                      />
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                    No users match “{query}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              {page > 1 && <Link href={pageLink(page - 1)} className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}>Previous</Link>}
              {page < pages && <Link href={pageLink(page + 1)} className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}>Next</Link>}
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
