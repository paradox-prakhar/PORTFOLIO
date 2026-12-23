"use client";
import { useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import {
  X,
  Send,
  Mic,
  Volume2,
  VolumeX,
  SlidersHorizontal,
} from "lucide-react";
import { useVoice } from "./useVoice";
import VoiceSettings from "./VoiceSettings";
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
    [options, setOptions] = useState(false),
    [listening, setListening] = useState(false),
    [error, setError] = useState("");
  const recognizer = useRef<Recognizer | null>(null);
  const browser = window as SpeechWindow;
  const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  const voice = useVoice();
  const settingsButton = useRef<HTMLButtonElement>(null);
  function done() {
    if (voice.preview) voice.stop();
    setOptions(false);
    settingsButton.current?.focus();
  }
  function dismiss() {
    voice.stop();
    close();
  }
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
    };
  }, []);
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);
  function dictate() {
    if (!Speech) return;
    voice.stop();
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
    voice.stop();
    const answer = await send(q);
    if (answer) voice.reply(answer);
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
        dismiss();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const nodes = Array.from(
          panel.current!.querySelectorAll<HTMLElement>(
            "button:not(:disabled),a,input,select",
          ),
        ).filter((node) => node.getClientRects().length);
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
        <Avatar
          active
          pose={
            pose === "celebrate"
              ? pose
              : voice.speaking
                ? "talking"
                : voice.read && busy
                  ? "thinking"
                  : pose
          }
        />
        <h2 id="agent-title">
          TENZ <i className="online" />
          <span> — Prakhar’s Agent</span>
        </h2>
        {voice.supported && (
          <>
            <button
              ref={settingsButton}
              aria-label="Voice settings"
              aria-expanded={options}
              aria-controls={options ? "voice-options" : undefined}
              onClick={() => {
                if (options) done();
                else {
                  recognizer.current?.abort();
                  setOptions(true);
                }
              }}
            >
              <SlidersHorizontal size={21} />
            </button>
            <button
              aria-label={
                voice.preview && !voice.read
                  ? "Stop voice preview"
                  : "Read replies aloud"
              }
              aria-pressed={voice.read}
              onClick={voice.preview && !voice.read ? voice.stop : voice.toggle}
            >
              {voice.read || voice.preview ? <Volume2 /> : <VolumeX />}
            </button>
          </>
        )}
        <button aria-label="Close chat" onClick={dismiss}>
          <X />
        </button>
      </div>
      {voice.error && (
        <div className="p-2" role="status">
          {voice.error}
        </div>
      )}
      {options && <VoiceSettings voice={voice} done={done} />}
      <div className="chat-body" hidden={options}>
        <div
          ref={log}
          className="thread"
          role="log"
          aria-live="polite"
          aria-busy={busy}
        >
          <div className="bubble white">
            Hi, I’m TENZ! Ask me about Prakhar’s projects, skills or
            availability.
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
                      .includes(
                        ("title" in p ? p.title : p.repo).toLowerCase(),
                      ),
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
      </div>
    </dialog>
  );
}
