import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// "How many can hold the staff?" challenge short (9:16).
// Each clip: a stranger tries to hold the heavy staff -> DROP (red flash) or HOLD (green flash + counter +1).
// Word-by-word speech captions (Whisper), persistent "Successful holds: N" counter, title on the first beat,
// punch-zoom on the outcome, seamless loop back into the first frame.

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type SCWord = { s: number; e: number; w: string }; // seconds in SOURCE time
export type SCClip = {
  src: string;
  from: number; // seconds into source
  dur: number; // seconds used
  outcome: "hold" | "drop" | "none";
  at?: number; // seconds into this clip when the outcome happens
  focus?: [number, number]; // 0..1 punch-zoom target
  words?: SCWord[];
  gain?: number; // clip audio volume
};
export type SCProps = { clips: SCClip[]; title: string; bgm?: string; bgmVol?: number };

const LOOP = 8;
const clipFrames = (c: SCClip) => Math.round(c.dur * FPS);
export const scFrames = (p: SCProps) => p.clips.reduce((a, c) => a + clipFrames(c), 0);
export const scMeta: CalculateMetadataFunction<SCProps> = ({ props }) => ({ durationInFrames: scFrames(props), fps: FPS, width: 1080, height: 1920 });

const useFonts = () => {
  const [h] = useState(() => delayRender("sc fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("SCArch", `url(${staticFile("fonts/ArchivoBlack-Regular.ttf")})`).load(),
      new FontFace("SCPop", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

const stroke = (px: number, col: string) => {
  const s: string[] = [];
  for (let a = 0; a < 16; a++) {
    const r = (a / 16) * Math.PI * 2;
    s.push(`${(Math.cos(r) * px).toFixed(1)}px ${(Math.sin(r) * px).toFixed(1)}px 0 ${col}`);
  }
  return s.join(",");
};
const CAP_SHADOW = stroke(6, "#2A0B3D") + ", 0 10px 20px rgba(0,0,0,.55)";
const TITLE_SHADOW = stroke(7, "#0B1030") + ", 0 12px 24px rgba(0,0,0,.6)";

const Clip: React.FC<{ c: SCClip; first: boolean }> = ({ c, first }) => {
  const f = useCurrentFrame();
  const n = clipFrames(c);
  const atF = c.at !== undefined ? Math.round(c.at * FPS) : -999;
  const [fx, fy] = c.focus ?? [0.5, 0.42];
  // slow drift + punch at outcome
  const drift = interpolate(f, [0, n], [1.0, 1.06], clamp);
  const punch = c.outcome !== "none" ? interpolate(f, [atF - 2, atF + 4, atF + 26, atF + 40], [0, 0.22, 0.18, 0.1], clamp) : 0;
  const shake = c.outcome === "drop" && f >= atF && f < atF + 10 ? Math.sin(f * 2.7) * 14 * (1 - (f - atF) / 10) : 0;
  const tint = c.outcome !== "none" ? interpolate(f, [atF, atF + 2, atF + 14], [0, 0.55, 0], clamp) : 0;
  const tintCol = c.outcome === "drop" ? "rgba(255,30,40,1)" : "rgba(40,255,90,1)";
  // quick cut-in pop on every clip start (not the very first frame of the video so the loop is seamless)
  const inPop = first ? 0 : interpolate(f, [0, 5], [0.06, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px) scale(${drift + punch + inPop})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}>
        <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round(c.from * FPS)} volume={c.gain ?? 1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: tintCol, opacity: tint, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: tintCol, opacity: tint * 0.35 }} />
      {c.outcome === "drop" && atF > 0 && (
        <Sequence from={atF} layout="none">
          <Audio src={staticFile("sfx/fun/bwong.wav")} volume={0.55} />
        </Sequence>
      )}
      {c.outcome === "hold" && atF > 0 && (
        <Sequence from={atF} layout="none">
          <Audio src={staticFile("sfx/re/ui-pops.wav")} volume={0.6} />
        </Sequence>
      )}
      {!first && <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.22} />}
      <Captions c={c} />
    </AbsoluteFill>
  );
};

// one word (or short burst) at a time, popping in
const Captions: React.FC<{ c: SCClip }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = c.from + f / FPS;
  const ws = (c.words ?? []).filter((w) => w.s >= c.from - 0.05 && w.s < c.from + c.dur);
  let cur: SCWord | undefined;
  for (const w of ws) if (t >= w.s && t < Math.max(w.e, w.s + 0.35) + 0.25) cur = w;
  if (!cur) return null;
  const sf = Math.max(0, Math.round((t - cur.s) * FPS));
  const s = spring({ frame: sf, fps, config: { damping: 10, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", top: 1040, left: 40, right: 40, textAlign: "center" }}>
      <span style={{ display: "inline-block", transform: `scale(${0.6 + 0.4 * s})`, fontFamily: "SCPop", fontWeight: 800, fontSize: 92, lineHeight: 1.05, color: "#FFB3E6", textShadow: CAP_SHADOW }}>{cur.w}</span>
    </div>
  );
};

const Counter: React.FC<{ clips: SCClip[] }> = ({ clips }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let start = 0;
  let count = 0;
  let lastInc = -999;
  for (const c of clips) {
    if (c.outcome === "hold" && c.at !== undefined) {
      const g = start + Math.round(c.at * FPS);
      if (f >= g) {
        count++;
        lastInc = g;
      }
    }
    start += clipFrames(c);
  }
  const pop = lastInc > 0 ? spring({ frame: f - lastInc, fps, config: { damping: 8, stiffness: 220 } }) : 1;
  const sc = lastInc > 0 && f - lastInc < 20 ? 1 + 0.35 * (1 - pop) + 0.15 * Math.max(0, 1 - (f - lastInc) / 8) : 1;
  const glow = lastInc > 0 ? interpolate(f - lastInc, [0, 3, 18], [0, 1, 0], clamp) : 0;
  return (
    <div style={{ position: "absolute", top: 1190, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${sc})`, fontFamily: "SCPop", fontWeight: 800, fontSize: 48, color: "#fff", background: "#141A3A", border: "4px solid #fff", borderRadius: 14, padding: "8px 26px", boxShadow: `0 0 ${40 * glow}px rgba(60,255,120,${glow}), 0 8px 0 rgba(0,0,0,.35)` }}>
        Successful holds: <span style={{ color: glow > 0.05 ? "#5CFF8A" : "#fff" }}>{count}</span>
      </div>
    </div>
  );
};

const Title: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  const out = interpolate(f, [80, 92], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 210, left: 60, right: 60, textAlign: "center", opacity: out }}>
      <div style={{ display: "inline-block", transform: `scale(${f === 0 ? 1 : 0.85 + 0.15 * s})`, fontFamily: "SCArch", fontSize: 96, lineHeight: 1.08, color: "#fff", textShadow: TITLE_SHADOW }}>{text}</div>
    </div>
  );
};

export const StaffChallenge: React.FC<SCProps> = (p) => {
  useFonts();
  const total = scFrames(p);
  const f = useCurrentFrame();
  let acc = 0;
  const seqs = p.clips.map((c, i) => {
    const from = acc;
    acc += clipFrames(c);
    return (
      <Sequence key={i} from={from} durationInFrames={clipFrames(c)}>
        <Clip c={c} first={i === 0} />
      </Sequence>
    );
  });
  // seamless loop: last frames dissolve into clip 0's first frame
  const loopOp = interpolate(f, [total - LOOP, total - 1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {seqs}
      {total > LOOP && (
        <Sequence from={total - LOOP} durationInFrames={LOOP}>
        <AbsoluteFill style={{ opacity: loopOp }}>
          <OffthreadVideo src={staticFile(p.clips[0].src)} startFrom={Math.round(p.clips[0].from * FPS)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
        </Sequence>
      )}
      <Sequence durationInFrames={95}>
        <Title text={p.title} />
      </Sequence>
      <Counter clips={p.clips} />
      {p.bgm && <Audio src={staticFile(p.bgm)} volume={p.bgmVol ?? 0.08} />}
    </AbsoluteFill>
  );
};
