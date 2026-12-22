import type { ReactNode, ComponentProps } from "react";
export function BrutalButton({
  className = "",
  ...props
}: ComponentProps<"a">) {
  return <a className={"btn lift " + className} {...props} />;
}
export function BrutalCard({
  className = "",
  ...props
}: ComponentProps<"article">) {
  return <article className={"card " + className} {...props} />;
}
export function StickerBadge({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={"sticker " + className}>{children}</span>;
}
export function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((letter, i) => (
        <span className="letter" key={i}>
          {letter}
        </span>
      ))}
    </>
  );
}
export function SectionHeading({
  children,
  color = "yellow",
}: {
  children: ReactNode;
  color?: string;
}) {
  return (
    <h2 className="heading">
      <span>
        <i className={"marker " + color} />
        {children}
      </span>
    </h2>
  );
}
export function Marquee({ items }: { items: string[] }) {
  return (
    <div className="marquee" aria-hidden>
      <div className="belt">
        {[0, 1].map((i) => (
          <div key={i}>
            {items.map((word, j) => (
              <span key={j}>{word}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
