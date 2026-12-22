// House tour (pool home) re-edit matched to reference 1000175501 (stacked kinetic captions reel).
// Reference look (10fps breakdown in references/u499/bd):
//  - host shots: stacked mixed-font captions: chunky rounded bold words in orange / cyan gradient,
//    small white italic serif connector words, periwinkle CAPS "AND"; letters pop in with blur + rise,
//    big words sit BEHIND the host (person matte on top), stack exits with blur.
//  - b-roll: one small white word at a time, Poppins SemiBold, centred at 69% height.
//  - host single-word runs at 50% height. Zoom-blur whip punches on cuts, warm soft grade.
// Source has no speech, so the caption script describes what is on screen (no invented numbers/names).
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  staticFile, useCurrentFrame,
} from "remotion";

const FPS = 30;
const CUT = 71.95;
const CARD = 1.6;
export const PT_FRAMES = Math.round((CUT + CARD) * FPS);
const f2 = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lin = (t: number, a: number, b: number, o0 = 0, o1 = 1) => interpolate(t, [a, b], [o0, o1], clamp);
const GRADE = "saturate(0.86) contrast(0.95) brightness(1.02) sepia(0.12)";
const F = { heavy: "PTPop, sans-serif", semi: "PTSemi, sans-serif", serif: "PTSerif, Georgia, serif" };

const useFonts = () => {
  const [h] = useState(() => delayRender("pt fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("PTPop", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("PTSemi", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }).load(),
      new FontFace("PTSerif", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---- colour fills (gradient text like the reference) ----
const FILL: Record<string, string> = {
  o: "linear-gradient(180deg,#ffb12e 0%,#ff8a00 55%,#ff6a00 100%)",
  c: "linear-gradient(90deg,#14d2ff 0%,#22b6ff 50%,#3b86ff 100%)",
  p: "linear-gradient(180deg,#b3c4ff 0%,#8ea4ff 100%)",
  w: "linear-gradient(180deg,#ffffff,#f3f3f3)",
};
type Kind = "big" | "serif" | "caps";
type Item = { w: string; k: Kind; c?: keyof typeof FILL; s: number; x: number; y: number; at: number; back?: boolean };
type Stack = { a: number; b: number; items: Item[]; behind?: boolean };

// letter-by-letter pop with blur (reference: letters rise + unblur, slight wave)
const Word: React.FC<{ it: Item; t: number; end: number }> = ({ it, t, end }) => {
  if (t < it.at) return null;
  const out = lin(t, end - 0.16, end, 0, 1);
  const letters = Array.from(it.w);
  const serif = it.k === "serif";
  const base: React.CSSProperties = serif
    ? { fontFamily: F.serif, fontStyle: "italic", fontSize: it.s, color: "#fff", textShadow: "0 3px 16px rgba(0,0,0,.35)" }
    : { fontFamily: F.heavy, fontWeight: 800, fontSize: it.s, letterSpacing: -it.s * 0.035, textTransform: it.k === "caps" ? "uppercase" : "none" };
  return (
    <div style={{ position: "absolute", left: 540 + it.x, top: it.y, transform: `translate(-50%,-50%) translateY(${-out * 40}px)`, whiteSpace: "nowrap", lineHeight: 1, opacity: 1 - out, filter: out > 0 ? `blur(${out * 14}px)` : undefined }}>
      {letters.map((ch, i) => {
        const p = lin(t, it.at + i * 0.035, it.at + i * 0.035 + 0.2);
        const wave = Math.sin((t - it.at) * 9 + i * 0.9) * (1 - lin(t, it.at, it.at + 0.6)) * 10;
        const st: React.CSSProperties = serif ? base : {
          ...base, backgroundImage: FILL[it.c ?? "w"], WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        };
        return (
          <span key={i} style={{ ...st, display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 40 + wave}px) scale(${0.7 + 0.3 * p})`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined }}>{ch}</span>
        );
      })}
    </div>
  );
};

// y in output px. Big words default behind the host (when a matte exists for that time).
const STACKS: Stack[] = [
  { a: 0.3, b: 1.75, items: [{ w: "OKAY!", k: "big", c: "o", s: 170, x: 0, y: 600, at: 0.3 }] },
  { a: 1.8, b: 4.6, items: [
    { w: "this", k: "big", c: "o", s: 160, x: -70, y: 610, at: 1.8, back: true },
    { w: "is the", k: "serif", s: 66, x: 190, y: 650, at: 2.2 },
    { w: "type of", k: "serif", s: 78, x: -150, y: 770, at: 2.6 },
    { w: "home", k: "big", c: "c", s: 190, x: 0, y: 880, at: 3.0, back: true } ] },
  { a: 4.7, b: 8.0, items: [
    { w: "that", k: "serif", s: 92, x: -170, y: 590, at: 4.7 },
    { w: "makes", k: "big", c: "c", s: 180, x: 0, y: 690, at: 5.0, back: true },
    { w: "you", k: "serif", s: 80, x: 220, y: 800, at: 5.5 },
    { w: "stop", k: "big", c: "w", s: 120, x: -170, y: 900, at: 5.9 },
    { w: "scrolling", k: "big", c: "o", s: 160, x: 20, y: 1010, at: 6.3 } ] },
  { a: 12.8, b: 17.0, items: [
    { w: "AND", k: "caps", c: "p", s: 160, x: -40, y: 620, at: 12.8, back: true },
    { w: "if", k: "serif", s: 86, x: 190, y: 570, at: 13.2 },
    { w: "you", k: "serif", s: 86, x: -250, y: 745, at: 13.6 },
    { w: "love", k: "big", c: "o", s: 180, x: 30, y: 860, at: 14.0, back: true },
    { w: "sunshine", k: "big", c: "c", s: 150, x: 0, y: 1000, at: 14.6 } ] },
  { a: 17.2, b: 21.85, items: [
    { w: "that's", k: "big", c: "o", s: 160, x: -30, y: 620, at: 17.2, back: true },
    { w: "the", k: "serif", s: 80, x: 220, y: 700, at: 17.7 },
    { w: "dream", k: "big", c: "c", s: 190, x: 0, y: 830, at: 18.1, back: true },
    { w: "right here", k: "serif", s: 90, x: 60, y: 960, at: 18.8 } ] },
  { a: 22.25, b: 24.45, items: [
    { w: "come", k: "serif", s: 100, x: -120, y: 690, at: 22.25 },
    { w: "inside", k: "big", c: "o", s: 180, x: 0, y: 800, at: 22.6, back: true } ] },
  { a: 32.85, b: 35.0, items: [
    { w: "and", k: "serif", s: 92, x: -180, y: 640, at: 32.85 },
    { w: "THE", k: "caps", c: "p", s: 120, x: 60, y: 710, at: 33.1 },
    { w: "kitchen", k: "big", c: "o", s: 180, x: 0, y: 840, at: 33.4 } ] },
  { a: 55.65, b: 57.2, items: [
    { w: "AND", k: "caps", c: "c", s: 150, x: -60, y: 640, at: 55.65, back: true },
    { w: "now", k: "serif", s: 84, x: 200, y: 600, at: 55.85 },
    { w: "the best", k: "serif", s: 84, x: -40, y: 760, at: 56.1 },
    { w: "part", k: "big", c: "o", s: 180, x: 0, y: 880, at: 56.35, back: true } ] },
  { a: 69.1, b: 71.95, items: [
    { w: "and", k: "big", c: "w", s: 130, x: -130, y: 600, at: 69.1 },
    { w: "if", k: "serif", s: 90, x: 110, y: 570, at: 69.4 },
    { w: "you'd", k: "big", c: "o", s: 170, x: 30, y: 700, at: 69.6, back: true },
    { w: "like to", k: "serif", s: 90, x: -100, y: 820, at: 70.1 },
    { w: "tour it", k: "big", c: "c", s: 170, x: 0, y: 940, at: 70.5, back: true } ] },
];

// single small words: [word, at, end?]  (end = next word's start, or explicit)
type Single = [string, number, number?];
const RUNS: { y: number; words: Single[] }[] = [
  { y: 960, words: [["pavers,", 8.15], ["palms,", 8.95], ["and", 9.75], ["a", 10.2], ["big", 10.55], ["garage.", 11.2, 12.6]] },
  { y: 1325, words: [["Look", 24.6], ["at", 25.15], ["this", 25.55], ["living", 26.05], ["room,", 26.7, 28.2],
    ["a", 28.4], ["bright", 28.75], ["dining", 29.45], ["nook,", 30.2], ["with", 31.0], ["a", 31.45], ["view.", 31.8, 32.75],
    ["granite", 35.1], ["counters", 35.75], ["and", 36.45], ["stainless.", 36.85, 37.45],
    ["a", 37.6], ["comfy", 37.95], ["bedroom,", 38.6, 39.55],
    ["updated", 39.7], ["bath,", 40.4, 41.1],
    ["a", 41.3], ["cozy", 41.6], ["den,", 42.2, 42.95],
    ["laundry", 43.15], ["room,", 43.95, 45.1],
    ["another", 45.3], ["living", 46.0], ["space,", 46.7, 47.5],
    ["second", 47.7], ["bathroom,", 48.5, 50.4],
    ["tiled", 50.6], ["shower,", 51.2, 52.25],
    ["and", 52.4], ["more", 52.8], ["bedrooms.", 53.4, 55.45],
    ["covered", 57.3], ["patio,", 58.0, 59.1],
    ["your", 59.3], ["own", 59.8], ["pool,", 60.3, 62.3],
    ["fire", 62.45], ["pit", 63.0], ["nights,", 63.5, 65.25],
    ["palm", 65.45], ["trees", 66.0], ["and", 66.6], ["sunsets.", 67.0, 68.9]] },
];

const Singles: React.FC<{ t: number }> = ({ t }) => {
  for (const run of RUNS) {
    for (let i = 0; i < run.words.length; i++) {
      const [w, at, e] = run.words[i];
      const end = e ?? run.words[i + 1]?.[1] ?? at + 0.6;
      if (t >= at && t < end) {
        const p = lin(t, at, at + 0.1);
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: run.y, textAlign: "center", transform: `translateY(-50%) scale(${0.9 + 0.1 * p})`, opacity: p }}>
            <span style={{ fontFamily: F.semi, fontWeight: 600, fontSize: 62, color: "#fff", letterSpacing: 0.5, textShadow: "0 2px 12px rgba(0,0,0,.45)" }}>{w}</span>
          </div>
        );
      }
    }
  }
  return null;
};

// person mattes (rembg on the farm) – same scale/crop as base_clean
const FG: [number, number][] = [[0.0, 7.5], [7.5, 15.0], [15.0, 22.0], [22.1, 26.0], [31.0, 33.5], [55.5, 57.2], [69.0, 71.95]];
const fgName = (a: number) => `u499/fg_${a.toFixed(1)}.webm`;
const hasFg = (t: number) => FG.some(([a, b]) => t >= a && t < b);

// cuts that get a zoom-blur whip punch (source already whips; we add the reference's punch + woosh)
const CUTS = [22.0, 24.5, 28.3, 32.8, 37.5, 39.6, 41.2, 43.0, 45.2, 47.6, 50.5, 52.3, 55.55, 57.2, 59.2, 65.33, 69.05];
const punch = (t: number) => CUTS.reduce((m, c) => Math.max(m, Math.exp(-Math.pow((t - c) / 0.07, 2))), 0);

const Shot: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const p = punch(t);
  const push = 1.03 + 0.02 * ((t % 6) / 6);
  return <AbsoluteFill style={{ transform: `scale(${push + 0.09 * p})`, filter: p > 0.05 ? `blur(${p * 7}px)` : undefined }}>{children}</AbsoluteFill>;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const a = lin(f, 0, 10); const g = 0.5 + 0.3 * Math.sin(f / 6);
  return (
    <AbsoluteFill style={{ background: "#000", justifyContent: "center", alignItems: "center", opacity: a }}>
      <Img src={staticFile("u477/logo.png")} style={{ width: 260, height: 260, objectFit: "contain", filter: `drop-shadow(0 0 ${30 * g}px rgba(255,190,110,.7))` }} />
      <div style={{ marginTop: 26, fontFamily: F.heavy, fontWeight: 800, fontSize: 64, color: "#fff", letterSpacing: 4 }}>LEADPILOT AI</div>
    </AbsoluteFill>
  );
};

const SFX: [string, number, number][] = [
  ...CUTS.map((c) => ["sfx/re/woosh.wav", c - 0.08, 0.35] as [string, number, number]),
  ...STACKS.map((s) => ["sfx/re/ui-pop.wav", s.a, 0.3] as [string, number, number]),
];

export const PoolTour: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const live = t < CUT;
  const st = STACKS.find((s) => t >= s.a && t < s.b);
  const fg = hasFg(t);
  const words = (back: boolean) => st?.items.filter((it) => (fg && !!it.back) === back).map((it, i) => <Word key={i} it={it} t={t} end={st.b} />);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {live && (
        <Shot t={t}>
          <OffthreadVideo src={staticFile("u499/base_clean.mp4")} muted style={{ width: 1080, height: 1920, filter: GRADE }} />
          <AbsoluteFill>{words(true)}</AbsoluteFill>
          {FG.map(([a, b]) => (
            <Sequence key={a} from={f2(a)} durationInFrames={f2(b) - f2(a)}>
              <OffthreadVideo src={staticFile(fgName(a))} transparent muted style={{ width: 1080, height: 1920, filter: GRADE }} />
            </Sequence>
          ))}
        </Shot>
      )}
      {live && <AbsoluteFill>{words(false)}<Singles t={t} /></AbsoluteFill>}
      <Sequence from={f2(CUT)}><EndCard /></Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => interpolate(fr, [0, 10, PT_FRAMES - 30, PT_FRAMES], [0, 0.95, 0.95, 0], clamp)} />
      {SFX.map(([s, at, v], i) => (
        <Sequence key={i} from={Math.max(0, f2(at))} durationInFrames={30}><Audio src={staticFile(s)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
