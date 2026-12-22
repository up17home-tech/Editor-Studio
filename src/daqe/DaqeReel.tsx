// Realtor house-tour reel: kinetic typography + floating UI mockups + brand outro.
// Edit timings in T (seconds). Words come from Whisper (transcript.json).
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import WORDS from "./transcript.json";

export const DQ_FPS = 30;
export const DQ_FRAMES = Math.round(39.5 * DQ_FPS);

export type DaqeProps = { brand: string; email: string; website: string; tagline: string };
export const daqeDefaults: DaqeProps = {
  brand: "LEADPILOT AI AGENCY",
  email: "hello@leadpilotaiagency.in",
  website: "leadpilotaiagency.in",
  tagline: "Real estate reels that sell homes",
};

// ---- timing (seconds) -------------------------------------------------------
const T = {
  uiIn: 4.6, uiOut: 10.3,          // talking head -> floating card on off-white
  badgesIn: 10.9, badgesOut: 16.3, // circular feature icons
  cardsIn: 16.3, cardsOut: 18.6,   // stacked glass cards
  outro: 34.4,
};
const C = { white: "#ffffff", coral: "#ff4d5e", gold: "#ffc857", ink: "#101014", paper: "#f4f1ec" };
const F = {
  bold: "DQAnton, Impact, sans-serif",
  body: "DQInter, Inter, sans-serif",
  script: "DQCaveat, cursive",
  fancy: "DQVibes, cursive",
};

// words styled as punchy keywords / script emphasis
const KEY = new Set(["scroll", "nicest", "spacious", "windows", "open", "concept", "kitchen", "quartz", "countertops",
  "butcher's", "block", "island", "downstairs", "third", "two-car", "garage", "bedroom", "bathroom"]);
const SCRIPT = new Set(["homes", "toured", "plenty", "chill", "out", "inside", "notice"]);
const clean = (w: string) => w.toLowerCase().replace(/[.,!?]/g, "");

// punch-in zoom keyframes: [second, zoom]
const ZOOMS: [number, number][] = [
  [0, 1.0], [2.1, 1.12], [3.9, 1.2], [10.4, 1.0], [12.15, 1.1], [14.05, 1.0], [15.0, 1.12],
  [18.65, 1.0], [19.95, 1.14], [21.6, 1.06], [23.1, 1.16], [25.25, 1.0], [27.65, 1.12],
  [28.45, 1.0], [29.5, 1.1], [30.7, 1.18], [32.7, 1.0], [33.0, 1.16],
];
const SNAPS = ZOOMS.slice(1).map((z) => z[0]);

// curved text accents (around the speaker's head)
const ARCS = [
  { from: 2.1, to: 4.5, text: "one of the nicest homes", color: C.gold, font: F.fancy, size: 92 },
  { from: 19.9, to: 22.0, text: "quartz countertops", color: C.white, font: F.script, size: 96 },
  { from: 27.6, to: 29.3, text: "just to chill out", color: C.gold, font: F.fancy, size: 96 },
];

const s2f = (s: number) => Math.round(s * DQ_FPS);

// ---- helpers ----------------------------------------------------------------
const useFonts = () => {
  const [h] = useState(() => delayRender("dq fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("DQAnton", `url(${staticFile("fonts/Anton-Regular.ttf")})`).load(),
      new FontFace("DQInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "400 600" }).load(),
      new FontFace("DQInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "700 900" }).load(),
      new FontFace("DQCaveat", `url(${staticFile("fonts/Caveat-VF.ttf")})`, { weight: "400 700" }).load(),
      new FontFace("DQVibes", `url(${staticFile("fonts/GreatVibes-Regular.ttf")})`).load(),
    ]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(h); })
      .catch(() => continueRender(h));
  }, [h]);
};

const zoomAt = (t: number) => {
  let i = 0;
  while (i < ZOOMS.length - 1 && ZOOMS[i + 1][0] <= t) i++;
  const [t0, z0] = ZOOMS[i];
  const prev = i > 0 ? ZOOMS[i - 1][1] : z0;
  return interpolate(t - t0, [0, 0.13], [prev, z0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
};

// trauma-style shake right after each punch-in
const shakeAt = (t: number) => {
  let tr = 0;
  for (const s of SNAPS) { const d = t - s; if (d >= 0 && d < 0.25) tr = Math.max(tr, 1 - d / 0.25); }
  const a = tr * tr * 9;
  return { x: Math.sin(t * 91) * a, y: Math.cos(t * 77) * a, r: Math.sin(t * 53) * a * 0.06 };
};

// ---- base video (full frame <-> floating card) -------------------------------
const BaseVideo: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const pin = spring({ frame: f - s2f(T.uiIn), fps, config: { damping: 18, mass: 0.8 } });
  const pout = spring({ frame: f - s2f(T.uiOut), fps, config: { damping: 18, mass: 0.8 } });
  const p = Math.max(0, pin - pout);
  const z = zoomAt(t) * (1 - p) + p * 1;
  const sh = shakeAt(t);
  const scale = interpolate(p, [0, 1], [1, 0.56]);
  const outroFade = interpolate(t, [T.outro - 0.1, T.outro + 0.5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: p > 0.005 ? C.paper : "#000" }}>
      <AbsoluteFill style={{
        transform: `translate(${sh.x}px, ${sh.y + p * -150}px) scale(${scale}) rotate(${sh.r + p * -2}deg)`,
        borderRadius: p * 70, overflow: "hidden", opacity: outroFade,
        boxShadow: p > 0.01 ? `0 ${60 * p}px ${120 * p}px rgba(20,20,30,${0.35 * p})` : undefined,
      }}>
        <OffthreadVideo src={staticFile("daqe/input.mp4")}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- light leak / glow flash ---------------------------------------------------
const LightLeak: React.FC<{ at: number; dur?: number }> = ({ at, dur = 0.8 }) => {
  const f = useCurrentFrame(); const t = f / DQ_FPS - at;
  if (t < -0.1 || t > dur) return null;
  const o = interpolate(t, [-0.1, 0.08, dur], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = interpolate(t, [0, dur], [-200, 400]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: o }}>
      <div style={{ position: "absolute", left: x, top: -300, width: 1300, height: 1500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,180,90,.95) 0%, rgba(255,90,60,.55) 35%, rgba(255,60,60,0) 70%)" }} />
      <div style={{ position: "absolute", right: -300 - x * 0.4, bottom: -200, width: 1100, height: 1100, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,230,160,.9) 0%, rgba(255,200,87,.35) 40%, rgba(0,0,0,0) 70%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(t, [0, 0.06, 0.25], [0, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};

// ---- kinetic captions ------------------------------------------------------------
type W = { w: string; s: number; e: number };
const words = WORDS as W[];
const chunks: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const nxt = words[i + 1];
    const end = /[.,!?]$/.test(w.w) || cur.length >= 3 || !nxt || nxt.s - w.e > 0.35 || KEY.has(clean(nxt.w)) && cur.length >= 2;
    if (end) { out.push(cur); cur = []; }
  });
  return out;
})();

const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t >= T.outro) return null;
  const ch = chunks.find((c, i) => t >= c[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, c[c.length - 1].e + 0.6) : c[c.length - 1].e + 0.6));
  if (!ch) return null;
  const inUI = t > T.uiIn && t < T.uiOut;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: inUI ? 120 : 470 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "0 22px", maxWidth: 940 }}>
        {ch.map((w, i) => {
          const k = clean(w.w); const isKey = KEY.has(k); const isScript = SCRIPT.has(k);
          const sp = spring({ frame: f - s2f(w.s), fps, config: { damping: 11, stiffness: 220, mass: 0.6 } });
          const active = t >= w.s && t < w.e + 0.05;
          const base: React.CSSProperties = {
            display: "inline-block", opacity: Math.min(1, sp * 1.4),
            transform: `translateY(${(1 - sp) * 40}px) scale(${0.6 + sp * 0.4}) rotate(${isKey ? (i % 2 ? 2.5 : -2.5) * (1 - sp * 0.4) : 0}deg)`,
          };
          if (isKey) return <span key={i} style={{ ...base, fontFamily: F.bold, fontSize: 132, lineHeight: 1.0, textTransform: "uppercase", letterSpacing: 1,
            color: active ? C.gold : C.coral, WebkitTextStroke: "3px #000", paintOrder: "stroke fill",
            textShadow: `0 6px 0 rgba(0,0,0,.55), 0 0 ${active ? 34 : 14}px ${active ? "rgba(255,200,87,.8)" : "rgba(255,77,94,.55)"}` }}>{w.w.replace(/[.,]$/, "")}</span>;
          if (isScript) return <span key={i} style={{ ...base, fontFamily: F.script, fontWeight: 700, fontSize: 120, lineHeight: 1.0, color: C.gold,
            textShadow: "0 5px 0 rgba(0,0,0,.6), 0 0 22px rgba(255,200,87,.6)" }}>{w.w.replace(/[.,]$/, "")}</span>;
          return <span key={i} style={{ ...base, fontFamily: F.body, fontWeight: 900, fontSize: 74, lineHeight: 1.15, color: C.white,
            WebkitTextStroke: "2px #000", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,.6), 0 0 12px rgba(0,0,0,.4)" }}>{w.w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---- curved SVG text around the head ---------------------------------------------
const CurvedAccents: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  return <>{ARCS.map((a, i) => {
    if (t < a.from - 0.1 || t > a.to + 0.3) return null;
    const sp = spring({ frame: f - s2f(a.from), fps, config: { damping: 14 } });
    const out = interpolate(t, [a.to, a.to + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const reveal = interpolate(t, [a.from, a.from + 0.7], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <AbsoluteFill key={i} style={{ opacity: Math.min(sp, out), transform: `scale(${0.85 + sp * 0.15}) rotate(${(1 - sp) * -8}deg)` }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs><path id={`arc${i}`} d="M 130 720 A 420 400 0 0 1 950 720" /></defs>
          <text fontFamily={a.font} fontSize={a.size} fill={a.color} stroke="#000" strokeWidth={4} paintOrder="stroke"
            style={{ filter: `drop-shadow(0 0 14px ${a.color === C.gold ? "rgba(255,200,87,.7)" : "rgba(255,255,255,.6)"})` }}>
            <textPath href={`#arc${i}`} startOffset="50%" textAnchor="middle">{a.text}</textPath>
          </text>
          {/* small sparkles at the arc ends */}
          {[150, 930].map((x, j) => <text key={j} x={x} y={j ? 650 : 650} fontSize={56} fill={C.gold} textAnchor="middle"
            opacity={reveal / 100} transform={`rotate(${f * 4} ${x} 632)`}>✦</text>)}
        </svg>
      </AbsoluteFill>
    );
  })}</>;
};

// ---- UI mockups (4.6s - 10.3s) ------------------------------------------------------
const Icon: React.FC<{ kind: string; size?: number; color?: string }> = ({ kind, size = 64, color = "#fff" }) => {
  const p: Record<string, React.ReactNode> = {
    house: <path d="M8 30 L32 10 L56 30 M14 26 V54 H50 V26 M27 54 V40 H37 V54" />,
    pin: <><path d="M32 58 C32 58 14 38 14 26 A18 18 0 0 1 50 26 C50 38 32 58 32 58 Z" /><circle cx="32" cy="26" r="6" /></>,
    key: <><circle cx="22" cy="32" r="10" /><path d="M32 32 H56 M48 32 V40 M54 32 V38" /></>,
    camera: <><rect x="8" y="18" width="48" height="34" rx="6" /><circle cx="32" cy="35" r="10" /><path d="M22 18 L26 11 H38 L42 18" /></>,
    door: <><rect x="16" y="8" width="32" height="50" rx="3" /><circle cx="40" cy="34" r="2.5" /></>,
    expand: <path d="M10 24 V10 H24 M40 10 H54 V24 M54 40 V54 H40 M24 54 H10 V40" />,
    window: <><rect x="10" y="10" width="44" height="44" rx="4" /><path d="M32 10 V54 M10 32 H54" /></>,
    layout: <><rect x="8" y="12" width="48" height="40" rx="4" /><path d="M8 28 H36 M36 12 V52" /></>,
    bed: <path d="M8 46 V18 M8 36 H56 V46 M56 36 V28 A6 6 0 0 0 50 22 H28 V36 M14 30 A4 4 0 1 0 22 30 A4 4 0 1 0 14 30" />,
    bath: <path d="M8 32 H56 V40 A12 12 0 0 1 44 52 H20 A12 12 0 0 1 8 40 Z M16 32 V16 A6 6 0 0 1 28 16 M18 52 L15 58 M46 52 L49 58" />,
  };
  return <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">{p[kind]}</svg>;
};

const PROMPT = "3 bed · 3 bath + sports court";
const UIMockups: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const lf = f - s2f(T.uiIn);
  const vis = interpolate(t, [T.uiIn, T.uiIn + 0.3, T.uiOut - 0.15, T.uiOut + 0.15], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (vis <= 0) return null;
  const pop = (d: number) => spring({ frame: lf - s2f(d), fps, config: { damping: 13, stiffness: 160 } });
  // chat prompt typing
  const typed = Math.floor(interpolate(t, [T.uiIn + 0.5, T.uiIn + 2.3], [0, PROMPT.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cursorOn = Math.floor(f / 8) % 2 === 0;
  const pp = pop(0.15);
  // timeline playhead
  const head = interpolate(t, [T.uiIn + 1.2, T.uiOut], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tp = pop(0.9);
  const apps = [
    { k: "house", x: 70, y: 470, c: "#ff4d5e", d: 1.4 }, { k: "pin", x: 880, y: 560, c: "#2f80ed", d: 1.6 },
    { k: "key", x: 90, y: 1060, c: "#f2a541", d: 1.8 }, { k: "camera", x: 870, y: 1160, c: "#111", d: 2.0 },
  ];
  const clips = [["Exterior", "#ff4d5e", 0.22], ["Living", "#f2a541", 0.2], ["Kitchen", "#2f80ed", 0.2], ["Downstairs", "#8e6cf0", 0.2], ["Garage", "#27ae60", 0.18]] as const;
  return (
    <AbsoluteFill style={{ opacity: vis, pointerEvents: "none" }}>
      {/* chat prompt */}
      <div style={{ position: "absolute", top: 70, left: 60, right: 60, height: 120, borderRadius: 60, background: "#fff",
        boxShadow: "0 20px 50px rgba(0,0,0,.15)", display: "flex", alignItems: "center", gap: 22, padding: "0 34px",
        transform: `translateY(${(1 - pp) * -80}px) scale(${0.9 + pp * 0.1})`, opacity: pp }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: C.coral, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon kind="house" size={40} /></div>
        <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 40, color: C.ink, whiteSpace: "nowrap", overflow: "hidden" }}>
          {PROMPT.slice(0, typed)}<span style={{ display: "inline-block", width: 4, height: 46, marginLeft: 4, verticalAlign: "middle",
            background: C.coral, opacity: cursorOn ? 1 : 0 }} /></div>
      </div>
      {/* floating app icons with 3D tilt */}
      {apps.map((a, i) => {
        const s = pop(a.d); const bob = Math.sin((f + i * 20) / 14) * 10;
        return <div key={i} style={{ position: "absolute", left: a.x, top: a.y + bob, width: 130, height: 130, borderRadius: 34, background: a.c,
          display: "flex", alignItems: "center", justifyContent: "center", opacity: s,
          transform: `perspective(700px) rotateY(${(i % 2 ? -1 : 1) * 22}deg) rotateX(${12 + Math.sin(f / 20 + i) * 6}deg) scale(${s})`,
          boxShadow: "0 26px 40px rgba(0,0,0,.28), inset 0 2px 0 rgba(255,255,255,.35)" }}>
          <Icon kind={a.k} size={70} /></div>;
      })}
      {/* editing / tour timeline */}
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 250, height: 190, borderRadius: 30, background: "rgba(16,16,20,.92)",
        padding: "24px 28px", boxShadow: "0 24px 60px rgba(0,0,0,.3)", opacity: tp, transform: `translateY(${(1 - tp) * 120}px)` }}>
        <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 26, color: "#9a9aa6", marginBottom: 14, letterSpacing: 2 }}>HOME TOUR · TIMELINE</div>
        <div style={{ display: "flex", gap: 8, height: 64 }}>
          {clips.map(([n, c, w], i) => <div key={i} style={{ flex: w, borderRadius: 10, background: c, opacity: 0.9, fontFamily: F.body, fontWeight: 700,
            fontSize: 22, color: "#fff", padding: "8px 10px", overflow: "hidden", whiteSpace: "nowrap",
            transform: `scaleY(${spring({ frame: lf - s2f(1.0 + i * 0.12), fps, config: { damping: 12 } })})` }}>{n}</div>)}
        </div>
        <div style={{ position: "relative", height: 34, marginTop: 10 }}>
          {Array.from({ length: 60 }).map((_, i) => <div key={i} style={{ position: "absolute", left: `${(i / 60) * 100}%`, bottom: 4, width: 4,
            height: 6 + Math.abs(Math.sin(i * 1.7)) * 22, background: "#5ad1a0", borderRadius: 2, opacity: 0.8 }} />)}
          <div style={{ position: "absolute", left: `${head * 100}%`, top: -88, width: 4, height: 124, background: C.gold, boxShadow: "0 0 12px #ffc857" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---- circular feature badges (10.9 - 16.3) ------------------------------------------
const BADGES = [
  { k: "door", label: "Entry", at: 11.1 }, { k: "expand", label: "Spacious", at: 12.18 },
  { k: "window", label: "Large windows", at: 14.08 }, { k: "layout", label: "Open concept", at: 15.0 },
];
const Badges: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t < T.badgesIn - 0.2 || t > T.badgesOut + 0.4) return null;
  const out = interpolate(t, [T.badgesOut, T.badgesOut + 0.35], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34, opacity: out }}>
      {BADGES.map((b, i) => {
        const s = spring({ frame: f - s2f(b.at), fps, config: { damping: 9, stiffness: 200 } });
        const glow = interpolate(t - b.at, [0, 0.15, 0.9], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: Math.min(1, s * 1.5),
            transform: `scale(${s}) translateY(${(1 - s) * -30}px)` }}>
            <div style={{ width: 150, height: 150, borderRadius: 75, background: "rgba(16,16,20,.55)", border: `3px solid ${C.gold}`,
              display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(8px)",
              boxShadow: `0 0 ${20 + glow * 40}px rgba(255,200,87,${0.35 + glow * 0.5}), inset 0 0 20px rgba(255,200,87,.25)` }}>
              <Icon kind={b.k} size={76} color={glow > 0.6 ? C.gold : "#fff"} /></div>
            <div style={{ fontFamily: F.body, fontWeight: 900, fontSize: 28, color: "#fff", textTransform: "uppercase", letterSpacing: 1,
              textShadow: "0 3px 8px rgba(0,0,0,.8)" }}>{b.label}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---- stacked glass cards (16.3 - 18.6) ------------------------------------------------
const CARDS = [
  { n: "01", label: "Main floor", icon: "house", at: 16.3 },
  { n: "02", label: "Bedroom", icon: "bed", at: 17.3 },
  { n: "03", label: "Bathroom", icon: "bath", at: 18.0 },
];
const StackedCards: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t < T.cardsIn - 0.1 || t > T.cardsOut + 0.5) return null;
  const out = interpolate(t, [T.cardsOut, T.cardsOut + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = CARDS.filter((c) => t >= c.at - 0.05).length;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {CARDS.map((c, i) => {
        const s = spring({ frame: f - s2f(c.at), fps, config: { damping: 15, stiffness: 140 } });
        const depth = Math.max(0, shown - 1 - i); // newer cards sit on top, older pushed back
        const y = 260 + i * 34 - depth * 6; const x = interpolate(s, [0, 1], [700, 0]) + out * 900;
        return (
          <div key={i} style={{ position: "absolute", right: 50, top: y, width: 470, height: 150, borderRadius: 30,
            background: "rgba(255,255,255,.16)", border: "1.5px solid rgba(255,255,255,.45)", backdropFilter: "blur(14px)",
            boxShadow: "0 20px 50px rgba(0,0,0,.35)", display: "flex", alignItems: "center", gap: 22, padding: "0 28px",
            transform: `translateX(${x}px) scale(${1 - depth * 0.06}) rotate(${-3 + i * 2}deg)`, filter: depth ? `blur(${depth * 1.5}px)` : undefined,
            opacity: s * (1 - depth * 0.25) }}>
            <div style={{ fontFamily: F.bold, fontSize: 64, color: C.gold }}>{c.n}</div>
            <div style={{ fontFamily: F.body, fontWeight: 900, fontSize: 40, color: "#fff", flex: 1, textShadow: "0 2px 10px rgba(0,0,0,.5)" }}>{c.label}</div>
            <Icon kind={c.icon} size={60} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- brand outro -------------------------------------------------------------------------
const Outro: React.FC<DaqeProps> = ({ brand, email, website, tagline }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lf = f - s2f(T.outro); if (lf < 0) return null;
  const bg = interpolate(lf, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const logo = spring({ frame: lf - 6, fps, config: { damping: 12 } });
  const words = brand.split(" ");
  const line = spring({ frame: lf - 40, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ background: `rgba(6,6,9,${bg})`, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,77,94,.22) 0%, rgba(255,200,87,.08) 30%, rgba(0,0,0,0) 60%)", opacity: bg }} />
      <div style={{ width: 230, height: 230, borderRadius: 60, overflow: "hidden", transform: `scale(${logo}) rotate(${(1 - logo) * -25}deg)`,
        boxShadow: `0 0 ${40 + Math.sin(lf / 8) * 15}px rgba(255,77,94,.6)`, marginBottom: 60, background: "#fff" }}>
        <Img src={staticFile("daqe/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 28px", maxWidth: 980 }}>
        {words.map((w, i) => {
          const s = spring({ frame: lf - 14 - i * 5, fps, config: { damping: 12, stiffness: 180 } });
          return <span key={i} style={{ fontFamily: F.bold, fontSize: 128, color: "#fff", lineHeight: 1.05, display: "inline-block",
            opacity: s, transform: `translateY(${(1 - s) * 60}px)`,
            textShadow: `0 0 ${24 + Math.sin(lf / 6 + i) * 10}px rgba(255,77,94,.9), 0 0 60px rgba(255,200,87,.35)` }}>{w}</span>;
        })}
      </div>
      <div style={{ fontFamily: F.fancy, fontSize: 84, color: C.gold, marginTop: 18, opacity: line, transform: `translateY(${(1 - line) * 30}px)`,
        textShadow: "0 0 20px rgba(255,200,87,.6)" }}>{tagline}</div>
      <div style={{ width: 640 * line, height: 3, background: `linear-gradient(90deg, transparent, ${C.coral}, transparent)`, margin: "44px 0" }} />
      {[email, website].map((x, i) => {
        const s = spring({ frame: lf - 52 - i * 8, fps, config: { damping: 16 } });
        return <div key={i} style={{ fontFamily: F.body, fontWeight: 600, fontSize: 46, color: "#e9e9ee", opacity: s, marginBottom: 14,
          transform: `translateY(${(1 - s) * 20}px)` }}>{x}</div>;
      })}
    </AbsoluteFill>
  );
};

// ---- SFX ------------------------------------------------------------------------------
const sfx = (n: string) => staticFile(`sfx/re/${n}`);
const SFX: { at: number; f: string; v: number }[] = [
  { at: 0, f: "woosh.wav", v: 0.5 },
  { at: T.uiIn - 0.15, f: "woosh.wav", v: 0.45 },
  { at: T.uiIn + 1.4, f: "ui-pops.wav", v: 0.35 },
  { at: T.uiOut - 0.15, f: "woosh.wav", v: 0.45 },
  ...BADGES.map((b) => ({ at: b.at, f: "ui-pop.wav", v: 0.4 })),
  ...CARDS.map((c) => ({ at: c.at, f: "ui-pop.wav", v: 0.35 })),
  ...[19.95, 23.1, 30.7, 33.0].map((s) => ({ at: s, f: "snap.wav", v: 0.3 })),
  { at: T.outro - 1.6, f: "ui-riser.wav", v: 0.35 },
  { at: T.outro, f: "woosh.wav", v: 0.5 },
];

// ---- main ------------------------------------------------------------------------------
export const DaqeReel: React.FC<DaqeProps> = (props) => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <BaseVideo />
      <UIMockups />
      <Badges />
      <StackedCards />
      <CurvedAccents />
      <Captions />
      <LightLeak at={0} dur={0.9} />
      <LightLeak at={T.uiIn - 0.05} dur={0.6} />
      <LightLeak at={T.uiOut - 0.05} dur={0.6} />
      <Outro {...props} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, s2f(s.at))} durationInFrames={60}>
          <Audio src={sfx(s.f)} volume={s.v} />
        </Sequence>
      ))}
      {/* typing sound under the chat prompt */}
      <Sequence from={s2f(T.uiIn + 0.5)} durationInFrames={s2f(1.8)}><Audio src={sfx("typing.wav")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
