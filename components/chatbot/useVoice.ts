import { useState, useRef, useEffect } from "react";
import {
  loadSettings,
  storageKey,
  speechEngine,
  type Settings,
  type Preset,
} from "./speech";

export function useVoice() {
  const supported = Boolean(
    window.speechSynthesis && window.SpeechSynthesisUtterance,
  );
  const [voices, setVoices] = useState(() =>
    supported ? window.speechSynthesis.getVoices() : [],
  );
  const [settings, setSettings] = useState(loadSettings);
  const current = useRef(settings);
  const [read, setRead] = useState(false);
  const enabled = useRef(false);
  const [speaking, setSpeaking] = useState(false);
  const [preview, setPreview] = useState<Preset | null>(null);
  const [error, setError] = useState("");
  const session = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(synth.getVoices());
    synth.addEventListener("voiceschanged", refresh);
    return () => {
      synth.removeEventListener("voiceschanged", refresh);
      enabled.current = false;
      session.current?.abort();
      session.current = null;
    };
  }, [supported]);

  function stop() {
    session.current?.abort();
    session.current = null;
    setPreview(null);
    setSpeaking(false);
  }
  function toggle() {
    stop();
    enabled.current = !enabled.current;
    setRead(enabled.current);
  }
  function change(next: Settings) {
    stop();
    setError("");
    current.current = next;
    setSettings(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Private browsing. */
    }
  }
  async function play(text: string, config: Settings, sample = false) {
    stop();
    setError("");
    const run = new AbortController();
    session.current = run;
    if (sample) setPreview(config.preset);
    try {
      await speechEngine(text, config, run.signal, (value) => {
        if (session.current === run) setSpeaking(value);
      });
    } catch {
      if (!run.signal.aborted)
        setError("Voice unavailable. Try another system voice.");
    } finally {
      if (session.current === run) {
        session.current = null;
        setSpeaking(false);
        setPreview(null);
      }
    }
  }
  function sample(config: Settings) {
    if (preview === config.preset) {
      stop();
      return;
    }
    void play(
      "Hello, I am Tenz, Prakhar’s agent. Ask me about his projects and skills.",
      config,
      true,
    );
  }
  function reply(text: string) {
    if (enabled.current) void play(text, current.current);
  }
  return {
    supported,
    voices,
    settings,
    read,
    speaking,
    preview,
    error,
    stop,
    toggle,
    change,
    sample,
    reply,
  };
}
