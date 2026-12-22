"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site-config";

function play(el: HTMLVideoElement) {
  if (!el.hasAttribute("src")) {
    el.src = matchMedia("(max-width: 720px)").matches
      ? "/tech-orbit-mobile.mp4"
      : "/tech-orbit.mp4";
  }
  // Keep the poster and manual play control if the browser blocks autoplay.
  void el.play().catch(() => {});
}

export default function Portrait() {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el || failed) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    let visible = false;
    const sync = () => {
      const stop = paused.current ?? (motion.matches || saveData);
      if (stop || document.hidden || !visible) {
        el.pause();
        return;
      }
      if (document.readyState === "complete" || paused.current === false)
        play(el);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    window.addEventListener("load", sync);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", sync);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      el.pause();
    };
  }, [failed]);

  return (
    <div className="portrait">
      <div className="portrait-media">
        <Image
          src="/tech-orbit.webp"
          alt="Illustrated portrait of Prakhar surrounded by code, devices and technology stickers"
          width={960}
          height={1200}
          sizes="(max-width:720px) 86vw, (max-width:1200px) 39vw, 490px"
          quality={68}
          fetchPriority="high"
          preload
        />
        <video
          ref={video}
          muted
          playsInline
          loop
          preload="none"
          width="960"
          height="1200"
          aria-hidden="true"
          className={ready && !failed ? "has-frame" : ""}
          onPlaying={() => {
            setReady(true);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        />
      </div>
      <a className="handle yellow" href={site.socials.GitHub}>
        @{site.handle}
      </a>
      {!failed && (
        <button
          type="button"
          className="portrait-toggle lift"
          aria-label={
            playing ? "Pause portrait animation" : "Play portrait animation"
          }
          onClick={() => {
            const el = video.current;
            if (!el) return;
            paused.current = playing;
            if (playing) el.pause();
            else play(el);
          }}
        >
          {playing ? (
            <Pause size={19} fill="currentColor" />
          ) : (
            <Play size={19} fill="currentColor" />
          )}
        </button>
      )}
    </div>
  );
}
