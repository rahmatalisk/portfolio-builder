/**
 * GitHub import: list a user's PUBLIC repositories with GitHub's free REST API.
 * No GitHub login is needed. Without GITHUB_TOKEN GitHub allows 60 requests
 * per hour per server IP, which is plenty for a student project.
 */
"use server";

import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";

export type GithubRepo = {
  id: number;
  name: string;
  description: string;
  url: string; // https://github.com/user/repo
  homepage: string; // live site, if the repo has one
  language: string;
  topics: string[];
  stars: number;
  updatedAt: string;
};

type Result = { ok: true; repos: GithubRepo[] } | { ok: false; message: string };

// GitHub usernames: letters, numbers and single dashes, max 39 characters.
const githubUsername = z
  .string()
  .trim()
  .regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i, "Enter a valid GitHub username");

/** Shape of the parts of GitHub's response that we use. */
type ApiRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  updated_at: string;
  fork: boolean;
  archived: boolean;
};

export async function fetchGithubRepos(input: string): Promise<Result> {
  const user = await requireUser();

  const parsed = githubUsername.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const limit = await rateLimit(`github:${user.id}`, 20, 60 * 60);
  if (!limit.ok) return { ok: false, message: "Too many searches. Try again in an hour." };

  // A network problem must become a message. An uncaught error here would show
  // the error page and lose the editor's unsaved changes.
  const unreachable = { ok: false as const, message: "Could not reach GitHub. Try again." };
  let data: ApiRepo[];
  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(parsed.data)}/repos?type=owner&sort=updated&per_page=100`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "portfolio-builder-app", // GitHub requires a User-Agent
          ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000), // give up after 10 seconds
      },
    );

    if (response.status === 404) return { ok: false, message: "No GitHub user with that name." };
    if (response.status === 403 || response.status === 429) {
      return { ok: false, message: "GitHub's hourly limit was reached. Try again later." };
    }
    if (!response.ok) return unreachable;

    data = (await response.json()) as ApiRepo[];
  } catch (error) {
    console.error("[github]", error);
    return unreachable;
  }

  const repos = data
    .filter((repo) => !repo.fork && !repo.archived) // only the user's own, active work
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description ?? "",
      url: repo.html_url,
      homepage: repo.homepage?.startsWith("http") ? repo.homepage : "",
      language: repo.language ?? "",
      topics: repo.topics ?? [],
      stars: repo.stargazers_count,
      updatedAt: repo.updated_at,
    }))
    // Most starred first, then most recently updated.
    .sort((a, b) => b.stars - a.stars || b.updatedAt.localeCompare(a.updatedAt));

  return { ok: true, repos };
}
