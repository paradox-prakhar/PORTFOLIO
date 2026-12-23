import { Play, Square, Check } from "lucide-react";
import { presets, pickVoice, type Preset } from "./speech";
import type { useVoice } from "./useVoice";
export default function VoiceSettings({
  voice,
  done,
}: {
  voice: ReturnType<typeof useVoice>;
  done: () => void;
}) {
  const { voices, settings, change, sample, preview } = voice;
  const auto = pickVoice(voices, { ...settings, uri: "" });
  return (
    <section
      className="voice-settings"
      aria-label="Voice settings"
      id="voice-options"
    >
      <h3>Voice settings</h3>
      {(Object.keys(presets) as Preset[]).map((name) => {
        const selected = settings.preset === name;
        const preset = { ...presets[name], preset: name, uri: settings.uri };
        const active = preview === name;
        return (
          <div key={name} className="voice-row">
            <button aria-pressed={selected} onClick={() => change(preset)}>
              {name}
              {selected && <Check size={18} />}
            </button>
            <button
              aria-label={(active ? "Stop preview of " : "Preview ") + name}
              onClick={() => sample(selected ? settings : preset)}
            >
              {active ? (
                <Square size={16} fill="currentColor" />
              ) : (
                <Play size={16} fill="currentColor" />
              )}
            </button>
          </div>
        );
      })}
      <label>
        System voice
        <select
          value={
            voices.some((v) => v.voiceURI === settings.uri) ? settings.uri : ""
          }
          onChange={(e) => change({ ...settings, uri: e.target.value })}
        >
          <option value="">Auto · {auto?.name ?? "Device default"}</option>
          {voices.map((v, i) => (
            <option value={v.voiceURI} key={v.voiceURI + i}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      </label>
      {(["pitch", "rate"] as const).map((k) => (
        <label key={k}>
          {k === "pitch" ? "Pitch" : "Speed"}
          <span>{settings[k].toFixed(2)}×</span>
          <input
            aria-label={k === "pitch" ? "Pitch" : "Speed"}
            type="range"
            min={k === "pitch" ? 0.3 : 0.65}
            max={k === "pitch" ? 2 : 1.5}
            step=".01"
            value={settings[k]}
            onChange={(e) =>
              change({ ...settings, [k]: e.target.valueAsNumber })
            }
          />
        </label>
      ))}
      <button className="btn yellow" onClick={done}>
        Back to chat
      </button>
    </section>
  );
}
