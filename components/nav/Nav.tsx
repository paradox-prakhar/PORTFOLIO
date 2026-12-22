"use client";
import { ArrowUpRight, Menu } from "lucide-react";
export default function Nav() {
  const links = ["About", "Skills", "Projects", "GitHub"].map((s) => (
    <a key={s} href={"#" + s.toLowerCase()}>
      {s}
    </a>
  ));
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="progress" aria-hidden />
      <header>
        <div className="wrap bar">
          <a href="#top" className="logo" aria-label="PR. Prakhar Raj home">
            PR<span>.</span>
          </a>
          <nav aria-label="Main">{links}</nav>
          <details
            className="mobile-menu"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.currentTarget.open = false;
                e.currentTarget.querySelector("summary")?.focus();
              }
            }}
            onClick={(e) => {
              if ((e.target as Element).closest("a"))
                e.currentTarget.open = false;
            }}
          >
            <summary aria-label="Navigation">
              <Menu />
            </summary>
            <nav aria-label="Mobile">{links}</nav>
          </details>
          <a href="#contact" className="btn lift yellow">
            Let’s Talk <ArrowUpRight strokeWidth={3} />
          </a>
        </div>
      </header>
    </>
  );
}
