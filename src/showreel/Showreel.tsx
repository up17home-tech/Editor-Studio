// LeadPilot portfolio showreel (1920x1080, 30 fps, ~38 s). Style: intro profile card + category grids of
// 9:16 sample cards on a burgundy background, value line, letterbox close. No "DM" ending (user request).
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring,
  staticFile, useCurrentFrame,
} from "remotion";
import { SFX } from "../editkit/sfx";

export const SR_FPS = 30;
const INTRO = 300, CAT = 135, VALUE = 120, CLOSE = 36;
const BASE = "https://leadpilotaiagency.in";

type Clip = { src: string; from: number };
const CATS: { title: string; clips: Clip[] }[] = [
  { title: "REAL ESTATE VIDEOS", clips: [
    { src: "/samples/kratz-luxury-reel.mp4", from: 4 }, { src: "/media/scheduled/barrett-team-edit.mp4", from: 12 },
    { src: "/media/scheduled/dream-home-edit.mp4", from: 6 }, { src: "/media/scheduled/vizag-plots-demo-2aff9ab5dcf1.mp4", from: 9 } ] },
  { title: "BRAND & PROMO ADS", clips: [
    { src: "/samples/india/gym-style.mp4", from: 13 }, { src: "/samples/india/dkg-style.mp4", from: 10 },
    { src: "/samples/india/dent-style.mp4", from: 8 }, { src: "/media/scheduled/growthx-vedatam-edit-3ecd42353dae.mp4", from: 15 } ] },
  { title: "SOCIAL MEDIA REELS", clips: [
    { src: "/samples/india/groom-style.mp4", from: 6 }, { src: "/media/scheduled/model-style-ba.mp4", from: 10 },
    { src: "/media/scheduled/skin-style-ba.mp4", from: 9 }, { src: "/media/scheduled/song-style-ba.mp4", from: 17 } ] },
  { title: "MOTION GRAPHICS & EXPLAINERS", clips: [
    { src: "/samples/lp-explainer.mp4", from: 9 }, { src: "/media/scheduled/lp-info-1.mp4", from: 6 },
    { src: "/media/scheduled/tee-motion-edit.mp4", from: 1 }, { src: "/media/scheduled/behind-text-demo-v2.mp4", from: 3 } ] },
  { title: "AI AUTOMATION DEMOS", clips: [
    { src: "/media/scheduled/demo-whatsapp-ai.mp4", from: 10 }, { src: "/media/scheduled/rudra-ig-demo-preview-917d475cc3ed.mp4", from: 8 },
    { src: "/media/scheduled/lp-auto-1.mp4", from: 4 } ] },
];
export const SR_TOTAL = INTRO + CATS.length * CAT + VALUE + CLOSE;

const RED = "#e3262f", WINE = "#3a0710", DEEP = "#14030a", YEL = "#ffd23f", WHITE = "#f7f4f0";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const io = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], { ...clamp, easing: ease });
const sp = (f: number, d = 12, s = 180) => spring({ frame: f, fps: SR_FPS, config: { damping: d, stiffness: s } });
const SANS = "SRPoppins, Poppins, sans-serif", HEAVY = "SRArchivo, 'Archivo Black', sans-serif", SCRIPT = "SRPlayfair, serif";

// ---------- background: burgundy radial + moving diagonal streaks ----------
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const streaks = Array.from({ length: 9 }, (_, i) => i);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${WINE} 0%, ${DEEP} 70%, #070106 100%)`, overflow: "hidden" }}>
      {streaks.map((i) => {
        const x = ((i * 260 + f * (5 + (i % 3) * 2)) % 2600) - 400;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: -200, width: 3 + (i % 3) * 3, height: 1600,
            background: `linear-gradient(180deg, transparent, ${i % 2 ? RED : "#ff6b8a"}${i % 2 ? "88" : "55"}, transparent)`,
            transform: "rotate(28deg)", opacity: 0.55 }} />
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.65) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- 1. intro profile card ----------
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const word = "PORTFOLIO";
  const out = io(f, INTRO - 12, INTRO, 1, 0);
  const zoomOut = io(f, INTRO - 12, INTRO, 1, 1.25);
  const pIn = sp(f - 34, 14, 120);
  const stats = [
    { n: "48H", l: "REEL DELIVERY" }, { n: "FREE", l: "SAMPLE EDIT" }, { n: "AI", l: "+ EDITING UNDER ONE ROOF" },
  ];
  return (
    <AbsoluteFill style={{ opacity: out, transform: `scale(${zoomOut})` }}>
      {/* top bar */}
      <div style={{ position: "absolute", top: 46, left: 70, fontFamily: SANS, fontWeight: 700, color: RED, fontSize: 22, letterSpacing: 4, opacity: io(f, 50, 66, 0, 1) }}>
        LEADPILOT AI AGENCY<div style={{ color: WHITE, fontWeight: 500, fontSize: 18, marginTop: 4 }}>VIDEO EDITING · AI AUTOMATION</div>
      </div>
      <div style={{ position: "absolute", top: 50, right: 70, fontFamily: SANS, fontWeight: 600, color: WHITE, fontSize: 20, letterSpacing: 4, opacity: io(f, 56, 72, 0, 1), display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 12, height: 12, borderRadius: 99, background: "#2fd39a", boxShadow: "0 0 14px #2fd39a" }} />AVAILABLE FOR NEW PROJECTS
      </div>
      {/* big extruded word */}
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: HEAVY, fontSize: 250, letterSpacing: 6, lineHeight: 1 }}>
        {word.split("").map((ch, i) => {
          const k = sp(f - i * 3, 13, 160);
          return (
            <span key={i} style={{ display: "inline-block", color: RED, opacity: Math.min(1, k * 1.4),
              transform: `translateX(${(1 - k) * 700}px) rotateY(${(1 - k) * 70}deg)`,
              textShadow: `0 2px 0 #b3121b, 0 4px 0 #8f0d15, 0 6px 0 #6e0910, 0 8px 0 #520609, 0 22px 40px rgba(0,0,0,.6)` }}>{ch}</span>
          );
        })}
      </div>
      {/* portrait */}
      <Img src={staticFile("showreel/rohit-cutout.png")} style={{ position: "absolute", left: "50%", bottom: -420, height: 1480,
        transform: `translateX(-50%) translateY(${(1 - pIn) * 260}px)`, opacity: pIn, filter: "drop-shadow(0 30px 60px rgba(0,0,0,.7))" }} />
      <AbsoluteFill style={{ background: `linear-gradient(0deg, ${DEEP} 0%, transparent 22%)` }} />
      {/* left text */}
      <div style={{ position: "absolute", left: 90, top: 470, width: 560 }}>
        <div style={{ fontFamily: SCRIPT, fontStyle: "italic", color: WHITE, fontSize: 52, opacity: io(f, 70, 84, 0, 1), transform: `translateX(${io(f, 70, 84, -40, 0)}px)` }}>Hello, I'm</div>
        <div style={{ fontFamily: HEAVY, color: WHITE, fontSize: 108, lineHeight: 1, opacity: io(f, 78, 92, 0, 1), transform: `translateX(${io(f, 78, 92, -60, 0)}px)` }}>ROHIT</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, color: RED, fontSize: 30, letterSpacing: 3, marginTop: 10, opacity: io(f, 88, 100, 0, 1) }}>VIDEO EDITOR & AI AUTOMATION</div>
        <div style={{ fontFamily: SANS, color: "#e8dcdc", fontSize: 22, lineHeight: 1.5, marginTop: 18, opacity: io(f, 98, 116, 0, 1) }}>
          Founder of LeadPilot AI Agency. We edit reels, ads, real-estate and explainer videos with clean cuts, colour grading and captions, and build AI WhatsApp and Instagram automation that replies to every lead.
        </div>
      </div>
      {/* right badge + stats */}
      <div style={{ position: "absolute", right: 90, top: 470, width: 420 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: io(f, 96, 110, 0, 1), transform: `scale(${io(f, 96, 110, 0.8, 1)})`, transformOrigin: "left center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 99, border: `2px solid ${WHITE}`, display: "flex", alignItems: "center", justifyContent: "center", color: WHITE, fontSize: 26 }}>▶</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, color: WHITE, fontSize: 24, lineHeight: 1.3 }}>Turning raw footage into scroll-stopping content</div>
        </div>
        {stats.map((s, i) => {
          const k = sp(f - 116 - i * 10, 12, 190);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 30, opacity: Math.min(1, k), transform: `translateX(${(1 - k) * 120}px)` }}>
              <div style={{ fontFamily: HEAVY, color: RED, fontSize: 58, minWidth: 150 }}>{s.n}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, color: WHITE, fontSize: 22, letterSpacing: 2, lineHeight: 1.2 }}>{s.l}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. category grid ----------
const Card: React.FC<{ clip: Clip; i: number; n: number }> = ({ clip, i, n }) => {
  const f = useCurrentFrame();
  const k = sp(f - 6 - i * 4, 11, 200);
  const out = io(f, CAT - 10, CAT, 0, 1);
  const w = n === 4 ? 330 : 360, h = w * 16 / 9, gap = n === 4 ? 46 : 70;
  const total = n * w + (n - 1) * gap;
  const left = (1920 - total) / 2 + i * (w + gap);
  const lift = n === 3 && i === 1 ? -20 : 0;
  return (
    <div style={{ position: "absolute", left, top: 250 + lift, width: w, height: h, borderRadius: 26, overflow: "hidden",
      border: "3px solid rgba(255,255,255,.85)", boxShadow: "0 30px 60px rgba(0,0,0,.55)", background: "#000",
      opacity: Math.min(1, k * 1.3) * (1 - out),
      transform: `translateY(${(1 - k) * 520 + out * -40}px) scale(${0.85 + k * 0.15 - out * 0.1}) rotate(${(1 - k) * (i % 2 ? 6 : -6)}deg)` }}>
      <OffthreadVideo src={BASE + clip.src} startFrom={Math.round(clip.from * SR_FPS)} muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

const Category: React.FC<{ title: string; clips: Clip[] }> = ({ title, clips }) => {
  const f = useCurrentFrame();
  const t = sp(f, 12, 220);
  const out = io(f, CAT - 10, CAT, 1, 0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 92, width: "100%", textAlign: "center", fontFamily: HEAVY, fontSize: 84, color: YEL, letterSpacing: 3,
        textShadow: "0 6px 0 #8a5a00, 0 14px 30px rgba(0,0,0,.6)", opacity: out, transform: `scale(${0.6 + t * 0.4}) translateY(${(1 - t) * -40}px)` }}>{title}</div>
      {clips.map((c, i) => <Card key={i} clip={c} i={i} n={clips.length} />)}
    </AbsoluteFill>
  );
};

// ---------- 3. value line + letterbox close ----------
const Bars: React.FC<{ amt: number }> = ({ amt }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: amt, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: amt, background: "#000" }} />
  </>
);
const Value: React.FC = () => {
  const f = useCurrentFrame();
  const a = sp(f - 8, 12, 200), b = sp(f - 22, 11, 200);
  return (
    <AbsoluteFill>
      <Bars amt={io(f, 0, 12, 0, 150)} />
      <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, color: WHITE, fontSize: 64, letterSpacing: 6, opacity: a, transform: `scale(${0.7 + a * 0.3})` }}>IF YOU'RE LOOKING FOR</div>
        <div style={{ fontFamily: HEAVY, color: YEL, fontSize: 100, letterSpacing: 3, marginTop: 14, opacity: b, transform: `scale(${0.6 + b * 0.4})`, textShadow: "0 8px 0 #8a5a00, 0 18px 40px rgba(0,0,0,.6)" }}>CONTENT THAT STANDS OUT</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, color: "#f1c9cf", fontSize: 30, letterSpacing: 8, marginTop: 34, opacity: io(f, 40, 56, 0, 1) }}>LEADPILOT AI AGENCY</div>
      </div>
    </AbsoluteFill>
  );
};
const Close: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Bars amt={io(f, 0, CLOSE - 6, 150, 541)} /></AbsoluteFill>;
};

// ---------- composition ----------
export const Showreel: React.FC = () => {
  const [h] = useState(() => delayRender("sr fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("SRPoppins", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
      new FontFace("SRPoppins", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "500 600" }).load(),
      new FontFace("SRPoppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "700 900" }).load(),
      new FontFace("SRArchivo", `url(${staticFile("fonts/ArchivoBlack-Regular.ttf")})`).load(),
      new FontFace("SRPlayfair", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);

  const catStart = (i: number) => INTRO + i * CAT;
  const valueAt = INTRO + CATS.length * CAT;
  const hits = [0, ...CATS.map((_, i) => catStart(i)), valueAt];
  return (
    <AbsoluteFill style={{ background: DEEP }}>
      <Bg />
      <Sequence durationInFrames={INTRO}><Intro /></Sequence>
      {CATS.map((c, i) => (
        <Sequence key={i} from={catStart(i)} durationInFrames={CAT}><Category title={c.title} clips={c.clips} /></Sequence>
      ))}
      <Sequence from={valueAt} durationInFrames={VALUE}><Value /></Sequence>
      <Sequence from={valueAt + VALUE} durationInFrames={CLOSE}><Close /></Sequence>

      {/* audio */}
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => interpolate(fr, [0, 15, SR_TOTAL - 40, SR_TOTAL], [0, 0.7, 0.7, 0], clamp)} />
      <Sequence from={30}><Audio src={staticFile(SFX.uiRiser)} volume={0.45} /></Sequence>
      <Sequence from={110}><Audio src={staticFile(SFX.uiPops)} volume={0.45} /></Sequence>
      {hits.slice(1).map((at, i) => (
        <Sequence key={i} from={Math.max(0, at - 14)}><Audio src={staticFile(SFX.woosh)} volume={0.6} /></Sequence>
      ))}
      {CATS.map((c, i) => (
        <Sequence key={"p" + i} from={catStart(i) + 8}><Audio src={staticFile(SFX.uiPops)} volume={0.35} /></Sequence>
      ))}
      <Sequence from={valueAt + 22}><Audio src={staticFile(SFX.snap)} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
