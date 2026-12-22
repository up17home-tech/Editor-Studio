// House tour re-edit in a dark cinematic "text behind subject" style.
// base.mp4 = upright 1080x1920 source; fg_<start>.webm = person cutouts (alpha) for the text-behind windows.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import WORDS from "./words.json";

const FPS = 30;
const CUT = 51.6;            // source ends here (creator's Instagram end card is cut)
const CARD = 3.4;            // our brand card
export const CT_FRAMES = Math.round((CUT + CARD) * FPS);
const f2 = (s: number) => Math.round(s * FPS);

const RED = "#e0262f", CREAM = "#f4ede4";
const F = { bold: "CTAnton, Impact, sans-serif", serif: "CTPlayfair, Georgia, serif", body: "CTInter, sans-serif" };

const useFonts = () => {
  const [h] = useState(() => delayRender("ct fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("CTAnton", `url(${staticFile("fonts/Anton-Regular.ttf")})`).load(),
      new FontFace("CTPlayfair", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
      new FontFace("CTInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("CTInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---- text-behind-subject windows ---------------------------------------------------------------
type Win = { a: number; b: number; fg: string; big: string; small?: string; arc?: string; y: number; size: number };
const WINS: Win[] = [
  { a: 0.2, b: 4.5, fg: "fg_0.2.webm", big: "PRIVACY", small: "more space &", y: 470, size: 300 },
  { a: 12.4, b: 16.2, fg: "fg_12.4.webm", big: "WELCOME", arc: "right as you walk in", y: 430, size: 290 },
  { a: 33.2, b: 36.6, fg: "fg_33.2.webm", big: "BASEMENT", small: "my favorite part", y: 420, size: 250 },
  { a: 43.8, b: 48.0, fg: "fg_43.8.webm", big: "SPACE", small: "plenty of", y: 440, size: 330 },
];

const Grade: React.CSSProperties = { filter: "contrast(1.14) saturate(0.82) brightness(0.9) sepia(0.12)" };

const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none",
    background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(25,0,0,.55) 85%, rgba(10,0,0,.8) 100%)" }} />
);

const BigWord: React.FC<{ w: Win }> = ({ w }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lf = f - f2(w.a);
  const k = spring({ frame: lf - 3, fps, config: { damping: 14, stiffness: 120 } });
  const out = interpolate(f, [f2(w.b) - 8, f2(w.b)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chars = w.big.split("");
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: w.y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        {chars.map((c, i) => {
          const s = spring({ frame: lf - 2 - i * 2, fps, config: { damping: 13, stiffness: 170 } });
          return <span key={i} style={{ fontFamily: F.bold, fontSize: w.size, color: RED, lineHeight: 0.9, display: "inline-block",
            transform: `translateY(${(1 - s) * -160}px) scaleY(${0.7 + s * 0.3})`, opacity: s,
            textShadow: "0 10px 40px rgba(0,0,0,.45)" }}>{c}</span>;
        })}
      </div>
      {w.small && <div style={{ position: "absolute", top: w.y - 92, left: 0, right: 0, textAlign: "center", fontFamily: F.serif, fontStyle: "italic",
        fontSize: 78, color: CREAM, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>{w.small}</div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: w.y - 40 - k * 0, transform: `scaleX(${k})`, height: 0 }} />
    </AbsoluteFill>
  );
};

const ArcText: React.FC<{ text: string; a: number; b: number; cy: number }> = ({ text, a, b, cy }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const k = spring({ frame: f - f2(a) - 4, fps, config: { damping: 15 } });
  const out = interpolate(f, [f2(b) - 8, f2(b)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: Math.min(k, out), transform: `rotate(${(1 - k) * -20}deg)`, transformOrigin: `540px ${cy + 300}px` }}>
      <svg width={1080} height={1920}>
        <defs><path id={`arc${a}`} d={`M 170 ${cy + 240} A 380 380 0 0 1 910 ${cy + 240}`} /></defs>
        <text fontFamily={F.body} fontWeight={900} fontSize={68} letterSpacing={10} fill={CREAM} style={{ textTransform: "uppercase" }}>
          <textPath href={`#arc${a}`} startOffset="50%" textAnchor="middle">{text.toUpperCase()}</textPath>
        </text>
      </svg>
    </AbsoluteFill>
  );
};

// ---- spec card (white, big red numbers) ------------------------------------------------------------
const SPECS = [{ n: "4", l: "BED", at: 9.5 }, { n: "3", l: "BATH", at: 10.3 }, { n: "4.3", l: "ACRES", at: 11.6 }];
const SpecCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = 9.2, b = 12.9;
  if (f < f2(a) - 2 || f > f2(b) + 10) return null;
  const inK = spring({ frame: f - f2(a), fps, config: { damping: 18, stiffness: 140 } });
  const outK = interpolate(f, [f2(b) - 6, f2(b) + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 820, background: CREAM,
        transform: `translateY(${(1 - inK) * -860 - outK * 860}px)`, boxShadow: "0 30px 60px rgba(0,0,0,.45)",
        display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 46, paddingBottom: 90 }}>
        {SPECS.map((s, i) => {
          const k = spring({ frame: f - f2(s.at), fps, config: { damping: 11, stiffness: 190 } });
          return <div key={i} style={{ textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 60}px)` }}>
            <div style={{ fontFamily: F.bold, fontSize: 250, color: RED, lineHeight: 0.85 }}>{s.n}</div>
            <div style={{ fontFamily: F.serif, fontStyle: "italic", fontSize: 64, color: "#222" }}>{s.l.toLowerCase()}</div>
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---- stacked feature words over basement b-roll --------------------------------------------------
const FEAT = [{ t: "FULL KITCHEN", at: 40.7 }, { t: "BEDROOM", at: 41.95 }, { t: "BATHROOM", at: 42.85 }];
const Features: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < f2(40.5) || f > f2(43.9)) return null;
  const cur = [...FEAT].reverse().find((x) => f >= f2(x.at));
  if (!cur) return null;
  const k = spring({ frame: f - f2(cur.at), fps, config: { damping: 12, stiffness: 200 } });
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: F.serif, fontStyle: "italic", fontSize: 70, color: CREAM, marginBottom: 6, textShadow: "0 4px 18px rgba(0,0,0,.7)" }}>its very own</div>
    <div style={{ fontFamily: F.bold, fontSize: 190, color: RED, transform: `scale(${1.3 - k * 0.3})`, opacity: k, lineHeight: 0.95,
      textShadow: "0 8px 40px rgba(0,0,0,.6)" }}>{cur.t}</div>
  </AbsoluteFill>;
};

// ---- captions (small, mixed serif + bold) -----------------------------------------------------------
type Wd = { w: string; s: number; e: number };
const words = (WORDS as Wd[]).filter((w) => w.s < CUT);
const BUSY = [[0.2, 4.5], [9.2, 12.9], [12.4, 16.2], [33.2, 36.6], [40.5, 43.9], [43.8, 48.0]];
const EMPH = new Set(["space", "privacy", "home", "acres", "open", "hardwood", "kitchen", "downstairs", "favorite", "basement", "extra", "options", "coleman", "definitely"]);
const chunks: Wd[][] = (() => {
  const out: Wd[][] = []; let cur: Wd[] = [];
  words.forEach((w, i) => { cur.push(w); const n = words[i + 1];
    if (/[.,!?]$/.test(w.w) || cur.length >= 3 || !n || n.s - w.e > 0.4) { out.push(cur); cur = []; } });
  return out;
})();
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (BUSY.some(([a, b]) => t >= a && t < b)) return null;
  const i = chunks.findIndex((c, j) => t >= c[0].s - 0.05 && t < Math.min(chunks[j + 1]?.[0].s ?? 1e9, c[c.length - 1].e + 0.5));
  if (i < 0) return null;
  const c = chunks[i];
  return <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 380 }}>
    <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center", maxWidth: 920, alignItems: "baseline" }}>
      {c.map((w, j) => {
        const k = spring({ frame: f - f2(w.s), fps, config: { damping: 14, stiffness: 220 } });
        const em = EMPH.has(w.w.toLowerCase().replace(/[.,]/g, ""));
        return <span key={j} style={{ opacity: k, transform: `translateY(${(1 - k) * 18}px)`, display: "inline-block",
          fontFamily: em ? F.serif : F.body, fontStyle: em ? "italic" : "normal", fontWeight: em ? 400 : 900,
          fontSize: em ? 76 : 58, color: em ? RED : "#fff", textTransform: em ? "none" : "uppercase",
          textShadow: "0 3px 14px rgba(0,0,0,.85)" }}>{w.w.replace(/[.,]$/, "")}</span>;
      })}
    </div>
  </AbsoluteFill>;
};

// ---- brand end card ----------------------------------------------------------------------------------
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lf = f - f2(CUT); if (lf < 0) return null;
  const k = spring({ frame: lf - 4, fps, config: { damping: 14 } }); const k2 = spring({ frame: lf - 14, fps, config: { damping: 16 } });
  return <AbsoluteFill style={{ background: `rgba(0,0,0,${Math.min(1, lf / 8)})`, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
    <div style={{ width: 170, height: 170, borderRadius: 40, overflow: "hidden", transform: `scale(${k})`, marginBottom: 40 }}>
      <Img src={staticFile("u079/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    <div style={{ fontFamily: F.bold, fontSize: 96, color: "#fff", letterSpacing: 4, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>LEADPILOT <span style={{ color: RED }}>AI</span></div>
    <div style={{ fontFamily: F.serif, fontStyle: "italic", fontSize: 54, color: CREAM, opacity: k2, marginTop: 6 }}>real estate reels that sell</div>
    <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 34, color: "#aaa", opacity: k2, marginTop: 40, lineHeight: 1.6, textAlign: "center" }}>
      hello@leadpilotaiagency.in<br />leadpilotaiagency.in</div>
  </AbsoluteFill>;
};

// ---- main ------------------------------------------------------------------------------------------------
const PUNCH: [number, number][] = [[0, 1.0], [5.6, 1.06], [8.2, 1.0], [16.0, 1.08], [18.9, 1.0], [21.4, 1.1], [24.5, 1.0], [36.2, 1.08], [38.5, 1.0], [47.0, 1.06]];
const zoomAt = (t: number) => { let i = 0; while (i < PUNCH.length - 1 && PUNCH[i + 1][0] <= t) i++;
  const prev = i ? PUNCH[i - 1][1] : 1; return interpolate(t - PUNCH[i][0], [0, 0.25], [prev, PUNCH[i][1]], { extrapolateRight: "clamp" }); };

export const CinemaTour: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(); const t = f / FPS;
  const z = zoomAt(t);
  const SFX: [string, number, number][] = [
    ...WINS.map((w) => ["woosh.wav", w.a + 0.05, 0.45] as [string, number, number]),
    ...SPECS.map((s) => ["ui-pop.wav", s.at, 0.4] as [string, number, number]),
    ...FEAT.map((s) => ["snap.wav", s.at, 0.35] as [string, number, number]),
    ["woosh.wav", 9.15, 0.4], ["ui-riser.wav", CUT - 1.4, 0.3], ["woosh.wav", CUT, 0.5],
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Sequence durationInFrames={f2(CUT)}>
          <OffthreadVideo src={staticFile("u079/base.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover", ...Grade }} />
        </Sequence>
        {WINS.map((w) => (f >= f2(w.a) && f < f2(w.b) ? <BigWord key={w.a} w={w} /> : null))}
        {WINS.map((w) => (
          <Sequence key={`fg${w.a}`} from={f2(w.a)} durationInFrames={f2(w.b) - f2(w.a)}>
            <OffthreadVideo src={staticFile(`u079/${w.fg}`)} transparent muted style={{ width: "100%", height: "100%", objectFit: "cover", ...Grade }} />
          </Sequence>))}
        {WINS.filter((w) => w.arc).map((w) => <ArcText key={`a${w.a}`} text={w.arc!} a={w.a} b={w.b} cy={w.y - 200} />)}
      </AbsoluteFill>
      <Vignette />
      <SpecCard />
      <Features />
      <Captions />
      <EndCard />
      {SFX.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, f2(at))} durationInFrames={60}><Audio src={staticFile(`sfx/re/${s}`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
