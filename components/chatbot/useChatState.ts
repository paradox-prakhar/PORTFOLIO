"use client";
import { useEffect, useRef, useState } from "react";
import type { Pose } from "./Avatar";
type Message = { role: "assistant" | "user"; content: string };
export function useChatState() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [pose, setPose] = useState<Pose>("wave");
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (pose === "wave" || pose === "celebrate") {
      const t = setTimeout(() => setPose("idle"), pose === "wave" ? 2200 : 900);
      return () => clearTimeout(t);
    }
  }, [pose]);
  async function send(input: string) {
    if (busy || !input.trim()) return;
    const history: Message[] = [
      ...messages,
      { role: "user", content: input.trim() },
    ];
    setBusy(true);
    setMessages([...history, { role: "assistant", content: "" }]);
    setPose("thinking");
    const controller = new AbortController();
    abort.current = controller;
    let text = "";
    const update = () =>
      setMessages([...history, { role: "assistant", content: text }]);
    try {
      const [response, { chunkSchema }] = await Promise.all([
        fetch("/api/chat", {
          method: "POST",
          body: JSON.stringify({
            messages: history
              .slice(-10)
              .map((m) => ({ ...m, content: m.content.slice(0, 500) })),
          }),
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
        }),
        import("@/lib/agent/schema"),
      ]);
      if (!response.body) throw Error();
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const chunk = chunkSchema.parse(JSON.parse(line));
          text = (chunk.reset ? "" : text) + chunk.delta;
          setPose("talking");
          update();
        }
      }
      if (!text || buffer.trim()) throw Error();
    } catch {
      if (!controller.signal.aborted) {
        text = (await import("@/lib/agent/schema")).failure;
        update();
      }
    } finally {
      setBusy(false);
      setPose("idle");
    }
    return text;
  }
  return { messages, busy, pose, setPose, send };
}
