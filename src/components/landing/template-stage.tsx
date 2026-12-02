"use client";

/**
 * The templates section: pick one of the three on the left and a big picture
 * of the REAL template appears on the right.
 *
 * The pictures are drawn on the server (see templates-section.tsx) and handed
 * in as `preview`; this file only decides which one is visible. Arrow keys move
 * between the tabs, like any tab list.
 */
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, PaletteIcon, RepeatIcon, SunMoonIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type StageItem = {
  id: string;
  name: string;
  description: string;
  accent: string;
  preview: React.ReactNode;
};

type Props = {
  items: StageItem[];
  label: string;
  points: string[];
  action: { href: string; label: string };
};

const POINT_ICONS = [SunMoonIcon, PaletteIcon, RepeatIcon];

export function TemplateStage({ items, label, points, action }: Props) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (active + step + items.length) % items.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[19rem_1fr] lg:gap-12">
      <div className="grid content-start gap-6">
        <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
          {items.map((item, i) => (
            <button
              key={item.id}
              ref={(node) => {
                tabs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`tpl-tab-${item.id}`}
              aria-selected={active === i}
              aria-controls={`tpl-panel-${item.id}`}
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "grid gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none lg:p-4",
                active === i
                  ? "border-mint/60 bg-white/10 text-white"
                  : "border-white/10 bg-white/[0.03] text-ink-foreground/75 hover:bg-white/[0.07] hover:text-white",
              )}
            >
              <span className="flex items-center gap-2.5 font-heading text-base font-semibold lg:text-lg">
                <span className="size-3 shrink-0 rounded-full ring-2 ring-white/25" style={{ backgroundColor: item.accent }} aria-hidden="true" />
                {item.name}
              </span>
              <span className="hidden text-sm leading-snug text-ink-foreground/65 lg:block">{item.description}</span>
            </button>
          ))}
        </div>

        <ul className="hidden gap-3 text-sm text-ink-foreground/75 lg:grid">
          {points.map((point, i) => {
            const Icon = POINT_ICONS[i];
            return (
              <li key={point} className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white/8 text-mint" aria-hidden="true">
                  <Icon className="size-4" />
                </span>
                {point}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid min-w-0 gap-5">
        {/* Browser-like frame around the picture */}
        <div className="rounded-2xl border border-white/12 bg-white/6 p-2 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.75)] sm:p-2.5">
          <div className="flex items-center gap-2 px-2.5 pt-1 pb-2.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="ml-3 truncate rounded-md bg-white/8 px-2.5 py-0.5 text-xs text-ink-foreground/70">/u/yourname</span>
          </div>
          <div className="overflow-hidden rounded-xl">
            {items.map((item, i) => (
              <div
                key={item.id}
                role="tabpanel"
                id={`tpl-panel-${item.id}`}
                aria-labelledby={`tpl-tab-${item.id}`}
                hidden={active !== i}
                className="duration-500 animate-in fade-in zoom-in-[0.99]"
              >
                {item.preview}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-md text-sm leading-relaxed text-ink-foreground/70 lg:hidden">{items[active].description}</p>
          <Link
            href={action.href}
            className={cn(buttonVariants({ size: "lg" }), "group h-11 gap-2 bg-mint px-5 text-base text-[#0c1713] hover:bg-mint/90 lg:ml-auto")}
          >
            {action.label}
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
