import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import WORDS from "../../public/barrett/words.json";

// Spec re-edit for a realtor reel (The Barrett Team, Redding CA): warm "golden hour" grade,
// big keywords BEHIND the person (cut-out fg.webm), new caption box that covers the old burned-in captions,
// floating 3D cards, end card. Source 59.3 s @ 24 fps → 30 fps.
export const BARRETT_FRAMES = 1779;
const SANS = "LPInter, Inter, sans-serif";
const SERIF = "LPPlayfair, serif";
const EMOJI = "LPEmoji";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = { cream: "#fff4e2", sun: "#ff7a3d", gold: "#ffc861", teal: "#0f3b3a", ink: "#13201f" };

const FONTS: [string, string, string][] = [
  ["LPInter", "fonts/Inter-Black.otf", "900"],
  ["LPInter", "fonts/Inter-ExtraBold.otf", "800"],
  ["LPInter", "fonts/Inter-SemiBold.otf", "600"],
  ["LPPlayfair", "fonts/PlayfairDisplay-Italic.ttf", "400 900"],
  ["LPEmoji", "fonts/NotoColorEmoji.ttf", "400"],
];
const useFonts = () => {
  const [h] = useState(() => delayRender("barrett fonts"));
  useEffect(() => {
    Promise.all(FONTS.map(([fam, file, weight]) =>
      new FontFace(fam, `url(${staticFile(file)})`, { weight, style: fam === "LPPlayfair" ? "italic" : "normal" })
        .load().then((f) => document.fonts.add(f)),
    )).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ---------- big words behind the person ----------
type Look = "sun" | "cream" | "serif" | "coral" | "neon" | "emoji";
type Big = { at: number; out: number; text: string; look: Look; top?: number; front?: boolean };
const BIG: Big[] = [
  { at: 0.0, out: 1.25, text: "HUH.", look: "cream" },
  { at: 1.34, out: 3.25, text: "REALTOR?", look: "coral" },
  { at: 4.12, out: 5.1, text: "WORTH IT", look: "sun" },
  { at: 7.74, out: 9.3, text: "BEST AD", look: "sun" },
  { at: 9.5, out: 11.0, text: "Faith", look: "serif" },
  { at: 11.04, out: 13.85, text: "REDDING", look: "sun" },
  { at: 15.66, out: 17.25, text: "PARKS", look: "cream", top: 520 },
  { at: 17.44, out: 19.0, text: "COMMUTE", look: "cream" },
  { at: 19.42, out: 20.9, text: "FRIDAY\nNIGHTS", look: "neon", top: 420, front: true },
  { at: 20.94, out: 21.95, text: "LOCAL\nSHOWS", look: "neon", top: 420, front: true },
  { at: 23.24, out: 24.6, text: "GROWTH", look: "sun" },
  { at: 24.94, out: 25.75, text: "Palomar", look: "serif", top: 520 },
  { at: 25.8, out: 26.9, text: "D.R. Horton", look: "serif", top: 520 },
  { at: 31.2, out: 31.82, text: "BURGERS", look: "sun" },
  { at: 31.84, out: 33.05, text: "COFFEE", look: "cream" },
  { at: 34.16, out: 35.3, text: "BOTTOM\nLINE", look: "cream" },
  { at: 35.4, out: 37.35, text: "BARRETT\nTEAM", look: "sun" },
  { at: 42.0, out: 43.15, text: "THRIVE", look: "sun" },
  { at: 43.3, out: 44.45, text: "INSIDE\nSCOOP", look: "cream" },
  { at: 47.1, out: 48.35, text: "DM ME", look: "coral", top: 560 },
  { at: 50.0, out: 51.05, text: "🍔", look: "emoji", top: 540 },
  { at: 52.26, out: 53.9, text: "WOW.", look: "cream" },
  { at: 55.92, out: 57.4, text: "WHO TO\nCALL", look: "sun" },
];
const shadow = "0 14px 50px rgba(0,0,0,.35)";
const LOOKS: Record<Look, React.CSSProperties> = {
  sun: { background: `linear-gradient(180deg,${C.gold} 10%,${C.sun} 90%)`, WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 12px 30px rgba(0,0,0,.35))" },
  cream: { color: C.cream, textShadow: shadow },
  coral: { color: "#ff4f4f", textShadow: shadow },
  neon: { color: "#ffe9f6", textShadow: "0 0 24px #ff3ea5, 0 0 60px #ff3ea5, 0 0 110px rgba(255,62,165,.7)" },
  serif: { fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, letterSpacing: -2, color: C.cream, textShadow: shadow },
  emoji: { fontFamily: EMOJI },
};

const BigWord: React.FC<{ b: Big }> = ({ b }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = Math.round(b.at * fps), e = Math.round(b.out * fps);
  if (f < s - 1 || f > e + 6) return null;
  const sp = spring({ frame: f - s, fps, config: { damping: 14, stiffness: 170 } });
  const out = interpolate(f, [e, e + 6], [1, 0], clamp);
  const lines = b.text.split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  const serif = b.look === "serif";
  const size = b.look === "emoji" ? 360 : Math.min(serif ? 300 : 330, 1000 / (longest * (serif ? 0.5 : 0.66)));
  return (
    <div style={{
      position: "absolute", top: b.top ?? 300, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 900,
      fontSize: size, letterSpacing: serif ? -2 : -0.045 * size, lineHeight: 0.9, whiteSpace: "pre",
      opacity: Math.min(sp * 1.4, 1) * out, transform: `scale(${0.78 + 0.22 * sp}) translateY(${(1 - sp) * 70}px)`,
      filter: `blur(${(1 - sp) * 12}px)`, ...LOOKS[b.look],
    }}>{b.text}</div>
  );
};

// ---------- caption box (covers burned-in captions at y≈1140–1250) ----------
type W = [string, number, number];
const ws = WORDS as W[];
const CH: W[][] = [];
for (const w of ws) {
  const cur = CH[CH.length - 1];
  const prev = cur?.[cur.length - 1];
  const brk = !cur || cur.length >= 3 || /[.,?!]$/.test(prev![0]) || w[1] - prev![2] > 0.35;
  if (brk) CH.push([w]); else cur.push(w);
}
const CaptionBox: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const endFade = interpolate(t, [57.1, 57.5], [1, 0], clamp);
  if (endFade <= 0) return null;
  const inBadge = t > 35.8 && t < 42.1;
  let ci = CH.findIndex((c, k) => t >= c[0][1] - 0.05 && (k === CH.length - 1 || t < CH[k + 1][0][1] - 0.05));
  if (ci < 0) ci = 0;
  const chunk = CH[ci];
  const pop = spring({ frame: f - Math.round((chunk[0][1] - 0.05) * fps), fps, config: { damping: 15, stiffness: 220 } });
  const chars = chunk.reduce((n, w) => n + w[0].length + 1, -1);
  const fs = Math.min(66, 840 / (chars * 0.66));
  return (
    <div style={{ position: "absolute", top: 1108, left: 70, width: 940, height: 172, opacity: endFade, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "rgba(14,34,33,.82)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", border: "2px solid rgba(255,244,226,.18)", boxShadow: "0 18px 50px rgba(0,0,0,.35)" }} />
      <div style={{ position: "absolute", left: 34, top: 18, fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: C.gold, opacity: inBadge ? 0 : 0.85 }}>THE BARRETT TEAM</div>
      <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: fs, letterSpacing: -1.5, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${0.9 + 0.1 * pop}) translateY(${8 + (1 - pop) * 14}px)`, opacity: pop }}>
        {chunk.map((w, k) => {
          const on = t >= w[1] - 0.03;
          return <span key={k} style={{ color: on ? (t < w[2] + 0.12 ? C.sun : C.cream) : "rgba(255,244,226,.35)", marginRight: k < chunk.length - 1 ? 20 : 0 }}>{w[0].replace(/[,]$/, "")}</span>;
        })}
      </div>
    </div>
  );
};

// ---------- floating 3D cards ----------
const Card: React.FC<{ at: number; out: number; x: number; y: number; tilt: number; w?: number; dark?: boolean; children: React.ReactNode }> = ({ at, out, x, y, tilt, w = 360, dark, children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = Math.round(at * fps), e = Math.round(out * fps);
  if (f < s || f > e + 8) return null;
  const sp = spring({ frame: f - s, fps, config: { damping: 13 } });
  const o = interpolate(f, [e, e + 8], [1, 0], clamp);
  const bob = Math.sin((f - s) / 15) * 8;
  return (
    <div style={{ position: "absolute", left: x, top: y + bob, width: w, perspective: 900, opacity: sp * o }}>
      <div style={{
        transform: `rotateY(${tilt * (1.6 - sp * 0.6)}deg) scale(${0.6 + 0.4 * sp})`, borderRadius: 28, padding: 24, fontFamily: SANS,
        background: dark ? "rgba(14,34,33,.9)" : "rgba(255,248,236,.96)", color: dark ? C.cream : C.ink,
        boxShadow: "0 22px 60px rgba(0,0,0,.45)", border: dark ? "2px solid rgba(255,200,97,.35)" : "none",
      }}>{children}</div>
    </div>
  );
};
const Lbl: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = "#8a6f55" }) => (
  <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 3, color: c, textTransform: "uppercase" }}>{children}</div>
);
const E: React.FC<{ children: string }> = ({ children }) => <span style={{ fontFamily: EMOJI }}>{children}</span>;

const Tick: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f - Math.round(at * fps), fps, config: { damping: 12 } });
  return <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12, opacity: sp, transform: `translateX(${(1 - sp) * 30}px)` }}>
    <div style={{ width: 40, height: 40, borderRadius: 20, background: C.sun, color: "#fff", fontSize: 26, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp})` }}>✓</div>
    <div style={{ fontSize: 34, fontWeight: 800 }}>{children}</div>
  </div>;
};

const Growth: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = interpolate(f, [22.6 * fps, 24.2 * fps], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pts = [[0, 92], [55, 80], [110, 84], [165, 60], [220, 48], [275, 22], [312, 8]];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return <svg width="312" height="100" style={{ marginTop: 10 }}>
    <path d={d} fill="none" stroke={C.sun} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>;
};

const Pin: React.FC<{ at: number; out: number; x: number; y: number; name: string }> = ({ at, out, x, y, name }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = Math.round(at * fps), e = Math.round(out * fps);
  if (f < s || f > e + 8) return null;
  const sp = spring({ frame: f - s, fps, config: { damping: 9, stiffness: 160 } });
  const o = interpolate(f, [e, e + 8], [1, 0], clamp);
  return <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - sp) * -120}px)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ background: C.cream, color: C.ink, fontFamily: SANS, fontWeight: 900, fontSize: 40, padding: "14px 28px", borderRadius: 40, boxShadow: "0 16px 40px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}><E>📍</E> {name}</div>
    <div style={{ width: 4, height: 70, background: C.cream }} />
    <div style={{ width: 26, height: 26, borderRadius: 13, background: C.sun, border: `5px solid ${C.cream}`, transform: `scale(${sp})` }} />
  </div>;
};

// covers the burned-in "TOP 5 AGENT IN SHASTA COUNTY ★★★★★" (y≈1390–1500, 35.9–42.0 s)
const AgentBadge: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t < 35.7 || t > 42.4) return null;
  const sp = spring({ frame: f - Math.round(35.7 * fps), fps, config: { damping: 14 } });
  const o = interpolate(t, [42.05, 42.4], [1, 0], clamp);
  return <div style={{ position: "absolute", top: 1355, left: 30, width: 1020, height: 300, opacity: sp * o, transform: `scale(${0.85 + 0.15 * sp})` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: "rgba(14,34,33,.86)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", border: `2px solid rgba(255,200,97,.45)` }} />
    <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SANS }}>
      <div style={{ fontWeight: 900, fontSize: 52, color: C.cream, letterSpacing: -1 }}>TOP 5 AGENT <span style={{ color: C.gold }}>· SHASTA COUNTY</span></div>
      <div style={{ display: "flex", gap: 18, marginTop: 6 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const s2 = spring({ frame: f - Math.round(36.0 * fps) - i * 4, fps, config: { damping: 10 } });
          return <div key={i} style={{ fontSize: 64, color: C.gold, transform: `scale(${s2}) rotate(${(1 - s2) * 90}deg)` }}>★</div>;
        })}
      </div>
      <div style={{ fontWeight: 800, fontSize: 38, color: C.cream, marginTop: 4 }}>270+ five-star reviews</div>
    </div>
  </div>;
};

const Chip: React.FC<{ at: number; y: number; x: number; children: React.ReactNode }> = ({ at, y, x, children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t < at || t > 47.3) return null;
  const sp = spring({ frame: f - Math.round(at * fps), fps, config: { damping: 11 } });
  const o = interpolate(t, [46.95, 47.3], [1, 0], clamp);
  return <div style={{ position: "absolute", left: x, top: y + Math.sin(f / 13 + x) * 6, opacity: sp * o, transform: `scale(${sp})`, background: "rgba(255,248,236,.96)", color: C.ink, fontFamily: SANS, fontWeight: 900, fontSize: 38, padding: "16px 30px", borderRadius: 40, boxShadow: "0 16px 44px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}>{children}</div>;
};

const AdMeter: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = interpolate(f, [53.0 * fps, 54.6 * fps], [0.86, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <Card at={52.9} out={55.85} x={60} y={430} tilt={18} w={420}>
    <Lbl>Ad watched</Lbl>
    <div style={{ fontSize: 66, fontWeight: 900, marginTop: 4 }}>{Math.round(p * 100)}% <E>{p >= 1 ? "🏆" : "⏳"}</E></div>
    <div style={{ height: 18, borderRadius: 9, background: "#e9dfd2", marginTop: 12, overflow: "hidden" }}>
      <div style={{ width: `${p * 100}%`, height: "100%", background: `linear-gradient(90deg,${C.gold},${C.sun})` }} />
    </div>
  </Card>;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = Math.round(56.9 * fps);
  if (f < s) return null;
  const sp = spring({ frame: f - s, fps, config: { damping: 14 } });
  const sp2 = spring({ frame: f - s - 10, fps, config: { damping: 11 } });
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(14,34,33,0) 35%,rgba(14,34,33,.85) 70%)", opacity: sp }} />
    <div style={{ position: "absolute", bottom: 250, width: "100%", textAlign: "center", opacity: sp, transform: `translateY(${(1 - sp) * 60}px)` }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 120, color: C.cream, lineHeight: 1 }}>The Barrett Team</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 8, color: C.gold, marginTop: 16 }}>REDDING · SHASTA COUNTY · CA</div>
      <div style={{ display: "inline-block", marginTop: 44, background: C.sun, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 54, padding: "22px 50px", borderRadius: 80, boxShadow: "0 14px 40px rgba(0,0,0,.4)", transform: `scale(${sp2})` }}>DM <E>🍔</E> to start</div>
    </div>
  </AbsoluteFill>;
};

// ---------- main ----------
const PUNCH = [4.12, 7.74, 11.04, 23.24, 35.4, 42.0, 47.38, 55.92];
export const BarrettEdit: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const drift = interpolate(f, [0, BARRETT_FRAMES], [1.0, 1.04]);
  const punch = PUNCH.reduce((a, p) => a + (t >= p ? 0.045 * Math.exp(-(t - p) * 5) : 0), 0);
  const grade = "saturate(1.14) contrast(1.07) brightness(1.03) sepia(0.07)";
  const vid: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", filter: grade };
  const pops = [9.6, 15.66, 17.62, 19.42, 22.7, 27.92, 28.96, 35.8, 44.12, 45.48, 46.2, 50.0, 52.95];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${drift + punch})` }}>
        <OffthreadVideo src={staticFile("barrett/src.mp4")} style={vid} />
        {BIG.filter((b) => !b.front).map((b) => <BigWord key={b.text + b.at} b={b} />)}
        <AbsoluteFill><OffthreadVideo src={staticFile("barrett/fg.webm")} transparent muted style={vid} /></AbsoluteFill>
        {BIG.filter((b) => b.front).map((b) => <BigWord key={b.text + b.at} b={b} />)}
      </AbsoluteFill>
      {/* warm golden-hour wash + vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 85% 0%,rgba(255,150,60,.22),rgba(255,150,60,0) 60%)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 45%,rgba(0,0,0,0) 60%,rgba(0,0,0,.38) 100%)" }} />

      <Card at={9.6} out={13.5} x={60} y={1500} tilt={16} w={470} dark>
        <Lbl c={C.gold}>Realtor · Redding, CA</Lbl>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 58, marginTop: 4 }}>Faith Barrett</div>
        <div style={{ fontSize: 24, fontWeight: 600, opacity: 0.8 }}>The Barrett Team</div>
      </Card>
      <Card at={15.5} out={21.95} x={590} y={430} tilt={-18} w={430}>
        <Lbl>Your perfect place</Lbl>
        <Tick at={15.66}>Parks nearby</Tick>
        <Tick at={17.62}>Short commute</Tick>
        <Tick at={19.42}>Friday nights out</Tick>
      </Card>
      <Card at={22.6} out={24.9} x={60} y={430} tilt={18} w={380}>
        <Lbl>Redding</Lbl>
        <div style={{ fontSize: 44, fontWeight: 900, marginTop: 2 }}>Growing fast <E>📈</E></div>
        <Growth />
      </Card>
      <Pin at={27.92} out={29.9} x={90} y={560} name="Mary Lake" />
      <Pin at={28.96} out={29.9} x={560} y={760} name="Highland Park" />
      <AgentBadge />
      <Chip at={44.12} x={60} y={640}><E>☀️</E> Redding life</Chip>
      <Chip at={45.48} x={580} y={790}><E>🏡</E> Neighborhoods</Chip>
      <Chip at={46.2} x={70} y={930}><E>🔑</E> New opportunities</Chip>
      <AdMeter />
      <CaptionBox />
      <EndCard />
      {pops.map((p) => <Sequence key={p} from={Math.round(p * fps)} durationInFrames={20}><Audio src={staticFile("chhotu/pop.wav")} volume={0.25} /></Sequence>)}
      {PUNCH.map((p) => <Sequence key={"w" + p} from={Math.max(0, Math.round(p * fps) - 4)} durationInFrames={24}><Audio src={staticFile("stickaction/whoosh.wav")} volume={0.18} /></Sequence>)}
    </AbsoluteFill>
  );
};
