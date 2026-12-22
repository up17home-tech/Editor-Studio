import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

// Groom wedding film (sideways-stored 16:9 source) re-cut in the style of a "tile-grid intro" wedding reel:
// B&W video tiles build a grid on black → colour floods in → a tile grows into the film,
// story order (getting ready → entry → convoy), rich warm wedding colour grade, blur transitions,
// grade before/after slider, end title.

const FPS = 30;
const SRC = "groomstyle/src.mp4";
const W = 1080;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const GRADE = "contrast(1.24) saturate(1.42) brightness(0.93) sepia(0.1)";
const RAW = "none";

const useFonts = () => {
  const [h] = useState(() => delayRender("groom fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("GRPlay", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
      new FontFace("GRPop", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
      new FontFace("GRPop", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

// a landscape window (w×h) showing the source rotated upright, starting at startS
const Land: React.FC<{ w: number; h: number; startS: number; filter?: string; rate?: number; muted?: boolean }> = ({ w, h, startS, filter, rate, muted = true }) => (
  <div style={{ position: "relative", width: w, height: h, overflow: "hidden", filter }}>
    <div style={{ position: "absolute", left: (w - h) / 2, top: (h - w) / 2, width: h, height: w, transform: "rotate(-90deg)" }}>
      <OffthreadVideo src={staticFile(SRC)} startFrom={Math.round(startS * FPS)} playbackRate={rate ?? 1} muted={muted} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  </div>
);

const Warm: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,180,110,.45), rgba(255,140,80,.15) 55%, rgba(20,70,80,.4))", mixBlendMode: "soft-light" }} />
  </>
);

// film layout: landscape frame enlarged on a blurred fill
const S = 1.62;
const FW = W * S;
const FH = Math.round((W * 9) / 16) * S;
const Film: React.FC<{ startS: number; filter: string; rate?: number; z?: [number, number]; len: number }> = ({ startS, filter, rate, z = [1, 1.06], len }) => {
  const f = useCurrentFrame();
  const zz = interpolate(f, [0, len], z, clamp);
  const blurIn = interpolate(f, [0, 5], [14, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `blur(40px) brightness(0.42) ${filter === RAW ? "" : filter}`, transform: "scale(1.4)" }}>
        <div style={{ position: "absolute", left: (W - 3413) / 2, top: 0 }}>
          <Land w={3413} h={1920} startS={startS} rate={rate} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: (W - FW) / 2, top: (1920 - FH) / 2, width: FW, height: FH, overflow: "hidden", filter: blurIn ? `blur(${blurIn}px)` : undefined, boxShadow: "0 40px 90px rgba(0,0,0,.5)" }}>
        <div style={{ transform: `scale(${zz})`, width: FW, height: FH }}>
          <Land w={FW} h={FH} startS={startS} rate={rate} filter={filter === RAW ? undefined : filter} />
          {filter === RAW ? null : <Warm />}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- intro grid ----------
const TILES = [17.6, 19.2, 20.5, 22.0, 25.0, 27.6, 29.6, 33.0];
const TW = 500;
const TH = 281;
const INTRO = 96;
const Grid: React.FC = () => {
  const f = useCurrentFrame();
  const colour = interpolate(f, [54, 68], [0, 1], clamp);
  const grow = interpolate(f, [74, INTRO], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TILES.map((s, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 27 + col * (TW + 26);
        const y = 330 + row * (TH + 26);
        const a = interpolate(f, [i * 5, i * 5 + 6], [0, 1], clamp);
        const hero = i === 6;
        // hero tile grows into the film frame; the others fade
        const tx = hero ? x + ((W - FW) / 2 - x) * grow : x;
        const ty = hero ? y + ((1920 - FH) / 2 - y) * grow : y;
        const tw = hero ? TW + (FW - TW) * grow : TW;
        const th = hero ? TH + (FH - TH) * grow : TH;
        const op = hero ? a : a * (1 - grow);
        const filt = `grayscale(${1 - colour}) ${colour > 0 ? GRADE : ""}`;
        return (
          <div key={i} style={{ position: "absolute", left: tx, top: ty, width: tw, height: th, opacity: op, transform: `scale(${interpolate(a, [0, 1], [0.9, 1])})`, overflow: "hidden" }}>
            <Land w={tw} h={th} startS={s} filter={filt} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- main cuts ----------
type Cut = { i: number; d: number; rate?: number; z?: [number, number] };
const CUTS: Cut[] = [
  { i: 29.6 + INTRO / FPS, d: 1.4 }, // continues the hero tile seamlessly
  { i: 22.0, d: 1.0, z: [1.08, 1.0] },
  { i: 24.8, d: 0.9 },
  { i: 27.5, d: 0.9, z: [1.0, 1.1] },
  { i: 19.0, d: 0.8 },
  { i: 12.0, d: 1.3 },
  { i: 36.4, d: 1.4, z: [1.06, 1.0] },
  { i: 39.4, d: 1.3 },
  { i: 14.6, d: 1.2 },
  { i: 43.5, d: 1.2 },
  { i: 46.5, d: 1.8, z: [1.0, 1.1] },
  { i: 0.2, d: 1.6, rate: 0.8 },
];
const cutLens = CUTS.map((c) => Math.round(c.d * FPS));
const MAIN = cutLens.reduce((a, b) => a + b, 0);
const COMPARE = 84;
const END = 54;
export const GROOM_STYLE_FRAMES = INTRO + MAIN + COMPARE + END;

const Compare: React.FC = () => {
  const f = useCurrentFrame();
  const split = interpolate(f, [6, 66], [0.1, 0.9], { ...clamp, easing: (t) => 0.5 - Math.cos(Math.PI * t) / 2 });
  return (
    <AbsoluteFill>
      <Film startS={36.6} filter={RAW} len={COMPARE} z={[1, 1]} />
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${split * 100}%)` }}>
        <Film startS={36.6} filter={GRADE} len={COMPARE} z={[1, 1]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: `${split * 100}%`, width: 6, marginLeft: -3, background: "#fff", boxShadow: "0 0 24px rgba(255,255,255,.8)" }} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: "GRPop", fontWeight: 600, fontSize: 38, letterSpacing: 8, color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,.6)" }}>COLOUR GRADE</div>
      <div style={{ position: "absolute", top: 1480, left: 60, fontFamily: "GRPop", fontWeight: 600, fontSize: 32, color: "#fff", textShadow: "0 3px 12px #000" }}>RAW</div>
      <div style={{ position: "absolute", top: 1480, right: 60, fontFamily: "GRPop", fontWeight: 600, fontSize: 32, color: "#FCD34D", textShadow: "0 3px 12px #000" }}>GRADED</div>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#050505", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: "GRPlay", fontStyle: "italic", fontSize: 120, color: "#fff", opacity: interpolate(f, [2, 14], [0, 1], clamp) }}>The Groom</div>
      <div style={{ marginTop: 12, fontFamily: "GRPop", fontSize: 28, letterSpacing: 12, color: "#F5E6C8", opacity: interpolate(f, [10, 22], [0, 1], clamp) }}>WEDDING FILM</div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: "GRPop", fontSize: 20, color: "rgba(255,255,255,.45)" }}>Edit & grade: LeadPilot AI Agency · footage © original creator</div>
    </AbsoluteFill>
  );
};

export const GroomStyle: React.FC = () => {
  useFonts();
  let at = INTRO;
  const total = GROOM_STYLE_FRAMES;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={INTRO}>
        <Grid />
      </Sequence>
      {CUTS.map((c, k) => {
        const from = at;
        at += cutLens[k];
        return (
          <Sequence key={k} from={from} durationInFrames={cutLens[k]}>
            <Film startS={c.i} filter={GRADE} rate={c.rate} z={c.z} len={cutLens[k]} />
          </Sequence>
        );
      })}
      <Sequence from={INTRO + MAIN - 50} durationInFrames={50}>
        <TitleOver />
      </Sequence>
      <Sequence from={INTRO + MAIN} durationInFrames={COMPARE}>
        <Compare />
      </Sequence>
      <Sequence from={INTRO + MAIN + COMPARE} durationInFrames={END}>
        <End />
      </Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 8, total - 30, total], [0, 0.85, 0.85, 0], clamp)} />
      {CUTS.map((c, k) => {
        const from = INTRO + cutLens.slice(0, k).reduce((a, b) => a + b, 0);
        return k % 3 === 0 ? (
          <Sequence key={`w${k}`} from={Math.max(0, from - 6)} durationInFrames={24}>
            <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.3} />
          </Sequence>
        ) : null;
      })}
    </AbsoluteFill>
  );
};

const TitleOver: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 12, 40, 50], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 1380, left: 0, right: 0, textAlign: "center", opacity: a }}>
      <div style={{ fontFamily: "GRPlay", fontStyle: "italic", fontSize: 96, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>The Groom</div>
    </div>
  );
};
