/**
 * Everything the app does, in three cards (Build / Share / Grow). Every line
 * has its own small icon. The icons are matched to the lines by position, so the
 * order of `features` in lib/i18n.ts must stay the same in both languages.
 */
import {
  ArrowUpDownIcon,
  ChartColumnIcon,
  FileDownIcon,
  FolderGit2Icon,
  GaugeIcon,
  ImageIcon,
  LayoutTemplateIcon,
  MailIcon,
  MessageSquareQuoteIcon,
  NotebookPenIcon,
  PencilRulerIcon,
  QrCodeIcon,
  Share2Icon,
  ShieldCheckIcon,
  TrendingUpIcon,
  WandSparklesIcon,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import type { Dictionary, Lang } from "@/lib/i18n";

const GROUPS: { icon: LucideIcon; items: LucideIcon[] }[] = [
  { icon: PencilRulerIcon, items: [LayoutTemplateIcon, ArrowUpDownIcon, FolderGit2Icon, WandSparklesIcon] },
  { icon: Share2Icon, items: [ImageIcon, QrCodeIcon, FileDownIcon, NotebookPenIcon] },
  { icon: TrendingUpIcon, items: [ChartColumnIcon, MailIcon, MessageSquareQuoteIcon, GaugeIcon] },
];

// The services behind the app (all on free plans, see the FAQ).
const FREE_SERVICES = ["MongoDB Atlas", "Resend", "Cloudinary", "Gemini", "Vercel"];

export function Features({ t, lang }: { t: Dictionary["landing"]; lang: Lang }) {
  return (
    <section id="features">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <SectionHeading eyebrow={t.eyebrow.features} title={t.featuresTitle} body={t.featuresBody} lang={lang} />

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {t.features.map((col, i) => {
            const { icon: GroupIcon, items } = GROUPS[i];
            return (
              <article
                key={col.group}
                className="reveal group relative overflow-hidden rounded-3xl border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_28px_48px_-32px_rgb(16_36_29/0.55)] sm:p-7"
                style={{ "--order": i } as React.CSSProperties}
              >
                {/* A soft patch of colour in the corner that grows on hover */}
                <div
                  aria-hidden="true"
                  className="absolute -top-12 -right-12 size-48 rounded-full bg-mint/25 blur-3xl transition-all duration-500 group-hover:scale-125 group-hover:bg-mint/45"
                />

                <span className="relative flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_12px_24px_-12px_var(--primary)]">
                  <GroupIcon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="relative mt-5 text-xl font-semibold">{col.group}</h3>

                <ul className="relative mt-5 grid gap-3.5">
                  {col.items.map((item, j) => {
                    const ItemIcon = items[j];
                    return (
                      <li key={item} className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
                          <ItemIcon className="size-4" />
                        </span>
                        <span>{item}</span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="reveal mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border bg-card px-5 py-4">
          <p className="inline-flex items-center gap-2 text-sm font-medium">
            <ShieldCheckIcon className="size-5 text-primary" aria-hidden="true" />
            {t.featuresFree}
          </p>
          <ul className="flex flex-wrap gap-2">
            {FREE_SERVICES.map((name) => (
              <li key={name} className="rounded-full border bg-background px-3 py-1 text-sm text-muted-foreground">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
