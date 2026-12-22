// fx10 — 10 real-estate reel effects (studied from IG reel DhL1C1KhHIR, "10 effects in one real estate reel").
// Every effect is a pure function of `t` (seconds, in SOURCE-clip time) so it can be dropped into any comp.
// Layering contract (stage = 1080x1920):
//   base video  ->  <Back*> layers  ->  person matte (fg webm, transparent)  ->  <Front*> layers
// Effects that live "behind the person" render in the back slot; cards/captions in the front slot.
// See .claude/skills/reel-effects-10/SKILL.md for timing / font / colour rules.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";

export const FPS = 30;
export const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
export const lin = (t: number, a: number, b: number, o0 = 0, o1 = 1) => interpolate(t, [a, b], [o0, o1], clamp);
export const pop = (t: number, at: number, damping = 11) =>
  t < at ? 0 : spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping, stiffness: 190, mass: 0.7 } });
const out = (t: number, end: number, d = 0.18) => lin(t, end - d, end, 1, 0);

export const FX_FONT = { black: "FXInterBlack, sans-serif", bold: "FXInterXB, sans-serif", semi: "FXInterSemi, sans-serif", serif: "FXSerif, Georgia, serif" };
export const fxFontFaces = () => [
  new FontFace("FXInterBlack", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }),
  new FontFace("FXInterXB", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }),
  new FontFace("FXInterSemi", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600" }),
  new FontFace("FXSerif", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }),
];

export type P = { x: number; y: number };
type Win = { t: number; at: number; end: number };

// ---------------------------------------------------------------------------------------------
// 01 WORD POP — one big flat-colour word behind the head, springs 0.3 -> 1.1 -> 1. Optional
// "palm card": a tiny photo card pops above an open hand and bobs.
export const WordPop: React.FC<Win & { text: string; head: P; size?: number; color?: string; dy?: number }> = ({ t, at, end, text, head, size = 140, color = "#b47ff0", dy = -10 }) => {
  if (t < at || t >= end) return null;
  const s = pop(t, at, 9);
  return (
    <div style={{ position: "absolute", left: head.x, top: head.y + dy, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * s})`, opacity: Math.min(1, s * 2) * out(t, end),
      fontFamily: FX_FONT.bold, fontWeight: 800, fontSize: size, color, letterSpacing: -size * 0.03, whiteSpace: "nowrap", lineHeight: 1 }}>{text}</div>
  );
};
export const PalmCard: React.FC<Win & { src: string; pos: P; w?: number }> = ({ t, at, end, src, pos, w = 150 }) => {
  if (t < at || t >= end) return null;
  const s = pop(t, at, 10); const bob = Math.sin((t - at) * 4) * 8;
  return (
    <div style={{ position: "absolute", left: pos.x, top: pos.y + bob, width: w, height: w * 1.45, transform: `translate(-50%,-100%) scale(${s}) rotate(${4 - 4 * s}deg)`, transformOrigin: "50% 100%", opacity: out(t, end),
      borderRadius: 10, overflow: "hidden", boxShadow: "0 18px 30px rgba(0,0,0,.35)" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: "15%", right: "15%", bottom: -26, height: 14, borderRadius: "50%", background: "rgba(0,0,0,.25)", filter: "blur(6px)" }} />
    </div>
  );
};

// 02 B&W CARDS — two black & white photo prints (white border) fly in from both sides of the
// head, settle tilted (-8deg / +7deg) and float. Front layer.
export const BWCards: React.FC<Win & { srcs: [string, string]; head: P; w?: number }> = ({ t, at, end, srcs, head, w = 230 }) => {
  if (t < at || t >= end) return null;
  return (
    <AbsoluteFill>
      {srcs.map((src, i) => {
        const side = i === 0 ? -1 : 1;
        const s = pop(t, at + i * 0.12, 12);
        const x = head.x + side * (w * 0.5 + 120) + side * (1 - s) * 420;
        const y = head.y - 30 + i * 30 + Math.sin((t - at) * 2.4 + i) * 6;
        const r = side * (8 - i) + side * (1 - s) * 25;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: w * 1.22, transform: `translate(-50%,-50%) rotate(${r}deg)`, opacity: Math.min(1, s * 1.5) * out(t, end),
            background: "#fbfbf8", padding: 12, paddingBottom: 30, boxShadow: "0 22px 40px rgba(0,0,0,.35)" }}>
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.15)" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 03 TEXT BEHIND — big dark-grey lowercase word just above/behind the head, letters wipe in
// left -> right with a slight rise. Back layer (person covers it).
export const TextBehind: React.FC<Win & { text: string; head: P; size?: number; color?: string; dy?: number }> = ({ t, at, end, text, head, size = 170, color = "#3f3f42", dy = -40 }) => {
  if (t < at || t >= end) return null;
  const ch = Array.from(text);
  return (
    <div style={{ position: "absolute", left: head.x, top: head.y + dy, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", opacity: out(t, end),
      fontFamily: FX_FONT.bold, fontWeight: 800, fontSize: size, color, letterSpacing: -size * 0.04, lineHeight: 1 }}>
      {ch.map((c, i) => { const p = lin(t, at + i * 0.04, at + i * 0.04 + 0.22);
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>{c}</span>; })}
    </div>
  );
};

// 04 3D CAROUSEL — photo cards on a cylinder around the person at chest height, spinning.
// Render twice: layer="back" (cards behind the person) and layer="front".
export const Carousel3D: React.FC<Win & { srcs: string[]; center: P; layer: "back" | "front"; radius?: number; w?: number; speed?: number }> = ({ t, at, end, srcs, center, layer, radius = 330, w = 230, speed = 0.9 }) => {
  if (t < at || t >= end) return null;
  const s = pop(t, at, 14);
  const n = srcs.length;
  return (
    <AbsoluteFill style={{ perspective: 1500, opacity: out(t, end) }}>
      {srcs.map((src, i) => {
        const th = (i / n) * Math.PI * 2 + (t - at) * speed + (1 - s) * 1.2;
        const z = Math.cos(th);
        if ((layer === "back") !== (z < 0)) return null;
        const x = Math.sin(th) * radius * s;
        return (
          <div key={i} style={{ position: "absolute", left: center.x + x, top: center.y, width: w, height: w * 0.72,
            transform: `translate(-50%,-50%) translateZ(${z * radius * s}px) rotateY(${(th * 180) / Math.PI}deg)`,
            borderRadius: 8, overflow: "hidden", opacity: Math.min(1, s * 1.4) * (0.55 + 0.45 * (z + 1) / 2), boxShadow: "0 14px 26px rgba(0,0,0,.3)", border: "3px solid #fff" }}>
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 05 STACKED WORDS — small / BIG / small white stack at chest height, each line pops in turn.
export const StackedWords: React.FC<Win & { lines: { text: string; big?: boolean; at: number }[]; pos: P; big?: number; small?: number; color?: string; bigColor?: string }> = ({ t, at, end, lines, pos, big = 150, small = 52, color = "#fff", bigColor }) => {
  if (t < at || t >= end) return null;
  return (
    <div style={{ position: "absolute", left: pos.x, top: pos.y, transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", opacity: out(t, end) }}>
      {lines.map((l, i) => { const p = pop(t, l.at, 12);
        return <div key={i} style={{ fontFamily: l.big ? FX_FONT.bold : FX_FONT.semi, fontWeight: l.big ? 800 : 600, fontSize: l.big ? big : small, color: l.big ? bigColor ?? color : color,
          letterSpacing: l.big ? -big * 0.04 : 0, lineHeight: l.big ? 0.86 : 1.05, whiteSpace: "nowrap", opacity: Math.min(1, p * 2), transform: `scale(${0.6 + 0.4 * p})`,
          textShadow: "0 4px 18px rgba(0,0,0,.35)", marginTop: l.big ? -6 : 0 }}>{l.text}</div>; })}
    </div>
  );
};

// 06 PHOTO TEXT — heavy word filled with a photo (background-clip:text), photo pans inside;
// small white lead-in word above it. Back or front (ref: front, over the chest).
export const PhotoText: React.FC<Win & { text: string; lead?: string; src: string; pos: P; size?: number }> = ({ t, at, end, text, lead, src, pos, size = 210 }) => {
  if (t < at || t >= end) return null;
  const s = pop(t, at, 12);
  return (
    <div style={{ position: "absolute", left: pos.x, top: pos.y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 2) * out(t, end), textAlign: "center" }}>
      {lead && <div style={{ fontFamily: FX_FONT.semi, fontWeight: 600, fontSize: 52, color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,.4)", marginBottom: -10 }}>{lead}</div>}
      <div style={{ fontFamily: FX_FONT.black, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.04, lineHeight: 0.9, whiteSpace: "nowrap",
        backgroundImage: `url(${staticFile(src)})`, backgroundSize: "160% auto", backgroundPosition: `${30 + (t - at) * 18}% 50%`,
        WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.35)) saturate(1.25)" }}>{text}</div>
    </div>
  );
};

// 07 ZOOM BLUR — transition: punch-zoom + blur peaking on the cut. Wrap the stage with it.
export const zoomBlur = (t: number, cut: number, w = 0.16) => {
  const p = Math.exp(-Math.pow((t - cut) / w, 2));
  return { transform: `scale(${1 + 0.28 * p})`, filter: p > 0.04 ? `blur(${p * 14}px) brightness(${1 + 0.15 * p})` : undefined };
};
//     + INSET CARD: small rounded picture-in-picture card that slides up beside the person.
export const InsetCard: React.FC<Win & { src: string; pos: P; w?: number }> = ({ t, at, end, src, pos, w = 210 }) => {
  if (t < at || t >= end) return null;
  const s = pop(t, at, 13);
  return (
    <div style={{ position: "absolute", left: pos.x, top: pos.y + (1 - s) * 120, width: w, height: w * 1.5, transform: "translate(-50%,-50%)", opacity: Math.min(1, s * 1.5) * out(t, end),
      borderRadius: 18, overflow: "hidden", border: "4px solid rgba(255,255,255,.9)", boxShadow: "0 20px 36px rgba(0,0,0,.35)" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

// 08 MAP CARD — glassy dark-teal map card (SVG, no API) with a pulsing pin + place label,
// slides in beside the head. Front layer.
export const MapCard: React.FC<Win & { place: string; sub: string; pos: P; w?: number }> = ({ t, at, end, place, sub, pos, w = 330 }) => {
  if (t < at || t >= end) return null;
  const s = pop(t, at, 13); const h = w * 1.45; const pulse = ((t - at) * 1.3) % 1;
  return (
    <div style={{ position: "absolute", left: pos.x - (1 - s) * 160, top: pos.y, width: w, height: h, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * s})`, opacity: Math.min(1, s * 1.5) * out(t, end),
      borderRadius: 30, overflow: "hidden", boxShadow: "0 24px 50px rgba(0,0,0,.4)", border: "2px solid rgba(255,255,255,.25)" }}>
      <svg width={w} height={h} viewBox="0 0 330 480">
        <defs><linearGradient id="fxsea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0f4a47" /><stop offset="1" stopColor="#0a2f3a" /></linearGradient></defs>
        <rect width="330" height="480" fill="url(#fxsea)" />
        <path d="M0 120 C60 140 90 90 150 120 S250 200 330 170 L330 480 L0 480Z" fill="#1d6a5c" opacity=".55" />
        <path d="M210 0 C200 80 240 140 220 220 S260 360 240 480" stroke="#5fb3c9" strokeWidth="5" fill="none" opacity=".7" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0 ${40 + i * 52} L330 ${20 + i * 55}`} stroke="#ffffff" strokeOpacity=".08" strokeWidth="2" />)}
        {Array.from({ length: 6 }, (_, i) => <path key={`v${i}`} d={`M${30 + i * 60} 0 L${10 + i * 62} 480`} stroke="#ffffff" strokeOpacity=".06" strokeWidth="2" />)}
        <circle cx="165" cy="215" r={10 + pulse * 40} fill="none" stroke="#fff" strokeOpacity={1 - pulse} strokeWidth="3" />
        <circle cx="165" cy="215" r="14" fill="#fff" /><circle cx="165" cy="215" r="7" fill="#0f4a47" />
        <circle cx="30" cy="30" r="14" fill="rgba(255,255,255,.18)" /><path d="M24 24 L36 36 M36 24 L24 36" stroke="#fff" strokeWidth="2.5" />
        <rect x="285" y="18" width="28" height="28" rx="8" fill="rgba(255,255,255,.18)" />
      </svg>
      <div style={{ position: "absolute", left: 22, bottom: 52, fontFamily: FX_FONT.bold, fontWeight: 800, fontSize: 34, color: "#fff" }}>{place}</div>
      <div style={{ position: "absolute", left: 22, bottom: 24, fontFamily: FX_FONT.semi, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.7)" }}>{sub}</div>
    </div>
  );
};

// 09 PHONE GRID — reel-style rounded cards (photo + bold caption) pop in a 2x2/2x3 grid on both
// sides of the person. Back layer, so the person stays in front.
export const PhoneGrid: React.FC<Win & { cards: { src: string; label: string }[]; head: P; w?: number; gap?: number }> = ({ t, at, end, cards, head, w = 210, gap = 18 }) => {
  if (t < at || t >= end) return null;
  const h = w * 1.6;
  return (
    <AbsoluteFill style={{ opacity: out(t, end) }}>
      {cards.map((c, i) => {
        const col = i % 4; const row = Math.floor(i / 4);
        const side = col < 2 ? -1 : 1; const inner = col === 1 || col === 2;
        const x = head.x + side * (inner ? w * 0.5 + 150 : w * 1.5 + 150 + gap);
        const y = head.y + 80 + row * (h + gap) - (inner ? 0 : 40);
        const s = pop(t, at + i * 0.07, 12);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) scale(${s})`, borderRadius: 22, overflow: "hidden",
            boxShadow: "0 16px 30px rgba(0,0,0,.35)", border: "3px solid rgba(255,255,255,.85)" }}>
            <Img src={staticFile(c.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "45%", background: "linear-gradient(transparent, rgba(0,0,0,.6))" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: FX_FONT.bold, fontWeight: 800, fontSize: 30, color: "#fff" }}>{c.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 10 LIGHT FLASH — warm light-leak flash that blooms over the frame (use on the last beat /
// transition). Overlay on top of everything; pair with stage blur via lightFlashStage().
export const LightFlash: React.FC<{ t: number; at: number; dur?: number }> = ({ t, at, dur = 0.7 }) => {
  const p = Math.sin(Math.PI * lin(t, at, at + dur));
  if (p <= 0) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(70% 55% at ${45 + 20 * lin(t, at, at + dur)}% 40%, rgba(255,250,235,${p}) 0%, rgba(255,214,160,${p * 0.75}) 45%, rgba(255,170,90,${p * 0.25}) 75%, transparent 100%)`, mixBlendMode: "screen" }} />
  );
};
export const lightFlashStage = (t: number, at: number, dur = 0.7) => {
  const p = Math.sin(Math.PI * lin(t, at, at + dur));
  return p > 0.02 ? { filter: `blur(${p * 16}px) brightness(${1 + p * 0.6})` } : {};
};

// default small caption (between effects): one white word at chest height.
export const SmallWord: React.FC<{ t: number; words: { w: string; s: number; e: number }[]; pos: P; hide?: boolean }> = ({ t, words, pos, hide }) => {
  if (hide) return null;
  const w = words.find((x) => t >= x.s && t < x.e + 0.12);
  if (!w) return null;
  const p = lin(t, w.s, w.s + 0.08);
  return <div style={{ position: "absolute", left: pos.x, top: pos.y, transform: `translate(-50%,-50%) scale(${0.92 + 0.08 * p})`, opacity: p,
    fontFamily: FX_FONT.semi, fontWeight: 600, fontSize: 50, color: "#fff", whiteSpace: "nowrap", textShadow: "0 3px 14px rgba(0,0,0,.45)" }}>{w.w}</div>;
};
