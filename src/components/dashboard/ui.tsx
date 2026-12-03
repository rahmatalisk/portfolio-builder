/**
 * Small building blocks that give every dashboard and admin page the same look:
 *  - PageHeader   the title row at the top of a page (icon, title, text, buttons)
 *  - Panel        a card with a title, for one chart, list or form
 *  - EmptyState   "nothing here yet" with an icon and a hint
 *  - StatTile     one number with an icon (links to a page when you give it `href`)
 *
 * They have no state, so they work in Server Components and in Client Components.
 * The colours and shadows live in globals.css (`.surface`, `.icon-chip`).
 */
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  icon?: LucideIcon;
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-5", className)}>
      <div className="flex min-w-0 items-start gap-4">
        {Icon && (
          <span className="icon-chip mt-1 hidden size-12 sm:grid">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        )}
        <div className="grid min-w-0 gap-2">
          {eyebrow && <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">{eyebrow}</p>}
          <h1 className="font-heading text-3xl leading-[1.1] font-semibold tracking-tight break-words sm:text-4xl">{title}</h1>
          {description && <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  icon: Icon,
  action,
  children,
  className,
  as: Tag = "section",
}: {
  title?: string;
  description?: React.ReactNode;
  icon?: LucideIcon;
  /** Something on the right of the title, e.g. a badge or a button. */
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  as?: "section" | "div";
}) {
  return (
    <Tag className={cn("surface grid grid-cols-1 content-start gap-5 p-5 sm:p-6", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <span className="icon-chip size-9 rounded-xl">
                <Icon className="size-4" aria-hidden="true" />
              </span>
            )}
            <div className="grid min-w-0">
              {title && <h2 className="font-heading text-lg leading-tight font-semibold">{title}</h2>}
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid justify-items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center sm:py-14",
        className,
      )}
    >
      <span className="icon-chip size-14 rounded-2xl">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <p className="font-heading text-lg font-semibold">{title}</p>
      {children && <p className="max-w-sm text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function StatTile({
  label,
  value,
  icon: Icon,
  href,
  hint,
  stacked = false,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  href?: string;
  hint?: string;
  /** Always the tall tile (number under the label), also on phones. Use it when tiles sit two or four in a row. */
  stacked?: boolean;
  className?: string;
}) {
  // Phones: a slim row (icon, label, number), unless `stacked`. From `sm` up: a taller tile with the number underneath.
  const body = (
    <>
      <div className={cn("flex items-center gap-4 sm:hidden", stacked && "hidden")}>
        {Icon && (
          <span className="icon-chip size-11 rounded-xl">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        )}
        <span className="min-w-0 flex-1 text-sm text-muted-foreground">{label}</span>
        <span className="font-heading text-3xl leading-none font-semibold tracking-tight tabular-nums">{value}</span>
      </div>

      <div className={cn("content-between gap-4 sm:grid", stacked ? "grid" : "hidden")}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">{label}</span>
          {Icon && (
            <span className="icon-chip size-9 rounded-xl">
              <Icon className="size-4" aria-hidden="true" />
            </span>
          )}
        </div>
        <span className="font-heading text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">{value}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
    </>
  );
  const classes = cn("surface p-4 sm:grid sm:p-5", stacked && "grid p-5", href && "surface-link", className);

  return href ? (
    <Link href={href} className={classes}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}

/** A titled card on the settings page: the title on the left (on top on phones), the form on the right. */
export function SettingsSection({
  title,
  description,
  icon: Icon,
  tone,
  children,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  tone?: "danger";
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "surface grid gap-5 p-5 sm:p-6 md:grid-cols-[15rem_1fr] md:gap-8",
        tone === "danger" && "border-destructive/30 bg-linear-to-br from-destructive/[0.05] to-card",
      )}
    >
      <div className="flex items-start gap-3 md:grid md:content-start md:gap-3">
        {Icon && (
          <span className={cn("icon-chip size-10 rounded-xl", tone === "danger" && "border-destructive/25 from-destructive/15 to-destructive/5 text-destructive")}>
            <Icon className="size-[1.1rem]" aria-hidden="true" />
          </span>
        )}
        <div className="grid gap-1">
          <h2 className="font-heading text-lg leading-tight font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
