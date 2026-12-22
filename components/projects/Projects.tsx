import { ArrowUpRight, GitFork, Star, GitBranch } from "lucide-react";
import { BrutalButton, BrutalCard, SectionHeading } from "@/components/ui";
import type { Project } from "@/lib/github";
import Preview from "./Preview";
export function Counts({ stars, forks }: { stars?: number; forks?: number }) {
  return stars !== undefined && forks !== undefined ? (
    <span className="counts label">
      <Star size={18} aria-label="Stars" />
      {stars}
      <GitFork size={18} aria-label="Forks" />
      {forks}
    </span>
  ) : null;
}
export function ProjectCard({
  project: p,
  index,
}: {
  project: Project;
  index: number;
}) {
  return (
    <div className="slot">
      <div className="cue" />
      <BrutalCard className="project">
        <div className={"visual " + p.accent}>
          <div className={"mock " + (p.repo === "vitalEdge" ? "phone" : "")}>
            <div className="chrome">
              <i />
              <i />
              <i />
            </div>
            <div className="crop">
              <Preview project={p} />
            </div>
          </div>
        </div>
        <div className="details">
          <div className="flex items-center justify-between">
            <span className="label">
              Project / {String(index + 1).padStart(2, "0")}
            </span>
            <Counts stars={p.stars} forks={p.forks} />
          </div>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <div className="tags">
            {p.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="actions">
            <BrutalButton
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitBranch size={19} />
              GitHub
            </BrutalButton>
            {p.live && (
              <BrutalButton
                className={p.accent}
                href={p.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                Live <ArrowUpRight size={20} />
              </BrutalButton>
            )}
          </div>
        </div>
      </BrutalCard>
    </div>
  );
}
export default function Projects({ projects }: { projects: Project[] }) {
  return (
    <section className="section projects" id="projects">
      <div className="wrap">
        <div className="projects-head">
          <SectionHeading>Featured projects</SectionHeading>
          <div className="meter label" aria-hidden>
            <span>01</span> / {String(projects.length).padStart(2, "0")}
            <div>
              <i />
            </div>
          </div>
        </div>
        <div className="stack">
          {projects.map((p, i) => (
            <ProjectCard project={p} key={p.repo} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
