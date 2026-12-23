export const presets = {
  Transformer: { pitch: 0.55, rate: 0.92 },
  "Friendly AI": { pitch: 1.08, rate: 1.03 },
  "Young Bot": { pitch: 1.36, rate: 1.14 },
  Narrator: { pitch: 0.88, rate: 0.85 },
};
export type Preset = keyof typeof presets;
export type Settings = {
  preset: Preset;
  pitch: number;
  rate: number;
  uri: string;
};
export const storageKey = "tenz.voice.v1";
export function loadSettings(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      s &&
      Object.hasOwn(presets, s.preset) &&
      typeof s.uri === "string" &&
      Number.isFinite(s.pitch) &&
      s.pitch >= 0.3 &&
      s.pitch <= 2 &&
      Number.isFinite(s.rate) &&
      s.rate >= 0.65 &&
      s.rate <= 1.5
    )
      return s;
  } catch {
    /* Storage is optional. */
  }
  return { preset: "Transformer", ...presets.Transformer, uri: "" };
}

// The Web Speech API exposes names and languages, but no measured pitch.
export function pickVoice(voices: SpeechSynthesisVoice[], settings: Settings) {
  const selected = voices.find((v) => v.voiceURI === settings.uri);
  if (selected) return selected;
  const english = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  const preferLow = ["Transformer", "Narrator"].includes(settings.preset);
  const ranks = preferLow
    ? [
        /\b(deep|bass|baritone|david|daniel|george|fred|ralph)\b/i,
        /\b(male|mark|guy|alex|james|ryan|aaron|oliver|rishi|ravi|arthur|thomas|christopher)\b/i,
      ]
    : [/\b(samantha|zira|aria|jenny|karen|tessa|susan|ava)\b/i];
  for (const rank of ranks) {
    const match = english.find((v) => rank.test(v.name));
    if (match) return match;
  }
  return english.find((v) => v.default) ?? english[0] ?? null;
}

export function chunks(text: string, rate: number) {
  const sentences =
    typeof Intl.Segmenter === "function"
      ? Array.from(
          new Intl.Segmenter("en", { granularity: "sentence" }).segment(text),
          (s) => s.segment,
        )
      : text.split(/(?<=[.!?])\s+/u);
  // Bound utterance duration even for long lists, URLs and slow speech.
  const limit = Math.round(105 * Math.min(1, rate));
  return sentences.flatMap((sentence) => {
    const parts: string[] = [];
    const chars = Array.from(sentence.trim());
    while (chars.length > limit) {
      const wordBreak = chars.slice(0, limit).lastIndexOf(" ");
      const cut = wordBreak > limit / 2 ? wordBreak + 1 : limit;
      parts.push(chars.splice(0, cut).join("").trim());
    }
    return [...parts, chars.join("")].filter(Boolean);
  });
}

export type SpeechEngine = (
  text: string,
  settings: Settings,
  signal: AbortSignal,
  onSpeaking: (active: boolean) => void,
) => Promise<void>;

export const browserSpeech: SpeechEngine = async (
  text,
  settings,
  signal,
  onSpeaking,
) => {
  const synth = window.speechSynthesis;
  const voice = pickVoice(synth.getVoices(), settings);
  for (const part of chunks(text, settings.rate)) {
    if (signal.aborted) return;
    await new Promise<void>((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(part);
      utterance.pitch = settings.pitch;
      utterance.rate = settings.rate;
      utterance.voice = voice;
      utterance.lang = voice?.lang ?? "en-US";
      function finish(error?: unknown) {
        signal.removeEventListener("abort", cancel);
        utterance.onstart = utterance.onend = utterance.onerror = null;
        onSpeaking(false);
        if (error) reject(error);
        else resolve();
      }
      function cancel() {
        finish();
        synth.cancel();
      }
      signal.addEventListener("abort", cancel, { once: true });
      utterance.onstart = () => onSpeaking(true);
      utterance.onend = () => finish();
      utterance.onerror = (e) => finish(e.error);
      try {
        synth.speak(utterance);
      } catch (error) {
        finish(error);
      }
    });
  }
};

export const speechEngine: SpeechEngine = browserSpeech;
