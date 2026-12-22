import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";

// Luxury listing reel (9:16, 30 s) cut from a 16:9 cinematic tour: colour-corrected shots (graded in ffmpeg,
// public/kratz/sNN.mp4; raw = rNN.mp4), beat-synced cuts (0.625 s beat), whip transitions, flashes on the bar,
// light leaks, grain, room labels, title + "listed by" end card.
const BEAT = 0.625;
const SANS = "LPInter, Inter, sans-serif";
const SERIF = "LPPlayfair, serif";
const EMOJI = "LPEmoji";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#e9c37a";
const CREAM = "#fbf3e6";

type Shot = { id: string; beats: number; label?: string; sub?: string; whip?: boolean; rate?: number; drift?: number; still?: boolean; len?: number };
const SHOTS: Shot[] = [
  { id: "01", beats: 2, len: 1.23, drift: 0.06 },
  { id: "02", beats: 2, len: 1.55, drift: 0.06 },
  { id: "03", beats: 3, len: 1.72, whip: true },
  { id: "04", beats: 2, len: 1.26 },
  { id: "05", beats: 2, len: 1.19, label: "Welcome home", sub: "Curb appeal", whip: true },
  { id: "06", beats: 2, len: 1.16, label: "Covered patio", sub: "Outdoor living" },
  { id: "07", beats: 2, len: 1.22, label: "Great room", sub: "Vaulted wood ceiling", whip: true },
  { id: "08", beats: 3, len: 2.0, label: "Open concept", sub: "Living + dining" },
  { id: "09", beats: 2, len: 1.26, whip: true },
  { id: "10", beats: 2, len: 1.29, label: "Chef's kitchen", sub: "Marble island" },
  { id: "11", beats: 2, len: 1.26, whip: true },
  { id: "12", beats: 2, len: 1.22, label: "Wall of windows" },
  { id: "13", beats: 2, len: 1.22, label: "Fireplace lounge", whip: true },
  { id: "14", beats: 2, len: 1.29, label: "Lower level", sub: "Room to entertain" },
  { id: "15", beats: 2, len: 1.32, label: "Spa ensuite", whip: true },
  { id: "16", beats: 2, len: 1.22, label: "Resort-style pool", sub: "Private backyard" },
  { id: "17", beats: 2, len: 1.22, whip: true },
  { id: "18", beats: 2, len: 1.22 },
  { id: "19", beats: 2, len: 1.22, whip: true },
  { id: "20", beats: 8, whip: true, drift: 0.12, still: true },
];
const TOTAL_BEATS = SHOTS.reduce((a, s) => a + s.beats, 0);
export const KRATZ_FRAMES = Math.round(TOTAL_BEATS * BEAT * 30);

const FONTS: [string, string, string, string][] = [
  ["LPInter", "fonts/Inter-Black.otf", "900", "normal"],
  ["LPInter", "fonts/Inter-ExtraBold.otf", "800", "normal"],
  ["LPInter", "fonts/Inter-SemiBold.otf", "600", "normal"],
  ["LPPlayfair", "fonts/PlayfairDisplay-Italic.ttf", "400 900", "italic"],
  ["LPEmoji", "fonts/NotoColorEmoji.ttf", "400", "normal"],
];
const useFonts = () => {
  const [h] = useState(() => delayRender("kratz fonts"));
  useEffect(() => {
    Promise.all(FONTS.map(([fam, file, weight, style]) =>
      new FontFace(fam, `url(${staticFile(file)})`, { weight, style }).load().then((f) => document.fonts.add(f)),
    )).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// mask-reveal line of text
const Reveal: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f - delay, fps, config: { damping: 18, stiffness: 140 } });
  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div style={{ transform: `translateY(${(1 - sp) * 110}%)`, opacity: sp }}>{children}</div>
    </div>
  );
};

const RoomLabel: React.FC<{ n: number; label: string; sub?: string; dur: number }> = ({ n, label, sub, dur }) => {
  const f = useCurrentFrame();
  const line = interpolate(f, [3, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 80, bottom: 300, opacity: out }}>
      <Reveal delay={2}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: GOLD }}>{String(n).padStart(2, "0")} — ROOM</div></Reveal>
      <div style={{ height: 3, width: 220 * line, background: GOLD, margin: "14px 0 10px" }} />
      <Reveal delay={4}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 92, color: CREAM, lineHeight: 1.05, textShadow: "0 6px 30px rgba(0,0,0,.45)" }}>{label}</div></Reveal>
      {sub && <Reveal delay={8}><div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: 3, color: "rgba(251,243,230,.85)", marginTop: 6 }}>{sub}</div></Reveal>}
    </div>
  );
};

const ShotView: React.FC<{ s: Shot; dur: number; next?: Shot; raw?: boolean }> = ({ s, dur, next, raw }) => {
  const f = useCurrentFrame();
  const W = 5;
  const inP = s.whip ? interpolate(f, [0, W], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const outP = next?.whip ? interpolate(f, [dur - W, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
  const x = inP * 420 - outP * 420;
  const blur = (inP + outP) * 26;
  const push = 1.04 + (s.drift ?? 0.05) * (f / dur);
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${push})`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      {s.still
        ? <Img src={staticFile(raw ? "kratz/end-raw.jpg" : "kratz/end.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : <OffthreadVideo src={staticFile(`kratz/${raw ? "r" : "s"}${s.id}.mp4`)} playbackRate={s.len ? Math.min(1, s.len / (s.beats * BEAT) - 0.01) : 1} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const out = interpolate(f, [80, 93], [1, 0], clamp);
  const line = interpolate(f, [10, 34], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0) 45%)" }} />
      <div style={{ position: "absolute", top: 250, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Reveal delay={4}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 16, color: GOLD }}>JUST LISTED</div></Reveal>
        <div style={{ height: 3, width: 360 * line, background: GOLD, margin: "22px 0 18px" }} />
        <Reveal delay={10}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 132, color: CREAM, lineHeight: 1.02, textShadow: "0 8px 40px rgba(0,0,0,.5)" }}>1490 Kratz Rd</div></Reveal>
        <Reveal delay={16}><div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, letterSpacing: 6, color: CREAM, marginTop: 14 }}>KINGSVILLE · ONTARIO</div></Reveal>
      </div>
    </AbsoluteFill>
  );
};

const MapCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f - 2, fps, config: { damping: 12 } });
  const out = interpolate(f, [dur - 5, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 80, bottom: 320, opacity: sp * out, transform: `translateY(${(1 - sp) * 40}px)`, display: "flex", alignItems: "center", gap: 18, background: "rgba(12,12,12,.55)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", border: `2px solid ${GOLD}`, borderRadius: 30, padding: "18px 30px" }}>
      <span style={{ fontFamily: EMOJI, fontSize: 48 }}>📍</span>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: CREAM }}>Kingsville, ON</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: GOLD }}>ESSEX COUNTY · LAKE ERIE</div>
      </div>
    </div>
  );
};

const EndCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bg = interpolate(f, [8, 30], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.72) 75%)", opacity: bg }} />
      <div style={{ position: "absolute", bottom: 260, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Reveal delay={10}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 54, color: GOLD }}>Listed by</div></Reveal>
        <Reveal delay={15}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 140, color: CREAM, lineHeight: 1.02 }}>Tasha Slater</div></Reveal>
        <Reveal delay={21}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 14, color: CREAM, marginTop: 10 }}>REALTOR®</div></Reveal>
        <Reveal delay={30}><div style={{ marginTop: 40, border: `2px solid ${GOLD}`, color: CREAM, fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 4, padding: "18px 44px", borderRadius: 60 }}>Book a private tour</div></Reveal>
      </div>
      <div style={{ position: "absolute", bottom: 90, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: "rgba(251,243,230,.55)", opacity: interpolate(f, [dur - 60, dur - 40], [0, 1], clamp) }}>EDIT · MAKE VISION</div>
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="1080" height="1920">
        <filter id="kg"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(random(`k${f}`) * 1000)} /></filter>
        <rect width="1080" height="1920" filter="url(#kg)" />
      </svg>
    </AbsoluteFill>
  );
};

export const KratzReel: React.FC<{ raw?: boolean; clean?: boolean }> = ({ raw, clean }) => {
  useFonts();
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  let acc = 0;
  const bar = BEAT * 4;
  const sinceBar = t % bar;
  const flash = t > 0.2 && !raw ? 0.32 * Math.exp(-sinceBar * 9) : 0;
  // light leak sweeping across on each bar
  const leakX = interpolate(sinceBar, [0, bar], [-400, 1500]);
  const progress = t / (KRATZ_FRAMES / fps);
  let roomNo = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => {
        const from = Math.round(acc * BEAT * fps); acc += s.beats;
        const dur = Math.round(acc * BEAT * fps) - from;
        if (s.label) roomNo++;
        const n = roomNo;
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur}>
            <ShotView s={s} dur={dur} next={SHOTS[i + 1]} raw={raw} />
            {!clean && s.label && <RoomLabel n={n} label={s.label} sub={s.sub} dur={dur} />}
            {!clean && s.id === "02" && <MapCard dur={dur} />}
            {!clean && s.id === "20" && <EndCard dur={dur} />}
            {s.whip && i > 0 && <Audio src={staticFile("stickaction/whoosh.wav")} volume={0.22} />}
          </Sequence>
        );
      })}
      {!clean && <Sequence durationInFrames={95}><Title /></Sequence>}
      {!raw && (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(40% 30% at ${leakX}px 30%,rgba(255,150,60,.35),rgba(255,150,60,0) 70%)`, mixBlendMode: "screen" }} />
          <Grain />
          <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.5))" }} />
        </>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      {!clean && (
        <div style={{ position: "absolute", top: 120, left: 80, right: 80, height: 4, background: "rgba(255,255,255,.18)", borderRadius: 2 }}>
          <div style={{ width: `${progress * 100}%`, height: "100%", background: GOLD, borderRadius: 2 }} />
        </div>
      )}
      <Audio src={staticFile("kratz/music.m4a")} />
    </AbsoluteFill>
  );
};
