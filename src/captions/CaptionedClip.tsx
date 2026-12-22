import React from "react";
import { AbsoluteFill, Sequence, Img, Easing, interpolate, OffthreadVideo, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

type Style = "hero" | "thin" | "blue" | "white";
type W = { t: string; at: number; s: Style };
type Chunk = { words: W[]; out: number };

// English captions, timed to the spoken Hindi words (Whisper word timestamps, seconds)
export const CHUNKS: Chunk[] = [
  { out: 1.75, words: [{ t: "Namaste!", at: 0.78, s: "hero" }] },
  { out: 3.28, words: [
    { t: "Want", at: 1.62, s: "white" }, { t: "your", at: 1.88, s: "thin" },
    { t: "business", at: 2.08, s: "hero" }, { t: "to grow?", at: 2.48, s: "blue" } ] },
  { out: 5.1, words: [
    { t: "Tailored", at: 3.34, s: "hero" }, { t: "to your", at: 3.94, s: "thin" }, { t: "needs", at: 4.54, s: "blue" } ] },
  { out: 6.55, words: [
    { t: "So what", at: 5.14, s: "white" }, { t: "are you", at: 5.7, s: "thin" }, { t: "waiting?", at: 6.12, s: "hero" } ] },
  { out: 8.2, words: [
    { t: "Contact", at: 6.68, s: "hero" }, { t: "us", at: 7.24, s: "thin" }, { t: "today", at: 7.64, s: "blue" } ] },
  { out: 9.0, words: [
    { t: "Take your", at: 8.24, s: "thin" }, { t: "business", at: 8.44, s: "white" } ] },
  { out: 10.1, words: [
    { t: "to new", at: 9.0, s: "thin" }, { t: "heights!", at: 9.42, s: "hero" } ] },
];

const SIZE: Record<Style, number> = { hero: 126, blue: 118, white: 104, thin: 84 };

const wordStyle = (s: Style): React.CSSProperties => {
  const base: React.CSSProperties = { lineHeight: 0.95, letterSpacing: -2, textAlign: "center", whiteSpace: "nowrap" };
  if (s === "hero") return { ...base, fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: SIZE.hero, background: "linear-gradient(180deg,#FFB35C 0%,#FF6A1F 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.55))" };
  if (s === "blue") return { ...base, fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: SIZE.blue, background: "linear-gradient(180deg,#5AB8FF 0%,#1C6BFF 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.55))" };
  if (s === "white") return { ...base, fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: SIZE.white, color: "#fff", textShadow: "0 5px 16px rgba(0,0,0,.6)" };
  return { ...base, fontFamily: "'Liberation Serif', serif", fontStyle: "italic", fontWeight: 400, fontSize: SIZE.thin, letterSpacing: 0, color: "rgba(255,255,255,.95)", textShadow: "0 4px 14px rgba(0,0,0,.65)" };
};

const Word: React.FC<{ w: W; frame: number; fps: number; idx: number; outAt: number }> = ({ w, frame, fps, idx, outAt }) => {
  const f = frame - Math.round(w.at * fps);
  if (f < 0) return null;
  const sp = spring({ frame: f, fps, config: { damping: 11, stiffness: 190, mass: 0.6 } });
  const scale = interpolate(sp, [0, 1], [0.35, 1]);
  const dir = idx % 2 === 0 ? -1 : 1;
  const x = interpolate(sp, [0, 1], [dir * 90, 0]);
  const rot = interpolate(sp, [0, 1], [dir * -6, idx % 2 === 0 ? -2 : 2]);
  const blur = interpolate(f, [0, 5], [10, 0], { extrapolateRight: "clamp" });
  const fade = interpolate(frame, [outAt - 4, outAt], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // brief RGB-split glitch right as the word lands (echoes the reference's glitch cuts)
  const glitch = f < 4 ? (random(`g${idx}${w.at}`) - 0.5) * 22 : 0;
  return (
    <div style={{ position: "relative", opacity: Math.min(1, f / 2) * fade, transform: `translateX(${x}px) scale(${scale}) rotate(${rot}deg)`, filter: `blur(${blur}px)` }}>
      {glitch !== 0 && <div style={{ ...wordStyle("white"), position: "absolute", inset: 0, fontSize: SIZE[w.s], color: "rgba(0,255,255,.55)", transform: `translateX(${glitch}px)`, mixBlendMode: "screen", fontWeight: w.s === "thin" ? 400 : 900 }}>{w.t}</div>}
      <div style={wordStyle(w.s)}>{w.t}</div>
    </div>
  );
};

export const MAIN_FRAMES = 241;
export const OUTRO_FRAMES = 72;
export const INTRO_LEAD = 52; // frames before the footage starts to open
export const REVEAL_FRAMES = 22;
export const TOTAL_FRAMES = INTRO_LEAD + MAIN_FRAMES + OUTRO_FRAMES;

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = (d: number) => spring({ frame: f - d, fps, config: { damping: 14, stiffness: 140 } });
  const fade = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const zoom = 1.08 - 0.06 * (f / OUTRO_FRAMES);
  const line = (t: string, d: number, c: string, w: number, sz: number) => (
    <div style={{ opacity: pop(d), transform: `translateY(${(1 - pop(d)) * 40}px)`, fontFamily: "Inter, sans-serif", fontWeight: w, fontSize: sz, color: c, lineHeight: 1.02, letterSpacing: -2, whiteSpace: "nowrap", textShadow: "0 4px 18px rgba(0,0,0,.55)" }}>{t}</div>
  );
  return (
    <AbsoluteFill style={{ background: "#06080E", opacity: fade }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 30%" }}>
        <Img src={staticFile("captions/photo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(6,8,14,0) 38%,rgba(6,8,14,.88) 72%,#06080E 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 44px 92px" }}>
        <div style={{ opacity: pop(4), fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 24, letterSpacing: 4, color: "#10B981", marginBottom: 18, textTransform: "uppercase" }}>LeadPilot AI Agency</div>
        {line("Let's automate", 8, "#fff", 300, 74)}
        {line("your follow-ups.", 12, "#fff", 800, 74)}
        <div style={{ marginTop: 34, opacity: pop(20), transform: `scale(${0.85 + 0.15 * pop(20)})`, transformOrigin: "left center", display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 14, background: "#10B981", color: "#04110C", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 32, padding: "18px 30px", borderRadius: 999 }}>
          <span>WhatsApp</span><span style={{ fontWeight: 600 }}>+91 84306 53187</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = CHUNKS.findIndex((c, i) => t >= c.words[0].at - 0.02 && (t < c.out || i === CHUNKS.length - 1) && t < c.out);
  const chunk = idx >= 0 ? CHUNKS[idx] : null;
  // gentle push-in on the footage for energy
  const zoom = 1 + 0.05 * Easing.inOut(Easing.quad)(Math.min(1, t / 10));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <OffthreadVideo src={staticFile("captions/src.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.38) 100%)" }} />
      {chunk && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 300 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
            {chunk.words.map((w, i) => <Word key={`${idx}-${i}`} w={w} idx={i} frame={frame} fps={fps} outAt={Math.round(chunk.out * fps)} />)}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};


const BLUE = "radial-gradient(circle at 35% 30%, #7CC4FF 0%, #1C6BFF 70%)";
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const word = "Automated.";
  const typed = Math.max(0, Math.min(word.length, Math.floor((f - 24) / 2)));
  const inUp = (d: number) => { const sp = spring({ frame: f - d, fps, config: { damping: 16, stiffness: 150 } }); return { opacity: Math.min(1, Math.max(0, f - d) / 4), transform: `translateY(${(1 - sp) * 36}px)`, filter: `blur(${interpolate(f - d, [0, 8], [8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)` }; };
  // dot: drops from top, bounces, then rests under the text
  const fall = Easing.bounce(interpolate(f, [0, 22], [0, 1], { extrapolateRight: "clamp" }));
  const dotY = interpolate(fall, [0, 1], [-120, 0]);
  const squash = f > 14 && f < 24 ? 1 + 0.35 * Math.sin(((f - 14) / 10) * Math.PI) : 1;
  const cursorOn = Math.floor(f / 6) % 2 === 0 && f < 50;
  return (
    <AbsoluteFill style={{ background: "#E9E7E3" }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ marginTop: -120, textAlign: "center", fontFamily: "Inter, sans-serif", color: "#11131A", letterSpacing: -3 }}>
          <div style={{ ...inUp(12), fontWeight: 300, fontSize: 84 }}>Your leads.</div>
          <div style={{ fontWeight: 800, fontSize: 104, height: 120, display: "flex", justifyContent: "center", alignItems: "center", opacity: f >= 24 ? 1 : 0 }}>
            <span>{word.slice(0, typed)}</span>
            <span style={{ width: 5, height: 84, marginLeft: 6, background: "#1C6BFF", opacity: cursorOn ? 1 : 0 }} />
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -22, marginTop: 150 + dotY, width: 44, height: 44, borderRadius: 999, background: BLUE, transform: `scaleY(${squash}) scaleX(${2 - squash})`, boxShadow: "0 14px 24px rgba(28,107,255,.35)" }} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, REVEAL_FRAMES], [0, 1700], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ clipPath: `circle(${r}px at 50% calc(50% + 150px))` }}>{children}</AbsoluteFill>;
};

export const CaptionedWithOutro: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={INTRO_LEAD + REVEAL_FRAMES}><Intro /></Sequence>
    <Sequence from={INTRO_LEAD} durationInFrames={MAIN_FRAMES}><Reveal><Main /></Reveal></Sequence>
    <Sequence from={INTRO_LEAD + MAIN_FRAMES} durationInFrames={OUTRO_FRAMES}><Outro /></Sequence>
  </AbsoluteFill>
);
