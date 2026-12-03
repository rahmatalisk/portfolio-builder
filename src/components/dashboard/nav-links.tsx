"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartColumnIcon,
  InboxIcon,
  LayoutDashboardIcon,
  NotebookPenIcon,
  PencilRulerIcon,
  QuoteIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type NavBadges = { messages: number; testimonials: number };
type NavKey = keyof Dictionary["nav"];
type NavItem = { href: string; key: NavKey; icon: LucideIcon; badge?: keyof NavBadges };

/**
 * Sidebar links in groups (a thin line is drawn between groups).
 * The label text comes from the dictionary (English / Bangla).
 */
const GROUPS: NavItem[][] = [
  [
    { href: "/dashboard", key: "overview", icon: LayoutDashboardIcon },
    { href: "/dashboard/editor", key: "editor", icon: PencilRulerIcon },
    { href: "/dashboard/analytics", key: "analytics", icon: ChartColumnIcon },
  ],
  [
    { href: "/dashboard/messages", key: "messages", icon: InboxIcon, badge: "messages" },
    { href: "/dashboard/testimonials", key: "testimonials", icon: QuoteIcon, badge: "testimonials" },
    { href: "/dashboard/blog", key: "blog", icon: NotebookPenIcon },
  ],
  [
    { href: "/dashboard/team", key: "team", icon: UsersIcon }, // everyone can see it; only admins can edit
    { href: "/dashboard/settings", key: "settings", icon: SettingsIcon },
  ],
];

const ADMIN_GROUP: NavItem[] = [{ href: "/admin", key: "admin", icon: ShieldIcon }];

export function NavLinks({
  isAdmin,
  badges,
  labels,
  onNavigate,
}: {
  isAdmin: boolean;
  badges: NavBadges;
  labels: Dictionary["nav"];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const groups = isAdmin ? [...GROUPS, ADMIN_GROUP] : GROUPS;

  return (
    <nav className="grid gap-1">
      {groups.map((group, index) => (
        <div key={index} className={cn("grid gap-1", index > 0 && "mt-2 border-t border-sidebar-border/80 pt-3")}>
          {group.map(({ href, key, icon: Icon, badge }) => {
            // "/dashboard" is only active on itself; other links also match sub-pages.
            const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
            const count = badge ? badges[badge] : 0;
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex min-h-11 items-center gap-3 rounded-xl px-2 py-1.5 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
                  active && "nav-active font-medium text-sidebar-foreground hover:bg-card",
                )}
              >
                {active && <span aria-hidden="true" className="absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-primary" />}
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-lg transition-colors",
                    active ? "bg-primary text-primary-foreground" : "bg-sidebar-accent/60 text-sidebar-foreground/70 group-hover:bg-card group-hover:text-primary",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="flex-1 truncate">{labels[key]}</span>
                {count > 0 && (
                  <span className="rounded-full bg-signal px-1.5 py-px text-xs font-semibold text-white tabular-nums">
                    {count > 99 ? "99+" : count}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
