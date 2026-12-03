"use client";

import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { Logo } from "@/components/logo";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { getDictionary, type Lang } from "@/lib/i18n";
import { NavLinks, type NavBadges } from "./nav-links";
import { UserMenu, type MenuUser } from "./user-menu";

/**
 * Dashboard frame: a fixed sidebar on large screens, and a top bar with a slide-in
 * menu on tablets and phones. The page itself sits on a soft green "canvas".
 */
export function DashboardShell({
  user,
  badges,
  lang,
  children,
}: {
  user: MenuUser;
  badges: NavBadges;
  lang: Lang;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = user.role === "admin";
  const t = getDictionary(lang);
  // A dot on the phone's menu button when something is waiting.
  const waiting = badges.messages + badges.testimonials;

  const sidebar = (
    <div className="relative flex h-full flex-col gap-5 overflow-hidden p-4">
      {/* A soft glow behind the logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_100%_at_30%_0%,color-mix(in_oklab,var(--primary)_16%,transparent),transparent)]"
      />
      <Logo href="/dashboard" className="relative px-2 pt-1" />
      <div className="relative -mx-1 flex-1 overflow-y-auto px-1 py-1">
        <NavLinks isAdmin={isAdmin} badges={badges} labels={t.nav} onNavigate={() => setMenuOpen(false)} />
      </div>
      <div className="relative grid gap-3">
        <LanguageToggle lang={lang} className="w-fit" />
        <div className="rounded-2xl border bg-card/70 p-1 shadow-xs">
          <UserMenu user={user} labels={t.menu} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="dash-canvas min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Keyboard users can jump past the sidebar. */}
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh border-r border-sidebar-border bg-sidebar lg:block">{sidebar}</aside>

      {/* Phone and tablet top bar + slide-in menu */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur-xl sm:px-8 lg:hidden">
        <Logo href="/dashboard" className="text-base" />
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="relative grid size-10 place-items-center rounded-xl border bg-card shadow-xs transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <MenuIcon className="size-5" aria-hidden="true" />
          {waiting > 0 && (
            <span className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-background bg-signal">
              <span className="sr-only">{waiting} new</span>
            </span>
          )}
        </button>
      </header>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[min(19rem,88vw)] max-w-none bg-sidebar p-0 sm:max-w-none">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Pages of your dashboard</SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>

      <main id="content" className="min-w-0 px-4 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-12">
        {children}
      </main>
    </div>
  );
}
