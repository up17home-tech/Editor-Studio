// House tour re-edit: big white lowercase stacked words (mixed weights) tucked behind the speaker.
// base.mp4 = 1080x1920 source; fg_<start>.webm = person cutouts covering the whole tour.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import WORDS from "./words.json";

const FPS = 30;
const CUT = 41.3;
const CARD = 3.2;
export const ST_FRAMES = Math.round((CUT + CARD) * FPS);
const f2 = (s: number) => Math.round(s * FPS);
const P = "STPoppins, sans-serif";

const useFonts = () => {
  const [h] = useState(() => delayRender("st fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("STPoppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("STPoppins", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// person cutouts: contiguous windows covering 0..CUT
const FG: [number, number][] = [[0.0, 4.9], [4.9, 7.7], [7.7, 9.5], [9.5, 14.5], [14.5, 16.6], [16.6, 24.0], [24.0, 31.5], [31.5, 38.9], [38.9, 41.3]];
const Grade = { filter: "contrast(0.94) brightness(0.98) saturate(0.9) sepia(0.1)" };
// smooth filmic finish: warm soft-light wash + gentle highlight roll-off + soft vignette
const Finish: React.FC = () => (<>
  <AbsoluteFill style={{ background: "#f2c99a", mixBlendMode: "soft-light", opacity: 0.32 }} />
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,236,214,.10) 0%, rgba(0,0,0,0) 40%, rgba(40,28,18,.10) 100%)" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(30,20,12,.28) 100%)" }} />
</>);

// ---- stacked phrases ---------------------------------------------------------------------------------
type Wd = { w: string; s: number; e: number };
const words = (WORDS as Wd[]).filter((w) => w.s < CUT);
const STOP = new Set(["this", "is", "what", "you", "can", "for", "here", "in", "and", "with", "a", "the", "of", "be", "number", "all", "me", "get", "two"]);
const chunks: Wd[][] = (() => {
  const out: Wd[][] = []; let cur: Wd[] = [];
  words.forEach((w, i) => { cur.push(w); const n = words[i + 1];
    if (/[.,!?]$/.test(w.w) || cur.length >= 3 || !n || n.s - w.e > 0.45) { out.push(cur); cur = []; } });
  return out;
})();
const clean = (w: string) => w.replace(/[.,!?]$/, "").toLowerCase();
type Line = { t: string; s: number; size: number; heavy: boolean };
const layout = (c: Wd[]): Line[] => {
  const cand = c.filter((w) => !STOP.has(clean(w.w)));
  const key = (cand.length ? cand : c).reduce((a, b) => (clean(b.w).length > clean(a.w).length ? b : a));
  return c.map((w) => {
    const t = clean(w.w); const fit = 880 / (Math.max(t.length, 2) * 0.6);
    if (w === key) return { t, s: w.s, size: Math.min(300, fit), heavy: true };
    if (STOP.has(t)) return { t, s: w.s, size: Math.min(150, fit), heavy: false };
    return { t, s: w.s, size: Math.min(200, fit), heavy: true };
  });
};

const POWER = new Set(["$390,000", "ceilings", "impact", "open", "laundry", "kitchen", "garage", "closet", "windows", "closets", "sinks", "shower", "bathtub", "yours", "separate"]);
const DIGIT: Record<string, string> = { one: "1", two: "2", three: "3", four: "4" };
const BigNum: React.FC<{ n: string; at: number }> = ({ n, at }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const k = spring({ frame: f - f2(at), fps, config: { damping: 13, stiffness: 150 } });
  const size = n.length > 2 ? 380 : 900;
  return <div style={{ position: "absolute", left: 0, right: 0, top: "50%", textAlign: "center", fontFamily: P, fontWeight: 800,
    fontSize: size, lineHeight: 1, color: "#ff2d16", letterSpacing: -size * 0.04, opacity: f >= f2(at) ? 1 : 0,
    transform: `translateY(calc(-62% + ${(1 - k) * 520}px)) scale(${0.75 + 0.25 * k})` }}>{n}</div>;
};
const Stack: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const i = chunks.findIndex((c, j) => t >= c[0].s - 0.04 && t < Math.min(chunks[j + 1]?.[0].s ?? 1e9, c[c.length - 1].e + 0.2));
  if (i < 0 || t >= CUT) return null;
  const c = chunks[i]; const lines = layout(c);
  const end = Math.min(chunks[i + 1]?.[0].s ?? 1e9, c[c.length - 1].e + 0.2);
  const out = interpolate(t, [end - 0.12, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 60, opacity: out }}>
      {(() => { const d = c.find((w) => DIGIT[clean(w.w)] && !(clean(w.w) === "two" && c.some((x) => /walk|sinks/.test(x.w))));
        return d ? <BigNum n={DIGIT[clean(d.w)]} at={d.s} /> : null; })()}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
        {lines.map((l, j) => {
          const k = spring({ frame: f - f2(l.s), fps, config: { damping: 14, stiffness: 150, mass: 0.8 } });
          return <div key={j} style={{ fontFamily: P, fontWeight: l.heavy ? 800 : 400, fontSize: l.size, lineHeight: 0.86,
            marginTop: j ? -l.size * 0.08 : 0, color: POWER.has(l.t) && l.heavy ? "#ff1fd6" : "rgba(255,255,255,.96)", letterSpacing: -l.size * 0.035, whiteSpace: "nowrap",
            opacity: f >= f2(l.s) ? 1 : 0, transform: `scaleX(${0.12 + 0.88 * k}) scaleY(${0.75 + 0.25 * k})`, transformOrigin: "50% 50%",
            textShadow: "0 6px 34px rgba(0,0,0,.28)" }}>{l.t}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// soft dark glow behind the words (sits under the person), keeps white text readable on white walls
const Glow: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const on = chunks.some((c, j) => t >= c[0].s - 0.04 && t < Math.min(chunks[j + 1]?.[0].s ?? 1e9, c[c.length - 1].e + 0.2));
  const a = on && t < CUT ? 1 : 0;
  return <AbsoluteFill style={{ opacity: a, transition: "none",
    background: "radial-gradient(ellipse 70% 30% at 50% 40%, rgba(20,16,12,.38) 0%, rgba(20,16,12,.18) 55%, rgba(0,0,0,0) 100%)" }} />;
};

// ---- brand end card ----------------------------------------------------------------------------------
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lf = f - f2(CUT); if (lf < 0) return null;
  const k = spring({ frame: lf - 3, fps, config: { damping: 14 } }); const k2 = spring({ frame: lf - 12, fps, config: { damping: 16 } });
  return <AbsoluteFill style={{ background: "#151311", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: Math.min(1, lf / 6) }}>
    <div style={{ width: 150, height: 150, borderRadius: 36, overflow: "hidden", transform: `scale(${k})`, marginBottom: 34 }}>
      <Img src={staticFile("u477/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    <div style={{ fontFamily: P, fontWeight: 800, fontSize: 130, color: "#fff", lineHeight: 0.9, letterSpacing: -4, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>leadpilot</div>
    <div style={{ fontFamily: P, fontWeight: 400, fontSize: 96, color: "#fff", lineHeight: 0.9, opacity: k2 }}>ai agency</div>
    <div style={{ fontFamily: P, fontWeight: 400, fontSize: 36, color: "#bbb", opacity: k2, marginTop: 46, lineHeight: 1.6, textAlign: "center" }}>
      real estate reels that sell<br />leadpilotaiagency.in</div>
  </AbsoluteFill>;
};

const PUNCH: [number, number][] = [[0, 1.0], [1.6, 1.05], [5.4, 1.0], [7.8, 1.05], [10.4, 1.0], [14.6, 1.05], [18.7, 1.0], [25.5, 1.05], [27.6, 1.0], [29.2, 1.05], [31.8, 1.0], [38.9, 1.06]];
const zoomAt = (t: number) => { let i = 0; while (i < PUNCH.length - 1 && PUNCH[i + 1][0] <= t) i++;
  const prev = i ? PUNCH[i - 1][1] : 1; return interpolate(t - PUNCH[i][0], [0, 0.3], [prev, PUNCH[i][1]], { extrapolateRight: "clamp" }); };

export const StackTour: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(); const t = f / FPS; const z = zoomAt(t);
  const SFX: [string, number, number][] = [
    ...chunks.filter((c) => c.length >= 2).map((c) => ["woosh.wav", c[0].s - 0.04, 0.14] as [string, number, number]),
    ["ui-riser.wav", CUT - 1.3, 0.22], ["snap.wav", CUT, 0.35],
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Sequence durationInFrames={f2(CUT)}>
          <OffthreadVideo src={staticFile("u477/base.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover", ...Grade }} />
        </Sequence>
        <Glow />
        <Stack />
        {FG.map(([a, b]) => (
          <Sequence key={a} from={f2(a)} durationInFrames={f2(b) - f2(a)}>
            <OffthreadVideo src={staticFile(`u477/fg_${a.toFixed(1)}.webm`)} transparent muted style={{ width: "100%", height: "100%", objectFit: "cover", ...Grade }} />
          </Sequence>))}
        <Finish />
      </AbsoluteFill>
      <EndCard />
      {SFX.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, f2(at))} durationInFrames={60}><Audio src={staticFile(`sfx/re/${s}`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};

// 5-second style demo (36s..41s of the tour)
export const StackTourDemo: React.FC = () => (
  <AbsoluteFill><Sequence from={-f2(36)}><StackTour /></Sequence></AbsoluteFill>
);
