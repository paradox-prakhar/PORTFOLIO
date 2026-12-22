"use client";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";
import Avatar from "./Avatar";
import type { Project, Repo } from "@/lib/github";
import { useChatState } from "./useChatState";
const Panel = dynamic(() => import("./Panel"), { ssr: false });
export default function Launcher({
  projects,
  latest,
}: {
  projects: Project[];
  latest: Repo[];
}) {
  const [open, setOpen] = useState(false),
    [peek, setPeek] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const chat = useChatState();
  const launch = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("tenz-hidden"))
        requestAnimationFrame(() => setDismissed(true));
    } catch {}
  }, []);
  function close() {
    setOpen(false);
    setPeek(false);
    requestAnimationFrame(() => launch.current?.focus({ preventScroll: true }));
  }
  return (
    <>
      <aside
        className={"launcher" + (dismissed ? " compact" : "")}
        aria-label="Portfolio assistant"
        hidden={open}
      >
        <button
          ref={launch}
          aria-haspopup="dialog"
          aria-label="Ask me anything"
          className="launch yellow lift"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setPeek(true);
          }}
          onPointerLeave={() => setPeek(false)}
          onClick={() => {
            if (!chat.busy) chat.setPose("wave");
            setOpen(true);
          }}
        >
          <Avatar active={peek && !open} pose="wave" />
          <span className="launch-label">
            <i className="online" />
            Ask me anything
          </span>
        </button>
        {!dismissed && (
          <button
            className="dismiss"
            aria-label="Dismiss chat badge"
            onClick={() => {
              setDismissed(true);
              try {
                sessionStorage.setItem("tenz-hidden", "1");
              } catch {}
            }}
          >
            <X size={15} />
          </button>
        )}
      </aside>
      {open && (
        <Panel projects={projects} latest={latest} chat={chat} close={close} />
      )}
    </>
  );
}
