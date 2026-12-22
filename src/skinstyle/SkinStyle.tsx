import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

// Skincare UGC re-cut as a moody "product hero" beauty reel: muted cool grade, product-first beat cuts,
// soft dissolves, red light-leak swipe, orange burn transition, no on-screen text until a minimal end card.
// The creator's burned-in caption (top of frame) is cropped out with a bottom-anchored zoom.

const FPS = 30;
const SRC = "skinstyle/src.mp4";
type Cut = { i: number; d: number; z: [number, number]; o?: string; rate?: number; tin?: "dissolve" | "leak" | "burn"; shade?: boolean };
export const CUTS: Cut[] = [
  { i: 5.8, d: 0.7, z: [1.56, 1.66] },
  { i: 3.05, d: 0.55, z: [1.54, 1.50] },
  { i: 7.2, d: 0.65, z: [1.52, 1.62], tin: "leak" },
  { i: 7.95, d: 0.6, z: [1.59, 1.52], tin: "dissolve" },
  { i: 0.6, d: 0.55, z: [1.50, 1.58], tin: "burn" },
  { i: 1.25, d: 0.5, z: [1.54, 1.62] },
  { i: 3.7, d: 0.5, z: [1.64, 1.56] },
  { i: 6.5, d: 0.65, z: [1.52, 1.60], tin: "dissolve" },
  { i: 8.7, d: 1.3, z: [1.36, 1.44], rate: 0.8, tin: "leak", shade: true },
  { i: 10.1, d: 1.1, z: [1.38, 1.46], tin: "dissolve", shade: true },
];
const XF = 6; // dissolve overlap frames
const END = 1.8;
const lens = CUTS.map((c) => Math.round(c.d * FPS));
const starts: number[] = [];
lens.reduce((acc, l, k) => {
  starts[k] = acc;
  return acc + l;
}, 0);
const MONT = lens.reduce((a, b) => a + b, 0);
export const SKIN_STYLE_FRAMES = MONT + Math.round(END * FPS);

const GRADE = "saturate(0.8) contrast(1.1) brightness(0.96) hue-rotate(-6deg)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useFonts = () => {
  const [h] = useState(() => delayRender("skin fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("SKPlay", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
      new FontFace("SKPop", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

const CutView: React.FC<{ c: Cut; len: number; pre: number }> = ({ c, len, pre }) => {
  const f = useCurrentFrame() - pre; // pre = dissolve lead-in frames
  const z = interpolate(f, [0, len], c.z, clamp);
  const fade = pre ? interpolate(f, [-pre, 0], [0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ opacity: fade, overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: c.o ?? "50% 100%", filter: GRADE }}>
        <OffthreadVideo src={staticFile(SRC)} startFrom={Math.max(0, Math.round(c.i * FPS) - pre)} playbackRate={c.rate ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(90,110,140,.35), rgba(40,40,50,.25))", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,.5) 100%)" }} />
      {c.shade ? <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,20,24,.95) 0%, rgba(20,20,24,.6) 4%, rgba(0,0,0,0) 10%)" }} /> : null}
    </AbsoluteFill>
  );
};

// transition overlays centred on a cut frame
const Leak: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at - 6, at + 8], [0, 1], clamp);
  const o = interpolate(f, [at - 6, at - 1, at + 3, at + 9], [0, 0.95, 0.9, 0], clamp);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o, background: `linear-gradient(90deg, rgba(0,0,0,0) ${p * 100 - 45}%, rgba(255,30,30,.95) ${p * 100 - 15}%, rgba(255,90,60,.7) ${p * 100}%, rgba(0,0,0,0) ${p * 100 + 20}%)`, filter: "blur(30px)" }} />
  );
};
const Burn: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 5, at, at + 7], [0, 1, 0], clamp);
  if (o <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o, background: "radial-gradient(ellipse at 30% 50%, rgba(255,230,140,1), rgba(255,120,20,.95) 35%, rgba(200,30,0,.7) 65%, rgba(0,0,0,0) 90%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o * 0.6, background: "linear-gradient(90deg, rgba(255,80,0,.9), rgba(255,200,80,.2) 50%, rgba(255,40,0,.8))" }} />
    </>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = f % 6;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.14 }}>
      <svg width="1080" height="1920">
        <filter id={`sg${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#sg${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #8d9096, #6c6f75)", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: '"SKPlay"', fontStyle: "italic", fontSize: 110, color: "#fff", opacity: interpolate(f, [2, 14], [0, 1], clamp), transform: `translateY(${interpolate(f, [2, 14], [20, 0], clamp)}px)` }}>The Glow Edit</div>
      <div style={{ marginTop: 16, fontFamily: '"SKPop"', fontSize: 28, letterSpacing: 10, color: "rgba(255,255,255,.85)", opacity: interpolate(f, [12, 24], [0, 1], clamp) }}>SHOP THE ROUTINE</div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: '"SKPop"', fontSize: 20, color: "rgba(255,255,255,.55)" }}>Edit: LeadPilot AI Agency · footage © original creator</div>
    </AbsoluteFill>
  );
};

export const SkinStyle: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {CUTS.map((c, k) => {
        const pre = c.tin === "dissolve" ? XF : 0;
        return (
          <Sequence key={k} from={starts[k] - pre} durationInFrames={lens[k] + pre}>
            <CutView c={c} len={lens[k]} pre={pre} />
          </Sequence>
        );
      })}
      <Sequence durationInFrames={MONT}>
        <Grain />
      </Sequence>
      {CUTS.map((c, k) => (c.tin === "leak" ? <Leak key={`l${k}`} at={starts[k]} /> : c.tin === "burn" ? <Burn key={`b${k}`} at={starts[k]} /> : null))}
      <Sequence from={MONT} durationInFrames={Math.round(END * FPS)}>
        <End />
      </Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 6, MONT + 15, MONT + 54], [0, 0.85, 0.85, 0], clamp)} />
      {CUTS.map((c, k) =>
        c.tin === "leak" || c.tin === "burn" ? (
          <Sequence key={`s${k}`} from={Math.max(0, starts[k] - 8)} durationInFrames={30}>
            <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.5} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
