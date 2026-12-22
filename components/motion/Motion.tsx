"use client";
import { useEffect } from "react";

import { Letters } from "@/components/ui";
import { site } from "@/data/site-config";
export default function Motion() {
  useEffect(() => {
    let disposed = false;
    const id = requestAnimationFrame(() => {
      void import("@/lib/intro").then(({ initMotion }) => {
        if (!disposed) stop = initMotion();
      });
    });
    let stop: (() => void) | undefined;
    return () => {
      disposed = true;
      cancelAnimationFrame(id);
      stop?.();
    };
  }, []);
  return (
    <div className="loader" aria-hidden>
      <div>
        <Letters text={site.name} />
      </div>
      <b>0%</b>
    </div>
  );
}
