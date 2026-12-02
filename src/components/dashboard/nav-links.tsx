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

/** Sidebar links. The label text comes from the dictionary (English / Bangla). */
const NAV: NavItem[] = [
  { href: "/dashboard", key: "overview", icon: LayoutDashboardIcon },
  { href: "/dashboard/editor", key: "editor", icon: PencilRulerIcon },
  { href: "/dashboard/analytics", key: "analytics", icon: ChartColumnIcon },
  { href: "/dashboard/messages", key: "messages", icon: InboxIcon, badge: "messages" },
  { href: "/dashboard/testimonials", key: "testimonials", icon: QuoteIcon, badge: "testimonials" },
  { href: "/dashboard/blog", key: "blog", icon: NotebookPenIcon },
  { href: "/dashboard/team", key: "team", icon: UsersIcon }, // everyone can see it; only admins can edit
  { href: "/dashboard/settings", key: "settings", icon: SettingsIcon },
];

const ADMIN_NAV: NavItem = { href: "/admin", key: "admin", icon: ShieldIcon };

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
  const items = isAdmin ? [...NAV, ADMIN_NAV] : NAV;

  return (
    <nav className="grid gap-1">
      {items.map(({ href, key, icon: Icon, badge }) => {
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
              "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
              active && "bg-sidebar-accent font-medium text-sidebar-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span className="flex-1">{labels[key]}</span>
            {count > 0 && (
              <span className="rounded-full bg-signal px-1.5 py-px text-xs font-semibold text-white tabular-nums">
                {count > 99 ? "99+" : count}
                <span className="sr-only"> new</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
