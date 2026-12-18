// GrowthX Estates — talking-head demo edit (1080x1920, 24 fps, source = their own reel DgZ7SJJydNy).
// Person cut out with RVM (farm), placed over THEIR real SPJ Vedatam project photos (from growthxestates.com) with slow
// camera moves. Light colour correction. Captions + stat cards kept off the face (cards above the head, captions below chest).
// Facts on screen come only from their own reel caption.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile,
  useCurrentFrame,
} from "remotion";
import { SFX } from "../editkit/sfx";
import { CAPS, BG_PLAN, CARDS, DG_FRAMES, FLASHES } from "./dgData";

export const DG_FPS = 24;
export { DG_FRAMES };
const GREEN = "#0f3d2e", GOLD = "#e2bd62", INK = "#08140f";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const io = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], { ...clamp, easing: ease });
const FONT = "GXInter, Inter, sans-serif";
const sec = (s: number) => Math.round(s * DG_FPS);

/** Property photo with slow push/pan; crossfades in over 10 frames. */
const BgShot: React.FC<{ src: string; dur: number; dir: number }> = ({ src, dur, dir }) => {
  const f = useCurrentFrame();
  const k = f / Math.max(1, dur);
  const s = 1.18 + 0.1 * k;
  const x = dir * (-3 + 6 * k);
  const o = io(f, 0, 10, 0, 1);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s}) translateX(${x}%)`,
        filter: "blur(2.2px) brightness(0.86) saturate(1.05)" }} />
    </AbsoluteFill>
  );
};

/** Lower caption card: fixed box over the waist band (y 1100-1400) so the reel's old burned-in words never show; never on the face. */
const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / DG_FPS;
  const cur = CAPS.find((c) => t >= c.s && t < c.e);
  const inBox = io(f, 2, 10, 0, 1);
  let body: React.ReactNode = (
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: GOLD }}>SPJ VEDATAM · SECTOR 14, OLD GURGAON</div>
  );
  if (cur) {
    const local = f - sec(cur.s);
    const pop = spring({ frame: local, fps: DG_FPS, config: { damping: 14, stiffness: 220 } });
    const words = cur.t.split(" ");
    const wi = Math.min(words.length - 1, Math.floor(((t - cur.s) / (cur.e - cur.s)) * words.length));
    body = (
      <div style={{ transform: `scale(${0.9 + 0.1 * pop})`, opacity: pop, textAlign: "center" }}>
        {words.map((w, i) => (
          <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 66, lineHeight: 1.14, letterSpacing: -0.5,
            color: i === wi ? GOLD : "#fff", marginRight: i < words.length - 1 ? 16 : 0, display: "inline-block",
            transform: i === wi ? "translateY(-3px)" : "none" }}>{w}</span>
        ))}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1100, height: 300, opacity: inBox, transform: `translateY(${(1 - inBox) * 40}px)`,
      background: "rgba(8,20,15,.88)", borderRadius: 34, border: `2px solid ${GOLD}66`, boxShadow: "0 24px 50px rgba(0,0,0,.4)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "0 36px" }}>
      {body}
    </div>
  );
};

/** Stat card in the empty band above the head (never on the face). */
const StatCard: React.FC<{ big: string; small: string; dur: number; side: number }> = ({ big, small, dur, side }) => {
  const f = useCurrentFrame();
  const inK = spring({ frame: f, fps: DG_FPS, config: { damping: 15, stiffness: 160 } });
  const out = io(f, dur - 8, dur, 1, 0);
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `translateX(${(1 - inK) * side * 700}px)`, background: "rgba(255,255,255,.95)", borderRadius: 30, padding: "18px 40px 20px",
        boxShadow: "0 24px 60px rgba(0,0,0,.35)", borderLeft: `14px solid ${GOLD}`, minWidth: 560, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: GREEN, lineHeight: 1.0, letterSpacing: -1 }}>{big}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: "#51625a", marginTop: 8, letterSpacing: 1 }}>{small}</div>
      </div>
    </div>
  );
};

const Logo: React.FC = () => (
  <div style={{ position: "absolute", top: 54, right: 50, textAlign: "center", fontFamily: FONT, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.5)" }}>
    <div style={{ fontWeight: 900, fontSize: 34, letterSpacing: 1 }}>GROWTH✕</div>
    <div style={{ fontWeight: 600, fontSize: 13, letterSpacing: 9, marginLeft: 9, opacity: 0.9 }}>ESTATES</div>
  </div>
);

/** The original reel tints the presenter purple/yellow for ~0.5 s at each cut: short white flash + presenter in clean B/W there. */
const tintWin = (f: number) => FLASHES.find(([a, b]) => f >= Math.floor(a * DG_FPS) - 1 && f <= Math.ceil(b * DG_FPS) + 1);
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const [a] of FLASHES) {
    const A = a * DG_FPS;
    if (f >= A - 2 && f <= A + 9) o = Math.max(o, interpolate(f, [A - 2, A, A + 2, A + 9], [0, 0.9, 0.9, 0], clamp));
  }
  return o > 0 ? <AbsoluteFill style={{ background: "#fffaf0", opacity: o }} /> : null;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const k = spring({ frame: f, fps: DG_FPS, config: { damping: 13 } });
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${k})`, background: GREEN, borderRadius: 34, padding: "26px 46px", textAlign: "center", border: `4px solid ${GOLD}`,
        boxShadow: "0 24px 60px rgba(0,0,0,.4)" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: "#dfe9e3" }}>Full investment breakdown?</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 74, color: GOLD, marginTop: 6 }}>Comment “VEDATAM”</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: "#fff", marginTop: 8 }}>📞 +91 98732 91111</div>
      </div>
    </div>
  );
};

export const GXTalkDemo: React.FC = () => {
  const [h] = useState(() => delayRender("dg fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("GXInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("GXInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600 700" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const endAt = DG_FRAMES - sec(4.5);
  const fr = useCurrentFrame();
  const win = tintWin(fr);
  const fgFilter = "contrast(1.07) saturate(1.08) brightness(1.03) sepia(0.06)";
  return (
    <AbsoluteFill style={{ background: INK }}>
      {BG_PLAN.map((b, i) => {
        const from = sec(b.s), to = sec(BG_PLAN[i + 1]?.s ?? DG_FRAMES / DG_FPS + 1);
        return <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from + 10)}><BgShot src={b.src} dur={to - from + 10} dir={i % 2 ? 1 : -1} /></Sequence>;
      })}
      {/* depth: darken bottom for caption contrast, soft top for cards */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,.45) 100%)" }} />
      {/* the presenter, light colour correction */}
      <AbsoluteFill>
        {win ? <Freeze frame={Math.floor(win[0] * DG_FPS) - 2}><OffthreadVideo src={staticFile("growthx/dg/fg.webm")} transparent muted
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: fgFilter }} /></Freeze> : <OffthreadVideo src={staticFile("growthx/dg/fg.webm")} transparent muted
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: fgFilter }} />}
      </AbsoluteFill>
      <Flash />
      <Logo />
      {CARDS.map((c, i) => (
        <Sequence key={i} from={sec(c.s)} durationInFrames={sec(c.e - c.s)}>
          <StatCard big={c.big} small={c.small} dur={sec(c.e - c.s)} side={i % 2 ? 1 : -1} />
          <Audio src={staticFile(SFX.uiPop)} volume={0.35} />
        </Sequence>
      ))}
      <Sequence from={endAt}><EndCard /><Audio src={staticFile(SFX.uiRiser)} volume={0.3} /></Sequence>
      <Caption />
      <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: "#ffffffa0", textShadow: "0 1px 6px rgba(0,0,0,.6)" }}>CONCEPT DEMO · EDIT BY LEADPILOT AI AGENCY</div>
      {BG_PLAN.slice(1).map((b, i) => <Sequence key={`w${i}`} from={Math.max(0, sec(b.s) - 4)}><Audio src={staticFile(SFX.woosh)} volume={0.22} /></Sequence>)}
      <Audio src={staticFile("growthx/dg/ref.mp4")} volume={1} />
    </AbsoluteFill>
  );
};
