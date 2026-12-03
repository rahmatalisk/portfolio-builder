/**
 * The right-hand side of the login / sign-up pages (large screens only): two
 * "placeholder" browser windows (the same grey-shape wireframes as the templates
 * on the home page, so no real person's name or text), a "Published" badge, and
 * the three numbers that matter.
 *
 * The back window is the dark Creative template, the front one is the light
 * Modern template. Each is drawn at a fixed 240px width and scaled to its box
 * (see landing/template-thumb.tsx), so the shapes stay sharp at any size.
 */
import { CheckCircle2Icon } from "lucide-react";
import { WIRES, line, tint } from "@/components/landing/template-wires";
import type { TemplateId } from "@/lib/portfolio-config";
import { cn } from "@/lib/utils";

const STATS = [
  { label: "Templates", value: "3" },
  { label: "AI help", value: "20 / day" },
  { label: "Cost", value: "Free" },
];

// The size a window is drawn at, before it is scaled.
const WIDTH = 240;
const HEIGHT = 226;

/** A row of three project cards, as plain shapes. */
function ProjectTiles() {
  return (
    <div className="grid grid-cols-3 gap-2">
      {[70, 42, 24].map((strength, i) => (
        <span key={i} className="grid gap-1 rounded-md border border-foreground/10 bg-background/60 p-1">
          <span className="block h-6 rounded-[3px]" style={tint(strength)} />
          <span className={cn(line, "h-1 w-[72%]")} />
          <span className={cn(line, "h-1 w-[46%]")} />
        </span>
      ))}
    </div>
  );
}

/**
 * One browser window with the top of a template inside. `tone` picks the colours
 * of the window itself ("dark" or "light"), whatever the theme of the page.
 */
function Window({ template, accent, tone, className }: { template: TemplateId; accent: string; tone: "dark" | "light"; className?: string }) {
  const Wire = WIRES[template];

  return (
    <div className={cn("@container relative", className)} style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
      <div
        className={cn(
          tone,
          "absolute top-0 left-0 flex origin-top-left flex-col overflow-hidden rounded-[10px] border bg-card text-foreground shadow-[0_24px_40px_-14px_rgb(0_0_0/0.6)]",
          tone === "dark" ? "border-white/15" : "border-black/10",
        )}
        style={{ width: WIDTH, height: HEIGHT, scale: `tan(atan2(100cqw, ${WIDTH}px))`, "--tpl": accent } as React.CSSProperties}
      >
        {/* The bar on top: three dots and the address */}
        <div className="flex h-7 shrink-0 items-center gap-1.5 border-b bg-muted/70 px-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-foreground/20" />
          ))}
          <span className="ml-2 flex h-4 items-center gap-1 rounded bg-background px-1.5 text-[8px] leading-none text-muted-foreground">
            <span className="size-1 rounded-full" style={{ background: accent }} />
            /u/yourname
          </span>
        </div>

        <div className="grid flex-1 content-start gap-3 p-3.5">
          <Wire />
          <ProjectTiles />
        </div>
      </div>
    </div>
  );
}

export function AuthShowcase() {
  return (
    <aside className="auth-panel relative hidden overflow-hidden bg-primary text-primary-foreground lg:sticky lg:top-0 lg:block lg:h-dvh lg:self-start dark:bg-card dark:text-card-foreground">
      <div className="auth-grid absolute inset-0" aria-hidden="true" />

      <div className="relative flex h-full flex-col justify-between gap-8 p-10 xl:p-12">
        <p className="rise inline-flex w-fit items-center gap-2 rounded-full border border-current/20 bg-current/8 px-3.5 py-1.5 text-sm">
          <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
          Free · English &amp; বাংলা
        </p>

        <div>
          <h2 className="rise max-w-md font-heading text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.08] font-semibold tracking-tight [--delay:100ms]">
            Your work, one link.
          </h2>
          <p className="rise mt-5 max-w-md leading-relaxed opacity-80 [--delay:180ms]">
            Add your projects and skills, pick a look, and share{" "}
            <span className="font-medium whitespace-nowrap opacity-100">/u/yourname</span> on your CV, LinkedIn and GitHub.
          </p>

          {/* Two windows, one over the other. The width follows the height of the screen, so both always fit. */}
          <div aria-hidden="true" className="rise relative mt-8 aspect-[3/2] w-[min(100%,40rem,66dvh)] [--delay:260ms]">
            <div className="float absolute top-0 left-0 w-[58%]">
              <Window template="creative" accent="#E5484D" tone="dark" className="rounded-[10px]" />
            </div>
            <div className="float absolute right-0 bottom-0 w-[58%] [animation-delay:-3.5s] [animation-duration:8s]">
              <Window template="modern" accent="#4F46E5" tone="light" />
            </div>

            {/* Top right, over the empty corner: the page is live */}
            <div className="float absolute top-[2%] right-0 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#10241d] shadow-[0_20px_40px_-16px_rgb(0_0_0/0.5)] [animation-delay:-1.5s] [animation-duration:6s]">
              <CheckCircle2Icon className="size-5 text-[#1e5a44]" />
              <div className="text-sm leading-tight">
                <p className="font-semibold">Published</p>
                <p className="text-[#5b6e66]">/u/yourname</p>
              </div>
            </div>

            {/* Bottom left, under the back window: pick your colour */}
            <div className="float absolute bottom-[3%] left-0 flex items-center gap-3 rounded-2xl bg-white py-2.5 pr-4 pl-3.5 text-[#10241d] shadow-[0_20px_40px_-16px_rgb(0_0_0/0.5)] [animation-delay:-5s] [animation-duration:7.5s]">
              <span className="flex -space-x-1.5">
                {["#1E5A44", "#4F46E5", "#E5484D", "#0E7C7B"].map((color) => (
                  <span key={color} className="size-5 rounded-full ring-2 ring-white" style={{ background: color }} />
                ))}
              </span>
              <p className="text-sm font-semibold">Your colour</p>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-6 border-t border-current/20 pt-6 text-sm">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dt className="opacity-70">{stat.label}</dt>
              <dd className="mt-1 font-heading text-2xl font-semibold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
