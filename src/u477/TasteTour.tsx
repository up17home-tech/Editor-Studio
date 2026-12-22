// House tour re-edit matched to reference 1000175449 (heavy motion-graphics talking-head reel).
// Every line gets the matching reference effect (see references/u449 breakdown):
// fire flash + card carousel, giant red condensed word behind, collage poster, phone-shrink UI, chat typing UI,
// tall outlined red word + arc words + teal icon bubbles, neon doodle, chrome "taste" word + stars,
// giant curved words, glossy 3D folders, stacked top-left words, spiral path text, arc words + whip pan,
// "when to STOP" big red word, curved CTA, bokeh "DM us" outro. Transitions: halftone, red/white wipe, negative flash.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  spring, staticFile, useCurrentFrame,
} from "remotion";

const FPS = 30;
const CUT = 41.3;
const CARD = 3.0;
export const TT_FRAMES = Math.round((CUT + CARD) * FPS);
const f2 = (s: number) => Math.round(s * FPS);
const RED = "#d3132b", TEAL = "#0f8ea3", CREAM = "#f3efe8";
const F = { heavy: "TTPoppins, sans-serif", cond: "TTAnton, Impact, sans-serif", serif: "TTPlayfair, Georgia, serif", hand: "TTCaveat, cursive" };
const ZOOM = 1.12;

const useFonts = () => {
  const [h] = useState(() => delayRender("tt fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("TTPoppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("TTAnton", `url(${staticFile("fonts/Anton-Regular.ttf")})`).load(),
      new FontFace("TTPlayfair", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
      new FontFace("TTCaveat", `url(${staticFile("fonts/Caveat-VF.ttf")})`).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---------- helpers -------------------------------------------------------------------------------------
const useT = () => { const f = useCurrentFrame(); return { f, t: f / FPS }; };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lin = (t: number, a: number, b: number, o0 = 0, o1 = 1) => interpolate(t, [a, b], [o0, o1], clamp);
const sp = (f: number, at: number, cfg = { damping: 13, stiffness: 180 }) => spring({ frame: f - f2(at), fps: FPS, config: cfg });
// measured head position (source coords) per shot, mapped through the reframe zoom
const HEAD: [number, number, number][] = [[0, 520, 900], [4.87, 256, 880], [7.33, 573, 900], [9.7, 457, 860], [14.13, 772, 860], [18.57, 533, 920],
  [20.5, 386, 860], [21.9, 393, 880], [24.0, 804, 940], [25.5, 564, 900], [27.6, 570, 900], [31.37, 442, 940], [33.3, 544, 820], [34.7, 345, 860], [37.4, 444, 900], [38.67, 680, 880]];
const head = (t: number) => { const h = [...HEAD].reverse().find((x) => t >= x[0]) ?? HEAD[0];
  return { x: 540 + (h[1] - 540) * ZOOM, y: 960 + (h[2] - 960) * ZOOM }; };
const cl = (x: number, m: number) => Math.min(Math.max(x, m), 1080 - m);
const ghosts = (n: number, dx: number, dy: number, node: (i: number, o: number, x: number, y: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => node(i + 1, 0.22 - i * 0.05, dx * (i + 1), dy * (i + 1)));

// word that whips in along its own axis (with motion ghosts)
const WhipWord: React.FC<{ text: string; at: number; end: number; style: React.CSSProperties; from?: number }> = ({ text, at, end, style, from = 1 }) => {
  const { t } = useT();
  if (t < at || t >= end) return null;
  const p = lin(t, at, at + 0.18, 1, 0); const q = lin(t, end - 0.12, end, 0, 1);
  const dx = (p * p * 260 - q * q * 260) * from; const mv = p > 0 || q > 0;
  const el = (k: number, o: number, x: number) => <span key={k} style={{ ...style, position: k ? "absolute" : "relative", left: 0, top: 0, opacity: o, transform: `translateX(${dx + x}px)`, whiteSpace: "nowrap", display: "inline-block" }}>{text}</span>;
  return <span style={{ position: "relative", display: "inline-block" }}>{el(0, 1, 0)}{mv ? ghosts(3, 40 * from * (p > 0 ? 1 : -1), 0, (i, o, x) => el(i, o, x)) : null}</span>;
};
const W = (s: number, c = "#fff"): React.CSSProperties => ({ fontFamily: F.heavy, fontWeight: 800, fontSize: s, color: c, letterSpacing: -s * 0.04, lineHeight: 0.92, textShadow: c === "#fff" ? "0 4px 18px rgba(0,0,0,.35)" : "none" });
const C = (s: number, c = RED): React.CSSProperties => ({ fontFamily: F.cond, fontSize: s, color: c, lineHeight: 0.88, letterSpacing: 1 });
const S = (s: number, c = "#fff"): React.CSSProperties => ({ fontFamily: F.serif, fontStyle: "italic", fontSize: s, color: c, lineHeight: 1, textShadow: c === "#fff" ? "0 3px 14px rgba(0,0,0,.4)" : "none" });
const At: React.FC<{ x: number; y: number; r?: number; children: React.ReactNode; o?: React.CSSProperties }> = ({ x, y, r = 0, children, o }) =>
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg)`, ...o }}>{children}</div>;

// arc text revealed word by word (SVG textPath)
const ArcText: React.FC<{ id: string; d: string; words: { w: string; at: number; c?: string }[]; end: number; size: number; font?: string; serif?: boolean }> = ({ id, d, words, end, size, font = F.heavy, serif }) => {
  const { t } = useT();
  if (t < words[0].at - 0.02 || t >= end) return null;
  const out = lin(t, end - 0.12, end, 1, 0);
  return <AbsoluteFill style={{ opacity: out }}><svg width={1080} height={1920}><defs><path id={id} d={d} /></defs>
    <text fontFamily={font} fontWeight={serif ? 400 : 800} fontStyle={serif ? "italic" : "normal"} fontSize={size} letterSpacing={-size * 0.03} style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,.35))" }}>
      <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
        {words.map((w, i) => <tspan key={i} fill={w.c ?? "#fff"} opacity={t >= w.at ? 1 : 0}>{w.w + " "}</tspan>)}
      </textPath></text></svg></AbsoluteFill>;
};
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${cx + r * Math.cos((a * Math.PI) / 180)} ${cy + r * Math.sin((a * Math.PI) / 180)}`;
  return `M ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)}`;
};

// ---------- transitions ----------------------------------------------------------------------------------
const Fire: React.FC<{ at: number; dur?: number }> = ({ at, dur = 0.45 }) => {
  const { t } = useT(); if (t < at || t > at + dur) return null;
  const p = (t - at) / dur; const o = Math.sin(p * Math.PI);
  return <AbsoluteFill style={{ opacity: o, mixBlendMode: "screen",
    background: `radial-gradient(circle at ${40 + p * 25}% ${55 - p * 15}%, #fff6c0 0%, #ffb21e ${10 + p * 20}%, #ff4a0a ${30 + p * 25}%, #b0060a ${55 + p * 20}%, #3a0000 100%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${70 - p * 30}% ${30 + p * 30}%, rgba(255,230,120,.9) 0%, rgba(255,90,0,.5) 25%, rgba(0,0,0,0) 55%)`, transform: `rotate(${p * 40}deg) scale(${1.2 + p})` }} />
  </AbsoluteFill>;
};
const Wipe: React.FC<{ at: number; color: string; dir?: "x" | "up" }> = ({ at, color, dir = "x" }) => {
  const { t } = useT(); if (t < at - 0.22 || t > at + 0.22) return null;
  const p = lin(t, at - 0.22, at + 0.22, 0, 1);
  const pos = -110 + p * 220;
  return <AbsoluteFill style={{ background: color, transform: dir === "x" ? `translateX(${pos}%) skewX(-8deg)` : `translateY(${-pos}%)`, boxShadow: "0 0 80px rgba(0,0,0,.25)" }} />;
};
const halftoneOn = (t: number) => [4.87, 14.13].some((c) => Math.abs(t - c) < 0.17);
const Halftone: React.FC = () => {
  const { t } = useT(); if (!halftoneOn(t)) return null;
  return <AbsoluteFill style={{ backgroundImage: "radial-gradient(circle, rgba(0,0,0,.55) 38%, rgba(0,0,0,0) 42%)", backgroundSize: "12px 12px", mixBlendMode: "multiply", opacity: 0.8 }}>
    <AbsoluteFill style={{ background: "#ffc6cf", mixBlendMode: "multiply", opacity: 0.5 }} /></AbsoluteFill>;
};
const negOn = (t: number) => [18.57, 31.37].some((c) => t >= c - 0.05 && t < c + 0.12);

// ---------- scene effects ----------------------------------------------------------------------------------
const CARDS = ["c_ext", "c_living", "c_kitchen", "c_bath1", "c_bed1", "c_bath3"];
// 0.3–1.6 3D card carousel orbiting the speaker + arc text
const Carousel: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const { t, f } = useT(); if (t < 0.3 || t >= 1.62) return null;
  const h = head(t); const k = sp(f, 0.3, { damping: 16, stiffness: 120 }); const out = lin(t, 1.45, 1.62, 1, 0);
  return <>{CARDS.map((c, i) => {
    const a = (i / CARDS.length) * Math.PI * 2 + t * 2.4; const z = Math.cos(a);
    if ((layer === "front") !== (z >= 0)) return null;
    const x = h.x + Math.sin(a) * 330 * k; const y = h.y + 260 + z * 40;
    const s = (0.72 + 0.28 * (z + 1) / 2) * k;
    return <div key={c} style={{ position: "absolute", left: x - 110, top: y - 160, width: 220, height: 320, borderRadius: 18, overflow: "hidden", opacity: out,
      transform: `perspective(900px) rotateY(${(-Math.sin(a) * 55).toFixed(1)}deg) scale(${s})`, boxShadow: "0 16px 30px rgba(0,0,0,.4)", border: "4px solid rgba(255,255,255,.9)" }}>
      <Img src={staticFile(`u477/${c}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>;
  })}</>;
};
// 1.38–4.87 "Your COMPETITOR watched it" style
const Price: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const { t, f } = useT(); if (t < 1.38 || t >= 4.87) return null;
  const h = head(t);
  if (layer === "back") {
    const k = sp(f, 1.66, { damping: 12, stiffness: 160 });
    return <At x={540} y={h.y - 40}><div style={{ ...C(250), transform: `scaleY(${1.25 * k}) scaleX(${0.7 + 0.3 * k})`, opacity: k, whiteSpace: "nowrap" }}>$390,000</div></At>;
  }
  const cur = lin(t, 2.0, 2.6);
  return <>
    <At x={cl(h.x - 250, 120)} y={h.y - 230} r={-14}><WhipWord text="for" at={1.38} end={4.87} style={W(110)} /></At>
    <At x={h.x + 250} y={h.y + 160} r={-8}><WhipWord text="here in" at={3.08} end={4.87} style={W(90)} from={-1} /></At>
    <At x={h.x + 230} y={h.y + 260} r={-8}><WhipWord text="Lehigh" at={4.08} end={4.87} style={W(130)} from={-1} /></At>
    <At x={h.x + 260} y={h.y + 375} r={-8}><WhipWord text="ACRES" at={4.34} end={4.87} style={C(150)} from={-1} /></At>
    {t >= 2.0 && t < 3.0 && <svg style={{ position: "absolute", left: 860 - cur * 260, top: 1250 - cur * 380 }} width={90} height={90} viewBox="0 0 24 24">
      <path d="M3 2 L20 11 L12 13 L9 21 Z" fill="#3b82f6" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" /></svg>}
  </>;
};
// 5.05–7.33 collage poster on paper
const Collage: React.FC = () => {
  const { t, f } = useT(); if (t < 5.05 || t >= 7.33) return null;
  const k = sp(f, 5.1); const k2 = sp(f, 5.62); const k3 = sp(f, 6.38); const k4 = sp(f, 6.62);
  const note = (txt: string, x: number, y: number, r: number, kk: number, arrow?: string) => <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)`, opacity: kk }}>
    <div style={{ fontFamily: F.hand, fontSize: 54, color: "#2a2a2a", fontWeight: 700 }}>{txt}</div>
    {arrow && <svg width={200} height={90} style={{ position: "absolute", left: 20, top: 56 }}><path d={arrow} stroke="#2a2a2a" strokeWidth={4} fill="none" strokeLinecap="round"
      strokeDasharray={300} strokeDashoffset={300 * (1 - kk)} /></svg>}</div>;
  const pol = (src: string, x: number, y: number, r: number, kk: number) => <div style={{ position: "absolute", left: x, top: y, width: 300, height: 340, background: "#fff", padding: 14,
    boxShadow: "0 14px 30px rgba(0,0,0,.25)", transform: `rotate(${r}deg) scale(${kk})` }}><Img src={staticFile(`u477/${src}.jpg`)} style={{ width: "100%", height: 280, objectFit: "cover" }} /></div>;
  return <AbsoluteFill style={{ background: CREAM }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.025) 0 2px, rgba(0,0,0,0) 2px 6px)" }} />
    <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", ...W(330, "#1c1c1c"), textShadow: "none", opacity: 0.85 * k, filter: "blur(1px)" }}>high</div>
    <div style={{ position: "absolute", top: 760, width: "100%", textAlign: "center", ...C(300), transform: `scaleY(1.2) scale(${k2})` }}>CEILINGS</div>
    {pol("c_doors", 40, 1180, -8, k4)}{pol("c_living", 720, 360, 7, k2)}
    {/* cut-out speaker, big */}
    <Sequence from={f2(4.9)}><AbsoluteFill style={{ transform: `translate(${540 - 256}px, ${-260}px) scale(1.55)`, transformOrigin: "256px 880px" }}>
      <OffthreadVideo src={staticFile("u477/fg_4.9.webm")} transparent muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff)" }} />
    </AbsoluteFill></Sequence>
    <div style={{ position: "absolute", top: 1110, right: 70, ...S(110, RED), opacity: k3, transform: `translateX(${(1 - k3) * 80}px)` }}>& impact doors</div>
    {note("10ft ceilings", 90, 520, -6, k2, "M10 10 C 60 60, 120 60, 170 40")}
    {note("Lehigh Acres, FL", 640, 1520, 5, k3, "M150 10 C 120 60, 60 70, 10 50")}
    {note("new build ✓", 110, 1640, -4, k4)}
  </AbsoluteFill>;
};
// 7.33–9.7 phone shrink frame transform + floating UI
const phoneK = (t: number) => (t < 7.33 || t >= 9.7 ? 0 : Math.min(lin(t, 7.33, 7.65), lin(t, 9.45, 9.7, 1, 0)));
const PhoneUI: React.FC<{ layer: "bg" | "fg" }> = ({ layer }) => {
  const { t, f } = useT(); const k = phoneK(t); if (k <= 0) return null;
  if (layer === "bg") return <AbsoluteFill style={{ background: "linear-gradient(180deg,#e3f3f8,#f6fbfd)" }} />;
  const a = sp(f, 7.78), b = sp(f, 8.2), c = sp(f, 8.68);
  return <AbsoluteFill style={{ opacity: k }}>
    <div style={{ position: "absolute", left: 40, top: 230, width: 280, height: 360, borderRadius: 26, overflow: "hidden", background: "#fff", boxShadow: "0 20px 40px rgba(0,0,0,.18)", transform: `rotate(-9deg) scale(${a})` }}>
      <Img src={staticFile("u477/c_kitchen.jpg")} style={{ width: "100%", height: 260, objectFit: "cover" }} />
      <div style={{ ...W(34, "#222"), textShadow: "none", padding: "16px 18px" }}>kitchen →</div></div>
    <div style={{ position: "absolute", right: 40, top: 1300, padding: "22px 34px", borderRadius: 40, background: "#fff", boxShadow: "0 16px 34px rgba(0,0,0,.16)", ...W(64, "#1c1c1c"), textShadow: "none", transform: `rotate(6deg) scale(${b})` }}>open ✓</div>
    <svg style={{ position: "absolute", left: 720, top: 150, transform: `rotate(${t * 90}deg) scale(${a})` }} width={190} height={190} viewBox="-50 -50 100 100">
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-5} y={-46} width={10} height={40} rx={5} fill="#f0715a" transform={`rotate(${i * 45})`} />)}</svg>
    <svg style={{ position: "absolute", left: 60, top: 1380 }} width={420} height={260}><path d="M20 200 C 80 20, 160 20, 150 120 S 260 240, 300 60 S 380 40, 400 150" stroke="#111" strokeWidth={22} fill="none" strokeLinecap="round"
      strokeDasharray={900} strokeDashoffset={900 * (1 - b)} /></svg>
    <div style={{ position: "absolute", width: "100%", top: 1590, textAlign: "center" }}>
      <span style={{ ...S(90, "#1c1c1c"), textShadow: "none", opacity: a }}>big </span>
      <span style={{ ...W(120, "#1c1c1c"), textShadow: "none", opacity: c, display: "inline-block", transform: `scale(${0.7 + 0.3 * c})` }}>open concept</span></div>
  </AbsoluteFill>;
};
// 10.3–12.45 chat / search UI typing
const ChatUI: React.FC = () => {
  const { t, f } = useT(); if (t < 10.3 || t >= 12.45) return null;
  const txt = "laundry room with cabinets, sink & garage exit";
  const n = Math.floor(lin(t, 10.45, 12.0, 0, txt.length));
  const k = sp(f, 10.3, { damping: 18, stiffness: 140 }); const out = lin(t, 12.25, 12.45, 1, 0);
  const cx = lin(t, 12.0, 12.15, 700, 905), cy = lin(t, 12.0, 12.15, 1240, 1072);
  const click = t > 12.15 ? 0.85 : 1;
  return <AbsoluteFill style={{ background: "#f7f5f2", opacity: out, transform: `scale(${0.9 + 0.1 * k + (1 - out) * 0.15})` }}>
    <div style={{ position: "absolute", top: 150, right: 80, display: "flex", gap: 14 }}>
      {["4 bed", "3 bath", "$390K"].map((p) => <div key={p} style={{ fontFamily: F.heavy, fontWeight: 800, fontSize: 30, color: "#666", padding: "10px 22px", borderRadius: 30, background: "#ebe7e1" }}>{p}</div>)}</div>
    <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <svg width={90} height={90} viewBox="-50 -50 100 100">{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-5} y={-46} width={10} height={40} rx={5} fill="#e0703a" transform={`rotate(${i * 45})`} />)}</svg>
      <span style={{ ...S(96, "#222"), textShadow: "none" }}>Ready for a tour?</span></div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 900, height: 260, borderRadius: 40, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,.12)", padding: "44px 48px" }}>
      <div style={{ fontFamily: F.heavy, fontWeight: 800, fontSize: 46, color: n ? "#222" : "#aaa", letterSpacing: -1 }}>{n ? txt.slice(0, n) : "Describe your dream home…"}<span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>|</span></div>
      <div style={{ position: "absolute", right: 40, bottom: 36, width: 76, height: 76, borderRadius: 20, background: n >= txt.length ? "#e0703a" : "#e8c8b8", transform: `scale(${click})` }} /></div>
    <svg style={{ position: "absolute", left: cx, top: cy }} width={80} height={80} viewBox="0 0 24 24"><path d="M3 2 L20 11 L12 13 L9 21 Z" fill="#3b82f6" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" /></svg>
  </AbsoluteFill>;
};
// small plain words (reference "DM us at" / "which" style captions) for gaps
const SMALL: [string, number, number][] = [["sink", 12.45, 12.86], ["& exit to", 12.86, 13.5], ["the garage", 13.5, 14.13]];
const SmallWords: React.FC = () => {
  const { t } = useT(); const w = SMALL.find(([, a, b]) => t >= a && t < b); if (!w) return null; const h = head(t);
  return <At x={h.x} y={h.y + 150}><span style={{ ...W(84) }}>{w[0]}</span></At>;
};
// 14.58–18.57 tall outlined red word + arc words + teal icon bubbles
const ICONS: Record<string, React.ReactNode> = {
  stove: <g><rect x={-14} y={-12} width={28} height={24} rx={3} /><circle cx={-6} cy={-4} r={3} /><circle cx={6} cy={-4} r={3} /><line x1={-10} y1={6} x2={10} y2={6} /></g>,
  oven: <g><rect x={-14} y={-14} width={28} height={28} rx={3} /><rect x={-9} y={-4} width={18} height={12} rx={2} /><line x1={-8} y1={-9} x2={8} y2={-9} /></g>,
  cab: <g><rect x={-14} y={-14} width={28} height={28} rx={2} /><line x1={0} y1={-14} x2={0} y2={14} /><line x1={-4} y1={0} x2={-4} y2={4} /><line x1={4} y1={0} x2={4} y2={4} /></g>,
  sink: <g><path d="M-14 0 H14 Q14 12 0 12 Q-14 12 -14 0 Z" /><path d="M0 0 V-12 Q0 -16 6 -14" /></g>,
  tub: <g><path d="M-15 0 H15 V6 Q15 12 8 12 H-8 Q-15 12 -15 6 Z" /><path d="M-11 0 V-12 Q-11 -15 -7 -15" /><line x1={-9} y1={12} x2={-11} y2={16} /><line x1={9} y1={12} x2={11} y2={16} /></g>,
  mirror: <g><ellipse cx={0} cy={-2} rx={10} ry={14} /><line x1={-4} y1={-8} x2={2} y2={-12} /></g>,
  door: <g><rect x={-10} y={-15} width={20} height={30} rx={2} /><circle cx={5} cy={1} r={2} /></g>,
};
const Bubble: React.FC<{ icon: string; x: number; y: number; at: number; end: number; s?: number }> = ({ icon, x, y, at, end, s = 112 }) => {
  const { t, f } = useT(); if (t < at || t >= end) return null;
  const k = sp(f, at, { damping: 10, stiffness: 220 }); const out = lin(t, end - 0.12, end, 1, 0); const bob = Math.sin(t * 3 + x) * 8;
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2 + bob, width: s, height: s, borderRadius: s, background: `radial-gradient(circle at 35% 30%, #3fc1d4, ${TEAL} 60%, #0a6474)`,
    border: "4px solid rgba(255,255,255,.85)", boxShadow: "0 10px 24px rgba(0,0,0,.3)", transform: `scale(${k * out})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={s * 0.6} height={s * 0.6} viewBox="-20 -20 40 40" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">{ICONS[icon]}</svg></div>;
};
const TallWord: React.FC<{ text: string; at: number; end: number; y: number; size?: number; outline?: boolean; xOff?: number }> = ({ text, at, end, y, size = 250, outline = true, xOff = 0 }) => {
  const { t, f } = useT(); if (t < at || t >= end) return null; const h = head(t);
  const k = sp(f, at, { damping: 12, stiffness: 150 }); const out = lin(t, end - 0.12, end, 1, 0);
  return <At x={540 + xOff + 0 * h.x} y={y}><div style={{ ...C(size), whiteSpace: "nowrap", opacity: out, transform: `scaleY(${1.5 * k}) scaleX(${0.8 + 0.2 * k})`,
    WebkitTextStroke: outline ? "4px #fff" : undefined, textShadow: "0 10px 30px rgba(0,0,0,.35)" }}>{text}</div></At>;
};
// 18.74–20.4 neon doodle over the head + side arc words
const Neon: React.FC = () => {
  const { t } = useT(); if (t < 18.7 || t >= 20.4) return null; const h = head(t);
  const d = lin(t, 18.75, 19.4); const fl = 0.85 + 0.15 * Math.sin(t * 40);
  const path = "M-60 60 V-50 Q-60 -70 -40 -70 H40 Q60 -70 60 -50 V60 M-75 60 H75 M30 0 a6 6 0 1 0 0.1 0";
  return <svg style={{ position: "absolute", left: h.x - 120, top: h.y - 330 }} width={240} height={220} viewBox="-100 -100 200 180">
    {[18, 10, 4].map((w, i) => <path key={i} d={path} fill="none" stroke={i === 2 ? "#fff8d0" : "#ffcf2e"} strokeOpacity={i === 2 ? 1 : 0.25 * fl} strokeWidth={w}
      strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />)}</svg>;
};
// 20.54–21.9 chrome/gold word + stars
const Chrome: React.FC = () => {
  const { t, f } = useT(); if (t < 20.5 || t >= 21.9) return null; const h = head(t);
  const k = sp(f, 20.98, { damping: 9, stiffness: 200 }); const k0 = sp(f, 20.54);
  const gold: React.CSSProperties = { fontFamily: F.heavy, fontWeight: 800, fontSize: 230, letterSpacing: -10, lineHeight: 1,
    backgroundImage: "linear-gradient(180deg,#fffbe6 0%,#f5d77a 30%,#c99632 55%,#fff1b8 70%,#8a5a12 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #fff" };
  const star = (x: number, y: number, s: number, ph: number) => <svg key={`${x}`} style={{ position: "absolute", left: x, top: y, transform: `scale(${0.6 + 0.4 * Math.abs(Math.sin(t * 6 + ph))})` }} width={s} height={s} viewBox="-10 -10 20 20">
    <path d="M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z" fill="#fff" /></svg>;
  return <>
    <At x={cl(h.x - 210, 270)} y={h.y + 170} r={-4}><span style={{ ...S(110), opacity: k0 }}>bathroom</span></At>
    <At x={cl(h.x + 150, 270)} y={h.y + 190}><div style={{ position: "relative", transform: `scale(${k}) rotate(${(1 - k) * 20}deg)` }}>
      <div style={{ ...gold, position: "absolute", left: 6, top: 10, color: "#3a2606", backgroundImage: "none", WebkitTextStroke: "0" }}>no.1</div>
      <div style={{ ...gold, position: "relative" }}>no.1</div></div></At>
    {k > 0.5 && <>{star(h.x + 60, h.y + 40, 60, 0)}{star(h.x + 330, h.y + 110, 44, 1.3)}{star(h.x - 20, h.y + 290, 36, 2.1)}</>}
    <At x={h.x + 190} y={h.y + 340}><span style={{ fontSize: 54, color: "#ffd84a", letterSpacing: 6, textShadow: "0 0 18px #ffb800", opacity: lin(t, 21.1, 21.3) }}>★★★★★</span></At>
  </>;
};
// 22.0–23.9 giant curved words
const Giant: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const { t } = useT(); if (t < 22.0 || t >= 23.9) return null;
  if (layer === "back") return <At x={150} y={760} r={-90}><WhipWord text="windows" at={22.34} end={23.9} style={W(190, RED)} /></At>;
  return <>
    <At x={420} y={1560} r={-30}><WhipWord text="impact" at={22.0} end={23.9} style={W(210)} /></At>
    <At x={720} y={1290} r={-30}><WhipWord text="& doors" at={23.38} end={23.9} style={W(130)} from={-1} /></At></>;
};
// 24.0–25.45 glossy 3D folders
const Folder: React.FC<{ label: string; x: number; y: number; r: number; s: number; at: number }> = ({ label, x, y, r, s, at }) => {
  const { t, f } = useT(); const k = sp(f, at, { damping: 14, stiffness: 120 }); const out = lin(t, 25.3, 25.45, 1, 0);
  const fx = x + (1 - k) * 700, fy = y - (1 - k) * 400;
  const body = (o: number, dx: number, key: number) => <div key={key} style={{ position: "absolute", left: fx - 170 * s + dx, top: fy - 130 * s, width: 340 * s, height: 260 * s, opacity: o * out, transform: `rotate(${r + (1 - k) * 40}deg)` }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: "45%", height: 40 * s, borderRadius: `${16 * s}px ${16 * s}px 0 0`, background: "linear-gradient(90deg,#c9f45a,#8fd12a)" }} />
    <div style={{ position: "absolute", left: 0, top: 28 * s, right: 0, bottom: 0, borderRadius: 22 * s, background: "linear-gradient(160deg, rgba(255,255,255,.85), rgba(220,225,230,.55) 45%, rgba(160,165,175,.6))",
      border: "2px solid rgba(255,255,255,.9)", boxShadow: "0 24px 50px rgba(0,0,0,.45), inset 0 2px 0 rgba(255,255,255,.9)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontFamily: F.heavy, fontWeight: 800, fontSize: 52 * s, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.35)" }}>{label}</span></div></div>;
  return <>{k < 0.9 ? ghosts(3, 60, -35, (i, o, dx) => body(o, dx, i)) : null}{body(1, 0, 0)}</>;
};
const Folders: React.FC = () => {
  const { t } = useT(); if (t < 24.0 || t >= 25.45) return null;
  return <>
    <div style={{ position: "absolute", left: 70, top: 300, ...W(110) }}>bedroom</div>
    <div style={{ position: "absolute", right: 60, top: 1430, ...S(150, "rgba(255,255,255,.85)"), opacity: lin(t, 24.4, 24.55) }}>number one</div>
    <Folder label="Bath 1" x={760} y={420} r={14} s={0.8} at={24.05} />
    <Folder label="Kitchen" x={330} y={1260} r={-10} s={0.85} at={24.15} />
    <Folder label="Bedroom 1" x={560} y={820} r={-6} s={1.15} at={24.25} />
  </>;
};
// 25.5–27.45 stacked top-left words
const Stack: React.FC = () => {
  const { t } = useT(); if (t < 25.5 || t >= 27.45) return null;
  const rows: [string, number, React.CSSProperties][] = [["with two", 25.52, W(100)], ["separate", 26.04, W(140)], ["WALK-IN", 26.62, C(190)], ["closets", 27.16, W(150)]];
  return <div style={{ position: "absolute", left: 60, top: 240 }}>{rows.map(([w, a, st], i) =>
    <div key={i} style={{ height: (st.fontSize as number) * 0.9 }}><WhipWord text={w} at={a} end={27.45} style={st} from={-1} /></div>)}</div>;
};
// 27.6–31.37 spiral path text + ink blobs
const Spiral: React.FC = () => {
  const { t } = useT(); if (t < 27.55 || t >= 31.37) return null; const h0 = head(t); const h = { x: cl(h0.x, 460), y: h0.y };
  const d1 = `M ${h.x - 380} ${h.y + 760} C ${h.x - 420} ${h.y + 300}, ${h.x - 300} ${h.y - 80}, ${h.x - 40} ${h.y - 200}`;
  const d2 = `M ${h.x + 60} ${h.y - 230} C ${h.x + 380} ${h.y - 160}, ${h.x + 420} ${h.y + 300}, ${h.x + 300} ${h.y + 800}`;
  const ink = lin(t, 29.18, 29.5);
  return <>
    <ArcText id="sp1" d={d1} end={31.37} size={76} words={[{ w: "bathroom", at: 27.6 }, { w: "number", at: 28.54 }, { w: "two", at: 28.68, c: RED }]} />
    <ArcText id="sp2" d={d2} end={31.37} size={70} serif words={[{ w: "with", at: 29.18 }, { w: "two", at: 29.36 }, { w: "sinks", at: 29.68, c: RED }, { w: "&", at: 30.0 }, { w: "a", at: 30.36 }, { w: "walk-in", at: 30.5 }, { w: "shower", at: 30.8, c: RED }]} />
    {ink > 0 && [[90, 300, 70], [960, 1500, 90], [150, 1720, 55], [980, 380, 40]].map(([x, y, r], i) =>
      <svg key={i} style={{ position: "absolute", left: x - r * 1.6, top: y - r * 1.6, transform: `scale(${ink}) rotate(${i * 50}deg)` }} width={r * 3.2} height={r * 3.2} viewBox="-50 -50 100 100">
        <path d="M-30 -10 C -40 -40, 10 -45, 20 -25 C 45 -30, 48 10, 25 18 C 30 45, -10 48, -18 28 C -45 35, -48 0, -30 -10 Z" fill="#111" /><circle cx={38} cy={-38} r={6} fill="#111" /><circle cx={-40} cy={36} r={4} fill="#111" /></svg>)}
  </>;
};
// 31.8–34.7 arc words over the head ("which line / which shot") + whip pan at 33.3
const whipX = (t: number) => (Math.abs(t - 33.3) < 0.12 ? (t - 33.3) * 9000 : 0);
const Which: React.FC = () => {
  const { t } = useT(); if (t < 31.8 || t >= 34.7) return null; const h = head(t);
  const two = t < 33.3;
  return <ArcText id={two ? "w2" : "w3"} d={arcPath(cl(h.x, 430), h.y + 40, 330, 198, 342)} end={two ? 33.3 : 34.7} size={96}
    words={two ? [{ w: "bedroom", at: 31.8 }, { w: "two", at: 32.46, c: RED }] : [{ w: "bedroom", at: 33.32 }, { w: "three", at: 33.8, c: RED }]} />;
};
// 34.76–37.45 icon bubbles + "the" + tall red word
const Bath3: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const { t } = useT(); if (t < 34.76 || t >= 37.45) return null; const h = head(t);
  if (layer === "back") return <>
    <TallWord text="THREE" at={35.42} end={36.7} y={h.y + 120} size={210} />
    <TallWord text="BATHTUB" at={36.7} end={37.45} y={h.y + 120} size={185} outline={false} />
  </>;
  return <>
    <div style={{ position: "absolute", left: 70, top: 330, display: "flex", gap: 30 }}><WhipWord text="bathroom" at={34.76} end={37.45} style={W(96)} /></div>
    <Bubble icon="sink" x={h.x - 270} y={h.y - 150} at={34.9} end={37.45} />
    <Bubble icon="mirror" x={h.x + 260} y={h.y - 210} at={35.1} end={37.45} s={96} />
    <Bubble icon="sink" x={h.x + 300} y={h.y + 80} at={36.18} end={37.45} s={120} />
    <Bubble icon="tub" x={h.x - 290} y={h.y + 160} at={36.78} end={37.45} s={130} />
  </>;
};
// 37.5–38.67 "When to STOP"
const Four: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const { t, f } = useT(); if (t < 37.5 || t >= 38.67) return null; const h = head(t);
  if (layer === "back") { const k = sp(f, 38.1, { damping: 11, stiffness: 170 });
    return <At x={h.x} y={h.y + 90}><div style={{ ...W(330, RED), textShadow: "0 12px 30px rgba(0,0,0,.25)", transform: `scale(${0.5 + 0.5 * k})`, opacity: k }}>four</div></At>; }
  return <>
    <At x={cl(h.x - 250, 190)} y={h.y - 90}><WhipWord text="bedroom" at={37.5} end={38.67} style={W(76)} /></At>
    <At x={cl(h.x + 270, 180)} y={h.y - 90}><WhipWord text="number" at={37.9} end={38.67} style={W(76)} from={-1} /></At></>;
};
// 38.94–40.46 curved CTA ("know where to find us")
const Yours: React.FC = () => {
  const { t } = useT(); if (t < 38.94 || t >= 40.46) return null; const h = head(t);
  return <>
    <ArcText id="y1" d={`M 60 ${h.y + 600} Q 400 ${h.y + 330} 760 ${h.y + 560}`} end={40.46} size={150} words={[{ w: "all", at: 38.94 }, { w: "of", at: 39.14 }, { w: "this", at: 39.28 }]} />
    <ArcText id="y2" d={arcPath(h.x - 40, h.y + 80, 330, -80, 60)} end={40.46} size={120} words={[{ w: "can", at: 39.46 }, { w: "be", at: 39.64 }, { w: "yours", at: 39.78, c: RED }]} />
  </>;
};
// 40.46–41.3 bokeh "call me"
const Outro: React.FC = () => {
  const { t } = useT(); if (t < 40.4 || t >= CUT) return null; const h = head(t);
  return <>{[[200, 500, 26], [880, 700, 18], [300, 1300, 14], [800, 1500, 22], [560, 400, 12]].map(([x, y, r], i) =>
    <div key={i} style={{ position: "absolute", left: x + Math.sin(t * 2 + i) * 30, top: y - (t - 40.4) * 80, width: r * 2, height: r * 2, borderRadius: r * 2, background: "rgba(255,255,255,.9)", boxShadow: "0 0 30px 10px rgba(255,255,255,.6)" }} />)}
    <At x={h.x} y={h.y + 150}><span style={{ ...W(70) }}>{t < 40.58 ? "call" : "call me"}</span></At></>;
};

// ---------- end card (logo on black, glow) -------------------------------------------------------------------
const EndCard: React.FC = () => {
  const { f } = useT(); const lf = f - f2(CUT); if (lf < 0) return null;
  const k = spring({ frame: lf - 3, fps: FPS, config: { damping: 14 } }); const k2 = spring({ frame: lf - 14, fps: FPS, config: { damping: 16 } });
  return <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
    <div style={{ width: 150, height: 150, borderRadius: 34, overflow: "hidden", transform: `scale(${k})`, boxShadow: "0 0 60px rgba(211,19,43,.55)", marginBottom: 30 }}>
      <Img src={staticFile("u477/logo-agency.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    <div style={{ ...C(110, "#fff"), letterSpacing: 4, opacity: k, textShadow: "0 0 24px rgba(255,255,255,.55)" }}>LEADPILOT AGENCY</div>
    <div style={{ fontFamily: F.heavy, fontWeight: 800, fontSize: 30, color: "#aaa", opacity: k2, marginTop: 24, lineHeight: 1.7, textAlign: "center" }}>
      hello@leadpilotaiagency.in<br />leadpilotaiagency.in</div>
  </AbsoluteFill>;
};

const FG: [number, number][] = [[0.0, 4.9], [4.9, 7.7], [7.7, 9.5], [9.5, 14.5], [14.5, 16.6], [16.6, 24.0], [24.0, 31.5], [31.5, 38.9], [38.9, 41.3]];

export const TasteTour: React.FC = () => {
  useFonts();
  const { t } = useT();
  const pk = phoneK(t);
  const scale = ZOOM * (1 - pk * 0.48);
  const dark = t >= 24.0 && t < 25.45;
  const vf = [`contrast(1.06) saturate(0.95) sepia(0.06)`, halftoneOn(t) ? "grayscale(1) contrast(1.4)" : "", negOn(t) ? "invert(1) hue-rotate(180deg)" : "",
    dark ? "blur(7px) brightness(0.45)" : "", Math.abs(whipX(t)) > 0 || (t > 38.6 && t < 38.75) ? "blur(10px)" : ""].join(" ");
  const vid: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", filter: vf };
  const fgStyle: React.CSSProperties = { ...vid, filter: vf.replace(/blur\(7px\) brightness\(0.45\)/, "brightness(0.45) blur(7px)") };
  const SFX: [string, number, number][] = [
    ["ui-riser.wav", 0, 0.3], ["woosh.wav", 0.2, 0.4], ["ui-pop.wav", 1.66, 0.35], ["woosh.wav", 4.8, 0.35], ["woosh.wav", 5.0, 0.4], ["snap.wav", 7.33, 0.35],
    ["ui-pop.wav", 7.78, 0.3], ["ui-pop.wav", 8.68, 0.3], ["woosh.wav", 9.6, 0.35], ["typing.wav", 10.45, 0.35], ["ui-pop.wav", 12.15, 0.35], ["woosh.wav", 14.05, 0.35],
    ["ui-pop.wav", 17.46, 0.25], ["ui-pop.wav", 17.9, 0.25], ["ui-pop.wav", 18.16, 0.25], ["snap.wav", 18.57, 0.35], ["ui-riser.wav", 20.1, 0.28], ["woosh.wav", 20.35, 0.4],
    ["woosh.wav", 21.8, 0.4], ["woosh.wav", 22.0, 0.3], ["woosh.wav", 24.0, 0.4], ["woosh.wav", 27.25, 0.4], ["snap.wav", 31.37, 0.35], ["woosh.wav", 33.2, 0.45],
    ["ui-pop.wav", 34.9, 0.25], ["ui-pop.wav", 36.18, 0.25], ["ui-pop.wav", 36.78, 0.25], ["woosh.wav", 38.6, 0.4], ["ui-riser.wav", CUT - 1.2, 0.22], ["snap.wav", CUT, 0.35],
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <PhoneUI layer="bg" />
      <AbsoluteFill style={{ transform: `translateX(${whipX(t)}px) scale(${scale}) ${pk > 0 ? `rotate(${-4 * pk}deg)` : ""}`, borderRadius: pk > 0 ? 70 / scale : 0, overflow: "hidden",
        boxShadow: pk > 0 ? "0 40px 80px rgba(0,0,0,.3)" : undefined }}>
        <Sequence durationInFrames={f2(CUT)}><OffthreadVideo src={staticFile("u477/base_clean.mp4")} style={vid} /></Sequence>
        {/* behind the speaker */}
        <Carousel layer="back" /><Price layer="back" /><Giant layer="back" /><Bath3 layer="back" /><Four layer="back" />
        <TallWord text="KITCHEN" at={14.58} end={18.57} y={1000} size={200} />
        {FG.map(([a, b]) => <Sequence key={a} from={f2(a)} durationInFrames={f2(b) - f2(a)}>
          <OffthreadVideo src={staticFile(`u477/fg_${a.toFixed(1)}.webm`)} transparent muted style={fgStyle} /></Sequence>)}
        {/* in front */}
        <Carousel layer="front" /><Price layer="front" /><Giant layer="front" /><Bath3 layer="front" /><Four layer="front" />
        <ArcText id="intro" d={arcPath(540, head(0.5).y + 90, 400, 188, 352)} end={1.62} size={80}
          words={[{ w: "this", at: 0.0 }, { w: "is", at: 0.58 }, { w: "what", at: 0.7 }, { w: "you", at: 0.86 }, { w: "can", at: 0.98 }, { w: "get", at: 1.16, c: RED }]} />
        <ArcText id="kit" d={arcPath(cl(head(15).x, 430), head(15).y + 60, 330, 198, 342)} end={18.57} size={84} serif
          words={[{ w: "with", at: 14.96 }, { w: "wood", at: 15.46, c: "#fff" }, { w: "cabinets", at: 15.8, c: "#fff" }]} />
        <Bubble icon="stove" x={360} y={1420} at={17.46} end={18.57} /><Bubble icon="oven" x={540} y={1460} at={17.9} end={18.57} /><Bubble icon="cab" x={720} y={1420} at={18.16} end={18.57} />
        <Neon />
        <ArcText id="den" d={arcPath(cl(head(19).x, 420), head(19).y + 90, 300, 170, 370)} end={20.4} size={88}
          words={[{ w: "den", at: 18.74 }, { w: "with", at: 18.86 }, { w: "a", at: 19.3 }, { w: "closet", at: 19.46, c: RED }]} />
        <Chrome /><Spiral /><Which /><Yours /><Outro />
      </AbsoluteFill>
      <PhoneUI layer="fg" />
      <Folders /><Stack />
      <Collage /><ChatUI /><SmallWords />
      <Halftone />
      <Fire at={0} /><Fire at={20.3} dur={0.35} />
      <Wipe at={5.05} color={RED} /><Wipe at={21.9} color={RED} /><Wipe at={27.45} color="#fff" dir="up" />
      <EndCard />
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={0.07} endAt={f2(CUT + CARD)} />
      {SFX.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, f2(at))} durationInFrames={60}><Audio src={staticFile(`sfx/re/${s}`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
