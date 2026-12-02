/**
 * Building blocks shared by the three templates.
 *
 * All colours use the `pf-*` classes (portfolio colours), never the app's
 * own colours. Layouts use container queries (`@3xl:`) instead of screen
 * sizes (`md:`), so the template looks right both on the full public page
 * AND inside the narrow live preview of the editor.
 *
 * Each section body takes a `variant` (the template), so the same data is
 * drawn in the template's own style:
 *   minimal  – editorial: serif titles, hairlines, an index of projects
 *   modern   – glass and soft colour: cards with a thin glowing border
 *   creative – loud: big type and full-colour tiles
 */
import Image from "next/image";
import { ArrowRightIcon, ArrowUpRightIcon, AwardIcon, GlobeIcon, MailIcon, MapPinIcon, PhoneIcon, PlusIcon, QuoteIcon } from "lucide-react";
import { FacebookIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons";
import Link from "next/link";
import { getDictionary, type Dictionary } from "@/lib/i18n";
import type { SectionKey, TemplateId } from "@/lib/portfolio-config";
import type { PortfolioContent, ProjectItem } from "@/lib/validations";
import { APP_TIME_ZONE, cn } from "@/lib/utils";
import { ContactForm } from "./contact-form";

export type Testimonial = { id: string; name: string; role: string; message: string };
export type PostSummary = { slug: string; title: string; excerpt: string; date: string };

export type TemplateProps = {
  data: PortfolioContent;
  testimonials: Testimonial[];
  posts?: PostSummary[];
  /** Only set on the real public page. The editor preview leaves it empty. */
  username?: string;
};

/** Section titles and button text in the language the OWNER picked. */
export function templateText(data: PortfolioContent) {
  return getDictionary(data.language);
}

/* ------------------------------------------------------------------ */
/* Which sections to show                                              */
/* ------------------------------------------------------------------ */

/** True when a section has something to show. Empty sections are hidden. */
function hasContent(key: SectionKey, { data, testimonials, posts = [] }: TemplateProps) {
  switch (key) {
    case "blog":
      return posts.length > 0;
    case "about":
      return data.profile.bio.trim() !== "";
    case "skills":
      return data.skills.length > 0;
    case "experience":
      return data.experience.length > 0;
    case "education":
      return data.education.length > 0;
    case "projects":
      return data.projects.length > 0;
    case "certificates":
      return data.certificates.length > 0;
    case "testimonials":
      return testimonials.length > 0;
    case "contact":
      return true; // the contact form is always there
  }
}

/** Sections in the owner's order, without hidden or empty ones. */
export function visibleSections(props: TemplateProps) {
  return props.data.sections.filter((s) => s.visible && hasContent(s.key, props)).map((s) => s.key);
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

export function PortfolioAvatar({ src, name, className }: { src: string; name: string; className?: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    // `@container` lets the initials scale with the avatar size (38cqw = 38% of its width).
    <div className={cn("@container relative shrink-0 overflow-hidden bg-pf-accent text-pf-on-accent", className)}>
      {src ? (
        <Image src={src} alt={name} fill sizes="320px" className="object-cover" />
      ) : (
        <>
          {/* A little light from the top left and shade at the bottom, so the colour is not flat. */}
          <span aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-white/30 via-transparent to-black/35" />
          <span className="relative flex size-full items-center justify-center font-heading text-[38cqw] font-semibold tracking-tight">
            {initials || "?"}
          </span>
        </>
      )}
    </div>
  );
}

const SOCIALS = [
  { key: "github", label: "GitHub", Icon: GitHubIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { key: "twitter", label: "X (Twitter)", Icon: XIcon },
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "website", label: "Website", Icon: GlobeIcon },
] as const;

export function SocialLinks({
  socials,
  className,
  linkClassName,
}: {
  socials: PortfolioContent["socials"];
  className?: string;
  /** Replaces the default colours of each round link. */
  linkClassName?: string;
}) {
  const links = SOCIALS.filter((s) => socials[s.key]);
  if (links.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-1", className)}>
      {links.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={socials[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={cn(
              "flex size-10 items-center justify-center rounded-full transition-all duration-300 hover:-translate-y-0.5",
              linkClassName ?? "text-pf-muted hover:bg-pf-card hover:text-pf-fg",
            )}
          >
            <Icon className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Bio text: blank lines start a new paragraph. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("grid gap-4 leading-relaxed", className)}>
      {text
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p.trim()}
          </p>
        ))}
    </div>
  );
}

/**
 * Live / Code links of a project.
 * `data-project-id` lets the analytics tracker (on the public page only)
 * count a "project click" without any click code inside the templates.
 */
function ProjectLinks({ project, t, stacked }: { project: ProjectItem; t: Dictionary["portfolio"]; stacked?: boolean }) {
  if (!project.liveUrl && !project.repoUrl) return null;
  return (
    <div className={cn("flex gap-x-5 gap-y-2 text-sm font-medium", stacked ? "flex-wrap @2xl:flex-col @2xl:items-end" : "flex-wrap")}>
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          data-project-id={project.id}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-center gap-1 text-pf-accent-text hover:underline hover:underline-offset-4"
        >
          {t.liveSite}
          <ArrowUpRightIcon className="size-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
        </a>
      )}
      {project.repoUrl && (
        <a
          href={project.repoUrl}
          data-project-id={project.id}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-pf-muted hover:text-pf-fg hover:underline hover:underline-offset-4"
        >
          <GitHubIcon className="size-4" /> {t.code}
        </a>
      )}
    </div>
  );
}

function Tags({ tags, variant }: { tags: string[]; variant: TemplateId }) {
  if (tags.length === 0) return null;

  // Minimal: plain words with a dot between them, like the credits of a book.
  if (variant === "minimal") {
    return <p className="text-sm tracking-wide text-pf-muted">{tags.join("  ·  ")}</p>;
  }

  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full border border-pf-border bg-pf-card/70 px-2.5 py-0.5 text-xs text-pf-muted">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function period(start: string, end: string) {
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

/* ------------------------------------------------------------------ */
/* Section bodies                                                      */
/* ------------------------------------------------------------------ */

/**
 * The content of one section. `variant` is the template, so each template
 * can style the same data a little differently.
 */
export function SectionBody({
  sectionKey,
  data,
  testimonials,
  posts = [],
  username,
  variant,
}: TemplateProps & { sectionKey: SectionKey; variant: TemplateId }) {
  const t = templateText(data).portfolio;

  switch (sectionKey) {
    case "blog":
      return <BlogList posts={posts.slice(0, 3)} username={username} language={data.language} allPostsLabel={t.allPosts} variant={variant} />;

    case "about":
      return (
        <Paragraphs
          text={data.profile.bio}
          className={
            variant === "creative"
              ? "text-lg leading-8 text-pf-fg/80 @3xl:text-xl [&>p:first-child]:font-heading [&>p:first-child]:text-2xl [&>p:first-child]:leading-snug [&>p:first-child]:font-medium [&>p:first-child]:text-pf-fg @3xl:[&>p:first-child]:text-[1.9rem]"
              : variant === "minimal"
                ? // Editorial: the first paragraph is set large, in the serif.
                  "text-[1.0625rem] leading-8 text-pf-fg/75 [&>p:first-child]:font-serif [&>p:first-child]:text-[1.7rem] [&>p:first-child]:leading-[1.3] [&>p:first-child]:text-pf-fg @2xl:[&>p:first-child]:text-[2.15rem]"
                : "text-[1.0625rem] leading-8 text-pf-muted [&>p:first-child]:text-xl [&>p:first-child]:leading-9 [&>p:first-child]:text-pf-fg @2xl:[&>p:first-child]:text-[1.5rem] @2xl:[&>p:first-child]:leading-10"
          }
        />
      );

    case "skills":
      if (variant === "creative") {
        return (
          <ul className="flex flex-wrap items-baseline gap-x-1 gap-y-1 font-heading text-2xl leading-snug font-medium @3xl:text-4xl">
            {data.skills.map((skill, i) => (
              <li key={skill} className="flex items-baseline">
                <span className="cursor-default transition-colors duration-200 hover:text-pf-accent-text">{skill}</span>
                {i < data.skills.length - 1 && (
                  <span aria-hidden="true" className="px-2 text-pf-accent-text/40">
                    /
                  </span>
                )}
              </li>
            ))}
          </ul>
        );
      }
      if (variant === "modern") {
        return (
          <ul className="flex flex-wrap gap-2.5">
            {data.skills.map((skill) => (
              <li
                key={skill}
                className="group/skill inline-flex cursor-default items-center gap-2 rounded-xl border border-pf-border bg-pf-card/60 px-4 py-2.5 text-sm font-medium backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-pf-accent/50 hover:shadow-[0_14px_28px_-18px_var(--pf-accent)]"
              >
                <span className="size-1.5 rounded-full bg-pf-accent transition-transform duration-300 group-hover/skill:scale-150" aria-hidden="true" />
                {skill}
              </li>
            ))}
          </ul>
        );
      }
      return (
        <ul className="flex flex-wrap gap-2">
          {data.skills.map((skill) => (
            <li
              key={skill}
              className="cursor-default rounded-full border border-pf-border px-4 py-1.5 text-[0.9375rem] transition-all duration-300 hover:border-pf-fg hover:bg-pf-fg hover:text-pf-bg"
            >
              {skill}
            </li>
          ))}
        </ul>
      );

    case "experience":
      return (
        <Timeline
          variant={variant}
          items={data.experience.map((e) => ({
            id: e.id,
            title: e.role,
            subtitle: e.company,
            period: period(e.start, e.end),
            description: e.description,
          }))}
        />
      );

    case "education":
      return (
        <Timeline
          variant={variant}
          items={data.education.map((e) => ({
            id: e.id,
            title: e.degree,
            subtitle: e.school,
            period: period(e.start, e.end),
            description: e.description,
          }))}
        />
      );

    case "projects":
      return <Projects projects={data.projects} variant={variant} t={t} language={data.language} />;

    case "certificates":
      return <Certificates certificates={data.certificates} variant={variant} viewLabel={t.viewCertificate} />;

    case "testimonials":
      return <Testimonials testimonials={testimonials} variant={variant} />;

    case "contact":
      return <Contact data={data} username={username} t={t} variant={variant} />;
  }
}

type TimelineItem = { id: string; title: string; subtitle: string; period: string; description: string };

function Timeline({ items, variant }: { items: TimelineItem[]; variant: TemplateId }) {
  // Modern: a line that fades out, with a glowing dot and a soft card for each step.
  if (variant === "modern") {
    return (
      <ol className="relative grid gap-5 pl-9 before:absolute before:top-3 before:bottom-3 before:left-[0.6875rem] before:w-px before:bg-linear-to-b before:from-pf-accent before:via-pf-border before:to-transparent">
        {items.map((item) => (
          <li
            key={item.id}
            className="group relative grid gap-2 rounded-2xl border border-pf-border bg-pf-card/50 p-6 transition-all duration-300 hover:border-pf-accent/40 hover:bg-pf-card"
          >
            <span className="absolute top-7 -left-9 grid size-6 place-items-center rounded-full bg-pf-bg ring-1 ring-pf-border">
              <span className="size-2.5 rounded-full bg-pf-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--pf-accent)_20%,transparent)] transition-transform duration-300 group-hover:scale-125" />
            </span>
            {item.period && (
              <p className="w-fit rounded-full bg-pf-accent/10 px-3 py-0.5 text-xs font-semibold tracking-wide text-pf-accent-text">{item.period}</p>
            )}
            <p className="text-xl font-semibold tracking-tight">{item.title}</p>
            <p className="font-medium text-pf-accent-text">{item.subtitle}</p>
            {item.description && <Paragraphs text={item.description} className="mt-1 text-[15px] text-pf-muted" />}
          </li>
        ))}
      </ol>
    );
  }

  // Minimal: like a CV: the dates in a narrow column, the role in the serif.
  if (variant === "minimal") {
    return (
      <ol className="divide-y divide-pf-border border-y border-pf-border">
        {items.map((item) => (
          <li key={item.id} className="grid gap-1 py-7 @2xl:grid-cols-[9rem_1fr] @2xl:gap-6">
            <p className="text-sm tracking-wide text-pf-muted tabular-nums @2xl:pt-2">{item.period}</p>
            <div className="grid gap-1">
              <p className="font-serif text-[1.65rem] leading-tight tracking-tight">{item.title}</p>
              <p className="text-pf-accent-text">{item.subtitle}</p>
              {item.description && <Paragraphs text={item.description} className="mt-2 text-[15px] text-pf-fg/75" />}
            </div>
          </li>
        ))}
      </ol>
    );
  }

  // Creative: dates in their own column, big titles.
  return (
    <ol className="grid gap-10">
      {items.map((item) => (
        <li key={item.id} className="grid gap-1 @2xl:grid-cols-[9rem_1fr] @2xl:gap-6">
          <p className="text-sm font-medium text-pf-muted @2xl:pt-2">{item.period}</p>
          <div className="grid gap-1">
            <p className="font-heading text-2xl font-semibold tracking-tight @3xl:text-3xl">{item.title}</p>
            <p className="text-lg text-pf-accent-text">{item.subtitle}</p>
            {item.description && <Paragraphs text={item.description} className="mt-2 text-[15px]" />}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Certificates({
  certificates,
  variant,
  viewLabel,
}: {
  certificates: PortfolioContent["certificates"];
  variant: TemplateId;
  viewLabel: string;
}) {
  const link = (url: string) => (
    <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-pf-accent-text hover:underline hover:underline-offset-4">
      {viewLabel} <ArrowUpRightIcon className="size-4" />
    </a>
  );

  // Minimal: plain rows.
  if (variant === "minimal") {
    return (
      <ul className="divide-y divide-pf-border border-y border-pf-border">
        {certificates.map((c) => (
          <li key={c.id} className="grid gap-1 py-5 @2xl:grid-cols-[1fr_auto] @2xl:items-baseline @2xl:gap-6">
            <div>
              <p className="font-serif text-2xl leading-tight">{c.title}</p>
              {c.url && link(c.url)}
            </div>
            <p className="text-sm tracking-wide text-pf-muted">{[c.issuer, c.year].filter(Boolean).join(", ")}</p>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid gap-4 @2xl:grid-cols-2">
      {certificates.map((c) => (
        <li
          key={c.id}
          className={cn(
            "group flex gap-4 p-5 transition-all duration-300 hover:-translate-y-0.5",
            variant === "creative"
              ? "rounded-[1.75rem] bg-pf-card hover:bg-pf-accent/10"
              : "pf-card-border rounded-2xl [--pf-fill:var(--pf-card)] hover:shadow-[0_18px_36px_-24px_var(--pf-accent)]",
          )}
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-pf-accent to-[color-mix(in_oklab,var(--pf-accent),black_30%)] text-pf-on-accent shadow-[0_10px_20px_-10px_var(--pf-accent)]">
            <AwardIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold">{c.title}</p>
            <p className="text-sm text-pf-muted">{[c.issuer, c.year].filter(Boolean).join(", ")}</p>
            {c.url && link(c.url)}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Testimonials({ testimonials, variant }: { testimonials: Testimonial[]; variant: TemplateId }) {
  // Minimal: no boxes. A big serif quote with a thin accent line.
  if (variant === "minimal") {
    return (
      <div className="grid gap-12">
        {testimonials.map((item) => (
          <figure key={item.id} className="grid gap-5 border-l-2 border-pf-accent/60 pl-6 @2xl:pl-8">
            <blockquote className="font-serif text-[1.6rem] leading-[1.35] @2xl:text-[2rem]">“{item.message}”</blockquote>
            <figcaption className="text-sm">
              <span className="font-semibold">{item.name}</span>
              {item.role && <span className="text-pf-muted"> · {item.role}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    );
  }

  const creative = variant === "creative";

  return (
    <div className="grid gap-5 @2xl:grid-cols-2">
      {testimonials.map((item) => (
        <figure
          key={item.id}
          className={cn(
            "relative grid content-start gap-5 p-7",
            creative ? "rounded-[2rem] bg-pf-card @3xl:p-9" : "pf-card-border rounded-3xl [--pf-fill:var(--pf-card)]",
          )}
        >
          <span className="grid size-10 place-items-center rounded-xl bg-pf-accent/12 text-pf-accent-text">
            <QuoteIcon className="size-5" aria-hidden="true" />
          </span>
          <blockquote className={cn("leading-relaxed", creative ? "font-heading text-xl leading-snug font-medium @3xl:text-2xl" : "text-[1.0625rem]")}>{item.message}</blockquote>
          <figcaption className="flex items-center gap-3 text-sm">
            <PortfolioAvatar src="" name={item.name} className="size-10 rounded-full text-xs" />
            <span>
              <span className="block font-semibold">{item.name}</span>
              {item.role && <span className="block text-pf-muted">{item.role}</span>}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** A project picture. Zooms slowly when the card (`group`) is hovered. */
function ProjectImage({ project, className }: { project: ProjectItem; className?: string }) {
  if (!project.imageUrl) return null;
  return (
    <div className={cn("relative aspect-video overflow-hidden bg-pf-card", className)}>
      <Image
        src={project.imageUrl}
        alt={project.title}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
    </div>
  );
}

/** "01", "02" … (or "০১" in Bangla): the number of a project. */
function projectNumber(index: number, language: "en" | "bn") {
  return new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en", { minimumIntegerDigits: 2, useGrouping: false }).format(index + 1);
}

// The soft grey shapes of a "page that is not drawn yet": a placeholder for a missing screenshot.
// Sizes use `cqw` (1% of the cover's width), so the drawing looks the same on a small card and a wide one.
const SHAPE = "bg-pf-fg/10";
const LINE = "rounded-full bg-pf-fg/10";

/** One of four little page sketches. Each project gets a different one. */
function Sketch({ kind }: { kind: number }) {
  switch (kind % 4) {
    // A page with a round photo, a title, two lines of text and two buttons.
    case 0:
      return (
        <div className="grid gap-[2.6cqw] p-[4.4cqw]">
          <div className="flex items-center gap-[2.4cqw]">
            <span className={cn(SHAPE, "size-[8.4cqw] shrink-0 rounded-full")} />
            <span className={cn(LINE, "h-[1.9cqw] w-[30%]")} />
          </div>
          <span className={cn(LINE, "h-[1.7cqw] w-full")} />
          <span className={cn(LINE, "h-[1.7cqw] w-[76%]")} />
          <div className="mt-[1.2cqw] flex gap-[2cqw]">
            <span className="h-[5.2cqw] w-[17cqw] rounded-full border border-pf-fg/20" />
            <span className="h-[5.2cqw] w-[17cqw] rounded-full bg-pf-accent shadow-[0_4px_12px_-4px_var(--pf-accent)] transition-all duration-500 group-hover:w-[21cqw]" />
          </div>
        </div>
      );
    // A dashboard: a title, three number tiles and a bar chart.
    case 1:
      return (
        <div className="grid gap-[2.8cqw] p-[4.4cqw]">
          <span className={cn(LINE, "h-[1.9cqw] w-[28%]")} />
          <div className="grid grid-cols-3 gap-[2cqw]">
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn(SHAPE, "h-[8.5cqw] rounded-[1.6cqw]", i === 0 && "bg-pf-accent/25")} />
            ))}
          </div>
          <div className="flex h-[12cqw] items-end gap-[1.6cqw]">
            {[40, 70, 52, 90, 62, 80, 48].map((height, i) => (
              <span
                key={i}
                className={cn("flex-1 rounded-t-[0.8cqw] transition-all duration-500", i === 3 ? "bg-pf-accent" : "bg-pf-fg/10", i === 3 && "group-hover:scale-y-110")}
                style={{ height: `${height}%`, transformOrigin: "bottom" }}
              />
            ))}
          </div>
        </div>
      );
    // A grid of cards, each with a picture and a line.
    case 2:
      return (
        <div className="grid grid-cols-2 gap-[2.4cqw] p-[4.4cqw]">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="grid gap-[1.6cqw] rounded-[1.8cqw] border border-pf-border p-[2cqw]">
              <span className={cn("h-[8cqw] rounded-[1.2cqw]", i === 1 ? "bg-pf-accent/30" : "bg-pf-fg/10")} />
              <span className={cn(LINE, "h-[1.5cqw] w-[70%]")} />
            </div>
          ))}
        </div>
      );
    // A list: a round dot and two lines in each row, the last with a button.
    default:
      return (
        <div className="grid gap-[3cqw] p-[4.4cqw]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-[2.4cqw]">
              <span className={cn(SHAPE, "size-[6.4cqw] shrink-0 rounded-full", i === 0 && "bg-pf-accent/35")} />
              <div className="grid flex-1 gap-[1.2cqw]">
                <span className={cn(LINE, "h-[1.7cqw]", i === 1 ? "w-[55%]" : "w-[72%]")} />
                <span className={cn(LINE, "h-[1.4cqw] w-[40%] opacity-70")} />
              </div>
              {i === 2 && <span className="h-[5cqw] w-[14cqw] rounded-full bg-pf-accent" />}
            </div>
          ))}
        </div>
      );
  }
}

/**
 * Without a picture, a project gets a soft placeholder: a tinted background with a
 * sketch of a web page on it (grey shapes, one touch of the accent colour), its first
 * tag and its number. It reads as "a screenshot goes here" and still looks finished.
 */
function ProjectCover({
  project,
  index,
  number,
  className,
}: {
  project: ProjectItem;
  index: number;
  number: string;
  className?: string;
}) {
  if (project.imageUrl) return <ProjectImage project={project} className={className} />;

  return (
    <div
      className={cn(
        "@container relative aspect-video overflow-hidden bg-linear-to-br from-pf-accent/14 via-pf-card to-pf-accent/6",
        className,
      )}
      aria-hidden="true"
    >
      {/* Faint dots, like graph paper */}
      <span className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--pf-fg)_14%,transparent)_1px,transparent_1.2px)] [background-size:18px_18px]" />

      {/* The sketched page, cut off at the bottom like a screenshot */}
      <div className="absolute inset-x-[11%] top-[19%] -bottom-[3%] overflow-hidden rounded-t-[2.6cqw] border border-pf-border bg-pf-bg shadow-[0_-10px_36px_-14px_rgb(0_0_0/0.22)] transition-transform duration-500 group-hover:-translate-y-[1.8cqw]">
        <Sketch kind={index} />
      </div>

      {project.tags[0] && (
        <span className="absolute top-3.5 left-4 max-w-[60%] truncate rounded-full border border-pf-border bg-pf-bg/80 px-2.5 py-0.5 text-xs font-medium text-pf-muted backdrop-blur-sm">
          {project.tags[0]}
        </span>
      )}
      <span className="absolute top-3.5 right-4 font-heading text-sm font-semibold text-pf-muted/80 tabular-nums">{number}</span>
    </div>
  );
}

/**
 * How many projects show at first; the rest sit behind a "show more" button.
 * The cards are laid out in pairs, with one wide card first when the count is odd,
 * so the first group has an odd count (7) when the total is odd and an even one (6)
 * when it is even. That way no group ends with a lonely half-empty row.
 */
function firstProjectCount(total: number) {
  return total % 2 === 1 ? 7 : 6;
}

type ProjectsProps = { projects: ProjectItem[]; variant: TemplateId; t: Dictionary["portfolio"]; language: "en" | "bn" };

function Projects({ projects, variant, t, language }: ProjectsProps) {
  const count = firstProjectCount(projects.length);
  const first = projects.slice(0, count);
  const rest = projects.slice(count);

  return (
    <div className="grid gap-8">
      <ProjectList projects={first} offset={0} variant={variant} t={t} language={language} />

      {rest.length > 0 && (
        // A plain <details>: it works without JavaScript and the hidden projects stay in the page.
        <details className="group/more grid">
          <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-2 rounded-full border border-pf-border px-6 py-3 text-sm font-medium transition-colors hover:border-pf-fg/40 hover:bg-pf-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-accent [&::-webkit-details-marker]:hidden">
            <PlusIcon className="size-4 transition-transform duration-300 group-open/more:rotate-45" aria-hidden="true" />
            <span className="group-open/more:hidden">
              {t.showMoreProjects} ({new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en").format(rest.length)})
            </span>
            <span className="hidden group-open/more:inline">{t.showFewerProjects}</span>
          </summary>
          <div className="mt-8">
            <ProjectList projects={rest} offset={count} variant={variant} t={t} language={language} />
          </div>
        </details>
      )}
    </div>
  );
}

function ProjectList({ projects, offset, variant, t, language }: ProjectsProps & { offset: number }) {
  // Minimal: an index, like the contents page of a book. The title lights up when you point at a row.
  if (variant === "minimal") {
    return (
      <ul className="border-t border-pf-border">
        {projects.map((p, i) => (
          <li key={p.id} className="group border-b border-pf-border">
            <div className="grid min-w-0 gap-x-6 gap-y-4 py-8 @2xl:grid-cols-[3.25rem_minmax(0,1fr)_auto] @2xl:py-10">
              <span className="font-serif text-2xl leading-none text-pf-muted tabular-nums transition-colors duration-300 group-hover:text-pf-accent-text @2xl:pt-2">
                {projectNumber(offset + i, language)}
              </span>
              <div className="grid min-w-0 content-start gap-3">
                <p className="font-serif text-[1.85rem] leading-tight tracking-tight transition-colors duration-300 group-hover:text-pf-accent-text @3xl:text-[2.4rem]">
                  {p.title}
                </p>
                {p.description && <Paragraphs text={p.description} className="max-w-2xl text-pf-fg/70" />}
                <ProjectImage project={p} className="mt-1 max-w-md rounded-xl" />
                <Tags tags={p.tags} variant="minimal" />
              </div>
              <div className="@2xl:pt-3">
                <ProjectLinks project={p} t={t} stacked />
              </div>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  // Modern: cards with a glowing hairline border and a cover, two columns.
  // The very first project is a wide "featured" card when that fills the rows.
  if (variant === "modern") {
    const featured = offset === 0 && projects.length % 2 === 1; // the wide card first
    return (
      <ul className="grid gap-6 @2xl:grid-cols-2">
        {projects.map((p, i) => {
          const wide = featured && i === 0;
          const hasLinks = Boolean(p.liveUrl || p.repoUrl);
          return (
            <li
              key={p.id}
              className={cn(
                "group pf-card-border relative flex flex-col overflow-hidden rounded-[1.75rem] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_34px_64px_-34px_var(--pf-accent)]",
                wide && "@2xl:col-span-2 @2xl:flex-row",
              )}
            >
              <ProjectCover
                project={p}
                index={offset + i}
                number={projectNumber(offset + i, language)}
                className={cn(wide && "@2xl:aspect-auto @2xl:min-h-80 @2xl:w-[46%] @2xl:shrink-0")}
              />
              <div className={cn("flex flex-1 flex-col gap-3 p-7", wide && "@2xl:justify-center @2xl:p-11")}>
                <p className={cn("text-xl font-semibold tracking-tight", wide && "@2xl:text-3xl")}>{p.title}</p>
                {p.description && <p className={cn("line-clamp-4 leading-relaxed text-pf-muted", wide && "@2xl:line-clamp-6 @2xl:text-lg")}>{p.description}</p>}
                <Tags tags={p.tags} variant="modern" />
                {hasLinks && (
                  <div className="mt-auto pt-3">
                    <ProjectLinks project={p} t={t} />
                  </div>
                )}
              </div>
              {hasLinks && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-4 grid size-10 translate-y-1 place-items-center rounded-full bg-pf-bg/85 text-pf-fg opacity-0 shadow-lg backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                >
                  <ArrowUpRightIcon className="size-[18px]" />
                </span>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  // Creative: big tiles with a number and an arrow. The first one is large and coloured;
  // the others turn into the accent colour when you point at them.
  return (
    <ul className="grid gap-4 @2xl:grid-cols-2">
      {projects.map((p, i) => {
        const hero = offset === 0 && i === 0; // the coloured tile
        const wide = hero && projects.length % 2 === 1; // and it spans both columns when that fills the rows
        const hasLinks = Boolean(p.liveUrl || p.repoUrl);
        return (
          <li
            key={p.id}
            className={cn(
              "group relative flex flex-col gap-4 overflow-hidden rounded-[2rem] p-7 transition-all duration-500 hover:-translate-y-1 @3xl:p-9",
              // The thin ring keeps the tile visible even when the accent is close to the page colour.
              hero ? "pf-noise bg-pf-accent text-pf-on-accent ring-1 ring-pf-fg/15 ring-inset" : "bg-pf-card hover:bg-pf-accent hover:text-pf-on-accent",
              wide && "@2xl:col-span-2",
            )}
          >
            {hero && (
              <span aria-hidden="true" className="absolute -top-24 -right-16 size-72 rounded-full bg-pf-on-accent/10 transition-transform duration-700 group-hover:scale-125" />
            )}
            <ProjectImage project={p} className="-mx-7 -mt-7 @3xl:-mx-9 @3xl:-mt-9" />
            <div className="relative flex items-start justify-between">
              <span className="font-heading text-5xl leading-none font-bold tabular-nums opacity-25 transition-opacity duration-300 group-hover:opacity-60 @3xl:text-6xl">
                {projectNumber(offset + i, language)}
              </span>
              {hasLinks && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-12 place-items-center rounded-full border transition-all duration-500 group-hover:rotate-45",
                    hero
                      ? "border-pf-on-accent/40 bg-pf-on-accent text-pf-accent"
                      : "border-pf-fg/20 group-hover:border-transparent group-hover:bg-pf-on-accent group-hover:text-pf-accent",
                  )}
                >
                  <ArrowUpRightIcon className="size-5" />
                </span>
              )}
            </div>
            <p className="relative font-heading text-2xl font-semibold tracking-tight @3xl:text-4xl">{p.title}</p>
            {p.description && <p className="relative leading-relaxed opacity-85 @3xl:text-lg">{p.description}</p>}
            {p.tags.length > 0 && <p className="relative text-sm opacity-70">{p.tags.join(" / ")}</p>}
            <div className={cn("relative", hero ? "[&_a]:text-pf-on-accent" : "group-hover:[&_a]:text-pf-on-accent")}>
              <ProjectLinks project={p} t={t} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Contact section: a short line, email + social links, and the contact form. */
function Contact({ data, username, t, variant }: { data: PortfolioContent; username?: string; t: Dictionary["portfolio"]; variant: TemplateId }) {
  const intro = (
    <div className="grid gap-5">
      <p
        className={cn(
          "max-w-xl leading-snug",
          variant === "minimal" ? "font-serif text-[1.65rem] @2xl:text-[2.15rem]" : variant === "creative" ? "font-heading text-2xl font-medium @3xl:text-3xl" : "text-xl @2xl:text-2xl",
        )}
      >
        {t.contactIntro}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {data.profile.email && (
          <a
            href={`mailto:${data.profile.email}`}
            className="inline-flex items-center gap-2 rounded-full border border-pf-fg/15 bg-pf-bg/40 px-5 py-2.5 text-sm font-medium backdrop-blur transition-colors hover:border-pf-fg/35 hover:bg-pf-card"
          >
            <MailIcon className="size-4" /> {data.profile.email}
          </a>
        )}
        <SocialLinks socials={data.socials} />
      </div>
    </div>
  );

  // Minimal: no box, just the words and the form.
  if (variant === "minimal") {
    return (
      <div className="grid gap-10">
        {intro}
        <ContactForm username={username} t={t} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative grid gap-10 overflow-hidden p-6 @2xl:p-10",
        variant === "creative" ? "rounded-[2rem] bg-pf-card" : "pf-card-border rounded-[2rem] [--pf-fill:var(--pf-card)]",
      )}
    >
      {variant === "modern" && <span aria-hidden="true" className="pf-aurora pointer-events-none absolute inset-0 opacity-40" />}
      <div className="relative">{intro}</div>
      <div className="relative">
        <ContactForm username={username} t={t} />
      </div>
    </div>
  );
}

/** Location, email and phone with icons (used in headers / side panels). */
export function ContactDetails({ profile, className }: { profile: PortfolioContent["profile"]; className?: string }) {
  const rows = [
    { Icon: MapPinIcon, value: profile.location, href: undefined },
    { Icon: MailIcon, value: profile.email, href: profile.email ? `mailto:${profile.email}` : undefined },
    { Icon: PhoneIcon, value: profile.phone, href: profile.phone ? `tel:${profile.phone.replace(/\s/g, "")}` : undefined },
  ].filter((r) => r.value);

  if (rows.length === 0) return null;

  return (
    <ul className={cn("grid gap-3 text-sm", className)}>
      {rows.map(({ Icon, value, href }) => (
        <li key={value} className="flex min-w-0 items-center gap-3 text-pf-muted">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-pf-accent/10 text-pf-accent-text">
            <Icon className="size-4" />
          </span>
          {href ? (
            <a href={href} className="truncate hover:text-pf-fg hover:underline">
              {value}
            </a>
          ) : (
            <span className="truncate">{value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Newest blog posts (the "Blog" section). Links only work on the public page. */
function BlogList({
  posts,
  username,
  language,
  allPostsLabel,
  variant,
}: {
  posts: PostSummary[];
  username?: string;
  language: "en" | "bn";
  allPostsLabel: string;
  variant: TemplateId;
}) {
  const date = new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "medium",
    timeZone: APP_TIME_ZONE,
  });
  const titleClass = cn(
    "transition-colors duration-300 group-hover:text-pf-accent-text",
    variant === "minimal" ? "font-serif text-[1.65rem] leading-tight" : variant === "creative" ? "font-heading text-2xl font-semibold tracking-tight" : "text-xl font-semibold tracking-tight",
  );

  return (
    <div className="grid gap-6">
      <ul className="divide-y divide-pf-border border-y border-pf-border">
        {posts.map((post) => {
          const body = (
            <>
              <time className="text-sm tracking-wide text-pf-muted tabular-nums @2xl:pt-1.5" dateTime={post.date}>
                {date.format(new Date(post.date))}
              </time>
              <div className="grid min-w-0 gap-1.5">
                <p className={titleClass}>{post.title}</p>
                {post.excerpt && <p className="line-clamp-2 text-pf-muted">{post.excerpt}</p>}
              </div>
              <ArrowUpRightIcon
                className="hidden size-5 text-pf-muted transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-pf-accent-text @2xl:mt-1.5 @2xl:block"
                aria-hidden="true"
              />
            </>
          );
          const row = "group grid gap-1 py-6 @2xl:grid-cols-[9rem_1fr_auto] @2xl:gap-6";
          return (
            <li key={post.slug}>
              {username ? (
                <Link href={`/u/${username}/blog/${post.slug}`} className={row}>
                  {body}
                </Link>
              ) : (
                <div className={row}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      {username && (
        <Link href={`/u/${username}/blog`} className="inline-flex w-fit items-center gap-1 text-sm font-medium text-pf-accent-text hover:underline hover:underline-offset-4">
          {allPostsLabel} <ArrowRightIcon className="size-4" />
        </Link>
      )}
    </div>
  );
}
