import { site } from "@/data/site-config";
import { BrutalCard, SectionHeading } from "@/components/ui";
import {
  FileCode2,
  Atom,
  PanelsTopLeft,
  Server,
  Smartphone,
  TabletSmartphone,
  Terminal,
  FastForward,
  Wind,
  Flame,
  Leaf,
  Database,
  GitBranch,
  Blocks,
} from "lucide-react";
const icons = [
  FileCode2,
  Atom,
  PanelsTopLeft,
  Server,
  Smartphone,
  TabletSmartphone,
  Terminal,
  FastForward,
  Wind,
  Flame,
  Leaf,
  Database,
  GitBranch,
  Blocks,
];
export default function Skills() {
  return (
    <section className="section wrap" id="skills">
      <SectionHeading color="cyan">My stack</SectionHeading>
      <div className="skills">
        {site.stack.map((name, i) => {
          const Icon = icons[i];
          return (
            <BrutalCard
              key={name}
              className={
                "skill lift " +
                [
                  "yellow",
                  "white",
                  "cyan",
                  "pink",
                  "violet",
                  "yellow",
                  "pink",
                  "cyan",
                  "white",
                  "violet",
                  "cyan",
                  "pink",
                  "yellow",
                  "white",
                ][i]
              }
            >
              <Icon aria-hidden size={40} />
              <h3>{name}</h3>
            </BrutalCard>
          );
        })}
      </div>
    </section>
  );
}
