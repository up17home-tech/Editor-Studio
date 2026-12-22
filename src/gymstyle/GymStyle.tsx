import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Gym membership promo cut from two of our gym clips, in the style of a dark "box gym" ad:
// fast cuts, moody cool grade, colour flash frames, huge offer text behind the athlete (matte),
// small caps captions, black logo end card.

const FPS = 30;
const HEAVY = '"GSArchivo", "GSInter", sans-serif';
const BODY = '"GSInter", sans-serif';
const LIME = "#C8FF3D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Shot = {
  c: "a" | "b";
  i: number; // source in (s)
  d: number; // duration (s)
  rate?: number;
  zoom?: [number, number];
  big?: { t: string; sub?: string; top?: number; size?: number; behind?: boolean };
  cap?: string;
  shake?: boolean;
  flashAfter?: string; // colour flash after this shot
};

export const SHOTS: Shot[] = [
  { c: "a", i: 0.3, d: 1.2, zoom: [1.12, 1.0], big: { t: "NO", sub: "EXCUSES", top: 520, size: 300, behind: true } },
  { c: "b", i: 3.6, d: 1.6, zoom: [1.0, 1.15], flashAfter: LIME },
  { c: "a", i: 7.1, d: 1.0, zoom: [1.1, 1.0] },
  { c: "a", i: 8.2, d: 0.9, zoom: [1.0, 1.08] },
  { c: "b", i: 7.2, d: 1.4, zoom: [1.05, 1.0], big: { t: "₹999", sub: "FIRST MONTH", top: 560, size: 260, behind: true } },
  { c: "a", i: 9.2, d: 1.1, zoom: [1.0, 1.08], big: { t: "₹999", sub: "FIRST MONTH", top: 560, size: 260, behind: true } },
  { c: "a", i: 10.4, d: 1.0, zoom: [1.12, 1.0], flashAfter: "#FF3DCB" },
  { c: "b", i: 8.8, d: 1.4, zoom: [1.0, 1.18], shake: true },
  { c: "a", i: 2.5, d: 2.0, rate: 0.7, zoom: [1.0, 1.1], big: { t: "STRONGER", sub: "EVERY DAY", top: 470, size: 140, behind: true } },
  { c: "b", i: 11.6, d: 2.2, zoom: [1.06, 1.0], cap: "JOIN THE CLUB" },
];
const END = 2.6;
const shotFrames = SHOTS.map((s) => Math.round(s.d * FPS));
export const GYM_STYLE_FRAMES = shotFrames.reduce((a, b) => a + b, 0) + Math.round(END * FPS);

const useFonts = () => {
  const [h] = useState(() => delayRender("gym fonts"));
  useEffect(() => {
    const list = [
      new FontFace("GSArchivo", `url(${staticFile("fonts/ArchivoBlack-Regular.ttf")})`),
      new FontFace("GSInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }),
      new FontFace("GSInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600" }),
    ];
    Promise.all(list.map((f) => f.load().catch(() => null))).then((fs) => {
      fs.forEach((x) => x && document.fonts.add(x));
      continueRender(h);
    });
  }, [h]);
};

const GRADE = "contrast(1.28) saturate(0.72) brightness(0.86)";
const cover: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };

const Big: React.FC<{ b: NonNullable<Shot["big"]>; len: number }> = ({ b, len }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 15, stiffness: 220 } });
  const out = interpolate(f, [len - 3, len], [1, 0.0], clamp);
  return (
    <div style={{ position: "absolute", top: b.top ?? 560, left: 0, right: 0, textAlign: "center", opacity: out }}>
      <div
        style={{
          fontFamily: HEAVY,
          fontSize: b.size ?? 260,
          lineHeight: 0.9,
          color: "#fff",
          letterSpacing: -4,
          transform: `scale(${interpolate(sp, [0, 1], [1.25, 1])})`,
          textShadow: "0 8px 40px rgba(0,0,0,.35)",
        }}
      >
        {b.t}
      </div>
      {b.sub ? (
        <div style={{ marginTop: 14, fontFamily: HEAVY, fontSize: 54, letterSpacing: 10, color: "#fff", opacity: interpolate(f, [3, 8], [0, 1], clamp) }}>{b.sub}</div>
      ) : null}
    </div>
  );
};

const ShotView: React.FC<{ s: Shot; hasFg: boolean }> = ({ s, hasFg }) => {
  const f = useCurrentFrame();
  const len = Math.round(s.d * FPS);
  const z = s.zoom ? interpolate(f, [0, len], s.zoom, clamp) : 1;
  let sx = 0;
  let sy = 0;
  if (s.shake && f > len * 0.55 && f < len * 0.55 + 9) {
    const a = 22 * (1 - (f - len * 0.55) / 9);
    sx = (random(`gx${f}`) - 0.5) * a * 2;
    sy = (random(`gy${f}`) - 0.5) * a * 2;
  }
  const startFrom = Math.round(s.i * FPS);
  const src = `gymstyle/${s.c}.mp4`;
  const fg = `gymstyle/${s.c}-fg.webm`;
  const behind = !!(s.big && s.big.behind && hasFg);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${z})` }}>
        <AbsoluteFill style={{ filter: GRADE }}>
          <OffthreadVideo src={staticFile(src)} startFrom={startFrom} playbackRate={s.rate ?? 1} muted style={cover} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,60,90,.45), rgba(10,20,40,.35))", mixBlendMode: "soft-light" }} />
        {behind ? (
          <>
            <Big b={s.big!} len={len} />
            <AbsoluteFill style={{ filter: GRADE }}>
              <OffthreadVideo src={staticFile(fg)} startFrom={startFrom} playbackRate={s.rate ?? 1} transparent muted style={cover} />
            </AbsoluteFill>
          </>
        ) : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,.6) 100%)" }} />
      {s.big && !behind ? <Big b={s.big} len={len} /> : null}
      {s.cap ? (
        <div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", fontFamily: HEAVY, fontSize: 46, letterSpacing: 4, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,.6)" }}>
          {s.cap.split(" ").map((w, i) => (
            <span key={i} style={{ opacity: interpolate(f, [i * 5, i * 5 + 3], [0, 1], clamp), marginRight: 16 }}>
              {w}
            </span>
          ))}
          <div style={{ marginTop: 10, fontFamily: BODY, fontWeight: 600, fontSize: 30, letterSpacing: 2, color: LIME, opacity: interpolate(f, [18, 24], [0, 1], clamp) }}>
            Starting ₹999 · first month
          </div>
        </div>
      ) : null}
      {s.flashAfter ? (
        <AbsoluteFill style={{ background: s.flashAfter, mixBlendMode: "screen", opacity: interpolate(f, [len - 3, len - 1, len], [0, 0.85, 0.6], clamp) }} />
      ) : null}
    </AbsoluteFill>
  );
};

const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ background: "#000", justifyContent: "center", alignItems: "center" }}>
      <div style={{ border: "6px solid #fff", padding: "26px 34px", opacity: sp, transform: `scale(${interpolate(sp, [0, 1], [0.85, 1])})` }}>
        <div style={{ fontFamily: HEAVY, fontSize: 92, lineHeight: 0.95, color: "#fff", letterSpacing: 18, textAlign: "center" }}>
          IRON
          <br />
          HOUSE
        </div>
      </div>
      <div style={{ marginTop: 40, fontFamily: BODY, fontWeight: 600, fontSize: 30, letterSpacing: 8, color: "rgba(255,255,255,.75)", opacity: interpolate(f, [12, 22], [0, 1], clamp) }}>
        STRENGTH · CONDITIONING
      </div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: BODY, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.45)" }}>
        Demo brand & offer · Edit: LeadPilot AI Agency · footage © original creators
      </div>
    </AbsoluteFill>
  );
};

export const GymStyle: React.FC<{ hasFg?: boolean }> = ({ hasFg = true }) => {
  useFonts();
  let at = 0;
  const seqs = SHOTS.map((s, k) => {
    const from = at;
    at += shotFrames[k];
    return (
      <Sequence key={k} from={from} durationInFrames={shotFrames[k]}>
        <ShotView s={s} hasFg={hasFg} />
      </Sequence>
    );
  });
  const endFrom = at;
  let t = 0;
  const hits = SHOTS.map((s, k) => {
    const from = t;
    t += shotFrames[k];
    return from;
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {seqs}
      <Sequence from={endFrom} durationInFrames={Math.round(END * FPS)}>
        <Logo />
      </Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 10, endFrom + 30, endFrom + 75], [0, 0.85, 0.85, 0], clamp)} />
      {hits.map((h, k) =>
        k === 0 ? null : (
          <Sequence key={k} from={h} durationInFrames={20}>
            <Audio src={staticFile(SHOTS[k - 1].flashAfter ? "sfx/re/woosh.wav" : "sfx/re/snap.wav")} volume={0.5} />
          </Sequence>
        ),
      )}
      <Sequence from={endFrom} durationInFrames={40}>
        <Audio src={staticFile("sfx/re/ui-riser.wav")} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
