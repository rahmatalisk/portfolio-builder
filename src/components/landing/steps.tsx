/**
 * "How it works": three cards, each with a tiny picture of that step.
 * The pictures are drawn with plain markup, so they match the app's colours
 * and work in light and dark. Only brand names are text in them.
 */
import { CheckIcon, FileDownIcon, GlobeIcon, MailIcon, QrCodeIcon, SparklesIcon } from "lucide-react";
import { GitHubIcon, GoogleIcon } from "@/components/icons";
import { SectionHeading } from "@/components/landing/section-heading";
import type { Dictionary, Lang } from "@/lib/i18n";

const chip = "flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs font-medium shadow-xs";

function SignUpPicture() {
  return (
    <div className="grid w-full max-w-[12.5rem] gap-2">
      <span className={chip}>
        <GoogleIcon className="size-4" /> Google
      </span>
      <span className={chip}>
        <GitHubIcon className="size-4" /> GitHub
      </span>
      <span className={chip}>
        <MailIcon className="size-4 text-primary" aria-hidden="true" /> Email
      </span>
    </div>
  );
}

function FillInPicture() {
  return (
    <div className="grid w-full max-w-[13.5rem] gap-2.5 rounded-xl border bg-card p-3.5 shadow-xs">
      <span className="flex items-center gap-2">
        <span className="size-6 rounded-full bg-primary/20" />
        <span className="h-2 w-20 rounded-full bg-foreground/20" />
      </span>
      <span className="h-2 w-full rounded-full bg-foreground/10" />
      <span className="h-2 w-4/5 rounded-full bg-foreground/10" />
      <span className="mt-0.5 flex items-center justify-between">
        <span className="rounded-full border border-primary/30 px-2 py-0.5 text-xs text-primary">React</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
          <SparklesIcon className="size-3" aria-hidden="true" /> AI
        </span>
      </span>
    </div>
  );
}

function PublishPicture() {
  return (
    <div className="grid w-full max-w-[13.5rem] gap-2">
      <span className="flex items-center gap-2 rounded-full border bg-card px-3.5 py-2 text-xs font-medium shadow-xs">
        <GlobeIcon className="size-3.5 text-primary" aria-hidden="true" />
        /u/yourname
        <CheckIcon className="ml-auto size-3.5 text-primary" strokeWidth={3} aria-hidden="true" />
      </span>
      <span className="grid grid-cols-2 gap-2">
        <span className={`${chip} justify-center`}>
          <QrCodeIcon className="size-4 text-primary" aria-hidden="true" /> QR
        </span>
        <span className={`${chip} justify-center`}>
          <FileDownIcon className="size-4 text-primary" aria-hidden="true" /> PDF
        </span>
      </span>
    </div>
  );
}

const PICTURES = [SignUpPicture, FillInPicture, PublishPicture];

export function Steps({ t, lang }: { t: Dictionary["landing"]; lang: Lang }) {
  return (
    <section id="how" className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
      <SectionHeading eyebrow={t.eyebrow.steps} title={t.stepsTitle} body={t.stepsBody} lang={lang} />

      <ol className="relative mt-12 grid gap-5 md:grid-cols-3 md:gap-8">
        {/* The dashed line shows through the gaps between the cards. */}
        <div aria-hidden="true" className="lp-link-line absolute inset-x-0 top-[6.2rem] hidden h-0.5 md:block" />

        {t.steps.map((step, i) => {
          const Picture = PICTURES[i];
          return (
            <li
              key={step.title}
              className="reveal relative grid content-start gap-5 rounded-2xl border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_40px_-28px_rgb(16_36_29/0.5)]"
              style={{ "--order": i } as React.CSSProperties}
            >
              <div aria-hidden="true" className="flex h-[10rem] items-center justify-center rounded-xl border bg-muted/50">
                <Picture />
              </div>
              <div className="grid gap-2">
                <p className="flex items-center gap-3 text-lg font-semibold">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm text-primary-foreground">
                    {lang === "bn" ? ["১", "২", "৩"][i] : i + 1}
                  </span>
                  {step.title}
                </p>
                <p className="leading-relaxed text-muted-foreground">{step.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
