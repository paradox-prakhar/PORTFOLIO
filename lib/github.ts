import "server-only";
import { z } from "zod";
import { site } from "@/data/site-config";
import { featured } from "@/data/featured-projects";

const rawRepo = z.object({
  name: z.string().regex(/^[\w.-]+$/),
  description: z.string().nullable(),
  private: z.boolean(),
  archived: z.boolean(),
  fork: z.boolean(),
  topics: z.array(z.string()).default([]),
  language: z.string().nullable(),
  homepage: z.string().nullish(),
  updated_at: z.iso.datetime(),
  stargazers_count: z.number().int().nonnegative(),
  forks_count: z.number().int().nonnegative(),
});
export type GitHubResponse = z.infer<typeof rawRepo>;
export interface Repo {
  repo: string;
  description: string;
  url: string;
  live?: string;
  language: string | null;
  stars: number;
  forks: number;
  updated: string;
  listed: boolean;
}
export type Project = (typeof featured)[number] &
  Partial<Repo> & { url: string };
const repoUrl = (name: string) => site.socials.GitHub + "/" + name;
export function mapRepo(r: GitHubResponse): Repo {
  const home = z.url({ protocol: /^https?$/ }).safeParse(r.homepage);
  return {
    repo: r.name,
    url: repoUrl(r.name),
    description: r.description ?? "",
    live: home.success ? home.data : undefined,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    updated: r.updated_at,
    listed: r.topics.includes("portfolio"),
  };
}
const hidden = new Set(["portfolio", "paradox-prakhar", "paradoxprakhar"]);
let previous: Repo[] = [];
export async function getPortfolio() {
  let repos: Repo[];
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    };
    if (process.env.GITHUB_TOKEN)
      headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
    const response = await fetch(
      "https://api.github.com/users/" +
        site.handle +
        "/repos?per_page=100&sort=updated&type=owner",
      {
        headers,
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5500),
      },
    );
    if (!response.ok) throw new Error("HTTP " + response.status);
    repos = z
      .array(rawRepo)
      .parse(await response.json())
      .filter(
        (r) =>
          !r.private &&
          !r.fork &&
          !r.archived &&
          !hidden.has(r.name.toLowerCase()),
      )
      .map(mapRepo);
    previous = repos;
  } catch (error) {
    console.warn(
      "GitHub unavailable, using portfolio fallback",
      error instanceof z.ZodError
        ? "Invalid GitHub data"
        : error instanceof Error
          ? error.message
          : "Request failed",
    );
    repos = previous;
  }
  const projects: Project[] = featured.map((item) => ({
    url: repoUrl(item.repo),
    ...repos.find((r) => r.repo.toLowerCase() === item.repo.toLowerCase()),
    ...item,
  }));
  return { projects, latest: repos.filter((r) => r.listed) };
}
