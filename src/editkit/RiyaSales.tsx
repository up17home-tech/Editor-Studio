import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// "Riya" — fictional AI sales presenter (SDXL-Turbo face + SadTalker lip-sync + edge-tts Swara).
// Layout = Story Frame (#6) with Hindi captions and an AI-generated label.
const SENT: [number, number, string][] = [
  [0.1, 1.68, "नमस्ते!"],
  [1.68, 4.66, "मैं रिया हूँ, लीडपायलट से।"],
  [4.66, 9.81, "क्या आपकी प्रॉपर्टी की लीड्स जवाब के इंतज़ार में ठंडी हो जाती हैं?"],
  [9.81, 16.79, "हमारा एआई व्हाट्सऐप असिस्टेंट हर लीड को दस सेकंड में जवाब देता है, दिन हो या रात।"],
  [16.79, 20.11, "आज ही फ्री डेमो के लिए मैसेज कीजिए।"],
];
// split each sentence into ≤4-word chunks, timed by character share
const CHUNKS = SENT.flatMap(([s, e, txt]) => {
  const w = txt.split(" ");
  const parts: string[] = [];
  for (let i = 0; i < w.length; i += 4) parts.push(w.slice(i, i + 4).join(" "));
  const total = parts.reduce((a, p) => a + p.length, 0);
  let t = s;
  return parts.map((p) => { const d = ((e - s) * p.length) / total; const c = { s: t, e: t + d, p }; t += d; return c; });
});
const VO_SEC = 20.11;
export const RIYA_FRAMES = Math.round((VO_SEC + 2.2) * 30);
const DEV = "'Noto Sans Devanagari', 'Noto Sans', sans-serif";
const INTER = "Inter, 'Noto Sans', sans-serif";
const ORANGE = "#ff5a1f";

export const RiyaSales: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = f / fps;
  const c = CHUNKS.find((x) => t >= x.s && t < x.e + 0.15);
  const endAt = Math.round(VO_SEC * fps);
  const end = spring({ frame: f - endAt, fps, config: { damping: 13 } });
  const intro = spring({ frame: f, fps, config: { damping: 14 } });
  const zoom = interpolate(f, [0, durationInFrames], [1.02, 1.1]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #1d2233 0%, #0c0e14 70%)" }}>
      <Audio src={staticFile("riya/vo1.mp3")} />
      <Audio src={staticFile("daily/bgm/output004.mp3")} volume={(fr) => interpolate(fr, [0, 15, durationInFrames - 20, durationInFrames], [0, 0.06, 0.06, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <div style={{ position: "absolute", top: 110, left: 70, right: 70, fontFamily: DEV, fontWeight: 800, fontSize: 74, lineHeight: 1.25, color: "#fff", opacity: intro, transform: `translateY(${(1 - intro) * 30}px)` }}>
        लीड को <span style={{ color: ORANGE }}>10 सेकंड</span> में जवाब ⚡
      </div>
      <div style={{ position: "absolute", top: 330, left: 90, width: 900, height: 1125, borderRadius: 44, overflow: "hidden", border: `6px solid ${ORANGE}`, boxShadow: "0 30px 80px rgba(0,0,0,.55)", transform: `scale(${0.92 + 0.08 * intro})` }}>
        <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
          <OffthreadVideo src={staticFile("riya/talk1.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 24, right: 24, background: "rgba(0,0,0,.6)", color: "#fff", fontFamily: INTER, fontWeight: 700, fontSize: 28, padding: "8px 18px", borderRadius: 30 }}>AI-generated</div>
        <div style={{ position: "absolute", bottom: 24, left: 24, background: "rgba(255,255,255,.92)", color: "#111", fontFamily: INTER, fontWeight: 800, fontSize: 32, padding: "10px 22px", borderRadius: 30 }}>Riya · LeadPilot AI</div>
      </div>
      {c && f < endAt && (
        <div style={{ position: "absolute", top: 1520, left: 60, right: 60, textAlign: "center", fontFamily: DEV, fontWeight: 800, fontSize: 66, lineHeight: 1.3, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.8)" }}>
          {c.p}
        </div>
      )}
      {f >= endAt && (
        <div style={{ position: "absolute", top: 1500, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${end})` }}>
          <div style={{ background: "#25d366", color: "#fff", fontFamily: DEV, fontWeight: 800, fontSize: 54, padding: "24px 44px", borderRadius: 26, textAlign: "center" }}>
            फ्री डेमो: WhatsApp
            <div style={{ fontFamily: INTER, fontSize: 60, marginTop: 6 }}>+91 84306 53187</div>
          </div>
        </div>
      )}
      <div style={{ position: "absolute", bottom: 60, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,.65)" }}>leadpilotaiagency.in</div>
    </AbsoluteFill>
  );
};
