"use client";

import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { getDictionary, type Lang } from "@/lib/i18n";
import { NavLinks, type NavBadges } from "./nav-links";
import { UserMenu, type MenuUser } from "./user-menu";

/**
 * Dashboard frame: fixed sidebar on desktop, slide-in menu on phones.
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

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-4">
      <Logo href="/dashboard" className="px-2 pt-1" />
      <div className="flex-1 overflow-y-auto">
        <NavLinks isAdmin={isAdmin} badges={badges} labels={t.nav} onNavigate={() => setMenuOpen(false)} />
      </div>
      <div className="grid gap-3">
        <LanguageToggle lang={lang} className="w-fit" />
        <UserMenu user={user} labels={t.menu} />
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Keyboard users can jump past the sidebar. */}
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh border-r border-sidebar-border bg-sidebar lg:block">{sidebar}</aside>

      {/* Phone top bar + slide-in menu */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo href="/dashboard" />
        <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
          <MenuIcon />
        </Button>
      </header>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          {sidebar}
        </SheetContent>
      </Sheet>

      <main id="content" className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        {children}
      </main>
    </div>
  );
}
