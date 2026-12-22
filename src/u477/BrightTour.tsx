// House tour re-edit in a bright, kinetic "one word at a time" style:
// small white pop words + big gradient 3D hero words (some tucked behind the person via alpha cutouts).
// base.mp4 = 1080x1920 source; fg_<start>.webm = person cutouts for the text-behind windows.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import WORDS from "./words.json";

const FPS = 30;
const CUT = 41.3;            // source ends here (creator's Instagram end card is cut)
const CARD = 3.2;            // our brand card
export const BT_FRAMES = Math.round((CUT + CARD) * FPS);
const f2 = (s: number) => Math.round(s * FPS);
const P = "BTPoppins, sans-serif";

const useFonts = () => {
  const [h] = useState(() => delayRender("bt fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("BTPoppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("BTPoppins", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// gradient palettes (top -> bottom) + extrusion colour
const PAL = {
  sun: { g: "linear-gradient(180deg,#ffd166 0%,#ff7a1a 55%,#e8361e 100%)", x: "#8a1c0c" },
  sky: { g: "linear-gradient(180deg,#9fd8ff 0%,#3b82f6 55%,#1d3fb8 100%)", x: "#0f2470" },
  pink: { g: "linear-gradient(180deg,#ffd1ec 0%,#ff5fb7 55%,#d61f86 100%)", x: "#7a0f4a" },
};
type Pal = keyof typeof PAL;

const Hero: React.FC<{ text: string; at: number; end: number; pal: Pal; size: number; y: number; tilt?: number }> = ({ text, at, end, pal, size, y, tilt = -4 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < f2(at) || f >= f2(end)) return null;
  const k = spring({ frame: f - f2(at), fps, config: { damping: 11, stiffness: 170 } });
  const out = interpolate(f, [f2(end) - 6, f2(end)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const depth = Array.from({ length: 9 }, (_, i) => `${0}px ${i + 1}px 0 ${PAL[pal].x}`).join(",");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: out,
      transform: `scale(${0.4 + k * 0.6}) rotate(${tilt * (1 - k) * 3 + tilt}deg)`, transformOrigin: `540px ${size / 2}px` }}>
      <div style={{ position: "relative", fontFamily: P, fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.03,
        textAlign: "center", whiteSpace: "pre" }}>
        {/* extrusion + drop shadow layer */}
        <span style={{ position: "absolute", inset: 0, color: PAL[pal].x, textShadow: `${depth}, 0 24px 40px rgba(0,0,0,.35)` }}>{text}</span>
        {/* gradient face */}
        <span style={{ position: "relative", backgroundImage: PAL[pal].g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          WebkitTextStroke: "2px rgba(255,255,255,.55)" }}>{text}</span>
      </div>
    </div>
  );
};

// ---- hero beats ------------------------------------------------------------------------------------
type Beat = { text: string; at: number; end: number; pal: Pal; size: number; y: number; tilt?: number };
// behind the person (needs fg cutout in that window)
const WINS = [
  { a: 0.0, b: 4.9, fg: "fg_0.0.webm" },
  { a: 7.7, b: 9.5, fg: "fg_7.7.webm" },
  { a: 14.5, b: 16.6, fg: "fg_14.5.webm" },
  { a: 38.9, b: 41.3, fg: "fg_38.9.webm" },
];
const BEHIND: Beat[] = [
  { text: "$390K", at: 1.6, end: 4.0, pal: "sun", size: 300, y: 330 },
  { text: "LEHIGH\nACRES", at: 4.0, end: 4.9, pal: "sky", size: 210, y: 300, tilt: 3 },
  { text: "OPEN\nCONCEPT", at: 8.1, end: 9.5, pal: "pink", size: 180, y: 300 },
  { text: "KITCHEN", at: 14.55, end: 16.6, pal: "sky", size: 185, y: 380, tilt: 3 },
  { text: "YOURS", at: 39.7, end: 41.3, pal: "sun", size: 250, y: 360 },
];
// in front (no cutout)
const FRONT: Beat[] = [
  { text: "HIGH\nCEILINGS", at: 5.4, end: 6.3, pal: "sky", size: 150, y: 260 },
  { text: "IMPACT\nDOORS", at: 6.3, end: 7.4, pal: "sun", size: 170, y: 260, tilt: 3 },
  { text: "WALK-IN\nSHOWER", at: 30.5, end: 31.6, pal: "pink", size: 150, y: 260 },
  { text: "BATHTUB", at: 36.7, end: 37.4, pal: "sky", size: 180, y: 300, tilt: 3 },
];
const HERO_SPANS = [...BEHIND, ...FRONT].map((b) => [b.at - 0.1, b.end] as [number, number]);

// ---- room counter chip (Bed 1/4, Bath 2/3) ---------------------------------------------------------
const ROOMS: { at: number; end: number; t: string }[] = [
  { at: 20.54, end: 21.9, t: "BATH 1 / 3" }, { at: 24.18, end: 25.4, t: "BED 1 / 4" },
  { at: 27.6, end: 29.1, t: "BATH 2 / 3" }, { at: 31.8, end: 33.2, t: "BED 2 / 4" },
  { at: 33.32, end: 34.6, t: "BED 3 / 4" }, { at: 34.76, end: 37.4, t: "BATH 3 / 3" }, { at: 37.5, end: 38.9, t: "BED 4 / 4" },
];
const RoomChip: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const r = ROOMS.find((x) => t >= x.at && t < x.end); if (!r) return null;
  const k = spring({ frame: f - f2(r.at), fps, config: { damping: 12, stiffness: 200 } });
  const bath = r.t.startsWith("BATH");
  return <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: P, fontWeight: 800, fontSize: 54, color: "#fff", padding: "14px 34px", borderRadius: 60,
      background: bath ? "linear-gradient(90deg,#3b82f6,#1d3fb8)" : "linear-gradient(90deg,#ff7a1a,#e8361e)",
      boxShadow: "0 12px 30px rgba(0,0,0,.25)", transform: `scale(${k}) translateY(${(1 - k) * -30}px)`, letterSpacing: 1 }}>{r.t}</div>
  </div>;
};

// ---- single-word captions ---------------------------------------------------------------------------
type Wd = { w: string; s: number; e: number };
const words = (WORDS as Wd[]).filter((w) => w.s < CUT);
const COLOR: Record<string, string> = {
  ceilings: "#3b82f6", impact: "#ff7a1a", big: "#ff5fb7", laundry: "#3b82f6", garage: "#ff7a1a", wood: "#ff7a1a",
  den: "#ff5fb7", closet: "#3b82f6", windows: "#3b82f6", separate: "#ff5fb7", closets: "#ff7a1a", sinks: "#3b82f6",
  sink: "#3b82f6", bathroom: "#3b82f6", bedroom: "#ff7a1a", stoves: "#ff7a1a", ovens: "#ff5fb7", all: "#ff5fb7",
};
const Word: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (HERO_SPANS.some(([a, b]) => t >= a && t < b)) return null;
  const i = words.findIndex((w, j) => t >= w.s - 0.03 && t < Math.min(words[j + 1]?.s ?? 1e9, w.e + 0.35));
  if (i < 0) return null;
  const w = words[i]; const clean = w.w.replace(/[.,!?]$/, "");
  const k = spring({ frame: f - f2(w.s), fps, config: { damping: 10, stiffness: 260 } });
  const c = COLOR[clean.toLowerCase()];
  return <AbsoluteFill style={{ alignItems: "center", top: 1180, height: 200 }}>
    <span style={{ fontFamily: P, fontWeight: 800, fontSize: c ? 104 : 84, color: c ?? "#fff", letterSpacing: -1,
      transform: `scale(${0.6 + k * 0.4})`, opacity: Math.min(1, k * 1.5), display: "inline-block",
      textShadow: c ? "0 4px 0 rgba(255,255,255,.9), 0 10px 26px rgba(0,0,0,.45)" : "0 4px 18px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.5)" }}>{clean.toLowerCase()}</span>
  </AbsoluteFill>;
};

// ---- brand end card ---------------------------------------------------------------------------------
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lf = f - f2(CUT); if (lf < 0) return null;
  const k = spring({ frame: lf - 3, fps, config: { damping: 13 } }); const k2 = spring({ frame: lf - 12, fps, config: { damping: 16 } });
  return <AbsoluteFill style={{ background: "linear-gradient(180deg,#fff7ee,#ffe3d1)", alignItems: "center", justifyContent: "center", flexDirection: "column",
    opacity: Math.min(1, lf / 6) }}>
    <div style={{ width: 170, height: 170, borderRadius: 40, overflow: "hidden", transform: `scale(${k})`, marginBottom: 36, boxShadow: "0 14px 34px rgba(0,0,0,.2)" }}>
      <Img src={staticFile("u477/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    <div style={{ fontFamily: P, fontWeight: 800, fontSize: 92, opacity: k, transform: `translateY(${(1 - k) * 30}px)`,
      backgroundImage: PAL.sun.g, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>LeadPilot AI</div>
    <div style={{ fontFamily: P, fontWeight: 600, fontSize: 48, color: "#333", opacity: k2, marginTop: 4 }}>real estate reels that sell</div>
    <div style={{ fontFamily: P, fontWeight: 600, fontSize: 34, color: "#777", opacity: k2, marginTop: 40, lineHeight: 1.6, textAlign: "center" }}>
      hello@leadpilotaiagency.in<br />leadpilotaiagency.in</div>
  </AbsoluteFill>;
};

// ---- main -------------------------------------------------------------------------------------------
const PUNCH: [number, number][] = [[0, 1.0], [1.6, 1.07], [4.0, 1.0], [5.4, 1.08], [7.7, 1.0], [14.55, 1.08], [16.6, 1.0],
  [20.5, 1.06], [22.0, 1.0], [30.5, 1.08], [31.8, 1.0], [36.7, 1.07], [37.5, 1.0], [39.7, 1.08]];
const zoomAt = (t: number) => { let i = 0; while (i < PUNCH.length - 1 && PUNCH[i + 1][0] <= t) i++;
  const prev = i ? PUNCH[i - 1][1] : 1; return interpolate(t - PUNCH[i][0], [0, 0.22], [prev, PUNCH[i][1]], { extrapolateRight: "clamp" }); };

export const BrightTour: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(); const t = f / FPS;
  const z = zoomAt(t);
  const inWin = (b: Beat) => WINS.find((w) => b.at >= w.a && b.end <= w.b + 0.01);
  const SFX: [string, number, number][] = [
    ...[...BEHIND, ...FRONT].map((b) => ["woosh.wav", b.at - 0.05, 0.4] as [string, number, number]),
    ...ROOMS.map((r) => ["ui-pop.wav", r.at, 0.3] as [string, number, number]),
    ["ui-riser.wav", CUT - 1.3, 0.25], ["snap.wav", CUT, 0.4],
  ];
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Sequence durationInFrames={f2(CUT)}>
          <OffthreadVideo src={staticFile("u477/base.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.06) saturate(1.12)" }} />
        </Sequence>
        {BEHIND.filter(inWin).map((b) => <Hero key={b.text} {...b} />)}
        {WINS.map((w) => (
          <Sequence key={`fg${w.a}`} from={f2(w.a)} durationInFrames={f2(w.b) - f2(w.a)}>
            <OffthreadVideo src={staticFile(`u477/${w.fg}`)} transparent muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.06) saturate(1.12)" }} />
          </Sequence>))}
        {FRONT.map((b) => <Hero key={b.text} {...b} />)}
      </AbsoluteFill>
      <RoomChip />
      <Word />
      <EndCard />
      {SFX.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, f2(at))} durationInFrames={60}><Audio src={staticFile(`sfx/re/${s}`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
