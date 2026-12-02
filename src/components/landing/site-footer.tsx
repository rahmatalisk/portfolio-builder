/**
 * The bottom of the home page, on the same dark "ink" as the templates band:
 * logo and one line about the app, two short link lists, and the small print.
 */
import Link from "next/link";
import { ArrowUpIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import type { Dictionary } from "@/lib/i18n";
import { TEAM_NAME } from "@/lib/team";

type Props = { t: Dictionary["landing"]; signedIn: boolean; hasPortfolios: boolean };

const linkClass = "text-ink-foreground/70 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none";

export function SiteFooter({ t, signedIn, hasPortfolios }: Props) {
  const explore = [
    { href: "#templates", label: t.navTemplates },
    ...(hasPortfolios ? [{ href: "#portfolios", label: t.navPortfolios }] : []),
    { href: "#features", label: t.navFeatures },
    { href: "#faq", label: t.navFaq },
    { href: "#team", label: t.navTeam },
  ];
  const account = signedIn
    ? [{ href: "/dashboard", label: t.dashboard }]
    : [
        { href: "/login", label: t.login },
        { href: "/signup", label: t.create },
      ];

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="grid content-start gap-4 sm:col-span-2 md:col-span-1">
          <Logo className="text-xl text-white" />
          <p className="max-w-xs text-sm leading-relaxed text-ink-foreground/70">{t.footerTagline}</p>
          <p className="text-sm text-ink-foreground/50">{t.credit}</p>
        </div>

        <nav aria-label={t.footerExplore} className="grid content-start gap-4">
          <p className="font-heading font-semibold text-white">{t.footerExplore}</p>
          <ul className="grid gap-2.5 text-sm">
            {explore.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={linkClass}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t.footerAccount} className="grid content-start gap-4">
          <p className="font-heading font-semibold text-white">{t.footerAccount}</p>
          <ul className="grid gap-2.5 text-sm">
            {account.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-5 text-sm text-ink-foreground/55">
          <p>
            © {new Date().getFullYear()} {TEAM_NAME}
          </p>
          <a href="#top" className="group inline-flex items-center gap-1.5 transition-colors hover:text-white">
            {t.backToTop}
            <ArrowUpIcon className="size-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
