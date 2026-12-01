"use client";

/**
 * The four list tabs. Each one is the shared <ListEditor> plus a config
 * that says which fields an item has.
 */
import { LIMITS } from "@/lib/portfolio-config";
import type { CertificateItem, EducationItem, ExperienceItem, ProjectItem } from "@/lib/validations";
import { AiButton } from "./ai-assist";
import { EditorCard } from "./editor-card";
import { GithubImport } from "./github-import";
import { ListEditor, type FieldConfig } from "./list-editor";

type TabProps<T> = {
  items: T[];
  onChange: (items: T[]) => void;
  errors: Record<string, string>;
};

/** A random id for a new item (used as a React key and for analytics later). */
const newId = () => crypto.randomUUID();

const EXPERIENCE_FIELDS: FieldConfig[] = [
  { key: "role", label: "Role", placeholder: "Frontend intern", half: true },
  { key: "company", label: "Company or organisation", placeholder: "USA Computer Club", half: true },
  { key: "start", label: "Start", placeholder: "Jun 2024", half: true },
  { key: "end", label: "End", placeholder: "Present", half: true },
  { key: "description", label: "What you did", type: "textarea", maxLength: 1000, placeholder: "Built the booking page in React. Cut load time by 40%." },
];

export function ExperienceTab({ items, onChange, errors }: TabProps<ExperienceItem>) {
  return (
    <EditorCard title="Experience" description="Jobs, internships, freelance work, club roles. Newest first.">
      <ListEditor
        name="experience"
        items={items}
        onChange={onChange}
        errors={errors}
        fields={EXPERIENCE_FIELDS}
        max={LIMITS.experience}
        addLabel="Add experience"
        emptyText="No experience yet. Club roles and volunteering count too."
        itemTitle={(e) => [e.role, e.company].filter(Boolean).join(" at ")}
        createItem={() => ({ id: newId(), role: "", company: "", start: "", end: "", description: "" })}
      />
    </EditorCard>
  );
}

const EDUCATION_FIELDS: FieldConfig[] = [
  { key: "degree", label: "Degree", placeholder: "BSc in Computer Science and Engineering", half: true },
  { key: "school", label: "School or university", placeholder: "University of South Asia", half: true },
  { key: "start", label: "Start", placeholder: "2022", half: true },
  { key: "end", label: "End", placeholder: "2026 (expected)", half: true },
  { key: "description", label: "Details", type: "textarea", maxLength: 600, placeholder: "CGPA 3.75. Final-year project: Portfolio Builder." },
];

export function EducationTab({ items, onChange, errors }: TabProps<EducationItem>) {
  return (
    <EditorCard title="Education" description="Degrees, diplomas, HSC / SSC.">
      <ListEditor
        name="education"
        items={items}
        onChange={onChange}
        errors={errors}
        fields={EDUCATION_FIELDS}
        max={LIMITS.education}
        addLabel="Add education"
        emptyText="Add your current degree first."
        itemTitle={(e) => [e.degree, e.school].filter(Boolean).join(", ")}
        createItem={() => ({ id: newId(), school: "", degree: "", start: "", end: "", description: "" })}
      />
    </EditorCard>
  );
}

const PROJECT_FIELDS: FieldConfig[] = [
  { key: "title", label: "Project name", placeholder: "Bus Tracker Dhaka" },
  { key: "imageUrl", label: "Screenshot", type: "image" },
  { key: "description", label: "Description", type: "textarea", maxLength: 1000, placeholder: "What it does, who it helps, and what you built yourself." },
  { key: "tags", label: "Technologies", type: "tags", placeholder: "React, Node.js… press Enter after each" },
  { key: "liveUrl", label: "Live link", type: "url", placeholder: "https://…", half: true },
  { key: "repoUrl", label: "Code link", type: "url", placeholder: "https://github.com/…", half: true },
];

export function ProjectsTab({ items, onChange, errors, githubLink }: TabProps<ProjectItem> & { githubLink: string }) {
  return (
    <EditorCard
      title="Projects"
      description="Your best work first. A screenshot makes a project stand out."
      action={
        <GithubImport
          githubLink={githubLink}
          existingRepoUrls={items.map((p) => p.repoUrl).filter(Boolean)}
          slotsLeft={LIMITS.projects - items.length}
          onImport={(imported) => onChange([...items, ...imported])}
        />
      }
    >
      <ListEditor
        name="projects"
        items={items}
        onChange={onChange}
        errors={errors}
        fields={PROJECT_FIELDS}
        max={LIMITS.projects}
        addLabel="Add project"
        emptyText="No projects yet. Import them from GitHub, or add course and hackathon projects by hand."
        itemTitle={(p) => p.title}
        createItem={() => ({ id: newId(), title: "", description: "", imageUrl: "", tags: [], liveUrl: "", repoUrl: "" })}
        // AI helper next to the "Description" label
        fieldAction={(key, project, setValue) =>
          key === "description" && (
            <AiButton
              field="project"
              text={project.description}
              projectTitle={project.title}
              projectTags={project.tags}
              onUse={setValue}
            />
          )
        }
      />
    </EditorCard>
  );
}

const CERTIFICATE_FIELDS: FieldConfig[] = [
  { key: "title", label: "Certificate", placeholder: "Responsive Web Design" },
  { key: "issuer", label: "Issued by", placeholder: "freeCodeCamp", half: true },
  { key: "year", label: "Year", placeholder: "2025", half: true },
  { key: "url", label: "Link to certificate", type: "url", placeholder: "https://…" },
];

export function CertificatesTab({ items, onChange, errors }: TabProps<CertificateItem>) {
  return (
    <EditorCard title="Certificates" description="Online courses, contests, awards.">
      <ListEditor
        name="certificates"
        items={items}
        onChange={onChange}
        errors={errors}
        fields={CERTIFICATE_FIELDS}
        max={LIMITS.certificates}
        addLabel="Add certificate"
        emptyText="No certificates yet."
        itemTitle={(c) => c.title}
        createItem={() => ({ id: newId(), title: "", issuer: "", year: "", url: "" })}
      />
    </EditorCard>
  );
}
