import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export const desktop = "(min-width:961px) and (min-height:740px)";
export function initScroll(belts: gsap.core.Tween[]) {
  document.documentElement.classList.add("scroll-ready");
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion:no-preference)", () => {
    gsap.to(".progress", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: true },
    });
    gsap.to(".bar", {
      height: () => (innerWidth <= 720 ? 60 : 70),
      scrollTrigger: {
        start: 0,
        end: 160,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    const hero = {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: true,
    };
    gsap.to(".dots", { yPercent: 18, ease: "none", scrollTrigger: hero });
    gsap.to(".stage", {
      scale: 0.94,
      opacity: 0.14,
      ease: "none",
      scrollTrigger: { ...hero },
    });
    let direction = 1;
    const settle = gsap
      .delayedCall(0.15, () =>
        belts.forEach((t) =>
          gsap.to(t, { timeScale: direction, duration: 0.6, overwrite: true }),
        ),
      )
      .pause();
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        direction = self.direction;
        belts.forEach((t) => {
          gsap.killTweensOf(t);
          t.timeScale(
            direction * (1 + Math.min(Math.abs(self.getVelocity()) / 620, 5)),
          );
        });
        settle.restart(true);
      },
    });
    gsap.utils.toArray<HTMLElement>(".heading").forEach((el) =>
      gsap.from(el.querySelector(".marker"), {
        scaleX: 0,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 89%" },
      }),
    );
    gsap.from(".statement span", {
      opacity: 0.68,
      stagger: 0.12,
      ease: "none",
      scrollTrigger: {
        trigger: ".statement",
        start: "top 83%",
        end: "bottom 52%",
        scrub: true,
      },
    });
    for (const selector of [".chips .sticker", ".skill", ".repo"]) {
      const items = gsap.utils.toArray<HTMLElement>(selector);
      if (!items.length) continue;
      gsap.from(items, {
        y: 38,
        scale: 0.92,
        rotation: (i) => (i % 2 ? 3 : -3),
        opacity: 0,
        duration: 0.44,
        stagger: 0.065,
        ease: "back.out(1.4)",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: items[0], start: "top 93%" },
      });
    }
    gsap.from(".display .letter", {
      yPercent: 40,
      opacity: 0,
      rotation: 5,
      stagger: 0.035,
      duration: 0.4,
      scrollTrigger: { trigger: ".display", start: "top 88%" },
    });
    const onLoad = () => ScrollTrigger.refresh(true);
    const images = Array.from(document.images);
    images.forEach((img) => img.addEventListener("load", onLoad));
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(frame);
      images.forEach((img) => img.removeEventListener("load", onLoad));
      belts.forEach((t) => gsap.killTweensOf(t));
    };
  });
  mm.add(
    "(prefers-reduced-motion:no-preference) and (pointer:fine) and (min-width:961px)",
    () => {
      const lenis = new Lenis({
        lerp: 0.13,
        anchors: { offset: -80 },
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (s: number) => lenis.raf(s * 1000);
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    },
  );
  mm.add(
    { motion: "(prefers-reduced-motion:no-preference)", desktop },
    (ctx) => {
      if (!ctx.conditions?.motion) return;
      const stack = Boolean(ctx.conditions.desktop);
      const root = document.querySelector(".projects")!;
      root.classList.add("animated");
      const cards = gsap.utils.toArray<HTMLElement>(".project");
      const cues = gsap.utils.toArray<HTMLElement>(".cue");
      const count = document.querySelector(".meter span")!;
      cards.forEach((card, i) => {
        const trigger = cues[i];
        if (stack) {
          const enter = {
            trigger,
            start: "top bottom",
            end: "top 38%",
            scrub: true,
          };
          gsap.from(card, {
            xPercent: i % 2 ? 32 : -32,
            rotation: i % 2 ? 5 : -5,
            opacity: 0.15,
            scrollTrigger: enter,
            ease: "power2.out",
          });
          gsap.fromTo(
            card.querySelector(".preview"),
            { scale: 1.15, yPercent: -5 },
            {
              scale: 1,
              yPercent: 0,
              ease: "none",
              scrollTrigger: { ...enter },
            },
          );
          if (i > 0)
            gsap.to(cards[i - 1], {
              scale: 0.92,
              filter: "brightness(.72)",
              ease: "none",
              scrollTrigger: {
                trigger,
                start: "top 87%",
                end: "top 23%",
                scrub: true,
              },
            });
        } else
          gsap.from(card, {
            opacity: 0,
            y: 38,
            duration: 0.48,
            scrollTrigger: { trigger, start: "top 94%" },
          });
      });
      const meter = gsap.quickSetter(".meter i", "scaleX");
      ScrollTrigger.create({
        trigger: cues[0],
        start: "top 50%",
        endTrigger: cues.at(-1),
        end: "top 50%",
        onUpdate: (self) => {
          const index = Math.round(self.progress * (cards.length - 1)) + 1;
          count.textContent = String(index).padStart(2, "0");
          meter((1 + self.progress * (cards.length - 1)) / cards.length);
        },
      });
      return () => {
        root.classList.remove("animated");
      };
    },
  );
  return () => {
    mm.revert();
    document.documentElement.classList.remove("scroll-ready");
  };
}
