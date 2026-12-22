import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Label } from "./RefBeforeAfter";

// Wraps any finished "style edit" comp as: hook → BEFORE (raw clips, untouched) → diagonal wipe → AFTER (the edit).
const FPS = 30;
const HOOK = 40;
const WIPE = 18;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export type BeforeClip = { src: string; from: number; dur: number; rotate?: number; contain?: boolean };

const useLabelFonts = () => {
  const [h] = useState(() => delayRender("ba fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("RBInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("RBInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("RBInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "400 700" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

export const beforeFrames = (clips: BeforeClip[]) => clips.reduce((a, c) => a + Math.round(c.dur * FPS), 0);
export const baFrames = (clips: BeforeClip[], innerFrames: number) => HOOK + beforeFrames(clips) - WIPE + innerFrames;

export const BAWrap: React.FC<{ niche: string; hook: string; clips: BeforeClip[]; innerFrames: number; children: React.ReactNode }> = ({ niche, hook, clips, innerFrames, children }) => {
  useLabelFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bLen = beforeFrames(clips);
  const aStart = HOOK + bLen - WIPE;
  const wipe = interpolate(f, [aStart, aStart + WIPE], [0, 1], clamp);
  const ease = 1 - Math.pow(1 - wipe, 3);
  const hs = spring({ frame: f, fps, config: { damping: 14 } });
  let at = HOOK;
  const F = '"RBInter", system-ui, sans-serif';
  return (
    <AbsoluteFill style={{ background: "#06080E", fontFamily: F }}>
      <Sequence durationInFrames={HOOK + 6}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, background: "radial-gradient(circle at 50% 40%, #142033, #06080E 70%)" }}>
          <div style={{ fontWeight: 800, fontSize: 38, letterSpacing: 8, color: "#F59E0B", opacity: hs }}>{niche.toUpperCase()}</div>
          <div style={{ fontWeight: 900, fontSize: 100, color: "#EEF1F6", textAlign: "center", lineHeight: 1.02, letterSpacing: -2, padding: "0 70px", opacity: hs, transform: `scale(${interpolate(hs, [0, 1], [0.8, 1])})` }}>{hook}</div>
          <div style={{ display: "flex", gap: 24, fontWeight: 900, fontSize: 52, opacity: interpolate(f, [12, 22], [0, 1], clamp) }}>
            <span style={{ color: "#F43F5E" }}>BEFORE</span>
            <span style={{ color: "#A3ACBB" }}>→</span>
            <span style={{ color: "#10B981" }}>AFTER</span>
          </div>
        </AbsoluteFill>
        <Audio src={staticFile("sfx/re/riser.wav")} volume={0.45} />
      </Sequence>

      {clips.map((c, i) => {
        const from = at;
        const d = Math.round(c.dur * FPS);
        at += d;
        return (
          <Sequence key={i} from={from} durationInFrames={d}>
            <AbsoluteFill style={{ background: "#000" }}>
              <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round(c.from * FPS)} volume={0.8} style={{ width: "100%", height: "100%", objectFit: c.contain ? "contain" : "cover" }} />
            </AbsoluteFill>
            <Label kind="before" from={0} />
            <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center", color: "#A3ACBB", fontWeight: 700, fontSize: 36, textShadow: "0 3px 12px #000" }}>
              Original clip{clips.length > 1 ? ` ${i + 1}/${clips.length}` : ""} · no edit
            </div>
          </Sequence>
        );
      })}

      <Sequence from={aStart} durationInFrames={innerFrames}>
        <AbsoluteFill style={{ clipPath: wipe < 1 ? `polygon(0 0, ${ease * 140}% 0, ${ease * 140 - 40}% 100%, 0 100%)` : undefined }}>
          {children}
          <AfterTag />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={aStart - 4} durationInFrames={30}>
        <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.8} />
      </Sequence>
      {wipe > 0 && wipe < 1 ? (
        <div style={{ position: "absolute", top: -200, bottom: -200, width: 14, left: `${(ease * 140 - 20) * 10.8}px`, background: "#fff", boxShadow: "0 0 40px 12px rgba(255,255,255,.7)", transform: "rotate(12deg)" }} />
      ) : null}
    </AbsoluteFill>
  );
};

// AFTER tag shows for the first 2.5 s of the edit, then gets out of the way
const AfterTag: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [60, 75], [1, 0], clamp);
  return o > 0 ? (
    <div style={{ opacity: o }}>
      <Label kind="after" from={0} />
    </div>
  ) : null;
};
