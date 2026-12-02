/**
 * The "website" parts around the sections: header links, buttons, stats and
 * the footer pieces. Every template uses these, and styles them its own way.
 */
import Link from "next/link";
import { ArrowDownIcon, ArrowUpIcon, DownloadIcon, MailIcon, SendIcon } from "lucide-react";
import type { SectionKey } from "@/lib/portfolio-config";
import { cn } from "@/lib/utils";
import { SectionLink } from "./section-link";
import { templateText, visibleSections, type TemplateProps } from "./shared";

/** Numbers in the owner's language (১২ instead of 12 for Bangla). */
export function formatNumber(value: number, language: "en" | "bn", grouping = true) {
  return new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en", { useGrouping: grouping }).format(value);
}

/** "01", "02" … (or "০১" in Bangla): the number in front of a section title. */
export function indexLabel(index: number, language: "en" | "bn") {
  return `${index < 9 ? formatNumber(0, language) : ""}${formatNumber(index + 1, language, false)}`;
}

export function resumeHref(username?: string) {
  return username ? `/api/resume/${username}` : undefined;
}

/** Links for the header: the first few sections (Contact has its own button). */
export function headerLinks(props: TemplateProps) {
  const t = templateText(props.data);
  return visibleSections(props)
    .filter((key) => key !== "contact")
    .slice(0, 5)
    .map((key) => ({ key, label: t.sections[key] }));
}

/** Every visible section, for the footer. */
export function footerLinks(props: TemplateProps) {
  const t = templateText(props.data);
  return visibleSections(props).map((key: SectionKey) => ({ key, label: t.sections[key] }));
}

/** A few real numbers about the portfolio, shown as tiles. Zero is never shown. */
export function profileStats(props: TemplateProps) {
  const { data } = props;
  const t = templateText(data);
  return [
    { key: "projects", value: data.projects.length, label: t.sections.projects },
    { key: "skills", value: data.skills.length, label: t.sections.skills },
    { key: "experience", value: data.experience.length, label: t.sections.experience },
    { key: "certificates", value: data.certificates.length, label: t.sections.certificates },
  ].filter((stat) => stat.value > 0);
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98]";

const BUTTON_VARIANTS = {
  /** Accent colour. */
  solid: "bg-pf-accent text-pf-on-accent shadow-[0_10px_28px_-14px_var(--pf-accent)] hover:-translate-y-0.5 hover:brightness-110",
  /** Text colour on the page colour: calm and sharp. */
  ink: "bg-pf-fg text-pf-bg hover:-translate-y-0.5 hover:opacity-90",
  outline: "border border-pf-border text-pf-fg hover:border-pf-fg/40 hover:bg-pf-card",
  /** For use ON an accent coloured background. */
  inverse: "bg-pf-on-accent text-pf-accent hover:-translate-y-0.5 hover:opacity-90",
  inverseOutline: "border border-pf-on-accent/35 text-pf-on-accent hover:bg-pf-on-accent/12",
};
export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export function Action({
  variant,
  to,
  href,
  className,
  children,
}: {
  variant: ButtonVariant;
  /** A section of this portfolio (`projects`). */
  to?: string;
  /** Any other link (`mailto:…`, the resume). */
  href?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const classes = cn(BUTTON_BASE, BUTTON_VARIANTS[variant], className);
  if (to) {
    return (
      <SectionLink target={to} className={classes}>
        {children}
      </SectionLink>
    );
  }
  return (
    <a href={href} className={classes}>
      {children}
    </a>
  );
}

/**
 * "Get in touch": scrolls to the Contact section, or opens an email when the
 * owner hid that section. Shows nothing when there is neither.
 */
export function ContactAction({
  variant,
  className,
  label,
  ...props
}: TemplateProps & { variant: ButtonVariant; className?: string; label?: string }) {
  const t = templateText(props.data).portfolio;
  const email = props.data.profile.email;
  const text = label ?? t.getInTouch;

  if (visibleSections(props).includes("contact")) {
    return (
      <Action variant={variant} to="contact" className={className}>
        <SendIcon className="size-4" /> {text}
      </Action>
    );
  }
  if (!email) return null;
  return (
    <Action variant={variant} href={`mailto:${email}`} className={className}>
      <MailIcon className="size-4" /> {text}
    </Action>
  );
}

/** "Get in touch" and "View my work" – the two buttons under the name. */
export function HeroActions({
  primary,
  secondary,
  className,
  ...props
}: TemplateProps & { primary: ButtonVariant; secondary: ButtonVariant; className?: string }) {
  const t = templateText(props.data).portfolio;
  const resume = resumeHref(props.username);

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <ContactAction variant={primary} {...props} />
      {visibleSections(props).includes("projects") ? (
        <Action variant={secondary} to="projects">
          {t.viewWork} <ArrowDownIcon className="size-4" />
        </Action>
      ) : (
        resume && (
          <Action variant={secondary} href={resume}>
            <DownloadIcon className="size-4" /> {t.downloadResume}
          </Action>
        )
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Header + footer pieces                                              */
/* ------------------------------------------------------------------ */

/** Header links on a wide screen. Hidden below the width where the menu button takes over. */
export function HeaderNav({
  links,
  label,
  className,
  linkClassName,
}: {
  links: { key: string; label: string }[];
  label: string;
  className?: string;
  linkClassName?: string;
}) {
  if (links.length === 0) return null;
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-1">
        {links.map((link) => (
          <li key={link.key}>
            <SectionLink target={link.key} className={cn("block rounded-full px-3 py-1.5 text-sm transition-colors", linkClassName)}>
              {link.label}
            </SectionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** "© 2026 Name. All rights reserved." and "Made with Portfolio Builder". */
export function FooterNote({ data, username, className }: Pick<TemplateProps, "data" | "username"> & { className?: string }) {
  const t = templateText(data).portfolio;
  const year = formatNumber(new Date().getFullYear(), data.language, false);

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm", className)}>
      <p>
        © {year} {data.profile.name}. {t.rights}.
      </p>
      <p>
        {t.madeWith}{" "}
        {username ? (
          <Link href="/" className="font-medium underline-offset-4 hover:underline">
            Portfolio Builder
          </Link>
        ) : (
          // In the editor a link would take you away from your work.
          <span className="font-medium">Portfolio Builder</span>
        )}
      </p>
    </div>
  );
}

export function BackToTop({ label, className }: { label: string; className?: string }) {
  return (
    <SectionLink
      target="top"
      className={cn("inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline", className)}
    >
      {label} <ArrowUpIcon className="size-4" />
    </SectionLink>
  );
}
