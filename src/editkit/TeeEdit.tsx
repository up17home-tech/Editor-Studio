import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";

// Motion-graphics re-edit of a 7 s realtor trend clip ("...now I gotta be at 20 places at once").
// Drop at 0.8 s: world turns teal-mono, the realtor stays in full colour (cut-out fg.webm), clones fan out,
// a "1→20" counter sits BEHIND her, DFW pins drop on the beats, end card.
export const TEE_FRAMES = 209;
const SANS = "LPInter, Inter, sans-serif";
const SERIF = "LPPlayfair, serif";
const EMOJI = "LPEmoji";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = { cream: "#fff4e6", red: "#ff2d3d", teal: "#0b5d63", gold: "#ffd27a", ink: "#0c1416" };
const DROP = 0.8;
const BEATS = [0.8, 1.47, 2.07, 2.87, 3.47, 4.13, 4.73, 5.33, 5.93, 6.8];

const FONTS: [string, string, string, string][] = [
  ["LPInter", "fonts/Inter-Black.otf", "900", "normal"],
  ["LPInter", "fonts/Inter-ExtraBold.otf", "800", "normal"],
  ["LPInter", "fonts/Inter-SemiBold.otf", "600", "normal"],
  ["LPPlayfair", "fonts/PlayfairDisplay-Italic.ttf", "400 900", "italic"],
  ["LPEmoji", "fonts/NotoColorEmoji.ttf", "400", "normal"],
];
const useFonts = () => {
  const [h] = useState(() => delayRender("tee fonts"));
  useEffect(() => {
    Promise.all(FONTS.map(([fam, file, weight, style]) =>
      new FontFace(fam, `url(${staticFile(file)})`, { weight, style }).load().then((f) => document.fonts.add(f)),
    )).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

const beatPulse = (t: number, k = 6) => BEATS.reduce((a, b) => a + (t >= b ? Math.exp(-(t - b) * k) : 0), 0);
const cnt = (t: number) => Math.min(20, Math.max(1, Math.round(interpolate(t, [DROP, 4.13], [1, 20], { ...clamp, easing: Easing.in(Easing.quad) }))));
const beatIndex = (t: number) => BEATS.filter((b) => t >= b).length; // 0 before drop

// ---------- top panel (covers the burned-in text, y≈300–630) ----------
const TopPanel: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const a = spring({ frame: f, fps, config: { damping: 16 } });
  const out = 1;
  const end = t >= 5.33;
  const sp3 = spring({ frame: f - Math.round(5.33 * fps), fps, config: { damping: 13 } });
  const line1 = "When multiple people ask God for a good Realtor…";
  const typed = Math.floor(interpolate(t, [0.0, 0.72], [0, line1.length], clamp));
  const sp2 = spring({ frame: f - Math.round(DROP * fps), fps, config: { damping: 12, stiffness: 180 } });
  const after = t >= DROP;
  return (
    <div style={{ position: "absolute", top: 262, left: 90, width: 900, height: 400, opacity: out, transform: `scale(${0.92 + 0.08 * a})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: after ? "rgba(8,20,22,.78)" : "rgba(255,244,230,.82)", backdropFilter: "blur(22px)", WebkitBackdropFilter: "blur(22px)", border: after ? "2px solid rgba(255,45,61,.55)" : "2px solid rgba(255,255,255,.6)", boxShadow: "0 24px 70px rgba(0,0,0,.35)" }} />
      <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 50px", textAlign: "center" }}>
        {end ? (
          <div style={{ transform: `scale(${0.8 + 0.2 * sp3})`, opacity: sp3 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: 12, color: C.gold }}>YOUR GOD-SENT</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 170, color: C.cream, lineHeight: 1.05 }}>Realtor <span style={{ fontFamily: EMOJI, fontStyle: "normal", fontSize: 110 }}>🙏</span></div>
          </div>
        ) : !after ? (
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 66, lineHeight: 1.12, color: C.ink }}>
            {line1.slice(0, typed)}<span style={{ opacity: f % 10 < 5 ? 1 : 0 }}>|</span>
          </div>
        ) : (
          <div style={{ transform: `scale(${0.8 + 0.2 * sp2})`, opacity: sp2 }}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 60, color: C.cream, lineHeight: 1.1 }}>…and now I gotta be at</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 118, letterSpacing: -4, color: C.red, lineHeight: 1, marginTop: 10, textShadow: "0 0 40px rgba(255,45,61,.55)" }}>
              {cnt(t)} {cnt(t) === 1 ? "PLACE" : "PLACES"}
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 10, color: C.gold, marginTop: 8 }}>AT ONCE <span style={{ fontFamily: EMOJI, letterSpacing: 0 }}>🙏</span></div>
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- giant counter BEHIND her ----------
const BigCount: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t < DROP) return null;
  const n = Math.min(20, Math.max(1, Math.round(interpolate(t, [DROP, 4.13], [1, 20], { ...clamp, easing: Easing.in(Easing.quad) }))));
  const p = beatPulse(t, 9);
  const out = interpolate(t, [5.25, 5.5], [1, 0], clamp);
  const done = t >= 4.13;
  return (
    <div style={{
      position: "absolute", top: 700, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 760,
      letterSpacing: -40, lineHeight: 1, opacity: out, transform: `scale(${1 + 0.06 * p})`,
      color: done ? C.red : "transparent", WebkitTextStroke: done ? "0" : `6px ${C.cream}`,
      textShadow: done ? "0 0 80px rgba(255,45,61,.6)" : "none",
    }}>{n}</div>
  );
};

// ---------- clones (duotone echoes of the cut-out) ----------
const CLONES = [
  { at: 2.07, x: -300, s: 0.72, lag: 4 },
  { at: 2.87, x: 300, s: 0.72, lag: 8 },
  { at: 3.47, x: -470, s: 0.55, lag: 12 },
  { at: 4.13, x: 470, s: 0.55, lag: 16 },
];
const Clone: React.FC<{ c: (typeof CLONES)[number]; vid: React.CSSProperties }> = ({ c, vid }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t < c.at || t > 5.6) return null;
  const sp = spring({ frame: f - Math.round(c.at * fps), fps, config: { damping: 13, stiffness: 150 } });
  const back = interpolate(t, [5.2, 5.6], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const x = c.x * sp * back;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${1 - (1 - c.s) * sp * back})`, transformOrigin: "50% 92%", opacity: 0.85 * Math.min(1, sp * 1.3) * (back > 0.05 ? 1 : back * 20) }}>
      <Sequence from={-c.lag} layout="none">
        <OffthreadVideo src={staticFile("tee/fg.webm")} transparent muted style={{ ...vid, filter: "grayscale(1) sepia(1) hue-rotate(-50deg) saturate(5) brightness(.95) contrast(1.15)" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- DFW pins ----------
const PINS = [
  { at: 1.47, x: 70, y: 1180, n: "Frisco" },
  { at: 2.07, x: 700, y: 1250, n: "Plano" },
  { at: 2.87, x: 60, y: 1420, n: "McKinney" },
  { at: 3.47, x: 690, y: 1500, n: "Prosper" },
  { at: 4.13, x: 110, y: 1660, n: "Uptown" },
  { at: 4.73, x: 650, y: 1720, n: "Southlake" },
];
const Pin: React.FC<{ p: (typeof PINS)[number] }> = ({ p }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (t < p.at - 0.1 || t > 5.5) return null;
  const sp = spring({ frame: f - Math.round((p.at - 0.1) * fps), fps, config: { damping: 9, stiffness: 200 } });
  const o = interpolate(t, [5.2, 5.5], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, opacity: o, transform: `translateY(${(1 - sp) * -160}px) scale(${0.7 + 0.3 * sp})`, display: "flex", alignItems: "center", gap: 12, background: "rgba(8,20,22,.82)", border: "2px solid rgba(255,45,61,.6)", borderRadius: 40, padding: "12px 26px 12px 14px", boxShadow: "0 14px 40px rgba(0,0,0,.45)" }}>
      <div style={{ width: 44, height: 44, borderRadius: 22, background: C.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: "#fff" }} />
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: C.cream, whiteSpace: "nowrap" }}>{p.n}</div>
    </div>
  );
};

// ---------- end card ----------
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = Math.round(5.33 * fps);
  if (f < s) return null;
  const sp = spring({ frame: f - s, fps, config: { damping: 13 } });
  const sp2 = spring({ frame: f - s - 8, fps, config: { damping: 11 } });
  return (
    <>
      <div style={{ position: "absolute", bottom: 150, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: sp }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.cream, letterSpacing: -1, textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>Homes with Tee</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: C.gold, marginTop: 6, textShadow: "0 4px 16px rgba(0,0,0,.6)" }}>DALLAS–FORT WORTH REALTOR</div>
        <div style={{ marginTop: 26, background: C.red, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 48, padding: "18px 44px", borderRadius: 70, transform: `scale(${sp2})`, boxShadow: "0 14px 40px rgba(255,45,61,.45)" }}>@homeswithtee</div>
      </div>
    </>
  );
};

// film grain (procedural, cheap)
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(random(f) * 1000)} /></filter>
        <rect width="1080" height="1920" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

export const TeeEdit: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const mono = interpolate(t, [DROP - 0.03, DROP + 0.1], [0, 1], clamp) * interpolate(t, [5.3, 5.6], [1, 0.35], clamp);
  const p = beatPulse(t, 7);
  const zoom = 1.02 + interpolate(t, [0, TEE_FRAMES / fps], [0, 0.05]) + 0.035 * p;
  const shx = Math.sin(f * 2.1) * 10 * Math.exp(-Math.max(0, t - DROP) * 8) * (t >= DROP ? 1 : 0);
  const flash = t >= DROP ? Math.exp(-(t - DROP) * 14) : 0;
  const beatFlash = 0.18 * beatPulse(t, 18) * (t > DROP + 0.2 ? 1 : 0);
  const warm = "saturate(1.15) contrast(1.06) brightness(1.03) sepia(.08)";
  const bgFilter = `${warm} grayscale(${mono}) contrast(${1 + 0.25 * mono}) brightness(${1 - 0.18 * mono})`;
  const vid: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  const sb = beatIndex(t);
  // RGB split on beats
  const split = 10 * beatPulse(t, 14) * (t >= DROP ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translateX(${shx}px) scale(${zoom})` }}>
        <OffthreadVideo src={staticFile("tee/src.mp4")} style={{ ...vid, filter: bgFilter }} />
        {/* teal duotone wash on the background only */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg,${C.teal},#04262a)`, mixBlendMode: "color", opacity: 0.75 * mono }} />
        <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 55%,rgba(255,45,61,.0),rgba(0,0,0,.55))", opacity: mono }} />
        <BigCount />
        {CLONES.map((c) => <Clone key={c.at} c={c} vid={vid} />)}
        {split > 0.5 && (
          <>
            <AbsoluteFill style={{ transform: `translateX(${-split}px)`, mixBlendMode: "screen", opacity: 0.55 }}>
              <OffthreadVideo src={staticFile("tee/fg.webm")} transparent muted style={{ ...vid, filter: "grayscale(1) sepia(1) hue-rotate(140deg) saturate(6) brightness(.7)" }} />
            </AbsoluteFill>
            <AbsoluteFill style={{ transform: `translateX(${split}px)`, mixBlendMode: "screen", opacity: 0.55 }}>
              <OffthreadVideo src={staticFile("tee/fg.webm")} transparent muted style={{ ...vid, filter: "grayscale(1) sepia(1) hue-rotate(-50deg) saturate(6) brightness(.7)" }} />
            </AbsoluteFill>
          </>
        )}
        <AbsoluteFill>
          <OffthreadVideo src={staticFile("tee/fg.webm")} transparent muted style={{ ...vid, filter: `${warm} saturate(${1 + 0.25 * mono}) contrast(${1 + 0.08 * mono})` }} />
        </AbsoluteFill>
      </AbsoluteFill>
      <TopPanel />
      {PINS.map((pp) => <Pin key={pp.n} p={pp} />)}
      <EndCard />
      <Grain />
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(1, flash + beatFlash), pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(85% 65% at 50% 50%,rgba(0,0,0,0) 60%,rgba(0,0,0,.45))" }} />
      {/* beat counter tick (tiny, bottom right) */}
      {sb > 0 && t < 5.3 && <div style={{ position: "absolute", top: 120, right: 70, fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: "rgba(255,244,230,.7)" }}>DFW · LIVE</div>}
      <Sequence from={Math.round((DROP - 0.12) * fps)} durationInFrames={24}><Audio src={staticFile("stickaction/whoosh.wav")} volume={0.35} /></Sequence>
      {PINS.map((pp) => <Sequence key={"s" + pp.n} from={Math.round((pp.at - 0.1) * fps)} durationInFrames={15}><Audio src={staticFile("chhotu/pop.wav")} volume={0.22} /></Sequence>)}
    </AbsoluteFill>
  );
};
