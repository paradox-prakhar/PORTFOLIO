import { gsap } from "gsap";
export function initMotion() {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion:no-preference)", () => {
    const loader = document.querySelector<HTMLElement>(".loader")!;
    const counter = loader.querySelector("b")!;
    const start = scrollY < 5 && !location.hash;
    const intro = gsap.timeline();
    // Skip the overlay if the visitor has already been reading a slow-loading page.
    const paint = performance.getEntriesByName("first-contentful-paint")[0];
    if (start && (!paint || performance.now() - paint.startTime < 600)) {
      const percent = { value: 0 };
      intro
        .set(loader, { display: "flex" })
        .from(".loader .letter", {
          y: 40,
          opacity: 0,
          stagger: 0.032,
          duration: 0.26,
        })
        .to(
          percent,
          {
            value: 100,
            duration: 0.55,
            onUpdate() {
              counter.textContent = Math.round(percent.value) + "%";
            },
          },
          0,
        )
        .to(loader, { yPercent: -105, duration: 0.36, ease: "power3.inOut" })
        .set(loader, { display: "none" })
        .from(
          "h1 .letter",
          {
            yPercent: 32,
            opacity: 0,
            rotation: 6,
            duration: 0.39,
            stagger: 0.036,
            ease: "power3.out",
          },
          "-=.24",
        )
        .from(
          ".hero .sticker,.spark,.code,.handle",
          {
            scale: 0.3,
            opacity: 0,
            duration: 0.35,
            stagger: 0.09,
            ease: "back.out(2)",
            clearProps: "transform,opacity",
          },
          "<.23",
        );
    }
    const fallback = window.setTimeout(() => {
      loader.style.display = "none";
    }, 1190);

    const role = document.querySelector<HTMLElement>(".role span")!;
    const original = role.textContent;
    const roles = [
      "Full-Stack Developer",
      "Mobile Developer",
      "AI Security",
      "Web3 Developer",
    ];
    const rolesLoop = gsap.timeline({ repeat: -1 });
    roles
      .slice(1)
      .concat(roles[0])
      .forEach((text) =>
        rolesLoop
          .to(role, { opacity: 0, y: -7, duration: 0.2, delay: 2.8 })
          .set(role, { textContent: text, y: 7 })
          .to(role, { opacity: 1, y: 0, duration: 0.2 }),
      );
    gsap.to(".launch .online", {
      scale: 0.7,
      repeat: -1,
      yoyo: true,
      duration: 0.8,
    });
    gsap.to(".role i", {
      opacity: 0,
      repeat: -1,
      yoyo: true,
      duration: 0.54,
      ease: "steps(1)",
    });
    const belts = gsap.utils.toArray<HTMLElement>(".belt").map((el) =>
      gsap.to(el, {
        xPercent: -50,
        ease: "none",
        repeat: -1,
        duration: 27,
        onReverseComplete(this: gsap.core.Tween) {
          this.totalTime(this.duration() * 40);
        },
      }),
    );

    // On touch devices, prepare scrolling as the visitor starts interacting.
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const events = [
      "resize",
      "touchstart",
      "scroll",
      "wheel",
      "keydown",
      "pointerdown",
    ];
    function detach() {
      events.forEach((e) => window.removeEventListener(e, startScroll));
    }
    function startScroll() {
      detach();
      void import("./animations").then(({ initScroll }) => {
        if (!cancelled) cleanup = initScroll(belts);
      });
    }
    if (matchMedia("(min-width:961px)").matches || !start) startScroll();
    else
      events.forEach((e) =>
        window.addEventListener(e, startScroll, { passive: true }),
      );
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      role.textContent = original;
      detach();
      cleanup?.();
    };
  });
  return () => mm.revert();
}
