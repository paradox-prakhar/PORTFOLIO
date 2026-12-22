import Image from "next/image";
import {
  ArrowDown,
  Mail,
  Terminal,
  CodeXml,
  MousePointer2,
} from "lucide-react";
import { BrutalButton, Letters, Marquee, StickerBadge } from "@/components/ui";
import { site } from "@/data/site-config";
export default function Hero() {
  return (
    <>
      <section className="hero" aria-label="Introduction">
        <div className="dots" />
        <div className="wrap stage">
          <div className="intro">
            <StickerBadge className="available">
              <i />
              {site.availability}
            </StickerBadge>
            <h1 aria-label={site.name}>
              <span>
                <Letters text="PRAKHAR" />
              </span>
              <span className="surname">
                <span className="swipe" />
                <Letters text="RAJ" />
                <span className="letter">.</span>
                <svg
                  className="loop"
                  viewBox="0 0 200 100"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M7 57C49 95 111 72 107 33 103 5 64 14 76 46 87 77 147 80 189 31M158 33L191 27 185 61"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </h1>
            <div className="role" role="group" aria-label={site.role}>
              <Terminal strokeWidth={3} />
              <span aria-hidden>Full-Stack Developer</span>
              <i />
            </div>
            <p>{site.summary}</p>
            <div className="actions">
              <BrutalButton className="yellow" href="#projects">
                View Projects <ArrowDown strokeWidth={3} />
              </BrutalButton>
              <BrutalButton href="#contact">
                Let’s Talk <Mail />
              </BrutalButton>
            </div>
          </div>
          <div className="portrait">
            <Image
              src="/developer.webp"
              alt="Comic illustration of a developer in headphones working on a laptop"
              width={1100}
              height={1100}
              sizes="(max-width:720px) 80vw, (max-width:1400px) 43vw, 590px"
              quality={68}
              fetchPriority="high"
              preload
            />
            <span className="spark" aria-hidden>
              ✦
            </span>
            <span className="code pink" aria-hidden>
              <CodeXml strokeWidth={3} />
            </span>
            <a className="handle cyan" href={site.socials.GitHub}>
              @{site.handle}
              <MousePointer2 fill="#0a0a0a" stroke="white" strokeWidth={1.4} />
            </a>
          </div>
        </div>
      </section>
      <Marquee
        items={[
          "TypeScript",
          "Next.js",
          "Flutter",
          "React Native",
          "Python",
          "AI Security",
          "Web3",
        ]}
      />
    </>
  );
}
