import { ArrowUpRight, GitPullRequest } from "lucide-react";
import { BrutalButton, SectionHeading } from "@/components/ui";
import { Counts } from "@/components/projects/Projects";
import type { Repo } from "@/lib/github";
import { site } from "@/data/site-config";
export default function Github({ latest }: { latest: Repo[] }) {
  return (
    <section id="github" className="section wrap">
      <SectionHeading color="cyan">Latest from GitHub</SectionHeading>
      {latest.length ? (
        <div className="repos">
          {latest.map((r) => (
            <a
              key={r.repo}
              href={r.url}
              className="card lift repo white"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="flex justify-between gap-3">
                <h3>{r.repo}</h3>
                <ArrowUpRight className="shrink-0" />
              </div>
              <p>{r.description}</p>
              <div className="flex flex-wrap justify-between gap-3">
                <span className="language label">{r.language ?? "Other"}</span>
                <Counts {...r} />
              </div>
              <time dateTime={r.updated}>Updated {r.updated.slice(0, 10)}</time>
            </a>
          ))}
        </div>
      ) : (
        <div className="repo-empty">
          <GitPullRequest size={45} />
          <p>Explore my public repositories and recent work on GitHub.</p>
        </div>
      )}
      <BrutalButton
        className="cyan"
        href={site.socials.GitHub + "?tab=repositories"}
      >
        All repositories <ArrowUpRight />
      </BrutalButton>
    </section>
  );
}
