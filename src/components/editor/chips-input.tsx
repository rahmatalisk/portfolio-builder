"use client";

import { useState } from "react";
import { XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

/**
 * A list of short words (skills, project tags).
 * Type and press Enter or comma to add. Backspace in an empty box removes the last one.
 */
export function ChipsInput({
  id,
  value,
  onChange,
  max,
  placeholder,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  max: number;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");

  function add(text: string) {
    // Pasting "React, Node.js, MongoDB" adds three chips at once.
    const words = text
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean);
    const next = [...value];
    for (const word of words) {
      const duplicate = next.some((v) => v.toLowerCase() === word.toLowerCase());
      if (!duplicate && next.length < max) next.push(word.slice(0, 40));
    }
    onChange(next);
    setDraft("");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if ((event.key === "Enter" || event.key === ",") && draft.trim()) {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="grid gap-3">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((chip) => (
            <li key={chip} className="inline-flex items-center gap-1 rounded-full bg-secondary py-1 pr-1 pl-3 text-sm">
              {chip}
              <button
                type="button"
                onClick={() => onChange(value.filter((v) => v !== chip))}
                aria-label={`Remove ${chip}`}
                className="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-foreground"
              >
                <XIcon className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => draft.trim() && add(draft)}
        placeholder={value.length >= max ? `Limit of ${max} reached` : placeholder}
        disabled={value.length >= max}
        className="h-10 bg-card"
      />
    </div>
  );
}
