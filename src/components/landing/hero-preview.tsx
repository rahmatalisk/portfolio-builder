"use client";

import { useState } from "react";
import { ArrowUpRightIcon, CheckIcon, EyeIcon } from "lucide-react";
import { PersonName } from "@/components/person-name";
import { cn } from "@/lib/utils";

/**
 * The interactive hero: a tiny portfolio that changes template and accent
 * colour when you click. It shows the product instead of describing it.
 * Two small cards float over its corners ("Published", "Views this week") to
 * hint at what happens after the page is built. The numbers are only a demo.
 */

const TEMPLATES = [
  { id: "minimal", label: "Minimal" },
  { id: "modern", label: "Modern" },
  { id: "creative", label: "Creative" },
] as const;

type TemplateId = (typeof TEMPLATES)[number]["id"];

// Dark enough that white text on top stays readable.
const ACCENTS = [
  { name: "Moss", value: "#1E5A44" },
  { name: "Indigo", value: "#4338CA" },
  { name: "Red", value: "#C8363B" },
  { name: "Teal", value: "#0E7C7B" },
  { name: "Plum", value: "#7E3AF2" },
  { name: "Amber", value: "#B45309" },
];

const SAMPLE = {
  name: "Rahmat Ali",
  initials: "RA",
  place: "University of South Asia, Dhaka",
  headline: "CSE student building fast, friendly web apps.",
  skills: ["React", "Next.js", "MongoDB", "Tailwind"],
  projects: [
    { title: "Portfolio Builder", detail: "The app you are looking at" },
    { title: "Campus Bus Tracker", detail: "Live bus locations for students" },
    { title: "Pocket Budget", detail: "Expense app with Bangla support" },
  ],
};

// Heights (in %) of the little bars in the "views" card.
const BARS = [32, 46, 38, 62, 54, 78, 100];

type Labels = { template: string; accent: string; published: string; views: string };

export function HeroPreview({ labels }: { labels: Labels }) {
  const [template, setTemplate] = useState<TemplateId>("minimal");
  const [accent, setAccent] = useState(ACCENTS[0].value);

  return (
    <div className="relative isolate grid gap-11" style={{ "--pc": accent } as React.CSSProperties}>
      {/* A glow in the chosen colour behind the frame */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 -top-4 -bottom-16 -z-10 rounded-[3rem] bg-(--pc) opacity-20 blur-3xl transition-colors duration-700 dark:opacity-25"
      />

      <div className="relative">
        {/* Browser-like frame */}
        <div className="float overflow-hidden rounded-2xl border bg-card shadow-[0_40px_80px_-40px_rgb(16_36_29/0.5)]">
          <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="ml-3 flex items-center gap-1.5 rounded-md bg-background px-2.5 py-0.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
              /u/rahmat-ali
            </span>
          </div>

          {/* `key` re-mounts the preview so the fade runs on every switch */}
          <div key={template} className="h-[23rem] overflow-hidden duration-500 animate-in fade-in slide-in-from-bottom-3 sm:h-[25rem]">
            {template === "minimal" && <MinimalPreview />}
            {template === "modern" && <ModernPreview />}
            {template === "creative" && <CreativePreview />}
          </div>
        </div>

        {/* Floating card: the page is live */}
        <div
          aria-hidden="true"
          className="float absolute -top-5 right-3 flex items-center gap-2.5 rounded-xl border bg-card px-3 py-2 shadow-[0_18px_36px_-18px_rgb(16_36_29/0.45)] [animation-delay:-2s] [animation-duration:5.5s] sm:-right-4"
        >
          <span className="relative flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <CheckIcon className="size-4" strokeWidth={3} />
          </span>
          <span className="grid text-left leading-tight">
            <span className="text-sm font-semibold">{labels.published}</span>
            <span className="text-xs text-muted-foreground">/u/rahmat-ali</span>
          </span>
        </div>

        {/* Floating card: someone is looking. It sits on the bottom edge, mostly outside the page. */}
        <div
          aria-hidden="true"
          className="float absolute -bottom-9 left-4 flex items-center gap-3 rounded-xl border bg-card py-1.5 pr-3.5 pl-2 shadow-[0_18px_36px_-18px_rgb(16_36_29/0.45)] [animation-delay:-4s] [animation-duration:6.5s] sm:-left-5"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-(--pc)/12 text-(--pc) transition-colors duration-500 dark:text-foreground">
            <EyeIcon className="size-4.5" />
          </span>
          <span className="grid text-left leading-tight">
            <span className="font-heading text-lg font-semibold">+128</span>
            <span className="text-xs text-muted-foreground">{labels.views}</span>
          </span>
          <span className="ml-1 flex h-7 items-end gap-0.5">
            {BARS.map((height, i) => (
              <span
                key={i}
                className="w-1.5 rounded-sm bg-(--pc) transition-colors duration-500"
                style={{ height: `${height}%`, opacity: 0.35 + (i / BARS.length) * 0.65 }}
              />
            ))}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="radiogroup" aria-label={labels.template} className="inline-flex rounded-lg border bg-card p-1">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={template === t.id}
              onClick={() => setTemplate(t.id)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                template === t.id && "bg-primary text-primary-foreground hover:text-primary-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div role="radiogroup" aria-label={labels.accent} className="flex items-center gap-2">
          {ACCENTS.map((a) => (
            <button
              key={a.value}
              role="radio"
              aria-checked={accent === a.value}
              aria-label={a.name}
              title={a.name}
              onClick={() => setAccent(a.value)}
              className={cn(
                "size-7 rounded-full ring-offset-2 ring-offset-background transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                accent === a.value && "ring-2 ring-foreground",
              )}
              style={{ backgroundColor: a.value }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- The three mini templates ---------------- */

function MinimalPreview() {
  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-(--pc) text-sm font-semibold text-white">
          {SAMPLE.initials}
        </span>
        <div className="leading-tight">
          <p className="font-semibold">{SAMPLE.name}</p>
          <p className="text-xs text-muted-foreground">{SAMPLE.place}</p>
        </div>
      </div>
      <p className="mt-6 max-w-sm font-heading text-xl leading-tight font-medium sm:text-2xl">{SAMPLE.headline}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {SAMPLE.skills.map((s) => (
          <span key={s} className="rounded-full border border-(--pc)/30 px-2.5 py-0.5 text-xs text-(--pc) dark:text-foreground">
            {s}
          </span>
        ))}
      </div>
      <ul className="mt-6 divide-y border-y">
        {SAMPLE.projects.map((p) => (
          <li key={p.title} className="flex items-center justify-between gap-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{p.title}</p>
              <p className="truncate text-xs text-muted-foreground">{p.detail}</p>
            </div>
            <ArrowUpRightIcon className="size-4 shrink-0 text-(--pc) dark:text-foreground" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ModernPreview() {
  return (
    <div>
      <div className="h-24 bg-(--pc)" />
      <div className="-mt-9 px-6 sm:px-8">
        <span className="flex size-[4.5rem] items-center justify-center rounded-2xl bg-card font-heading text-xl font-semibold text-(--pc) ring-4 ring-card dark:text-foreground">
          <span className="flex size-full items-center justify-center rounded-2xl bg-(--pc)/12">{SAMPLE.initials}</span>
        </span>
        <p className="mt-3 font-heading text-xl font-semibold">{SAMPLE.name}</p>
        <p className="text-sm text-muted-foreground">{SAMPLE.headline}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 p-6 sm:px-8">
        {SAMPLE.projects.slice(0, 2).map((p, i) => (
          <div key={p.title} className="overflow-hidden rounded-xl border">
            <div className={cn("h-16 bg-(--pc)", i === 0 ? "opacity-90" : "opacity-40")} />
            <div className="p-3">
              <p className="truncate text-sm font-medium">{p.title}</p>
              <p className="truncate text-xs text-muted-foreground">{p.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CreativePreview() {
  return (
    <div className="flex h-full flex-col items-start bg-[#101614] p-6 text-white sm:p-8">
      <PersonName as="p" name={SAMPLE.name} wide max={3} base={1} grow={7} className="font-heading leading-[1.1] font-bold tracking-tight font-stretch-expanded" />
      <span className="mt-4 inline-block rounded-sm bg-(--pc) px-2 py-0.5 text-xs font-medium">Open to internships</span>
      {/* The project tiles fill whatever height is left. */}
      <div className="mt-6 grid w-full flex-1 grid-cols-3 grid-rows-2 gap-2">
        <div className="col-span-2 row-span-2 flex items-end rounded-lg bg-(--pc) p-3 text-sm font-medium transition-colors duration-500">
          {SAMPLE.projects[0].title}
        </div>
        <div className="flex items-end rounded-lg bg-white/10 p-2 text-xs">{SAMPLE.projects[1].title}</div>
        <div className="flex items-end rounded-lg bg-white/10 p-2 text-xs">{SAMPLE.projects[2].title}</div>
      </div>
    </div>
  );
}
