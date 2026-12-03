/**
 * Little "wireframe" pictures of the three templates for the home page.
 *
 * They are made the same way as the pictures of "How it works" (steps.tsx): a short, wide
 * panel with one small card in the middle. The card is drawn with plain markup: grey shapes
 * for text and photos, and one touch of the template's own accent colour. There is no text in
 * them (so nothing looks like dummy content), they follow the app's light / dark colours, and
 * each one shows what is special about its template:
 *   Minimal  – a big title with a framed portrait, and a row of numbers
 *   Modern   – a floating glass bar, a hero with a photo, and a stat bar
 *   Creative – a huge name, a coloured strip of skills, and a big outlined number
 */
import type { TemplateId } from "@/lib/portfolio-config";
import { cn } from "@/lib/utils";

export const line = "block rounded-full bg-foreground/12";
const strong = "block rounded-full bg-foreground/70";

/** The accent of the template as a plain colour, and as a soft tint of it. */
const solid = { background: "var(--tpl)" } as React.CSSProperties;
export const tint = (percent: number) => ({ background: `color-mix(in oklab, var(--tpl) ${percent}%, transparent)` }) as React.CSSProperties;

function MinimalWire() {
  return (
    <div className="grid gap-2">
      {/* Header: a name, and a few links */}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-full" style={solid} />
          <span className={cn(line, "h-1 w-9")} />
        </span>
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className={cn(line, "h-1 w-3.5")} />
          ))}
        </span>
      </div>

      {/* Hero: a big serif title, and a portrait in a moved frame */}
      <div className="grid grid-cols-[1fr_auto] items-end gap-3">
        <div className="grid gap-1.5">
          <span className="flex items-center gap-1">
            <span className="h-px w-3.5" style={solid} />
            <span className={cn(line, "h-0.5 w-7")} />
          </span>
          <span className={cn(strong, "h-2.5 w-[92%]")} />
          <span className={cn(strong, "h-2.5 w-[58%]")} />
          <span className={cn(line, "h-1 w-[80%]")} />
        </div>
        <span className="relative mr-1 mb-1 block">
          <span className="absolute inset-0 translate-x-1 translate-y-1 rounded-lg border border-foreground/25" />
          <span className="relative block h-12 w-9 rounded-lg" style={{ background: "linear-gradient(135deg, color-mix(in oklab, var(--tpl) 55%, white), var(--tpl))" }} />
        </span>
      </div>

      {/* A row of numbers under a thin line */}
      <div className="grid grid-cols-4 gap-2 border-t border-foreground/12 pt-2">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="grid gap-1">
            <span className={cn(strong, "h-2.5 w-4")} />
            <span className={cn(line, "h-1 w-6")} />
          </span>
        ))}
      </div>
    </div>
  );
}

function ModernWire() {
  return (
    <div className="relative">
      {/* A soft pool of the accent colour behind the top */}
      <span aria-hidden="true" className="absolute -inset-3 rounded-xl" style={{ backgroundImage: "radial-gradient(10rem 5rem at 10% -5%, color-mix(in oklab, var(--tpl) 30%, transparent), transparent 70%), radial-gradient(8rem 5rem at 100% 15%, color-mix(in oklab, var(--tpl) 16%, transparent), transparent 70%)" }} />

      <div className="relative grid gap-2">
        {/* A floating glass bar */}
        <span className="flex items-center justify-between rounded-full border border-foreground/12 bg-background/70 py-0.5 pr-0.5 pl-1.5 shadow-xs backdrop-blur">
          <span className="flex items-center gap-1.5">
            <span className="size-3.5 rounded-full" style={solid} />
            <span className={cn(strong, "h-1 w-7")} />
          </span>
          <span className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn(line, "h-1 w-3")} />
            ))}
          </span>
          <span className="h-3.5 w-8 rounded-full" style={solid} />
        </span>

        {/* Hero: text on the left, the photo in a ring on the right */}
        <div className="grid grid-cols-[1fr_auto] items-center gap-3 px-0.5">
          <div className="grid gap-1.5">
            <span className={cn(strong, "h-3 w-[92%]")} />
            <span className={cn(strong, "h-3 w-[60%]")} />
            <span className="mt-0.5 flex gap-1">
              <span className="h-3 w-10 rounded-full" style={{ ...solid, boxShadow: "0 4px 10px -4px var(--tpl)" }} />
              <span className="h-3 w-8 rounded-full border border-foreground/20" />
            </span>
          </div>
          <span className="relative mr-1 block">
            <span className="absolute -inset-1 rounded-[0.9rem] border-2" style={{ borderColor: "color-mix(in oklab, var(--tpl) 55%, transparent)" }} />
            <span className="relative block size-11 rounded-xl ring-2 ring-background" style={{ background: "linear-gradient(135deg, color-mix(in oklab, var(--tpl) 60%, white), var(--tpl))" }} />
          </span>
        </div>

        {/* A bar of four numbers */}
        <span className="grid grid-cols-4 divide-x divide-foreground/12 overflow-hidden rounded-lg border border-foreground/12 bg-background/70 backdrop-blur">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="grid gap-1 px-2 py-1">
              <span className="block h-2.5 w-4 rounded-full" style={tint(i === 0 ? 85 : 55)} />
              <span className={cn(line, "h-1 w-5")} />
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

function CreativeWire() {
  return (
    <div className="grid gap-2">
      {/* A wordmark with a dot, and an outlined button */}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ ...solid, boxShadow: "0 0 0 3px color-mix(in oklab, var(--tpl) 25%, transparent)" }} />
          <span className={cn(strong, "h-1 w-9")} />
        </span>
        <span className="h-3 w-8 rounded-full border border-foreground/20" />
      </div>

      {/* A huge name, stretched */}
      <div className="grid gap-1">
        <span className="block h-3.5 w-[94%] rounded-sm bg-foreground/80" />
        <span className="block h-3.5 w-[60%] rounded-sm bg-foreground/80" />
      </div>

      {/* A strip of skills in the accent colour, running to the edges of the card */}
      <span className="-mx-3 flex items-center gap-2 overflow-hidden py-1 pl-3" style={solid}>
        {[11, 7, 13, 9, 12, 8].map((w, i) => (
          <span key={i} className="flex shrink-0 items-center gap-2">
            <span className="block h-1.5 rounded-full bg-white/80" style={{ width: `${w * 3}px` }} />
            <span className="size-1 rounded-full bg-white/60" />
          </span>
        ))}
      </span>

      {/* A big outlined number and a title */}
      <div className="grid grid-cols-[2.25rem_1fr] items-center gap-2.5">
        <span className="grid h-5 place-items-center rounded-md border-2 border-foreground/25">
          <span className="h-1.5 w-4 rounded-full bg-foreground/25" />
        </span>
        <span className="grid gap-1">
          <span className="block h-2.5 w-20 rounded-full" style={tint(80)} />
          <span className={cn(line, "h-1 w-[85%]")} />
        </span>
      </div>
    </div>
  );
}

export const WIRES: Record<TemplateId, () => React.JSX.Element> = {
  minimal: MinimalWire,
  modern: ModernWire,
  creative: CreativeWire,
};

/**
 * A short panel with one small card of the template's wireframe in the middle,
 * the same shape as the pictures of "How it works" (10rem tall).
 */
export function TemplateWire({ template, accent }: { template: TemplateId; accent: string }) {
  const Wire = WIRES[template];

  return (
    <div aria-hidden="true" className="flex h-[10rem] items-center justify-center rounded-xl border bg-muted/50 px-4" style={{ "--tpl": accent } as React.CSSProperties}>
      <div className="w-full max-w-[14.5rem] overflow-hidden rounded-xl border bg-card p-3 shadow-xs transition-transform duration-500 group-hover:-translate-y-1">
        <Wire />
      </div>
    </div>
  );
}
