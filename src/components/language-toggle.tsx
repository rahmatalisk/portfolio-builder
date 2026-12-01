"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLanguage } from "@/actions/language";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** EN | বাংলা switch. Saves a cookie, then re-renders the page in the new language. */
export function LanguageToggle({ lang, className }: { lang: Lang; className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: Lang) {
    if (next === lang) return;
    startTransition(async () => {
      await setLanguage(next);
      router.refresh();
    });
  }

  return (
    <div
      role="radiogroup"
      aria-label="Language / ভাষা"
      className={cn("inline-flex rounded-lg border bg-card p-0.5 text-sm", pending && "opacity-60", className)}
    >
      {(
        [
          { id: "en", label: "EN" },
          { id: "bn", label: "বাংলা" },
        ] as const
      ).map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={lang === option.id}
          lang={option.id}
          onClick={() => choose(option.id)}
          className={cn(
            "min-w-10 rounded-md px-2.5 py-1 text-muted-foreground hover:text-foreground",
            lang === option.id && "bg-secondary font-medium text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
