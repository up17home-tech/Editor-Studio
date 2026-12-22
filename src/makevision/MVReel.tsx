import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import wordsRaw from "../../public/mv1/words.json";

export const MV_FPS = 30;
const FONT = "'Inter Display', Inter, sans-serif";
const ORANGE = "#FF7A1A";
const BLUE = "#1FA2FF";

type W = [string, number, number];
const raw = wordsRaw as unknown as Record<string, W[]>;

// Play order: hook (c2), then what you get (c1), then CTA (c3).
const ORDER = ["2", "1", "3"];

const clips = ORDER.map((id) => {
  // Fix speech-to-text mistakes so captions match what is said.
  const words = raw[id].map(([w, s, e], i) => {
    let t = w;
    const k = w.toLowerCase();
    if (k === "rock") t = "raw";
    if (id === "3" && k === "comment,") t = "Comment";
    if (id === "3" && k === "edit" && raw[id][i - 1]?.[0].toLowerCase() === "comment,") t = "\"EDIT\"";
    return [t, s, e] as W;
  });
  const end = words[words.length - 1][2] + 0.3;
  return { id, words, dur: Math.round(end * MV_FPS) };
});

const OUTRO = Math.round(3 * MV_FPS);
export const MV_TOTAL = clips.reduce((a, c) => a + c.dur, 0) + OUTRO;

// Keyword colours and icons, like the reference reel.
const KEY: Record<string, { c: string; icon?: string }> = {
  creators: { c: ORANGE }, instagram: { c: BLUE, icon: "📱" }, better: { c: ORANGE },
  scroll: { c: BLUE, icon: "🛑" }, fast: { c: ORANGE, icon: "⚡" }, cuts: { c: ORANGE },
  captions: { c: BLUE, icon: "💬" }, music: { c: ORANGE, icon: "🎵" }, raw: { c: BLUE },
  "48": { c: ORANGE, icon: "⏱️" }, hours: { c: ORANGE }, watched: { c: BLUE, icon: "👀" },
  bad: { c: ORANGE }, killing: { c: ORANGE }, views: { c: BLUE, icon: "📉" },
  comment: { c: BLUE }, '"edit"': { c: ORANGE, icon: "✂️" }, free: { c: BLUE, icon: "🎁" },
};
const keyOf = (w: string) => w.toLowerCase().replace(/[.,!?]/g, "");

const Caption: React.FC<{ words: W[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let idx = -1;
  for (let i = 0; i < words.length; i++) if (t >= words[i][1] - 0.04) idx = i;
  if (idx < 0) return null;
  const [w, s] = words[idx];
  const nextStart = words[idx + 1]?.[1] ?? s + 1;
  if (t > Math.min(nextStart, s + 1.1)) return null;
  const k = KEY[keyOf(w)];
  const local = Math.max(0, frame - Math.round((s - 0.04) * fps));
  const pop = spring({ frame: local, fps, config: { damping: 11, stiffness: 220, mass: 0.6 } });
  const text = w.replace(/[.,!?]+$/, "");
  const size = k ? (text.length > 8 ? 140 : 175) : (text.length > 9 ? 105 : 125);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1060 }}>
      {k?.icon ? (
        <div style={{
          fontSize: 120, marginBottom: 6,
          transform: `scale(${interpolate(pop, [0, 1], [0.2, 1])}) rotate(${interpolate(pop, [0, 1], [-25, 0])}deg)`,
          filter: "drop-shadow(0 8px 18px rgba(0,0,0,.45))",
        }}>{k.icon}</div>
      ) : null}
      <div style={{
        fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: -2, lineHeight: 1,
        color: k ? k.c : "#fff", textTransform: k ? "uppercase" : "none",
        transform: `translateY(${interpolate(pop, [0, 1], [40, 0])}px) scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
        textShadow: "0 6px 0 rgba(0,0,0,.35), 0 10px 40px rgba(0,0,0,.55)",
        WebkitTextStroke: k ? "0px" : "2px rgba(0,0,0,.25)", padding: "0 40px", textAlign: "center",
      }}>{text}</div>
    </AbsoluteFill>
  );
};

// Whip-pan look: blur + slide at the start and end of each clip.
const Clip: React.FC<{ id: string; dur: number; first: boolean; last: boolean; vol: number }> = ({ id, dur, first, last, vol }) => {
  const frame = useCurrentFrame();
  const IN = 6, OUT = 5;
  const inP = first ? 1 : interpolate(frame, [0, IN], [0, 1], { extrapolateRight: "clamp" });
  const outP = last ? 0 : interpolate(frame, [dur - OUT, dur], [0, 1], { extrapolateLeft: "clamp" });
  const x = (1 - inP) * 380 - outP * 380;
  const blur = (1 - inP) * 28 + outP * 28;
  const zoom = 1.02 + 0.05 * (frame / dur);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${zoom})`, filter: `blur(${blur}px)` }}>
        <OffthreadVideo src={staticFile(`mv1/c${id}.mp4`)} volume={vol} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {!first && frame < 4 ? <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(frame, [0, 4], [0.55, 0]) }} /> : null}
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 14 } });
  const b = spring({ frame: frame - 8, fps, config: { damping: 14 } });
  const c = spring({ frame: frame - 16, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{
      background: "radial-gradient(circle at 50% 35%, #1d2433 0%, #07090d 70%)",
      justifyContent: "center", alignItems: "center", fontFamily: FONT, color: "#fff", textAlign: "center",
    }}>
      <div style={{ fontSize: 150, transform: `scale(${a})` }}>✂️</div>
      <div style={{ fontWeight: 900, fontSize: 96, letterSpacing: -2, marginTop: 20, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
        MAKE <span style={{ color: ORANGE }}>VISION</span>
      </div>
      <div style={{ fontWeight: 600, fontSize: 52, marginTop: 18, color: BLUE, opacity: b }}>@make_vision_video</div>
      <div style={{
        marginTop: 70, padding: "28px 54px", borderRadius: 999, background: ORANGE, fontWeight: 900, fontSize: 58,
        transform: `scale(${interpolate(c, [0, 1], [0.7, 1])})`, opacity: c, boxShadow: "0 20px 60px rgba(255,122,26,.45)",
      }}>Comment "EDIT" → FREE sample</div>
      <div style={{ marginTop: 40, fontSize: 40, fontWeight: 500, opacity: c * 0.85 }}>Reels editing for creators & brands</div>
    </AbsoluteFill>
  );
};

export const MVReel: React.FC = () => {
  let at = 0;
  // c2 was recorded quieter than the other two, so it gets a small boost.
  const VOL: Record<string, number> = { "2": 1.45, "1": 1, "3": 0.95 };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {clips.map((c, i) => {
        const from = at;
        at += c.dur;
        return (
          <Sequence key={c.id} from={from} durationInFrames={c.dur}>
            <Clip id={c.id} dur={c.dur} first={i === 0} last={false} vol={VOL[c.id]} />
            <Caption words={c.words} />
          </Sequence>
        );
      })}
      <Sequence from={at} durationInFrames={OUTRO}>
        <Outro />
      </Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 10, MV_TOTAL - OUTRO, MV_TOTAL - OUTRO + 6, MV_TOTAL - 10, MV_TOTAL], [0, 0.09, 0.09, 0.22, 0.22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
