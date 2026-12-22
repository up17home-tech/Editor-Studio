import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";

// Luxury home short re-edit: "building cut-out" intro (mansion floors drop from the sky and stack, 3D text on the
// roof and painted on the ground) replaces the source's first 4.57 s; then the colour-graded tour stays in sync with
// the source music, with room labels, cut punches, light leaks, grain and an end title.
export const DREAM_FRAMES = 846; // 28.2 s
const INTRO = 4.57;
const SANS = "LPInter, Inter, sans-serif";
const SERIF = "LPPlayfair, serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f1cf8a";
const CREAM = "#fff7ea";
const CUTS = [4.567, 6.067, 7.55, 9.067, 10.533, 12.033, 13.333, 14.833, 16.317, 17.733, 19.583, 20.8, 22.4, 23.733, 25.25, 26.633];
const LABELS: { at: number; to: number; label: string; sub?: string }[] = [
  { at: 4.6, to: 7.5, label: "Grand foyer", sub: "Skylight dome" },
  { at: 7.6, to: 10.5, label: "Living room", sub: "Two-storey windows" },
  { at: 10.55, to: 13.3, label: "Sculpted ceilings" },
  { at: 13.35, to: 14.8, label: "Dressing room" },
  { at: 14.85, to: 16.3, label: "Media lounge" },
  { at: 16.35, to: 17.7, label: "Lower level", sub: "Linear fireplace" },
  { at: 17.75, to: 19.55, label: "Golf simulator" },
  { at: 20.8, to: 22.35, label: "Wet bar" },
  { at: 22.4, to: 25.2, label: "Rotunda lounge" },
];

const FONTS: [string, string, string, string][] = [
  ["LPInter", "fonts/Inter-Black.otf", "900", "normal"],
  ["LPInter", "fonts/Inter-ExtraBold.otf", "800", "normal"],
  ["LPInter", "fonts/Inter-SemiBold.otf", "600", "normal"],
  ["LPPlayfair", "fonts/PlayfairDisplay-Italic.ttf", "400 900", "italic"],
];
const useFonts = () => {
  const [h] = useState(() => delayRender("dream fonts"));
  useEffect(() => {
    Promise.all(FONTS.map(([fam, file, weight, style]) =>
      new FontFace(fam, `url(${staticFile(file)})`, { weight, style }).load().then((f) => document.fonts.add(f)),
    )).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ---------- intro: floors drop and stack ----------
const BAND_TOP = 560, BAND_BOT = 1062, SLABS = 6;
const slabH = (BAND_BOT - BAND_TOP) / SLABS;
const LAND = (i: number) => 0.35 + i * 0.27; // i = 0 is the bottom floor
const Intro: React.FC<{ raw?: boolean }> = ({ raw }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const plate = staticFile(raw ? "dream/plate-raw.jpg" : "dream/plate.jpg");
  const img: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover" };
  // camera: slow push + small shake on each landing
  const shake = Array.from({ length: SLABS }, (_, i) => { const d = t - LAND(i); return d >= 0 ? Math.exp(-d * 12) : 0; }).reduce((a, b) => a + b, 0);
  const push = 1 + 0.08 * interpolate(t, [0, INTRO], [0, 1], { easing: Easing.inOut(Easing.quad) });
  const zoomOut = interpolate(t, [INTRO - 0.3, INTRO], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sx = Math.sin(f * 2.7) * 9 * shake, sy = Math.cos(f * 3.1) * 7 * shake;
  // text
  const roof = (i: number) => spring({ frame: f - Math.round((2.25 + i * 0.05) * fps), fps, config: { damping: 11, stiffness: 160 } });
  const ground = spring({ frame: f - Math.round(2.75 * fps), fps, config: { damping: 15, stiffness: 120 } });
  const TOP = "I FOUND MY";
  return (
    <AbsoluteFill style={{ background: "#9fb3cf", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${push * (1 + 0.9 * zoomOut)})`, filter: zoomOut > 0.02 ? `blur(${zoomOut * 24}px)` : undefined }}>
        {/* empty lot: sky + ground, the house band blurred away */}
        <Img src={plate} style={img} />
        <div style={{ position: "absolute", left: 0, top: BAND_TOP - 40, width: 1080, height: BAND_BOT - BAND_TOP + 50, overflow: "hidden" }}>
          <Img src={plate} style={{ ...img, top: -(BAND_TOP - 40), filter: "blur(40px) brightness(1.08) saturate(.6)", transform: "scaleY(1.3)" }} />
        </div>
        {/* floors */}
        {!raw && Array.from({ length: SLABS }, (_, i) => {
          const top = BAND_BOT - (i + 1) * slabH;
          const land = LAND(i);
          const p = interpolate(t, [land - 0.42, land], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
          const bounce = t > land ? Math.sin((t - land) * 30) * Math.exp(-(t - land) * 14) * 10 : 0;
          const y = (1 - p) * -(top + slabH + 260) + bounce;
          const rot = (1 - p) * (i % 2 ? 9 : -7);
          const tiltX = (1 - p) * 35;
          return (
            <div key={i} style={{ position: "absolute", left: 0, top, width: 1080, height: slabH + (i === SLABS - 1 ? 60 : 1), overflow: "hidden", transform: `translateY(${y}px) perspective(1600px) rotateX(${tiltX}deg) rotateZ(${rot}deg)`, opacity: p > 0 ? 1 : 0, boxShadow: p < 1 ? "0 40px 60px rgba(0,0,0,.35)" : "none" }}>
              <Img src={plate} style={{ ...img, top: -top }} />
            </div>
          );
        })}
        {/* dust on landings */}
        {!raw && Array.from({ length: SLABS }, (_, i) => {
          const d = t - LAND(i); if (d < 0 || d > 0.7) return null;
          const y = BAND_BOT - i * slabH;
          return Array.from({ length: 9 }, (_, k) => {
            const ang = random(`a${i}${k}`) * Math.PI; const sp = 120 + random(`s${i}${k}`) * 260;
            const x = 540 + Math.cos(ang) * sp * d * 2 * (k % 2 ? 1 : -1) * 1.6;
            const yy = y - Math.sin(ang) * 40 * d * 3;
            return <div key={`${i}-${k}`} style={{ position: "absolute", left: x - 40, top: yy - 30, width: 80 + d * 120, height: 50 + d * 70, borderRadius: "50%", background: "rgba(235,225,210,.55)", filter: "blur(14px)", opacity: 1 - d / 0.7 }} />;
          });
        })}
        {/* roof text: letters stand on the roofline */}
        <div style={{ position: "absolute", top: BAND_TOP - 150, width: "100%", display: "flex", justifyContent: "center", perspective: 900 }}>
          {TOP.split("").map((ch, i) => (
            <span key={i} style={{ display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: 112, color: CREAM, letterSpacing: -2, whiteSpace: "pre", transform: `translateY(${(1 - roof(i)) * -260}px) rotateX(${(1 - roof(i)) * 80}deg)`, opacity: Math.min(1, roof(i) * 2), textShadow: "0 18px 30px rgba(0,0,0,.35), 0 4px 0 #d9c7a8" }}>{ch}</span>
          ))}
        </div>
        {/* ground text: painted on the plaza in perspective */}
        <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", perspective: 700 }}>
          <div style={{ transform: `rotateX(62deg) scale(${0.6 + 0.4 * ground})`, transformOrigin: "50% 100%", opacity: ground }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 250, lineHeight: 0.86, letterSpacing: -6, color: "rgba(255,255,255,.92)", mixBlendMode: "screen" }}>DREAM<br />HOME</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Label: React.FC<{ label: string; sub?: string; dur: number }> = ({ label, sub, dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f - 3, fps, config: { damping: 16, stiffness: 140 } });
  const line = interpolate(f, [2, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 80, bottom: 280, opacity: out }}>
      <div style={{ height: 3, width: 200 * line, background: GOLD, marginBottom: 12 }} />
      <div style={{ overflow: "hidden" }}><div style={{ transform: `translateY(${(1 - sp) * 110}%)`, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 96, color: CREAM, lineHeight: 1.05, textShadow: "0 6px 30px rgba(0,0,0,.5)" }}>{label}</div></div>
      {sub && <div style={{ overflow: "hidden" }}><div style={{ transform: `translateY(${(1 - spring({ frame: f - 7, fps, config: { damping: 16 } })) * 110}%)`, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: GOLD, marginTop: 6, textTransform: "uppercase" }}>{sub}</div></div>}
    </div>
  );
};

const EndTitle: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f - 4, fps, config: { damping: 15 } });
  const sp2 = spring({ frame: f - 14, fps, config: { damping: 15 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0) 40%)", opacity: sp }} />
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 14, color: GOLD, opacity: sp }}>DEAR SANTA,</div>
        <div style={{ overflow: "hidden", marginTop: 10 }}><div style={{ transform: `translateY(${(1 - sp) * 110}%)`, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 120, color: CREAM, lineHeight: 1.04, textShadow: "0 8px 40px rgba(0,0,0,.5)" }}>this one, please.</div></div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: "rgba(255,247,234,.6)", marginTop: 26, opacity: sp2 }}>EDIT · MAKE VISION</div>
      </div>
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay" }}>
      <svg width="1080" height="1920"><filter id="dg"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(random(`d${f}`) * 1000)} /></filter><rect width="1080" height="1920" filter="url(#dg)" /></svg>
    </AbsoluteFill>
  );
};

export const DreamHome: React.FC<{ raw?: boolean; clean?: boolean }> = ({ raw, clean }) => {
  useFonts();
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const iF = Math.round(INTRO * fps);
  const lastCut = CUTS.filter((c) => t >= c).pop() ?? 0;
  const dc = t - lastCut;
  const punch = t >= INTRO ? 1 + 0.06 * Math.exp(-dc * 10) : 1;
  const flash = t >= INTRO && !raw ? 0.22 * Math.exp(-dc * 16) : 0;
  const leakX = interpolate((t % 3) / 3, [0, 1], [-300, 1400]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {!raw && <Sequence durationInFrames={iF + 2}><Intro /></Sequence>}
      <Sequence from={raw ? 0 : iF}>
        <AbsoluteFill style={{ transform: `scale(${raw ? 1 : punch})` }}>
          <OffthreadVideo src={staticFile(raw ? "dream/raw.mp4" : "dream/src.mp4")} startFrom={raw ? 0 : iF} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </Sequence>
      {!clean && LABELS.map((l) => {
        const s = Math.round(l.at * fps), d = Math.round((l.to - l.at) * fps);
        return <Sequence key={l.label} from={s} durationInFrames={d}><Label label={l.label} sub={l.sub} dur={d} /></Sequence>;
      })}
      {!clean && <Sequence from={Math.round(25.3 * fps)}><EndTitle /></Sequence>}
      {!raw && (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(40% 28% at ${leakX}px 25%,rgba(255,170,90,.28),rgba(255,170,90,0) 70%)`, mixBlendMode: "screen" }} />
          <Grain />
          <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 50%,rgba(0,0,0,0) 58%,rgba(0,0,0,.42))" }} />
        </>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      {/* music from the source, continuous */}
      <Audio src={staticFile(raw ? "dream/raw.mp4" : "dream/src.mp4")} />
      {!raw && Array.from({ length: SLABS }, (_, i) => (
        <Sequence key={i} from={Math.round(LAND(i) * fps) - 1} durationInFrames={20}><Audio src={staticFile("stickaction/thud.wav")} volume={0.5} /></Sequence>
      ))}
      {!raw && <Sequence from={Math.round((INTRO - 0.3) * fps)} durationInFrames={24}><Audio src={staticFile("stickaction/whoosh.wav")} volume={0.5} /></Sequence>}
    </AbsoluteFill>
  );
};
