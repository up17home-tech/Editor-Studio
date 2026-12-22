// House tour re-edit matched to reference reel DgVHxhvRoBA (see references/u477/bd):
// - normal words: single white bold word, ~110px, centre y≈880, cut-on/cut-off
// - hero stacks: small coloured word + huge glossy gradient word (orange / blue chrome), whip-in/out with motion-blur ghosts, big word behind the person
// - chapter titles ("Reason 2" style): giant orange number over a big orange word, letters spin into place
// - spin/whip blur transitions on every shot cut, photo card pop above the head, push-in reframe
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import WORDS from "./words.json";

const FPS = 30;
const CUT = 41.3;
const CARD = 3.2;
export const RT_FRAMES = Math.round((CUT + CARD) * FPS);
const f2 = (s: number) => Math.round(s * FPS);
const P = "RTPoppins, sans-serif";

const useFonts = () => {
  const [h] = useState(() => delayRender("rt fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("RTPoppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("RTPoppins", `url(${staticFile("fonts/Poppins-Bold.ttf")})`, { weight: "700" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---- glossy fills (reference: textured orange / chrome blue) -------------------------------------
const GLINT = "linear-gradient(115deg, rgba(255,255,255,0) 38%, rgba(255,255,255,.55) 47%, rgba(255,255,255,0) 56%)";
const FILL = {
  o: `${GLINT}, radial-gradient(circle at 30% 30%, rgba(255,210,150,.55) 0 18%, rgba(0,0,0,0) 40%), linear-gradient(180deg,#ffa253 0%,#ff5b1a 55%,#d9360f 100%)`,
  b: `${GLINT}, radial-gradient(circle at 70% 35%, rgba(190,215,255,.6) 0 16%, rgba(0,0,0,0) 38%), linear-gradient(180deg,#7aa4ff 0%,#2443e6 55%,#1730b8 100%)`,
};
const SOLID = { o: "#ff6a22", b: "#2f55f0", w: "#ffffff" };
type Col = "o" | "b" | "w";

// one word with whip-in / whip-out motion-blur ghosts
const Whip: React.FC<{ text: string; at: number; end: number; size: number; col: Col; glossy?: boolean; dir?: 1 | -1; weight?: number }> =
  ({ text, at, end, size, col, glossy, dir = 1, weight = 800 }) => {
  const f = useCurrentFrame();
  if (f < f2(at) || f >= f2(end)) return null;
  const inP = interpolate(f, [f2(at), f2(at) + 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outP = interpolate(f, [f2(end) - 4, f2(end)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ease = (x: number) => x * x;
  const dx = ease(inP) * 320 * dir - ease(outP) * 320 * dir;
  const moving = inP > 0 || outP > 0;
  const style: React.CSSProperties = { fontFamily: P, fontWeight: weight, fontSize: size, lineHeight: 0.9, letterSpacing: -size * 0.045, whiteSpace: "nowrap", display: "inline-block" };
  const face = (o: number, x: number, k: number) => glossy && col !== "w"
    ? <span key={k} style={{ ...style, position: k ? "absolute" : "relative", left: k ? 0 : undefined, top: k ? 0 : undefined, opacity: o, transform: `translateX(${x}px)`,
        backgroundImage: FILL[col], WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{text}</span>
    : <span key={k} style={{ ...style, position: k ? "absolute" : "relative", left: k ? 0 : undefined, top: k ? 0 : undefined, opacity: o, transform: `translateX(${x}px)`,
        color: SOLID[col], textShadow: col === "w" ? "0 3px 14px rgba(0,0,0,.45)" : "none" }}>{text}</span>;
  const ghosts = moving ? [1, 2, 3, 4].map((g) => face(0.22 - g * 0.04, dx + g * (inP > 0 ? 45 : -45) * dir, g)) : [];
  return <span style={{ position: "relative", display: "inline-block", opacity: moving ? 0.85 : 1 }}>
    {face(1, dx, 0)}{ghosts}
  </span>;
};

// ---- hero stacks ------------------------------------------------------------------------------------------
type HL = { t: string; at: number; size: number; col: Col; glossy?: boolean; x?: number; mt?: number };
type Hero = { a: number; b: number; lines: HL[]; card?: string };
const HEROES: Hero[] = [
  { a: 1.38, b: 4.0, card: "card_ext.jpg", lines: [
    { t: "for", at: 1.38, size: 120, col: "o", x: -230 },
    { t: "$390K", at: 1.66, size: 240, col: "b", glossy: true, mt: -40 }] },
  { a: 4.0, b: 4.86, lines: [
    { t: "in", at: 4.0, size: 120, col: "o", x: -250 },
    { t: "Lehigh", at: 4.08, size: 200, col: "o", glossy: true, mt: -30 },
    { t: "Acres", at: 4.34, size: 200, col: "b", glossy: true, mt: -50 }] },
  { a: 5.38, b: 6.3, lines: [
    { t: "high", at: 5.38, size: 120, col: "b", x: -230 },
    { t: "ceilings", at: 5.62, size: 176, col: "o", glossy: true, mt: -30 }] },
  { a: 6.38, b: 7.33, lines: [
    { t: "impact", at: 6.38, size: 120, col: "o", x: -200 },
    { t: "doors", at: 6.62, size: 216, col: "b", glossy: true, mt: -30 }] },
  { a: 7.78, b: 9.6, lines: [
    { t: "big open", at: 7.78, size: 120, col: "b", x: -150 },
    { t: "concept", at: 8.68, size: 192, col: "o", glossy: true, mt: -30 }] },
  { a: 14.58, b: 15.7, lines: [{ t: "kitchen", at: 14.58, size: 200, col: "b", glossy: true }] },
  { a: 26.62, b: 27.55, lines: [
    { t: "walk-in", at: 26.62, size: 120, col: "o", x: -190 },
    { t: "closets", at: 27.16, size: 192, col: "b", glossy: true, mt: -30 }] },
  { a: 30.5, b: 31.37, lines: [
    { t: "walk-in", at: 30.5, size: 120, col: "b", x: -190 },
    { t: "shower", at: 30.8, size: 200, col: "o", glossy: true, mt: -30 }] },
  { a: 36.6, b: 37.45, lines: [{ t: "bathtub", at: 36.78, size: 192, col: "b", glossy: true }] },
  { a: 39.4, b: 41.3, card: "card_ext.jpg", lines: [
    { t: "can be", at: 39.46, size: 120, col: "b", x: -170 },
    { t: "yours", at: 39.78, size: 240, col: "o", glossy: true, mt: -40 }] },
];

const HeroStack: React.FC<{ h: Hero; layer: "small" | "big" }> = ({ h, layer }) => {
  const f = useCurrentFrame();
  if (f < f2(h.a) || f >= f2(h.b)) return null;
  return <AbsoluteFill style={{ alignItems: "center", top: 760 }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      {h.lines.map((l, i) => {
        const big = l.size > 160;
        const show = layer === "big" ? big : !big;
        return <div key={i} style={{ marginTop: l.mt ?? 0, transform: `translateX(${l.x ?? 0}px)`, visibility: show ? "visible" : "hidden", height: l.size * 0.92 }}>
          <Whip text={l.t} at={l.at} end={h.b} size={l.size} col={l.col} glossy={l.glossy} dir={i % 2 ? -1 : 1} />
        </div>;
      })}
    </div>
  </AbsoluteFill>;
};

// photo card above the head (behind person)
const PhotoCard: React.FC<{ h: Hero }> = ({ h }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (!h.card || f < f2(h.a) || f >= f2(h.b)) return null;
  const k = spring({ frame: f - f2(h.a), fps, config: { damping: 12, stiffness: 180 } });
  const out = interpolate(f, [f2(h.b) - 4, f2(h.b)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: 540 - 170, top: 250, width: 340, height: 340, borderRadius: 26, overflow: "hidden",
    transform: `scale(${k * out}) rotate(${(1 - k) * -14 + 4}deg)`, boxShadow: "0 18px 40px rgba(0,0,0,.35)", border: "6px solid #fff" }}>
    <Img src={staticFile(`u477/${h.card}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>;
};

// ---- chapter titles ("Reason 2" style) ------------------------------------------------------------------
const CHAPTERS: { at: number; end: number; n: string; w: string }[] = [
  { at: 20.54, end: 21.9, n: "1", w: "bathroom" }, { at: 24.18, end: 25.45, n: "1", w: "bedroom" },
  { at: 27.6, end: 29.1, n: "2", w: "bathroom" }, { at: 31.8, end: 33.25, n: "2", w: "bedroom" },
  { at: 33.32, end: 34.7, n: "3", w: "bedroom" }, { at: 34.76, end: 36.0, n: "3", w: "bathroom" },
  { at: 37.5, end: 38.67, n: "4", w: "bedroom" },
];
const Chapter: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const c = CHAPTERS.find((x) => t >= x.at && t < x.end); if (!c) return null;
  const lf = f - f2(c.at);
  const out = interpolate(f, [f2(c.end) - 4, f2(c.end)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nK = spring({ frame: lf - 4, fps, config: { damping: 11, stiffness: 170 } });
  const glossy = (s: number): React.CSSProperties => ({ fontFamily: P, fontWeight: 800, fontSize: s, lineHeight: 0.9, letterSpacing: -s * 0.045,
    backgroundImage: FILL.o, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", display: "inline-block" });
  return <AbsoluteFill style={{ alignItems: "center", top: 640, opacity: 1 - out, transform: `translateX(${out * -300}px)` }}>
    <div style={{ ...glossy(300), transform: `translateY(${(1 - nK) * 200}px) scale(${0.6 + 0.4 * nK})` }}>{c.n}</div>
    <div style={{ display: "flex", marginTop: -60 }}>
      {c.w.split("").map((ch, i) => {
        const k = spring({ frame: lf - i * 1.2, fps, config: { damping: 12, stiffness: 200 } });
        return <span key={i} style={{ ...glossy(170), transform: `rotateY(${(1 - k) * 90}deg) translateY(${(1 - k) * 40}px) rotate(${(1 - k) * (i % 2 ? 25 : -25)}deg)`, opacity: k }}>{ch}</span>;
      })}
    </div>
  </AbsoluteFill>;
};

// ---- normal single white words -------------------------------------------------------------------------
type Wd = { w: string; s: number; e: number };
const words = (WORDS as Wd[]).filter((w) => w.s < CUT);
const BUSY: [number, number][] = [...HEROES.map((h) => [h.a - 0.02, h.b] as [number, number]), ...CHAPTERS.map((c) => [c.at - 0.02, c.end] as [number, number])];
const SingleWord: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  if (BUSY.some(([a, b]) => t >= a && t < b)) return null;
  const i = words.findIndex((w, j) => t >= w.s - 0.02 && t < Math.min(words[j + 1]?.s ?? 1e9, w.e + 0.25));
  if (i < 0) return null;
  const w = words[i];
  if (BUSY.some(([a, b]) => w.s >= a && w.s < b)) return null;
  return <AbsoluteFill style={{ alignItems: "center", top: 820 }}>
    <span style={{ fontFamily: P, fontWeight: 700, fontSize: 108, color: "#fff", letterSpacing: -2, textShadow: "0 3px 16px rgba(0,0,0,.45)", whiteSpace: "nowrap" }}>
      {w.w.replace(/,$/, "").toLowerCase()}</span>
  </AbsoluteFill>;
};

// ---- spin / whip blur transitions on shot cuts ---------------------------------------------------------
const CUTS = [4.87, 7.33, 9.7, 14.13, 18.57, 21.9, 24.0, 31.37, 38.67];
const transAt = (t: number) => {
  for (let i = 0; i < CUTS.length; i++) {
    const d = t - CUTS[i];
    if (Math.abs(d) < 0.2) { const p = 1 - Math.abs(d) / 0.2; const dir = i % 2 ? 1 : -1;
      return { rot: p * p * 14 * dir * Math.sign(d || 1), sc: 1 + p * p * 0.25, blur: p * p * 14 }; }
  }
  return { rot: 0, sc: 1, blur: 0 };
};

// push-in reframe (subject is small in the raw) + punches on hero words
const zoomAt = (t: number) => {
  const base = 1.18 + 0.04 * ((t % 6) / 6);
  const punch = HEROES.some((h) => t >= h.lines[h.lines.length - 1].at && t < h.lines[h.lines.length - 1].at + 0.25) ? 0.05 : 0;
  return base + punch;
};

// ---- brand end card ----------------------------------------------------------------------------------------
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lf = f - f2(CUT); if (lf < 0) return null;
  const k = spring({ frame: lf - 3, fps, config: { damping: 13 } }); const k2 = spring({ frame: lf - 12, fps, config: { damping: 16 } });
  return <AbsoluteFill style={{ background: "#f7f3ee", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: Math.min(1, lf / 5) }}>
    <div style={{ width: 160, height: 160, borderRadius: 38, overflow: "hidden", transform: `scale(${k})`, marginBottom: 30, boxShadow: "0 14px 34px rgba(0,0,0,.2)" }}>
      <Img src={staticFile("u477/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    <div style={{ fontFamily: P, fontWeight: 800, fontSize: 150, lineHeight: 0.9, letterSpacing: -6, backgroundImage: FILL.o, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: k }}>LeadPilot</div>
    <div style={{ fontFamily: P, fontWeight: 800, fontSize: 110, lineHeight: 0.9, letterSpacing: -4, backgroundImage: FILL.b, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: k2 }}>AI agency</div>
    <div style={{ fontFamily: P, fontWeight: 700, fontSize: 38, color: "#555", opacity: k2, marginTop: 40, lineHeight: 1.6, textAlign: "center" }}>
      real estate reels that sell<br />leadpilotaiagency.in</div>
  </AbsoluteFill>;
};

const FG: [number, number][] = [[0.0, 4.9], [4.9, 7.7], [7.7, 9.5], [9.5, 14.5], [14.5, 16.6], [16.6, 24.0], [24.0, 31.5], [31.5, 38.9], [38.9, 41.3]];

export const RefTour: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(); const t = f / FPS;
  const tr = transAt(t); const z = zoomAt(t) * tr.sc;
  const vid: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.05) saturate(1.08)" };
  const SFX: [string, number, number][] = [
    ...CUTS.map((c) => ["woosh.wav", c - 0.18, 0.35] as [string, number, number]),
    ...HEROES.map((h) => ["woosh.wav", h.a - 0.03, 0.22] as [string, number, number]),
    ...CHAPTERS.map((c) => ["ui-pop.wav", c.at + 0.12, 0.3] as [string, number, number]),
    ["ui-riser.wav", CUT - 1.3, 0.22], ["snap.wav", CUT, 0.35],
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z}) rotate(${tr.rot}deg)`, filter: tr.blur > 0.5 ? `blur(${tr.blur}px)` : undefined }}>
        <Sequence durationInFrames={f2(CUT)}><OffthreadVideo src={staticFile("u477/base.mp4")} style={vid} /></Sequence>
        {HEROES.map((h) => <PhotoCard key={`c${h.a}`} h={h} />)}
        {HEROES.map((h) => <HeroStack key={`b${h.a}`} h={h} layer="big" />)}
        <Chapter />
        {FG.map(([a, b]) => (
          <Sequence key={a} from={f2(a)} durationInFrames={f2(b) - f2(a)}>
            <OffthreadVideo src={staticFile(`u477/fg_${a.toFixed(1)}.webm`)} transparent muted style={vid} />
          </Sequence>))}
        {HEROES.map((h) => <HeroStack key={`s${h.a}`} h={h} layer="small" />)}
      </AbsoluteFill>
      <SingleWord />
      <EndCard />
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={0.07} endAt={f2(CUT + CARD)} />
      {SFX.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, f2(at))} durationInFrames={60}><Audio src={staticFile(`sfx/re/${s}`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
