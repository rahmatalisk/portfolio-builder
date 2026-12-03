"use client";

/**
 * The portfolio editor.
 *
 * How it works:
 *  1. The server page passes the saved portfolio in as `initial`.
 *  2. Every change updates `data` in React state, so the preview
 *     on the right updates instantly.
 *  3. "Save" checks `data` with Zod and sends it to the savePortfolio
 *     Server Action, which checks it AGAIN and writes it to MongoDB.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AwardIcon,
  BriefcaseBusinessIcon,
  ExternalLinkIcon,
  EyeIcon,
  FileDownIcon,
  FolderKanbanIcon,
  GraduationCapIcon,
  LayoutListIcon,
  PaletteIcon,
  PencilIcon,
  SparklesIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { savePortfolio, setPublished } from "@/actions/portfolio";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCompleteness } from "@/lib/completeness";
import { fieldErrors, portfolioContentSchema, type PortfolioContent } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { PostSummary, Testimonial } from "@/components/templates/shared";
import { AiProvider } from "./ai-assist";
import { DesignTab } from "./design-tab";
import { CertificatesTab, EducationTab, ExperienceTab, ProjectsTab } from "./list-tabs";
import { PreviewPane } from "./preview-pane";
import { ProfileTab } from "./profile-tab";
import { SectionsTab } from "./sections-tab";
import { SkillsTab } from "./skills-tab";

const TABS: readonly { id: string; label: string; Icon: LucideIcon }[] = [
  { id: "profile", label: "Profile", Icon: UserRoundIcon },
  { id: "skills", label: "Skills", Icon: SparklesIcon },
  { id: "experience", label: "Experience", Icon: BriefcaseBusinessIcon },
  { id: "projects", label: "Projects", Icon: FolderKanbanIcon },
  { id: "education", label: "Education", Icon: GraduationCapIcon },
  { id: "certificates", label: "Certificates", Icon: AwardIcon },
  { id: "sections", label: "Sections", Icon: LayoutListIcon },
  { id: "design", label: "Design", Icon: PaletteIcon },
] as const;
type TabId = "profile" | "skills" | "experience" | "projects" | "education" | "certificates" | "sections" | "design";

/** Which tab holds the field with this error key (e.g. "projects.2.title" → "projects"). */
function tabForError(key: string): TabId {
  const first = key.split(".")[0];
  if (first === "profile" || first === "socials") return "profile";
  if (["template", "theme", "accentColor"].includes(first)) return "design";
  return (TABS.find((t) => t.id === first)?.id ?? "profile") as TabId;
}

export function PortfolioEditor({
  initial,
  username,
  initialStatus,
  initialTab,
  aiRemaining,
  testimonials,
  posts,
}: {
  initial: PortfolioContent;
  username: string;
  initialStatus: "draft" | "published";
  initialTab?: string; // from ?tab=projects (links in the overview tips)
  aiRemaining: number;
  testimonials: Testimonial[]; // approved ones, for the preview
  posts: PostSummary[]; // newest published posts, for the preview
}) {
  const [data, setData] = useState(initial);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial));
  const [status, setStatus] = useState(initialStatus);
  const [triedToSave, setTriedToSave] = useState(false);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<TabId>(() => (TABS.find((t) => t.id === initialTab)?.id as TabId | undefined) ?? "profile");
  const [saving, setSaving] = useState(false);
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");

  // "Dirty" = there are changes that are not saved yet.
  const dirty = useMemo(() => JSON.stringify(data) !== savedJson, [data, savedJson]);

  // After the first failed save, errors are re-checked on every change,
  // so a red field turns normal as soon as it is fixed.
  const errors = useMemo(() => {
    if (!triedToSave) return serverErrors;
    const result = portfolioContentSchema.safeParse(data);
    return { ...serverErrors, ...(result.success ? {} : fieldErrors(result.error)) };
  }, [triedToSave, serverErrors, data]);

  // Completeness score, recalculated live as you type.
  const { score } = useMemo(() => getCompleteness(data, status), [data, status]);

  // Facts the AI helper may use (it must not invent anything else).
  const aiContext = useMemo(
    () => ({
      name: data.profile.name,
      headline: data.profile.headline,
      skills: data.skills,
      projects: data.projects.map((p) => p.title).filter(Boolean),
      roles: data.experience.map((e) => `${e.role} at ${e.company}`),
    }),
    [data.profile.name, data.profile.headline, data.skills, data.projects, data.experience],
  );

  /* ---------- helpers to change one part of the data ---------- */
  function set<K extends keyof PortfolioContent>(key: K, value: PortfolioContent[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }
  function setProfile(field: keyof PortfolioContent["profile"], value: string) {
    setData((d) => ({ ...d, profile: { ...d.profile, [field]: value } }));
  }
  function setSocial(field: keyof PortfolioContent["socials"], value: string) {
    setData((d) => ({ ...d, socials: { ...d.socials, [field]: value } }));
  }

  /* ---------- save ---------- */
  const save = useCallback(async () => {
    const parsed = portfolioContentSchema.safeParse(data);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      const count = Object.keys(errs).length;
      setTriedToSave(true); // from now on, show errors live
      setTab(tabForError(Object.keys(errs)[0])); // jump to the first problem
      setMobilePane("edit");
      toast.error(`Fix ${count === 1 ? "1 field" : `${count} fields`} marked in red first.`);
      return false;
    }

    setSaving(true);
    const result = await savePortfolio(parsed.data);
    setSaving(false);

    if (!result.ok) {
      setServerErrors(result.errors ?? {});
      toast.error(result.message);
      return false;
    }

    setTriedToSave(false);
    setServerErrors({});
    setData(parsed.data); // trimmed values
    setSavedJson(JSON.stringify(parsed.data));
    toast.success("Changes saved.");
    return true;
  }, [data]);

  /* ---------- publish / unpublish ---------- */
  async function togglePublished() {
    const publish = status === "draft";
    if (publish && dirty && !(await save())) return; // save first so visitors see the latest
    const result = await setPublished(publish);
    if (!result.ok) return toast.error(result.message);
    setStatus(publish ? "published" : "draft");
    toast.success(publish ? "Published. Your portfolio is live." : "Unpublished. Only you can see it now.");
  }

  /* ---------- keyboard shortcut + leave warning ---------- */
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault(); // stop the browser's "Save page" dialog
        if (dirty && !saving) void save();
      }
    }
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (dirty) event.preventDefault(); // browser asks "Leave site?"
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [dirty, saving, save]);

  /** Count errors per tab, to show a red dot on the tab. */
  const errorTabs = new Set(Object.keys(errors).map(tabForError));

  return (
    <AiProvider context={aiContext} initialRemaining={aiRemaining}>
    <div className="grid grid-cols-1 gap-5 sm:gap-6">
      {/* ---------- Title ---------- */}
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="font-heading text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl">Editor</h1>
          <Badge variant={status === "published" ? "default" : "secondary"} className="h-6 px-2.5">
            {status === "published" ? "Published" : "Draft"}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            href={`/u/${username}`}
            target="_blank"
            className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border bg-card px-3 text-muted-foreground shadow-xs transition-colors hover:text-foreground"
          >
            <span className="truncate">/u/{username}</span> <ExternalLinkIcon className="size-3.5 shrink-0" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-card px-3 text-muted-foreground shadow-xs transition-colors hover:text-foreground"
            title="Completeness score – tips on the Overview page"
          >
            <SparklesIcon className="size-3.5 text-primary" /> {score}% complete
          </Link>
        </div>
      </div>

      {/* ---------- Actions: stays in view while you scroll, so Save is always one tap away ---------- */}
      <div className="sticky top-14 z-20 -mx-4 border-y bg-background/80 px-4 py-2.5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:top-0 lg:-mx-12 lg:px-12">
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
            <span className={cn("size-2 shrink-0 rounded-full", dirty ? "bg-amber-500 shadow-[0_0_0_3px_rgb(245_158_11/0.2)]" : "bg-primary")} aria-hidden="true" />
            <span className="truncate max-[359px]:sr-only">
              <span className="sm:hidden">{dirty ? "Unsaved" : "Saved"}</span>
              <span className="max-sm:hidden">{dirty ? "Unsaved changes" : "All changes saved"}</span>
            </span>
          </span>

          <div className="flex shrink-0 items-center gap-2">
            {/* Resume PDF of the SAVED portfolio */}
            <a
              href={`/api/resume/${username}`}
              className={cn(buttonVariants({ variant: "ghost" }), "h-10 px-3")}
              title={dirty ? "Save first: the PDF uses your saved portfolio" : "Download your resume as PDF"}
            >
              <FileDownIcon /> <span className="max-sm:sr-only">PDF</span>
            </a>
            <Button variant="outline" className="h-10 px-4" onClick={togglePublished} disabled={saving}>
              {status === "published" ? "Unpublish" : "Publish"}
            </Button>
            <Button className="h-10 px-5" onClick={save} disabled={!dirty || saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </div>

      {/* ---------- Phone / tablet: switch between editing and preview ---------- */}
      <div className="grid grid-cols-2 rounded-xl border bg-card p-1 shadow-xs xl:hidden">
        {(
          [
            { id: "edit", label: "Edit", Icon: PencilIcon },
            { id: "preview", label: "Preview", Icon: EyeIcon },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobilePane(id)}
            aria-pressed={mobilePane === id}
            className={cn(
              "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors",
              mobilePane === id && "bg-primary text-primary-foreground shadow-sm",
            )}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* ---------- Left: the forms ---------- */}
        <div className={cn("min-w-0", mobilePane === "preview" && "hidden xl:block")}>
          <Tabs value={tab} onValueChange={(value) => setTab(value as TabId)} className="gap-5">
            {/* Pills that scroll sideways on a phone (the strip bleeds to the screen edges). */}
            <TabsList className="-mx-4 h-auto w-auto justify-start gap-1.5 overflow-x-auto bg-transparent p-0 px-4 pb-1 [scrollbar-width:none] group-data-horizontal/tabs:h-auto sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
              {TABS.map(({ id, label, Icon }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className="h-auto flex-none gap-2 rounded-full border-border bg-card px-3.5 py-2 text-sm shadow-xs data-active:border-primary data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm dark:data-active:border-primary dark:data-active:bg-primary dark:data-active:text-primary-foreground"
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                  {errorTabs.has(id as TabId) && <span className="size-1.5 rounded-full bg-destructive" aria-label="has errors" />}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="profile">
              <ProfileTab profile={data.profile} socials={data.socials} errors={errors} setProfile={setProfile} setSocial={setSocial} />
            </TabsContent>
            <TabsContent value="skills">
              <SkillsTab skills={data.skills} onChange={(v) => set("skills", v)} />
            </TabsContent>
            <TabsContent value="experience">
              <ExperienceTab items={data.experience} onChange={(v) => set("experience", v)} errors={errors} />
            </TabsContent>
            <TabsContent value="projects">
              <ProjectsTab
                items={data.projects}
                onChange={(v) => set("projects", v)}
                errors={errors}
                githubLink={data.socials.github}
              />
            </TabsContent>
            <TabsContent value="education">
              <EducationTab items={data.education} onChange={(v) => set("education", v)} errors={errors} />
            </TabsContent>
            <TabsContent value="certificates">
              <CertificatesTab items={data.certificates} onChange={(v) => set("certificates", v)} errors={errors} />
            </TabsContent>
            <TabsContent value="sections">
              <SectionsTab sections={data.sections} onChange={(v) => set("sections", v)} />
            </TabsContent>
            <TabsContent value="design">
              <DesignTab
                template={data.template}
                theme={data.theme}
                accentColor={data.accentColor}
                onTemplate={(v) => set("template", v)}
                onTheme={(v) => set("theme", v)}
                onAccent={(v) => set("accentColor", v)}
                language={data.language}
                onLanguage={(v) => set("language", v)}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* ---------- Right: live preview (sticks while you scroll) ---------- */}
        <div
          className={cn(
            "h-[calc(100dvh-14rem)] min-h-[26rem] min-w-0 xl:sticky xl:top-20 xl:h-[calc(100dvh-7rem)]",
            mobilePane === "edit" && "hidden xl:block",
          )}
        >
          <PreviewPane data={data} testimonials={testimonials} posts={posts} />
        </div>
      </div>
    </div>
    </AiProvider>
  );
}
