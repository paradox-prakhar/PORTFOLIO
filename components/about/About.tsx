import { SectionHeading, StickerBadge } from "@/components/ui";
import { site } from "@/data/site-config";
export default function About() {
  return (
    <section className="section wrap about" id="about">
      <SectionHeading color="pink">About me</SectionHeading>
      <p className="statement">
        {(
          "I’m " +
          site.name +
          ", a full-stack and mobile developer. " +
          site.summary
        )
          .split(" ")
          .map((word, i) => (
            <span
              key={i}
              className={
                ["web,", "mobile,", "AI-security", "Web3"].includes(word)
                  ? "highlight"
                  : ""
              }
            >
              {word}{" "}
            </span>
          ))}
      </p>
      <div className="chips">
        {["Full-stack", "Mobile", "AI + Web3"].map((s, i) => (
          <StickerBadge key={s} className={["yellow", "cyan", "pink"][i]}>
            {s}
          </StickerBadge>
        ))}
      </div>
    </section>
  );
}
