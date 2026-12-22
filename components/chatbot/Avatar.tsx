"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useState } from "react";
export type Pose = "idle" | "wave" | "thinking" | "talking" | "celebrate";
const Canvas = dynamic(() => import("./RobotCanvas"), { ssr: false });
class Boundary extends Component<{
  children: React.ReactNode;
  fail: () => void;
}> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
export default function Avatar({
  active,
  pose,
}: {
  active: boolean;
  pose: Pose;
}) {
  const [capable, setCapable] = useState(false),
    [failed, setFailed] = useState(false),
    [loaded, setLoaded] = useState(false);
  const ready = useCallback(() => setLoaded(true), []);
  const fail = useCallback(() => setFailed(true), []);
  useEffect(() => {
    if (!active) return;
    const mq = matchMedia("(prefers-reduced-motion:reduce)");
    const nav = navigator as Navigator & {
      connection?: { saveData: boolean };
      deviceMemory?: number;
    };
    function check() {
      let ok = false;
      if (
        !document.hidden &&
        !mq.matches &&
        !nav.connection?.saveData &&
        (nav.deviceMemory ?? 4) > 2
      ) {
        try {
          const gl = document.createElement("canvas").getContext("webgl2");
          ok = Boolean(gl);
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {}
      }
      setCapable(ok);
      setLoaded(false);
    }
    check();
    document.addEventListener("visibilitychange", check);
    mq.addEventListener("change", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      mq.removeEventListener("change", check);
    };
  }, [active]);
  const show = capable && active && !failed;
  return (
    <span className="avatar" aria-hidden data-pose={pose}>
      {(!show || !loaded) && (
        <Image src="/tenz.webp" alt="" width={100} height={100} />
      )}
      {show && (
        <Boundary fail={fail}>
          <Canvas pose={pose} ready={ready} fail={fail} />
        </Boundary>
      )}
    </span>
  );
}
