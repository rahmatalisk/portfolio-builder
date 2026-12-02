/**
 * The sticky bar at the top of the home page: logo, section links, language,
 * theme and the log in / create buttons. Below `lg` the links move into a menu.
 */
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/landing/mobile-nav";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary, Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = {
  lang: Lang;
  t: Dictionary["landing"];
  signedIn: boolean;
  /** The "Portfolios" link only exists when that section is shown. */
  hasPortfolios: boolean;
};

export function SiteHeader({ lang, t, signedIn, hasPortfolios }: Props) {
  const links = [
    { href: "#templates", label: t.navTemplates },
    ...(hasPortfolios ? [{ href: "#portfolios", label: t.navPortfolios }] : []),
    { href: "#features", label: t.navFeatures },
    { href: "#faq", label: t.navFaq },
    { href: "#team", label: t.navTeam },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <Logo />

        <nav aria-label="Sections" className="hidden items-center gap-1 rounded-full border bg-card/70 p-1 text-sm text-muted-foreground lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageToggle lang={lang} className="hidden sm:inline-flex" />
          <ThemeToggle />
          {/* On phones these buttons are in the menu (and in the hero) instead. */}
          {signedIn ? (
            <Link href="/dashboard" className={cn(buttonVariants(), "hidden h-9 px-4 sm:inline-flex")}>
              {t.dashboard}
            </Link>
          ) : (
            <>
              <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "hidden h-9 px-3 sm:inline-flex")}>
                {t.login}
              </Link>
              <Link href="/signup" className={cn(buttonVariants(), "group hidden h-9 gap-1.5 px-4 sm:inline-flex")}>
                {t.create}
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </>
          )}
          <MobileNav
            links={links}
            label={t.menu}
            action={signedIn ? { href: "/dashboard", label: t.dashboard } : { href: "/signup", label: t.create }}
            secondary={signedIn ? undefined : { href: "/login", label: t.login }}
            className="lg:hidden"
          />
        </div>
      </div>
    </header>
  );
}
