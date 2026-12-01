"use client";

import { CheckIcon, MoonIcon, SunIcon } from "lucide-react";
import {
  ACCENT_PRESETS,
  TEMPLATES,
  TEMPLATE_INFO,
  type PortfolioTheme,
  type TemplateId,
} from "@/lib/portfolio-config";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EditorCard } from "./editor-card";

export function DesignTab({
  template,
  theme,
  accentColor,
  onTemplate,
  onTheme,
  onAccent,
  language,
  onLanguage,
}: {
  template: TemplateId;
  theme: PortfolioTheme;
  accentColor: string;
  onTemplate: (t: TemplateId) => void;
  onTheme: (t: PortfolioTheme) => void;
  onAccent: (hex: string) => void;
  language: Lang;
  onLanguage: (lang: Lang) => void;
}) {
  const isCustom = !ACCENT_PRESETS.some((p) => p.value.toLowerCase() === accentColor.toLowerCase());

  return (
    <div className="grid gap-6">
      <EditorCard title="Template" description="Change any time. Your content stays the same.">
        <div role="radiogroup" aria-label="Template" className="grid gap-3 sm:grid-cols-3">
          {TEMPLATES.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={template === id}
              onClick={() => onTemplate(id)}
              className={cn(
                "grid gap-3 rounded-xl border bg-background p-3 text-left transition-colors hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                template === id && "border-primary ring-1 ring-primary",
              )}
            >
              <TemplateThumbnail id={id} accent={accentColor} />
              <span>
                <span className="block font-medium">{TEMPLATE_INFO[id].name}</span>
                <span className="block text-xs text-muted-foreground">{TEMPLATE_INFO[id].description}</span>
              </span>
            </button>
          ))}
        </div>
      </EditorCard>

      <EditorCard title="Mode" description="How your public page looks for every visitor.">
        <div role="radiogroup" aria-label="Mode" className="grid grid-cols-2 gap-3">
          {(
            [
              { id: "light", label: "Light", Icon: SunIcon },
              { id: "dark", label: "Dark", Icon: MoonIcon },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={theme === id}
              onClick={() => onTheme(id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border bg-background p-4 font-medium transition-colors hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                theme === id && "border-primary ring-1 ring-primary",
              )}
            >
              <Icon className="size-5" /> {label}
            </button>
          ))}
        </div>
      </EditorCard>

      <EditorCard
        title="Language of titles"
        description="Section titles and buttons on your page (About, Projects, Send message…). Write your own text in any language."
      >
        <div role="radiogroup" aria-label="Language of titles" className="grid grid-cols-2 gap-3">
          {(
            [
              { id: "en", label: "English", sample: "About · Projects" },
              { id: "bn", label: "বাংলা", sample: "পরিচিতি · প্রজেক্ট" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={language === option.id}
              onClick={() => onLanguage(option.id)}
              className={cn(
                "grid gap-0.5 rounded-xl border bg-background p-4 text-left transition-colors hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                language === option.id && "border-primary ring-1 ring-primary",
              )}
            >
              <span className="font-medium" lang={option.id}>{option.label}</span>
              <span className="text-xs text-muted-foreground" lang={option.id}>{option.sample}</span>
            </button>
          ))}
        </div>
      </EditorCard>

      <EditorCard title="Accent colour" description="Used for buttons, highlights and the Modern banner.">
        <div role="radiogroup" aria-label="Accent colour" className="flex flex-wrap items-center gap-3">
          {ACCENT_PRESETS.map((preset) => {
            const selected = preset.value.toLowerCase() === accentColor.toLowerCase();
            return (
              <button
                key={preset.value}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={preset.name}
                title={preset.name}
                onClick={() => onAccent(preset.value)}
                className="flex size-10 items-center justify-center rounded-full ring-offset-2 ring-offset-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                style={{ backgroundColor: preset.value }}
              >
                {selected && <CheckIcon className="size-5 text-white" />}
              </button>
            );
          })}

          {/* Any colour: the browser's own colour picker */}
          <label
            className={cn(
              "flex h-10 cursor-pointer items-center gap-2 rounded-full border bg-background pr-4 pl-1 text-sm",
              isCustom && "border-primary ring-1 ring-primary",
            )}
          >
            <input
              type="color"
              value={accentColor}
              onChange={(e) => onAccent(e.target.value.toUpperCase())}
              className="size-8 cursor-pointer rounded-full border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
              aria-label="Custom colour"
            />
            {isCustom ? accentColor : "Custom"}
          </label>
        </div>
      </EditorCard>
    </div>
  );
}

/** Tiny drawing of each template for the picker. */
function TemplateThumbnail({ id, accent }: { id: TemplateId; accent: string }) {
  return (
    <div className="aspect-[4/3] overflow-hidden rounded-lg border bg-white p-2" aria-hidden="true">
      {id === "minimal" && (
        <div className="grid gap-1.5 px-2 pt-1">
          <span className="size-4 rounded-full" style={{ background: accent }} />
          <span className="h-2 w-3/4 rounded bg-neutral-800" />
          <span className="h-1 w-1/2 rounded bg-neutral-300" />
          <span className="mt-1 h-1 w-1/4 rounded" style={{ background: accent }} />
          <span className="h-1 w-full rounded bg-neutral-200" />
          <span className="h-1 w-5/6 rounded bg-neutral-200" />
        </div>
      )}
      {id === "modern" && (
        <div className="-m-2 grid">
          <span className="h-6" style={{ background: accent }} />
          <div className="flex gap-1.5 px-3">
            <span className="-mt-3 size-6 rounded-md border-2 border-white bg-neutral-200" />
            <span className="mt-1 h-1.5 w-1/2 rounded bg-neutral-800" />
          </div>
          <div className="mt-2 grid grid-cols-[1fr_2fr] gap-1.5 px-3">
            <span className="h-8 rounded bg-neutral-100" />
            <div className="grid grid-cols-2 gap-1">
              <span className="h-8 rounded border" />
              <span className="h-8 rounded border" />
            </div>
          </div>
        </div>
      )}
      {id === "creative" && (
        <div className="-m-2 grid h-[calc(100%+1rem)] content-start gap-1.5 bg-neutral-900 p-3">
          <span className="h-3 w-4/5 rounded-sm bg-white" />
          <span className="h-3 w-3/5 rounded-sm bg-white" />
          <div className="mt-1 grid grid-cols-3 gap-1">
            <span className="col-span-2 h-7 rounded" style={{ background: accent }} />
            <span className="h-7 rounded bg-white/15" />
          </div>
        </div>
      )}
    </div>
  );
}
