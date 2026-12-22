import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

// Dental clinic promo re-cut in a low-key "cinematic clinic" style: near-monochrome, crushed blacks,
// warm skin only, 0.4–0.8 s beat cuts with punch-in crops (close-up feel from wide footage), no text until a minimal end card.

const FPS = 30;
const SRC = "dentstyle/src.mp4";
type Cut = { i: number; d: number; z: [number, number]; o: string };
// i = source in (s), d = seconds, z = zoom from→to, o = transform-origin (where the close-up is)
export const CUTS: Cut[] = [
  { i: 0.3, d: 0.6, z: [1.0, 1.08], o: "50% 45%" },
  { i: 1.2, d: 0.4, z: [1.75, 1.85], o: "28% 47%" },
  { i: 3.2, d: 0.5, z: [1.7, 1.6], o: "66% 30%" },
  { i: 5.6, d: 0.6, z: [1.05, 1.15], o: "50% 45%" },
  { i: 6.6, d: 0.4, z: [1.8, 1.9], o: "35% 42%" },
  { i: 8.0, d: 0.7, z: [1.5, 1.4], o: "60% 40%" },
  { i: 13.0, d: 0.5, z: [1.8, 1.7], o: "35% 50%" },
  { i: 14.0, d: 0.5, z: [1.0, 1.1], o: "50% 45%" },
  { i: 10.6, d: 0.8, z: [1.45, 1.55], o: "62% 44%" },
  { i: 4.0, d: 0.4, z: [1.85, 1.95], o: "62% 42%" },
  { i: 9.2, d: 0.5, z: [1.0, 1.06], o: "50% 45%" },
  { i: 11.8, d: 1.1, z: [1.0, 1.12], o: "55% 45%" },
];
const END = 2.0;
const cutFrames = CUTS.map((c) => Math.round(c.d * FPS));
const MONT = cutFrames.reduce((a, b) => a + b, 0);
export const DENT_STYLE_FRAMES = MONT + Math.round(END * FPS);

const GRADE = "grayscale(0.72) contrast(1.42) brightness(0.8) sepia(0.12)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useFonts = () => {
  const [h] = useState(() => delayRender("dent fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("DTPop", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
      new FontFace("DTPop", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

const CutView: React.FC<{ c: Cut }> = ({ c }) => {
  const f = useCurrentFrame();
  const len = Math.round(c.d * FPS);
  const z = interpolate(f, [0, len], c.z, clamp);
  // tiny impact on each cut
  const kick = interpolate(f, [0, 3], [1.04, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z * kick})`, transformOrigin: c.o, filter: GRADE }}>
        <OffthreadVideo src={staticFile(SRC)} startFrom={Math.round(c.i * FPS)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* warm skin push + low-key vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,150,90,.28), rgba(0,0,0,0) 55%)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 38%, rgba(0,0,0,.78) 100%)" }} />
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = f % 6;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.18 }}>
      <svg width="1080" height="1920">
        <filter id={`dg${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#dg${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [4, 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#050505", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: '"DTPop"', fontWeight: 600, fontSize: 64, letterSpacing: 14, color: "#fff", opacity: a }}>SMILE STUDIO</div>
      <div style={{ marginTop: 22, fontFamily: '"DTPop"', fontWeight: 400, fontSize: 32, letterSpacing: 6, color: "rgba(255,255,255,.7)", opacity: interpolate(f, [14, 26], [0, 1], clamp) }}>
        BOOK YOUR CONSULTATION
      </div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: '"DTPop"', fontSize: 20, color: "rgba(255,255,255,.4)" }}>
        Demo brand · Edit: LeadPilot AI Agency · footage © original creator
      </div>
    </AbsoluteFill>
  );
};

export const DentStyle: React.FC = () => {
  useFonts();
  let at = 0;
  const starts: number[] = [];
  const seqs = CUTS.map((c, k) => {
    const from = at;
    starts.push(from);
    at += cutFrames[k];
    return (
      <Sequence key={k} from={from} durationInFrames={cutFrames[k]}>
        <CutView c={c} />
      </Sequence>
    );
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {seqs}
      <Sequence durationInFrames={MONT}>
        <Grain />
      </Sequence>
      <Sequence from={MONT} durationInFrames={Math.round(END * FPS)}>
        <End />
      </Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 6, MONT + 20, MONT + 60], [0, 0.9, 0.9, 0], clamp)} />
      {starts.slice(1).map((s, k) => (
        <Sequence key={k} from={s} durationInFrames={12}>
          <Audio src={staticFile("sfx/re/snap.wav")} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={MONT - 6} durationInFrames={30}>
        <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.5} />
      </Sequence>
    </AbsoluteFill>
  );
};
