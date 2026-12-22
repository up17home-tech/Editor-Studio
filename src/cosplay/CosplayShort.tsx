import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Freeze, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Reusable cosplay "fails & wins" short template (props-driven, 9:16).
// hook (freeze best moment + text) → clips with punch-zoom on a focus point, FAIL / NAILED IT tag,
// pop-in caption, meme SFX → seamless loop back to the first frame. Any source aspect (landscape gets blurred fill).

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type CosClip = {
  src: string; // path under public/
  from: number; // seconds into source
  dur: number; // seconds used
  rate?: number;
  kind?: "fail" | "win" | "none";
  text?: string; // pop-in caption
  zoomAt?: number; // seconds into this clip to punch-zoom
  focus?: [number, number]; // 0..1 zoom target (face)
  sfx?: string; // file in public/sfx/fun or sfx/re, e.g. "fun/boom.wav"
  sfxAt?: number; // seconds into this clip
  keepAudio?: boolean;
};
export type CosProps = {
  clips: CosClip[];
  hookText: string;
  hookClip: number; // index of the clip used for the hook freeze
  hookAt: number; // seconds into that clip
  handle: string;
  bgm?: string;
  bgmVol?: number;
};

const HOOK = 36;
const LOOP = 8;

export const cosFrames = (p: CosProps) => HOOK + p.clips.reduce((a, c) => a + Math.round((c.dur / (c.rate ?? 1)) * FPS), 0);

export const cosMeta: CalculateMetadataFunction<CosProps> = ({ props }) => ({ durationInFrames: cosFrames(props), fps: FPS, width: 1080, height: 1920 });

const useFonts = () => {
  const [h] = useState(() => delayRender("cos fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("CSArch", `url(${staticFile("fonts/ArchivoBlack-Regular.ttf")})`).load(),
      new FontFace("CSPop", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("CSEmoji", `url(${staticFile("fonts/NotoColorEmoji.ttf")})`).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

const STROKE = "-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 6px 0 #000, 0 10px 24px rgba(0,0,0,.6)";

// frame-filling video: cover for vertical, blurred fill + contain for landscape
const Fill: React.FC<{ c: CosClip; muted: boolean }> = ({ c, muted }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: "blur(36px) brightness(.55)", transform: "scale(1.2)" }}>
      <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round(c.from * FPS)} playbackRate={c.rate ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
    <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round(c.from * FPS)} playbackRate={c.rate ?? 1} muted={muted} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
  </AbsoluteFill>
);

const Tag: React.FC<{ kind: "fail" | "win" }> = ({ kind }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 180 } });
  const fail = kind === "fail";
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s}) rotate(${fail ? -6 : 5}deg)`, fontFamily: "CSArch, CSEmoji", fontSize: 92, color: "#fff", background: fail ? "#E11D48" : "#16A34A", padding: "10px 34px", borderRadius: 18, boxShadow: "0 12px 0 rgba(0,0,0,.35)" }}>
        {fail ? "FAIL ❌" : "NAILED IT ✅"}
      </div>
    </div>
  );
};

const Caption: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 430, textAlign: "center", fontFamily: "CSPop, CSEmoji", fontWeight: 800, fontSize: 74, lineHeight: 1.12, color: "#fff", textShadow: STROKE }}>
      {words.map((w, i) => {
        const s = spring({ frame: f - i * 3, fps, config: { damping: 10, stiffness: 220 } });
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 10px", transform: `scale(${s})`, color: i === words.length - 1 ? "#FDE047" : "#fff" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const ClipScene: React.FC<{ c: CosClip; len: number }> = ({ c, len }) => {
  const f = useCurrentFrame();
  const zf = Math.round((c.zoomAt ?? -1) * FPS / (c.rate ?? 1));
  const [fx, fy] = c.focus ?? [0.5, 0.42];
  const z = c.zoomAt === undefined ? interpolate(f, [0, len], [1, 1.06]) : interpolate(f, [zf, zf + 4, len], [1, 1.55, 1.62], clamp);
  const shake = c.zoomAt !== undefined && f >= zf && f < zf + 8 ? Math.sin(f * 3.1) * 14 * (1 - (f - zf) / 8) : 0;
  const flash = c.zoomAt !== undefined ? interpolate(f, [zf, zf + 3], [0.7, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px) scale(${z})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}>
        <Fill c={c} muted={!c.keepAudio} />
      </AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
      {c.kind && c.kind !== "none" ? (
        <Sequence from={Math.max(0, zf)}>
          <Tag kind={c.kind} />
        </Sequence>
      ) : null}
      {c.text ? <Caption text={c.text} /> : null}
      {c.sfx ? (
        <Sequence from={Math.round((c.sfxAt ?? c.zoomAt ?? 0) * FPS / (c.rate ?? 1))}>
          <Audio src={staticFile(`sfx/${c.sfx}`)} volume={0.9} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ p: CosProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = p.clips[p.hookClip] ?? p.clips[0];
  const s = spring({ frame: f - 2, fps, config: { damping: 8, stiffness: 200 } });
  const fr = Math.round((p.hookAt / (c.rate ?? 1)) * FPS);
  return (
    <AbsoluteFill>
      <Freeze frame={fr}>
        <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, HOOK], [1.15, 1.25])})`, filter: "saturate(1.2) contrast(1.1)" }}>
          <Fill c={c} muted />
        </AbsoluteFill>
      </Freeze>
      <AbsoluteFill style={{ background: "radial-gradient(circle, transparent 40%, rgba(0,0,0,.55))" }} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 760, textAlign: "center", fontFamily: "CSArch, CSEmoji", fontSize: 104, lineHeight: 1.05, color: "#fff", textShadow: STROKE, transform: `scale(${s}) rotate(-3deg)` }}>{p.hookText}</div>
      <Audio src={staticFile("sfx/fun/alert.wav")} volume={0.7} />
    </AbsoluteFill>
  );
};

export const CosplayShort: React.FC<CosProps> = (p) => {
  useFonts();
  const { durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  let at = HOOK;
  const first = p.clips[0];
  // seamless loop: fade last frames into the first clip's opening frame
  const loopO = interpolate(f, [durationInFrames - LOOP, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={HOOK}>
        <Hook p={p} />
      </Sequence>
      {p.clips.map((c, i) => {
        const len = Math.round((c.dur / (c.rate ?? 1)) * FPS);
        const from = at;
        at += len;
        return (
          <Sequence key={i} from={from} durationInFrames={len}>
            <ClipScene c={c} len={len} />
            <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.25} />
          </Sequence>
        );
      })}
      {first && loopO > 0 ? (
        <AbsoluteFill style={{ opacity: loopO }}>
          <Freeze frame={0}>
            <Fill c={first} muted />
          </Freeze>
        </AbsoluteFill>
      ) : null}
      <div style={{ position: "absolute", bottom: 250, left: 0, right: 0, textAlign: "center", fontFamily: "CSPop", fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,.75)", textShadow: "0 2px 8px #000" }}>{p.handle}</div>
      {p.bgm ? <Audio src={staticFile(p.bgm)} volume={(fr) => interpolate(fr, [0, 10, durationInFrames - 15, durationInFrames], [0, p.bgmVol ?? 0.35, p.bgmVol ?? 0.35, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};

// demo props (replace clips with the client's footage under public/cosplay/)
export const COS_DEMO: CosProps = {
  hookText: "WAIT FOR THE LAST ONE 😭",
  hookClip: 2,
  hookAt: 1.0,
  handle: "@your.handle",
  bgm: "daily/bgm/output003.mp3",
  bgmVol: 0.3,
  clips: [
    { src: "gymstyle/a.mp4", from: 0.5, dur: 2.5, kind: "fail", text: "When the wig has other plans", zoomAt: 1.4, focus: [0.5, 0.35], sfx: "fun/bwong.wav" },
    { src: "gymstyle/b.mp4", from: 3.5, dur: 2.5, kind: "win", text: "Second try? Flawless", zoomAt: 1.2, focus: [0.5, 0.4], sfx: "fun/boom.wav" },
    { src: "modelstyle/src.mp4", from: 1.0, dur: 3.0, kind: "win", text: "The final look hits different", zoomAt: 1.6, focus: [0.5, 0.3], sfx: "fun/dundun.wav", sfxAt: 0.2 },
  ],
};
