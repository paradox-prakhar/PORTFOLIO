"use client";
import { useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import { X, Send, Mic, Volume2, VolumeX } from "lucide-react";
import { questions } from "@/data/site-config";
import type { Project, Repo } from "@/lib/github";
import Avatar from "./Avatar";
import Preview from "@/components/projects/Preview";
import type { useChatState } from "./useChatState";
interface Recognizer {
  start: () => void;
  abort: () => void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onend: () => void;
  onerror: () => void;
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognizer;
  webkitSpeechRecognition?: new () => Recognizer;
};
export default function Panel({
  projects,
  latest,
  chat,
  close,
}: {
  projects: Project[];
  latest: Repo[];
  chat: ReturnType<typeof useChatState>;
  close: () => void;
}) {
  const panel = useRef<HTMLDialogElement>(null),
    log = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const { messages, busy, pose, setPose, send } = chat;
  const [draft, setDraft] = useState(""),
    [read, setRead] = useState(false),
    [listening, setListening] = useState(false),
    [error, setError] = useState("");
  const recognizer = useRef<Recognizer | null>(null);
  const browser = window as SpeechWindow;
  const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  const voice = useRef(false);
  useEffect(() => {
    const el = panel.current!;
    el.showModal();
    input.current?.focus({ preventScroll: true });
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      gsap.from(el, {
        scale: 0.82,
        rotation: 3,
        transformOrigin: "bottom right",
        duration: 0.34,
        ease: "back.out(1.5)",
      });
      gsap.to(".typing i", {
        y: -6,
        repeat: -1,
        yoyo: true,
        duration: 0.3,
        stagger: 0.09,
      });
    });
    return () => {
      mm.revert();
      el.close();
      recognizer.current?.abort();
      if (voice.current) window.speechSynthesis?.cancel();
      voice.current = false;
    };
  }, []);
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);
  function dictate() {
    if (!Speech) return;
    if (listening) {
      recognizer.current?.abort();
      return;
    }
    setError("");
    const mic = new Speech();
    recognizer.current = mic;
    mic.onresult = (e) => {
      setDraft(e.results[0][0].transcript.slice(0, 500));
      input.current?.focus();
    };
    mic.onend = () => setListening(false);
    mic.onerror = () => {
      setListening(false);
      setError("Microphone unavailable. Type a question below.");
    };
    try {
      mic.start();
      setListening(true);
    } catch {
      mic.onerror();
    }
  }
  async function ask(q: string) {
    if (!q.trim() || busy) return;
    setDraft("");
    setError("");
    recognizer.current?.abort();
    if (voice.current) window.speechSynthesis.cancel();
    const answer = await send(q);
    if (answer && voice.current) {
      const speech = new SpeechSynthesisUtterance(answer);
      speech.onstart = () => setPose("talking");
      speech.onend = speech.onerror = () => setPose("idle");
      window.speechSynthesis.speak(speech);
    }
    input.current?.focus({ preventScroll: true });
  }
  const extra = latest.filter((r) => !projects.some((p) => p.repo === r.repo));
  return (
    <dialog
      aria-labelledby="agent-title"
      className="panel"
      data-lenis-prevent
      ref={panel}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const nodes = panel.current!.querySelectorAll<HTMLElement>(
          "button:not(:disabled),a,input",
        );
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
    >
      <div className="chat-head yellow">
        <Avatar active pose={pose} />
        <h2 id="agent-title">
          TENZ <i className="online" />
          <span> — Prakhar’s Agent</span>
        </h2>
        {"speechSynthesis" in window && (
          <button
            aria-label="Read replies aloud"
            aria-pressed={read}
            onClick={() => {
              voice.current = !read;
              setRead(!read);
              if (read) {
                window.speechSynthesis.cancel();
                setPose("idle");
              }
            }}
          >
            {read ? <Volume2 /> : <VolumeX />}
          </button>
        )}
        <button aria-label="Close chat" onClick={close}>
          <X />
        </button>
      </div>
      <div
        ref={log}
        className="thread"
        role="log"
        aria-live="polite"
        aria-busy={busy}
      >
        <div className="bubble white">
          Hi, I’m TENZ! Ask me about Prakhar’s projects, skills or availability.
        </div>
        {!messages.length &&
          questions.map((q) => (
            <button className="suggest" key={q} onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              "bubble " + (m.role === "user" ? "visitor cyan" : "white")
            }
          >
            {m.content}
            {m.role === "assistant" &&
              [...projects, ...extra]
                .filter((p) =>
                  m.content
                    .toLowerCase()
                    .includes(("title" in p ? p.title : p.repo).toLowerCase()),
                )
                .map((p) => (
                  <div className="mini" key={p.repo}>
                    {"title" in p && <Preview project={p} />}
                    <strong>{"title" in p ? p.title : p.repo}</strong>
                    <div className="flex gap-3">
                      {[
                        ["GitHub", p.url],
                        ["Live", p.live],
                      ].map(
                        ([name, url]) =>
                          url && (
                            <a
                              className="yellow"
                              onClick={() => setPose("celebrate")}
                              target="_blank"
                              rel="noopener noreferrer"
                              href={url}
                              key={name}
                            >
                              {name} ↗
                            </a>
                          ),
                      )}
                    </div>
                  </div>
                ))}
          </div>
        ))}
        <div className="typing" hidden={!busy} aria-label="Thinking">
          <i />
          <i />
          <i />
        </div>
      </div>
      {error && <div role="status">{error}</div>}
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        {Speech && (
          <button
            type="button"
            aria-label="Dictate question"
            aria-pressed={listening}
            onClick={dictate}
          >
            <Mic size={20} />
          </button>
        )}
        <input
          aria-label="Question for TENZ"
          placeholder="Ask TENZ…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={500}
          ref={input}
        />
        <button
          className="yellow"
          aria-label="Send question"
          disabled={busy || !draft.trim()}
        >
          <Send size={21} />
        </button>
      </form>
    </dialog>
  );
}
