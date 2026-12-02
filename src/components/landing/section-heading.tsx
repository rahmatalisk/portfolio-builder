/**
 * The heading block above every home page section: a small label, a big
 * title and one line of text. One place, so all sections look the same.
 */
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  body?: string;
  lang: Lang;
  /** "ink" is for the dark bands. */
  tone?: "default" | "ink";
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({ eyebrow, title, body, lang, tone = "default", align = "left", className }: Props) {
  const ink = tone === "ink";
  return (
    <div className={cn("reveal grid max-w-2xl gap-4", align === "center" ? "mx-auto justify-items-center text-center" : "justify-items-start", className)}>
      <p
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-semibold",
          lang === "bn" ? "text-sm" : "text-xs",
          // Spaced capitals suit English; they would break Bangla letters apart.
          lang === "en" && "tracking-[0.14em] uppercase",
          ink ? "border-white/15 bg-white/5 text-mint" : "border-primary/20 bg-primary/8 text-primary",
        )}
      >
        <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2
        className={cn(
          "font-semibold tracking-tight text-balance font-stretch-semi-expanded",
          lang === "bn"
            ? "text-[clamp(1.5rem,1.6vw+1.1rem,2.375rem)] leading-[1.35]"
            : "text-[clamp(1.625rem,1.8vw+1.2rem,2.625rem)] leading-[1.12]",
        )}
      >
        {title}
      </h2>
      {body && <p className={cn("text-base leading-relaxed sm:text-lg", ink ? "text-ink-foreground/70" : "text-muted-foreground")}>{body}</p>}
    </div>
  );
}
