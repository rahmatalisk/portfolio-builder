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
import { ExternalLinkIcon, EyeIcon, FileDownIcon, PencilIcon } from "lucide-react";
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

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "certificates", label: "Certificates" },
  { id: "sections", label: "Sections" },
  { id: "design", label: "Design" },
] as const;
type TabId = (typeof TABS)[number]["id"];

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
  const [tab, setTab] = useState<TabId>(() => TABS.find((t) => t.id === initialTab)?.id ?? "profile");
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
    <div className="grid gap-6">
      {/* ---------- Top bar ---------- */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">Editor</h1>
            <Badge variant={status === "published" ? "default" : "secondary"}>
              {status === "published" ? "Published" : "Draft"}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <Link href={`/u/${username}`} target="_blank" className="inline-flex items-center gap-1.5 hover:text-foreground">
              /u/{username} <ExternalLinkIcon className="size-3.5" />
            </Link>
            <Link href="/dashboard" className="hover:text-foreground" title="Completeness score – tips on the Overview page">
              {score}% complete
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden text-sm text-muted-foreground sm:inline" aria-live="polite">
            {dirty ? "Unsaved changes" : "All changes saved"}
          </span>
          {/* Resume PDF of the SAVED portfolio */}
          <a
            href={`/api/resume/${username}`}
            className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3")}
            title={dirty ? "Save first: the PDF uses your saved portfolio" : "Download your resume as PDF"}
          >
            <FileDownIcon /> PDF
          </a>
          <Button variant="outline" className="h-9 px-4" onClick={togglePublished} disabled={saving}>
            {status === "published" ? "Unpublish" : "Publish"}
          </Button>
          <Button className="h-9 px-4" onClick={save} disabled={!dirty || saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      {/* ---------- Phone / tablet: switch between editing and preview ---------- */}
      <div className="grid grid-cols-2 rounded-lg border bg-card p-1 xl:hidden">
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
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-md py-1.5 text-sm text-muted-foreground",
              mobilePane === id && "bg-primary text-primary-foreground",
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
            {/* Tabs wrap onto a second row on small screens instead of scrolling. */}
            <TabsList variant="line" className="w-full flex-wrap justify-start gap-y-3 border-b pb-2 group-data-horizontal/tabs:h-auto">
              {TABS.map((t) => (
                <TabsTrigger key={t.id} value={t.id} className="flex-none px-2.5">
                  {t.label}
                  {errorTabs.has(t.id) && <span className="size-1.5 rounded-full bg-destructive" aria-label="has errors" />}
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
            "h-[calc(100dvh-8rem)] min-w-0 xl:sticky xl:top-6 xl:h-[calc(100dvh-3rem)]",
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
