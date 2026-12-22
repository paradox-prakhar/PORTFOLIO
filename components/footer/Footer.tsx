import { ArrowUp } from "lucide-react";
import { site } from "@/data/site-config";
import { Marquee, BrutalButton } from "@/components/ui";
export default function Footer() {
  return (
    <footer>
      <Marquee items={[site.name, site.name, site.name]} />
      <div className="wrap foot">
        <p>Built with Next.js + GSAP</p>
        <div className="flex flex-wrap gap-4">
          {Object.entries(site.socials).map(([s, url]) => (
            <a href={url} key={s}>
              {s}
            </a>
          ))}
        </div>
        <BrutalButton href="#top" className="yellow">
          Back to top <ArrowUp />
        </BrutalButton>
      </div>
    </footer>
  );
}
