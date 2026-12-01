"use client";

/**
 * "Import from GitHub" dialog in the Projects tab.
 * 1. Type a GitHub username (filled in from your GitHub social link).
 * 2. Tick the repositories you want.
 * 3. They are added as projects; you still press Save to keep them.
 */
import { useState, useTransition } from "react";
import { CheckIcon, Loader2Icon, SearchIcon, StarIcon } from "lucide-react";
import { toast } from "sonner";
import { fetchGithubRepos, type GithubRepo } from "@/actions/github";
import { GitHubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LIMITS } from "@/lib/portfolio-config";
import type { ProjectItem } from "@/lib/validations";
import { cn } from "@/lib/utils";

/** "bus-tracker_dhaka" → "Bus Tracker Dhaka" */
function prettyName(name: string) {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .slice(0, 80);
}

/** A GitHub repository → one of our portfolio projects. */
function repoToProject(repo: GithubRepo): ProjectItem {
  const tags = [...new Set([repo.language, ...repo.topics].filter(Boolean))].slice(0, LIMITS.tagsPerProject);
  return {
    id: crypto.randomUUID(),
    title: prettyName(repo.name),
    description: repo.description.slice(0, 1000),
    imageUrl: "",
    tags: tags.map((t) => t.slice(0, 25)),
    liveUrl: repo.homepage,
    repoUrl: repo.url,
  };
}

/** "https://github.com/rahmat-ali" → "rahmat-ali" */
function usernameFromLink(link: string) {
  return link.match(/github\.com\/([^/?#]+)/i)?.[1] ?? "";
}

export function GithubImport({
  githubLink,
  existingRepoUrls,
  slotsLeft,
  onImport,
}: {
  githubLink: string;
  existingRepoUrls: string[];
  slotsLeft: number;
  onImport: (projects: ProjectItem[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState(() => usernameFromLink(githubLink));
  const [repos, setRepos] = useState<GithubRepo[] | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState<string>();
  const [loading, startLoading] = useTransition();

  function search(event: React.FormEvent) {
    event.preventDefault();
    setError(undefined);
    startLoading(async () => {
      const result = await fetchGithubRepos(username);
      if (!result.ok) {
        setRepos(null);
        return setError(result.message);
      }
      setRepos(result.repos);
      setSelected([]);
    });
  }

  function toggle(id: number) {
    setSelected((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  function importSelected() {
    const chosen = (repos ?? []).filter((r) => selected.includes(r.id));
    onImport(chosen.map(repoToProject));
    toast.success(`${chosen.length} project${chosen.length === 1 ? "" : "s"} added. Press Save to keep them.`);
    setOpen(false);
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <GitHubIcon className="size-4" /> Import from GitHub
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] grid-rows-[auto_auto_1fr_auto] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Import projects from GitHub</DialogTitle>
            <DialogDescription>Only your own public repositories are listed (no forks).</DialogDescription>
          </DialogHeader>

          <form onSubmit={search} className="flex gap-2">
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="GitHub username"
              aria-label="GitHub username"
              className="h-9"
            />
            <Button type="submit" className="h-9 px-3" disabled={loading || !username.trim()}>
              {loading ? <Loader2Icon className="animate-spin" /> : <SearchIcon />} Find
            </Button>
          </form>

          <div className="min-h-0 overflow-y-auto">
            {error && <p className="text-sm text-destructive">{error}</p>}
            {repos?.length === 0 && <p className="text-sm text-muted-foreground">No public repositories found.</p>}
            {repos && repos.length > 0 && (
              <ul className="grid gap-2">
                {repos.map((repo) => {
                  const imported = existingRepoUrls.includes(repo.url);
                  const checked = selected.includes(repo.id);
                  const full = !checked && selected.length >= slotsLeft;
                  return (
                    <li key={repo.id}>
                      <label
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/50",
                          checked && "border-primary bg-primary/5",
                          (imported || full) && "cursor-not-allowed opacity-50",
                        )}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 size-4 accent-primary"
                          checked={checked}
                          disabled={imported || full}
                          onChange={() => toggle(repo.id)}
                        />
                        <span className="grid min-w-0 flex-1 gap-0.5">
                          <span className="flex items-center gap-2 font-medium">
                            <span className="truncate">{repo.name}</span>
                            {imported && (
                              <span className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground">
                                <CheckIcon className="size-3" /> already added
                              </span>
                            )}
                          </span>
                          {repo.description && <span className="line-clamp-2 text-sm text-muted-foreground">{repo.description}</span>}
                          <span className="flex gap-3 text-xs text-muted-foreground">
                            {repo.language && <span>{repo.language}</span>}
                            <span className="inline-flex items-center gap-1">
                              <StarIcon className="size-3" /> {repo.stars}
                            </span>
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={importSelected} disabled={selected.length === 0}>
              Add {selected.length || ""} project{selected.length === 1 ? "" : "s"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
