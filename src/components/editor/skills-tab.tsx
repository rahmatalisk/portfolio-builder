"use client";

import { PlusIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { LIMITS } from "@/lib/portfolio-config";
import { ChipsInput } from "./chips-input";
import { EditorCard } from "./editor-card";

// One click to add common skills.
const SUGGESTIONS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "Java",
  "C++",
  "MongoDB",
  "SQL",
  "Tailwind CSS",
  "Git",
  "Figma",
  "Communication",
];

export function SkillsTab({ skills, onChange }: { skills: string[]; onChange: (skills: string[]) => void }) {
  const suggestions = SUGGESTIONS.filter((s) => !skills.some((k) => k.toLowerCase() === s.toLowerCase()));

  return (
    <EditorCard title="Skills" description={`Up to ${LIMITS.skills}. Put your strongest skills first.`}>
      <div className="grid gap-2">
        <Label htmlFor="skills-input">Add a skill</Label>
        <ChipsInput
          id="skills-input"
          value={skills}
          onChange={onChange}
          max={LIMITS.skills}
          placeholder="Type a skill and press Enter"
        />
      </div>

      {suggestions.length > 0 && skills.length < LIMITS.skills && (
        <div className="grid gap-2">
          <p className="text-sm text-muted-foreground">Suggestions</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChange([...skills, s])}
                className="inline-flex items-center gap-1 rounded-full border border-dashed px-3 py-1 text-sm text-muted-foreground hover:border-solid hover:text-foreground"
              >
                <PlusIcon className="size-3.5" /> {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </EditorCard>
  );
}
