"use client";

/**
 * "Write / Improve with AI" button + dialog.
 *
 * <AiProvider> (in the editor) shares two things with every AI button:
 *  - facts about the user (name, skills, projects…) so the AI has context
 *  - how many AI requests are left today (updated after each request)
 */
import { createContext, useContext, useState, useTransition } from "react";
import { Loader2Icon, SparklesIcon } from "lucide-react";
import { toast } from "sonner";
import { writeWithAi, type AiInput } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type AiState = {
  context: AiInput["context"];
  remaining: number;
  setRemaining: (n: number) => void;
};

const AiContext = createContext<AiState | null>(null);

export function AiProvider({
  context,
  initialRemaining,
  children,
}: {
  context: AiInput["context"];
  initialRemaining: number;
  children: React.ReactNode;
}) {
  const [remaining, setRemaining] = useState(initialRemaining);
  return <AiContext.Provider value={{ context, remaining, setRemaining }}>{children}</AiContext.Provider>;
}

export function AiButton({
  field,
  text,
  onUse,
  projectTitle,
  projectTags,
}: {
  field: "bio" | "project";
  text: string;
  onUse: (text: string) => void;
  projectTitle?: string;
  projectTags?: string[];
}) {
  const ai = useContext(AiContext);
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [result, setResult] = useState("");
  const [pending, startTransition] = useTransition();

  if (!ai) return null;
  const { context, remaining, setRemaining } = ai;
  const improving = text.trim() !== "";
  const what = field === "bio" ? "bio" : "project description";

  function generate() {
    startTransition(async () => {
      const response = await writeWithAi({
        field,
        language,
        text,
        context: { ...context, projectTitle, projectTags },
      });
      if (response.remaining !== undefined) setRemaining(response.remaining);
      if (!response.ok) {
        toast.error(response.message);
        return;
      }
      setResult(response.text);
    });
  }

  function applyText() {
    onUse(result);
    setOpen(false);
    setResult("");
  }

  return (
    <>
      <Button type="button" variant="ghost" size="sm" className="h-7 text-primary" onClick={() => setOpen(true)}>
        <SparklesIcon /> {improving ? "Improve with AI" : "Write with AI"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{improving ? `Improve your ${what}` : `Write your ${what}`}</DialogTitle>
            <DialogDescription>
              Google Gemini {improving ? "polishes your text" : "drafts it from your profile"}. Check it before you use
              it. {remaining} of 20 requests left today.
            </DialogDescription>
          </DialogHeader>

          {/* Language choice */}
          <div role="radiogroup" aria-label="Language" className="inline-flex w-fit rounded-lg border p-0.5">
            {(
              [
                { id: "en", label: "English" },
                { id: "bn", label: "বাংলা" },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={language === option.id}
                onClick={() => setLanguage(option.id)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm text-muted-foreground",
                  language === option.id && "bg-secondary text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="min-h-28 rounded-xl border bg-muted/40 p-4 text-sm leading-relaxed whitespace-pre-line" aria-live="polite">
            {pending ? (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Loader2Icon className="size-4 animate-spin" /> Writing…
              </span>
            ) : (
              result || <span className="text-muted-foreground">Press Generate to get a suggestion.</span>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="outline" onClick={generate} disabled={pending || remaining <= 0}>
              <SparklesIcon /> {result ? "Try again" : "Generate"}
            </Button>
            <Button type="button" onClick={applyText} disabled={!result || pending}>
              Use this text
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
