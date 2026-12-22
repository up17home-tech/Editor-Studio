import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

// 16:9 song video → 9:16 music reel in a golden-hour "music video" look:
// sepia vintage intro, lyric title (giant ghost word + glowing small line), warm graded footage with bloom,
// overexposed white-bloom transitions on cuts, grain. Landscape frame sits on a blurred fill.

const FPS = 30;
const SRC = "songstyle/src.mp4";
const LEN = 24.3;
export const SONG_STYLE_FRAMES = Math.round(LEN * FPS) + Math.round(1.6 * FPS);
const W = 1080;
const H = Math.round((1080 * 9) / 16) * 1.45; // landscape frame enlarged ×1.45 (crops sides a little)
const FW = 1080 * 1.45;
const BLOOMS = [3.4, 11.95, 16.6, 20.5]; // white-bloom transitions (s)
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useFonts = () => {
  const [h] = useState(() => delayRender("song fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("SGArch", `url(${staticFile("fonts/ArchivoBlack-Regular.ttf")})`).load(),
      new FontFace("SGPop", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }).load(),
      new FontFace("SGPop", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

const WARM = "sepia(0.38) saturate(1.3) contrast(1.08) brightness(1.12) hue-rotate(-10deg)";
const VINTAGE = "grayscale(0.6) sepia(0.85) contrast(1.15) brightness(0.62)";

const Frame: React.FC<{ filter: string; bloom: boolean }> = ({ filter, bloom }) => {
  const vid = (extra?: React.CSSProperties) => <OffthreadVideo src={staticFile(SRC)} muted style={{ width: "100%", height: "100%", objectFit: "cover", ...extra }} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* blurred fill */}
      <AbsoluteFill style={{ filter: `${filter} blur(40px) brightness(0.72)`, transform: "scale(1.3)" }}>
        <div style={{ position: "absolute", left: -(1920 * (16 / 9) - W) / 2, top: 0, width: 1920 * (16 / 9), height: 1920 }}>{vid()}</div>
      </AbsoluteFill>
      {/* main landscape frame */}
      <div style={{ position: "absolute", left: (W - FW) / 2, top: (1920 - H) / 2, width: FW, height: H, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,.5)" }}>
        <AbsoluteFill style={{ filter }}>{vid()}</AbsoluteFill>
        {bloom ? <AbsoluteFill style={{ filter: `${filter} blur(22px)`, mixBlendMode: "screen", opacity: 0.32 }}>{vid()}</AbsoluteFill> : null}
        <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(255,170,80,.55), rgba(255,120,60,.15) 50%, rgba(60,40,20,.35))", mixBlendMode: "soft-light" }} />
      </div>
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 6;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.2 }}>
      <svg width="1080" height="1920">
        <filter id={`sn${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#sn${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame(); // local, starts at title start
  const ghostX = interpolate(f, [0, 120], [80, -80]);
  const words = "LOST IN THE PINES".split(" ");
  const dark = interpolate(f, [0, 10, 95, 110], [0, 0.6, 0.6, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: dark }} />
      <div style={{ position: "absolute", top: 740, left: 0, right: 0, textAlign: "center", fontFamily: "SGArch", fontSize: 330, letterSpacing: 6, color: "rgba(255,255,255,.16)", whiteSpace: "nowrap", transform: `translateX(${ghostX}px)`, opacity: interpolate(f, [0, 12, 95, 110], [0, 1, 1, 0], clamp) }}>
        PINES
      </div>
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, textAlign: "center", fontFamily: "SGPop", fontWeight: 600, fontSize: 54, letterSpacing: 4, color: "#fff", textShadow: "0 0 18px rgba(255,255,255,.8), 0 0 40px rgba(255,200,140,.6)" }}>
        {words.map((w, i) => {
          const a = interpolate(f, [10 + i * 8, 22 + i * 8], [0, 1], clamp) * interpolate(f, [95, 110], [1, 0], clamp);
          return (
            <span key={i} style={{ opacity: a, filter: `blur(${(1 - a) * 12}px)`, marginRight: 18, display: "inline-block" }}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Bloom: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 6, at, at + 10], [0, 0.95, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fff, rgba(255,235,200,.9) 45%, rgba(255,200,140,.6))", opacity: o }} /> : null;
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: "SGPop", fontWeight: 600, fontSize: 50, letterSpacing: 8, color: "#fff", opacity: interpolate(f, [2, 14], [0, 1], clamp), textShadow: "0 0 18px rgba(255,255,255,.6)" }}>LOST IN THE PINES</div>
      <div style={{ marginTop: 14, fontFamily: "SGPop", fontWeight: 400, fontSize: 26, letterSpacing: 6, color: "rgba(255,255,255,.65)", opacity: interpolate(f, [10, 22], [0, 1], clamp) }}>♪ FULL SONG ON PROFILE</div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: "SGPop", fontSize: 20, color: "rgba(255,255,255,.45)" }}>Edit: LeadPilot AI Agency · footage © original creator</div>
    </AbsoluteFill>
  );
};

export const SongStyle: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const len = Math.round(LEN * FPS);
  const vintage = f < 3.4 * FPS;
  const fadeIn = interpolate(f, [0, 20], [0, 1], clamp);
  const push = 1 + 0.05 * ((f % 210) / 210);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={len}>
        <AbsoluteFill style={{ opacity: fadeIn, transform: `scale(${push})` }}>
          <Frame filter={vintage ? VINTAGE : WARM} bloom={!vintage} />
        </AbsoluteFill>
        <Audio src={staticFile(SRC)} volume={(x) => interpolate(x, [0, 15, len - 30, len], [0, 1, 1, 0], clamp)} />
        <Grain />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,.6) 100%)" }} />
        <Sequence from={Math.round(1.6 * FPS)} durationInFrames={115}>
          <Title />
        </Sequence>
        {BLOOMS.map((b) => (
          <Bloom key={b} at={Math.round(b * FPS)} />
        ))}
        {BLOOMS.map((b) => (
          <Sequence key={`s${b}`} from={Math.round(b * FPS) - 8} durationInFrames={30}>
            <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.3} />
          </Sequence>
        ))}
      </Sequence>
      <Sequence from={len} durationInFrames={Math.round(1.6 * FPS)}>
        <End />
      </Sequence>
    </AbsoluteFill>
  );
};
