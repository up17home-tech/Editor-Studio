import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

// Model shoot re-cut in a "frame-in-frame" fashion style: panels of other moments slide over the shot,
// a panel grows to become the next shot, RGB-split on the hand-offs, muted teal-peach grade.

const FPS = 30;
const SRC = "modelstyle/src.mp4";
const W = 1080;
const H = 1920;
type R = [number, number, number, number]; // x y w h
type Key = { f: number; r: R };
type Layer = { from: number; to: number; src: number; keys: Key[]; zoom?: number; o?: string; rate?: number };
const FULL: R = [0, 0, W, H];

export const LAYERS: Layer[] = [
  { from: 0, to: 64, src: 0.4, keys: [{ f: 0, r: FULL }], zoom: 1.05, rate: 0.85 },
  { from: 28, to: 112, src: 3.1, keys: [{ f: 28, r: [W, 980, 500, 720] }, { f: 40, r: [520, 980, 500, 720] }, { f: 52, r: [520, 980, 500, 720] }, { f: 62, r: FULL }], zoom: 1.15, o: "50% 35%" },
  { from: 82, to: 178, src: 4.9, keys: [{ f: 82, r: [-520, 160, 480, 680] }, { f: 94, r: [60, 160, 480, 680] }, { f: 104, r: [60, 160, 480, 680] }, { f: 114, r: FULL }], zoom: 1.1, o: "45% 35%" },
  { from: 128, to: 172, src: 1.4, keys: [{ f: 128, r: [300, H, 480, 560] }, { f: 140, r: [300, 1250, 480, 560] }, { f: 160, r: [300, 1250, 480, 560] }, { f: 172, r: [300, H, 480, 560] }], zoom: 1.6, o: "50% 25%" },
  { from: 176, to: 226, src: 7.3, keys: [{ f: 176, r: FULL }], zoom: 1.12, o: "45% 40%" },
  { from: 184, to: 222, src: 3.7, keys: [{ f: 184, r: [-400, 140, 380, 520] }, { f: 194, r: [50, 140, 380, 520] }, { f: 212, r: [50, 140, 380, 520] }, { f: 222, r: [-400, 140, 380, 520] }], zoom: 1.4, o: "50% 30%" },
  { from: 190, to: 222, src: 0.9, keys: [{ f: 190, r: [W, 1300, 380, 480] }, { f: 200, r: [650, 1300, 380, 480] }, { f: 212, r: [650, 1300, 380, 480] }, { f: 222, r: [W, 1300, 380, 480] }], zoom: 1.5, o: "50% 25%" },
];
const SPLITS = [62, 114, 176]; // hand-off frames → RGB split + woosh
const MONT = 226;
const END = 1.6;
export const MODEL_STYLE_FRAMES = MONT + Math.round(END * FPS);

const GRADE = "saturate(0.8) contrast(1.12) brightness(0.96)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const useFonts = () => {
  const [h] = useState(() => delayRender("model fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("MSPlay", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
      new FontFace("MSPop", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

const rectAt = (keys: Key[], f: number): R => {
  if (f <= keys[0].f) return keys[0].r;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = ease((f - a.f) / Math.max(1, b.f - a.f));
      return a.r.map((v, k) => v + (b.r[k] - v) * t) as R;
    }
  }
  return keys[keys.length - 1].r;
};

const Clip: React.FC<{ l: Layer; filter?: string }> = ({ l, filter }) => (
  <AbsoluteFill style={{ transform: `scale(${l.zoom ?? 1})`, transformOrigin: l.o ?? "50% 50%", filter: filter ?? GRADE }}>
    <OffthreadVideo src={staticFile(SRC)} startFrom={Math.round(l.src * FPS)} playbackRate={l.rate ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

const LayerView: React.FC<{ l: Layer }> = ({ l }) => {
  const g = useCurrentFrame() + l.from; // global frame
  const [x, y, w, h] = rectAt(l.keys, g);
  const isFull = w >= W - 1 && h >= H - 1;
  // video is laid out at full-frame size and cropped by the panel, like a window onto the shot
  const s = Math.max(w / W, h / H);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", boxShadow: isFull ? undefined : "0 24px 60px rgba(0,0,0,.45)" }}>
      <div style={{ position: "absolute", width: W, height: H, left: (w - W * s) / 2, top: (h - H * s) / 2, transform: `scale(${s})`, transformOrigin: "0 0" }}>
        <Clip l={l} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,90,110,.35), rgba(255,170,130,.25))", mixBlendMode: "soft-light" }} />
      </div>
    </div>
  );
};

// RGB split around a hand-off: shifted red + cyan copies of the top layer
const Split: React.FC<{ at: number }> = ({ at }) => {
  const g = useCurrentFrame();
  const d = g - at;
  if (d < -3 || d > 5) return null;
  const a = d < 0 ? (d + 3) / 3 : 1 - d / 5;
  const off = 22 * a;
  const l = [...LAYERS].reverse().find((x) => g >= x.from && g < x.to && rectAt(x.keys, g)[2] >= W - 1)!;
  if (!l) return null;
  const local = (
    <Sequence from={l.from} durationInFrames={l.to - l.from}>
      <Clip l={l} />
    </Sequence>
  );
  return (
    <>
      <AbsoluteFill style={{ transform: `translateX(${off}px)`, mixBlendMode: "screen", opacity: 0.55 * a }}>
        <AbsoluteFill style={{ filter: "sepia(1) saturate(8) hue-rotate(-50deg)" }}>{local}</AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${-off}px)`, mixBlendMode: "screen", opacity: 0.55 * a }}>
        <AbsoluteFill style={{ filter: "sepia(1) saturate(8) hue-rotate(140deg)" }}>{local}</AbsoluteFill>
      </AbsoluteFill>
    </>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0b0d10", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: '"MSPlay"', fontStyle: "italic", fontSize: 120, color: "#fff", opacity: interpolate(f, [2, 14], [0, 1], clamp) }}>Editorial</div>
      <div style={{ marginTop: 12, fontFamily: '"MSPop"', fontSize: 28, letterSpacing: 12, color: "rgba(255,255,255,.75)", opacity: interpolate(f, [10, 22], [0, 1], clamp) }}>PORTRAIT SESSION</div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: '"MSPop"', fontSize: 20, color: "rgba(255,255,255,.45)" }}>Edit: LeadPilot AI Agency · footage © original creator</div>
    </AbsoluteFill>
  );
};

export const ModelStyle: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {LAYERS.map((l, k) => (
        <Sequence key={k} from={l.from} durationInFrames={l.to - l.from}>
          <LayerView l={l} />
        </Sequence>
      ))}
      {SPLITS.map((s) => (
        <Split key={s} at={s} />
      ))}
      <Sequence durationInFrames={MONT}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      </Sequence>
      <Sequence from={MONT} durationInFrames={Math.round(END * FPS)}>
        <End />
      </Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 6, MONT + 15, MONT + 48], [0, 0.85, 0.85, 0], clamp)} />
      {[28, 82, 128, 184].map((s) => (
        <Sequence key={`w${s}`} from={s} durationInFrames={20}>
          <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.35} />
        </Sequence>
      ))}
      {SPLITS.map((s) => (
        <Sequence key={`p${s}`} from={s - 2} durationInFrames={12}>
          <Audio src={staticFile("sfx/re/snap.wav")} volume={0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
