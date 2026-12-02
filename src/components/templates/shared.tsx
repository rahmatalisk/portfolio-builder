/**
 * Building blocks shared by the three templates.
 *
 * All colours use the `pf-*` classes (portfolio colours), never the app's
 * own colours. Layouts use container queries (`@3xl:`) instead of screen
 * sizes (`md:`), so the template looks right both on the full public page
 * AND inside the narrow live preview of the editor.
 */
import Image from "next/image";
import { ArrowRightIcon, ArrowUpRightIcon, AwardIcon, GlobeIcon, MailIcon, MapPinIcon, PhoneIcon, QuoteIcon } from "lucide-react";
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
        <Image src={src} alt={name} fill sizes="160px" className="object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center font-heading text-[38cqw] font-semibold">
          {initials || "?"}
        </span>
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
              "flex size-9 items-center justify-center rounded-full transition-all duration-200 hover:-translate-y-0.5",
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
function ProjectLinks({ project, t }: { project: ProjectItem; t: Dictionary["portfolio"] }) {
  if (!project.liveUrl && !project.repoUrl) return null;
  return (
    <div className="flex flex-wrap gap-4 text-sm font-medium">
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          data-project-id={project.id}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-pf-accent-text hover:underline"
        >
          {t.liveSite} <ArrowUpRightIcon className="size-4" />
        </a>
      )}
      {project.repoUrl && (
        <a
          href={project.repoUrl}
          data-project-id={project.id}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-pf-muted hover:text-pf-fg hover:underline"
        >
          <GitHubIcon className="size-4" /> {t.code}
        </a>
      )}
    </div>
  );
}

function Tags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag} className="rounded-md bg-pf-card px-2 py-0.5 text-xs text-pf-muted">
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
      return <BlogList posts={posts.slice(0, 3)} username={username} language={data.language} allPostsLabel={t.allPosts} />;

    case "about":
      return (
        <Paragraphs
          text={data.profile.bio}
          className={variant === "creative" ? "text-lg @3xl:text-xl" : "text-[17px] leading-8 text-pf-fg/85"}
        />
      );

    case "skills":
      return variant === "creative" ? (
        <p className="font-heading text-2xl leading-snug font-medium @3xl:text-3xl">{data.skills.join("  /  ")}</p>
      ) : (
        <ul className="flex flex-wrap gap-2.5">
          {data.skills.map((skill) => (
            <li
              key={skill}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                variant === "modern"
                  ? "border border-pf-accent/20 bg-pf-accent/10 text-pf-accent-text hover:bg-pf-accent/18"
                  : "border border-pf-border hover:border-pf-fg/40 hover:bg-pf-card",
              )}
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
      return <Projects projects={data.projects} variant={variant} t={t} />;

    case "certificates":
      return (
        <ul className="grid gap-3 @2xl:grid-cols-2">
          {data.certificates.map((c) => (
            <li
              key={c.id}
              className={cn(
                "flex gap-4 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5",
                variant === "creative" ? "bg-pf-card" : "border border-pf-border hover:border-pf-accent/40",
              )}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-pf-accent/12 text-pf-accent-text">
                <AwardIcon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-pf-muted">{[c.issuer, c.year].filter(Boolean).join(", ")}</p>
                {c.url && (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-pf-accent-text hover:underline">
                    {t.viewCertificate} <ArrowUpRightIcon className="size-4" />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      );

    case "testimonials":
      return (
        <div className="grid gap-4 @2xl:grid-cols-2">
          {testimonials.map((item) => (
            <figure key={item.id} className="relative grid content-start gap-4 rounded-2xl bg-pf-card p-6">
              <QuoteIcon className="size-7 text-pf-accent-text/50" aria-hidden="true" />
              <blockquote className="leading-relaxed">{item.message}</blockquote>
              <figcaption className="flex items-center gap-3 text-sm">
                <PortfolioAvatar src="" name={item.name} className="size-9 rounded-full text-xs" />
                <span>
                  <span className="block font-semibold">{item.name}</span>
                  {item.role && <span className="block text-pf-muted">{item.role}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      );

    case "contact":
      return <Contact data={data} username={username} t={t} />;
  }
}

type TimelineItem = { id: string; title: string; subtitle: string; period: string; description: string };

function Timeline({ items, variant }: { items: TimelineItem[]; variant: TemplateId }) {
  // Modern: a line with dots, and the dates as small pills.
  if (variant === "modern") {
    return (
      <ol className="grid gap-9 border-l-2 border-pf-border pl-7">
        {items.map((item) => (
          <li key={item.id} className="relative grid gap-1.5">
            <span className="absolute top-2 -left-9 size-3.5 rounded-full border-[3px] border-pf-bg bg-pf-accent ring-4 ring-pf-accent/15" />
            {item.period && (
              <p className="w-fit rounded-full bg-pf-accent/10 px-2.5 py-0.5 text-xs font-medium text-pf-accent-text">{item.period}</p>
            )}
            <p className="text-lg font-semibold">{item.title}</p>
            <p className="text-pf-muted">{item.subtitle}</p>
            {item.description && <Paragraphs text={item.description} className="mt-2 text-[15px] text-pf-fg/80" />}
          </li>
        ))}
      </ol>
    );
  }

  // Minimal: like a resume, the date on the right of the title.
  if (variant === "minimal") {
    return (
      <ol className="grid gap-9">
        {items.map((item) => (
          <li key={item.id} className="grid gap-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5">
              <p className="text-lg font-semibold">{item.title}</p>
              <p className="text-sm text-pf-muted tabular-nums">{item.period}</p>
            </div>
            <p className="text-pf-muted">{item.subtitle}</p>
            {item.description && <Paragraphs text={item.description} className="mt-2 text-[15px] text-pf-fg/80" />}
          </li>
        ))}
      </ol>
    );
  }

  // Creative: dates in their own column.
  return (
    <ol className="grid gap-8">
      {items.map((item) => (
        <li key={item.id} className="grid gap-1 @2xl:grid-cols-[9rem_1fr] @2xl:gap-6">
          <p className="text-sm text-pf-muted @2xl:pt-1">{item.period}</p>
          <div className="grid gap-1">
            <p className="text-lg font-semibold">{item.title}</p>
            <p className="text-pf-muted">{item.subtitle}</p>
            {item.description && <Paragraphs text={item.description} className="mt-2 text-[15px]" />}
          </div>
        </li>
      ))}
    </ol>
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
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}

/** Without a picture, a project gets a coloured cover with its initials. */
function ProjectCover({ project, index, className }: { project: ProjectItem; index: number; className?: string }) {
  if (project.imageUrl) return <ProjectImage project={project} className={className} />;

  const initials = project.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]!.toUpperCase())
    .join("");

  return (
    <div
      className={cn("pf-cover relative flex aspect-video items-center justify-center overflow-hidden", className)}
      style={{ "--angle": `${(135 + index * 55) % 360}deg` } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="absolute -top-10 -right-10 size-40 rounded-full bg-pf-on-accent/10" />
      <span className="absolute -bottom-14 -left-8 size-36 rounded-full bg-pf-on-accent/8" />
      <span className="relative font-heading text-5xl font-bold text-pf-on-accent/90 transition-transform duration-500 group-hover:scale-110">
        {initials || "·"}
      </span>
    </div>
  );
}

function Projects({ projects, variant, t }: { projects: ProjectItem[]; variant: TemplateId; t: Dictionary["portfolio"] }) {
  // Minimal: a simple, airy list.
  if (variant === "minimal") {
    return (
      <ul className="grid gap-12">
        {projects.map((p) => (
          <li key={p.id} className="group grid gap-3">
            <ProjectImage project={p} className="rounded-2xl" />
            <p className="text-xl font-semibold tracking-tight">{p.title}</p>
            {p.description && <Paragraphs text={p.description} className="text-pf-fg/80" />}
            <Tags tags={p.tags} />
            <ProjectLinks project={p} t={t} />
          </li>
        ))}
      </ul>
    );
  }

  // Modern: cards with a cover, two columns.
  if (variant === "modern") {
    return (
      <ul className="grid gap-6 @2xl:grid-cols-2">
        {projects.map((p, i) => (
          <li
            key={p.id}
            className="group flex flex-col overflow-hidden rounded-3xl border border-pf-border bg-pf-bg transition-all duration-300 hover:-translate-y-1 hover:border-pf-accent/40 hover:shadow-[0_24px_48px_-28px_var(--pf-accent)]"
          >
            <ProjectCover project={p} index={i} />
            <div className="flex flex-1 flex-col gap-3 p-6">
              <p className="text-xl font-semibold tracking-tight">{p.title}</p>
              {p.description && <p className="line-clamp-4 leading-relaxed text-pf-muted">{p.description}</p>}
              <Tags tags={p.tags} />
              {(p.liveUrl || p.repoUrl) && (
                <div className="mt-auto pt-2">
                  <ProjectLinks project={p} t={t} />
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    );
  }

  // Creative: tiles; the first project is big and coloured.
  return (
    <ul className="grid gap-4 @2xl:grid-cols-2">
      {projects.map((p, i) => (
        <li
          key={p.id}
          className={cn(
            "group flex flex-col gap-4 overflow-hidden rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-1",
            i === 0 ? "bg-pf-accent text-pf-on-accent @2xl:col-span-2" : "bg-pf-card",
          )}
        >
          <ProjectImage project={p} className="-mx-7 -mt-7" />
          <p className="font-heading text-2xl font-semibold @3xl:text-3xl">{p.title}</p>
          {p.description && <p className="leading-relaxed opacity-85">{p.description}</p>}
          {p.tags.length > 0 && <p className="text-sm opacity-70">{p.tags.join(" / ")}</p>}
          <div className={cn(i === 0 && "[&_a]:text-pf-on-accent")}>
            <ProjectLinks project={p} t={t} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Contact section: a short line, email + social links, and the contact form. */
function Contact({ data, username, t }: { data: PortfolioContent; username?: string; t: Dictionary["portfolio"] }) {
  return (
    <div className="grid gap-8">
      <div className="grid gap-4">
        <p className="max-w-lg text-lg leading-relaxed">{t.contactIntro}</p>
        <div className="flex flex-wrap items-center gap-3">
          {data.profile.email && (
            <a
              href={`mailto:${data.profile.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-pf-border px-4 py-2 text-sm font-medium hover:bg-pf-card"
            >
              <MailIcon className="size-4" /> {data.profile.email}
            </a>
          )}
          <SocialLinks socials={data.socials} />
        </div>
      </div>
      <ContactForm username={username} t={t} />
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
    <ul className={cn("grid gap-2.5 text-sm", className)}>
      {rows.map(({ Icon, value, href }) => (
        <li key={value} className="flex min-w-0 items-center gap-2.5 text-pf-muted">
          <Icon className="size-4 shrink-0" />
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
}: {
  posts: PostSummary[];
  username?: string;
  language: "en" | "bn";
  allPostsLabel: string;
}) {
  const date = new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "medium",
    timeZone: APP_TIME_ZONE,
  });

  return (
    <div className="grid gap-6">
      <ul className="grid gap-6">
        {posts.map((post) => (
          <li key={post.slug} className="grid gap-1">
            <time className="text-sm text-pf-muted" dateTime={post.date}>
              {date.format(new Date(post.date))}
            </time>
            {username ? (
              <Link href={`/u/${username}/blog/${post.slug}`} className="text-lg font-semibold hover:text-pf-accent-text hover:underline">
                {post.title}
              </Link>
            ) : (
              <p className="text-lg font-semibold">{post.title}</p>
            )}
            {post.excerpt && <p className="line-clamp-2 text-pf-muted">{post.excerpt}</p>}
          </li>
        ))}
      </ul>
      {username && (
        <Link href={`/u/${username}/blog`} className="inline-flex w-fit items-center gap-1 text-sm font-medium text-pf-accent-text hover:underline">
          {allPostsLabel} <ArrowRightIcon className="size-4" />
        </Link>
      )}
    </div>
  );
}