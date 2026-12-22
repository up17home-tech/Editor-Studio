import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, CalculateMetadataFunction, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";

// "RAW vs EDIT" Instagram reel for Make Vision: raw clip → swipe line reveals the edit → side-by-side → CTA.
// raw and edit must be time-aligned (same source timeline). Audio comes from the edit.
type Mode = "raw" | "edit" | "wipe" | "split";
export type Seg = { from: number; dur: number; mode: Mode; wipe?: number; note?: string };
export type RawVsEditProps = { raw: string; edit: string; hook: string; segs: Seg[]; end?: number };

const SANS = "LPInter, Inter, sans-serif";
const SERIF = "LPPlayfair, serif";
const EMOJI = "LPEmoji";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OR = "#ff7a1a";

const FONTS: [string, string, string, string][] = [
  ["LPInter", "fonts/Inter-Black.otf", "900", "normal"],
  ["LPInter", "fonts/Inter-ExtraBold.otf", "800", "normal"],
  ["LPPlayfair", "fonts/PlayfairDisplay-Italic.ttf", "400 900", "italic"],
  ["LPEmoji", "fonts/NotoColorEmoji.ttf", "400", "normal"],
];
const useFonts = () => {
  const [h] = useState(() => delayRender("rve fonts"));
  useEffect(() => {
    Promise.all(FONTS.map(([fam, file, weight, style]) =>
      new FontFace(fam, `url(${staticFile(file)})`, { weight, style }).load().then((f) => document.fonts.add(f)),
    )).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const rveMetadata: CalculateMetadataFunction<RawVsEditProps> = ({ props }) => ({
  durationInFrames: Math.round((props.segs.reduce((a, s) => a + s.dur, 0) + (props.end ?? 2.6)) * 30),
});

const Chip: React.FC<{ text: string; color: string; fg: string; x: number; right?: boolean; o: number }> = ({ text, color, fg, x, right, o }) => (
  <div style={{ position: "absolute", top: 110, [right ? "right" : "left"]: x, opacity: o, background: color, color: fg, fontFamily: SANS, fontWeight: 900, fontSize: 40, letterSpacing: 6, padding: "12px 26px", borderRadius: 40, boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>{text}</div>
);

const SegView: React.FC<{ s: Seg; raw: string; edit: string; first: boolean }> = ({ s, raw, edit, first }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const wd = s.wipe ?? 0.6;
  const p = s.mode === "raw" ? 0 : s.mode === "edit" ? 1
    : s.mode === "wipe" ? interpolate(t, [0, wd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
    : interpolate(t, [0, 0.5], [1, 0.5], { ...clamp, easing: Easing.out(Easing.cubic) }) + 0.16 * Math.sin(Math.max(0, t - 0.5) * 2.2) * interpolate(t, [0.5, 1], [0, 1], clamp);
  const line = (1 - p) * 1080;
  const vid: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  const start = Math.round(s.from * fps);
  const showLine = p > 0.005 && p < 0.995;
  const cut = spring({ frame: f, fps, config: { damping: 20, stiffness: 300 } });
  return (
    <AbsoluteFill style={{ transform: first ? undefined : `scale(${1.04 - 0.04 * cut})` }}>
      <OffthreadVideo src={staticFile(raw)} startFrom={start} muted style={vid} />
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${line}px)` }}>
        <OffthreadVideo src={staticFile(edit)} startFrom={start} style={vid} />
      </AbsoluteFill>
      {showLine && (
        <div style={{ position: "absolute", left: line - 4, top: 0, width: 8, height: "100%", background: "#fff", boxShadow: "0 0 30px rgba(255,255,255,.9)" }}>
          <div style={{ position: "absolute", top: 900, left: -38, width: 84, height: 84, borderRadius: 42, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#111", boxShadow: "0 8px 30px rgba(0,0,0,.4)" }}>‹ ›</div>
        </div>
      )}
      <Chip text="RAW" color="rgba(20,20,20,.85)" fg="#fff" x={50} o={p < 0.9 ? 1 : 0} />
      <Chip text="EDIT" color={OR} fg="#111" x={50} right o={p > 0.1 ? 1 : 0} />
      {s.note && (
        <div style={{ position: "absolute", top: 205, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>{s.note}</div>
      )}
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 13 } });
  const o = interpolate(f, [2.3 * fps, 2.6 * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 1560, width: "100%", display: "flex", justifyContent: "center", opacity: o, transform: `scale(${0.8 + 0.2 * sp})` }}>
      <div style={{ background: "#fff", color: "#111", fontFamily: SANS, fontWeight: 900, fontSize: 52, padding: "20px 40px", borderRadius: 26, boxShadow: "0 14px 44px rgba(0,0,0,.45)", textAlign: "center", maxWidth: 940 }}>{text}</div>
    </div>
  );
};

const EndCard: React.FC<{ edit: string; from: number }> = ({ edit, from }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 14 } });
  const sp2 = spring({ frame: f - 8, fps, config: { damping: 11 } });
  return (
    <AbsoluteFill style={{ background: "#06080e" }}>
      <OffthreadVideo src={staticFile(edit)} startFrom={Math.round(from * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(20px) brightness(.45)", transform: "scale(1.1)" }} />
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 60 }}>
        <div style={{ opacity: sp, transform: `translateY(${(1 - sp) * 50}px)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 10, color: OR }}>YOUR RAW CLIP</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 130, color: "#fff", lineHeight: 1.05, margin: "14px 0" }}><span style={{ fontFamily: SANS, fontStyle: "normal", fontWeight: 900, color: OR }}>↓</span> this edit</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#cfd6e2" }}>Reels for realtors · Same-day delivery</div>
        </div>
        <div style={{ marginTop: 60, background: OR, color: "#111", fontFamily: SANS, fontWeight: 900, fontSize: 56, padding: "24px 50px", borderRadius: 80, transform: `scale(${sp2})`, boxShadow: "0 16px 50px rgba(255,122,26,.45)" }}>DM “EDIT” <span style={{ fontFamily: EMOJI }}>✂️</span></div>
        <div style={{ marginTop: 40, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#fff", opacity: sp }}>MAKE <span style={{ color: OR }}>VISION</span></div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: "#8a95a8", marginTop: 6, opacity: sp }}>by LeadPilot Agency</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const RawVsEdit: React.FC<RawVsEditProps> = ({ raw, edit, hook, segs, end = 2.6 }) => {
  useFonts();
  const { fps } = useVideoConfig();
  let acc = 0;
  const last = segs[segs.length - 1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {segs.map((s, i) => {
        const from = Math.round(acc * fps); acc += s.dur;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.round(s.dur * fps)}>
            <SegView s={s} raw={raw} edit={edit} first={i === 0} />
            {s.mode === "wipe" && <Audio src={staticFile("stickaction/whoosh.wav")} volume={0.45} />}
          </Sequence>
        );
      })}
      <Sequence durationInFrames={Math.round(2.6 * fps)}><Hook text={hook} /></Sequence>
      <Sequence from={Math.round(acc * fps)} durationInFrames={Math.round(end * fps)}>
        <EndCard edit={edit} from={last.from + last.dur} />
        <Audio src={staticFile("stickaction/ding.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const RVE_BARRETT: RawVsEditProps = {
  raw: "rve/barrett-raw.mp4", edit: "rve/barrett-edit.mp4", hook: "I re-edited a realtor's reel 👀",
  segs: [
    { from: 9.3, dur: 2.2, mode: "raw" },
    { from: 11.5, dur: 2.5, mode: "wipe", wipe: 0.7 },
    { from: 14.0, dur: 9.0, mode: "edit" },
    { from: 23.0, dur: 3.2, mode: "split", note: "SIDE BY SIDE" },
    { from: 35.2, dur: 3.6, mode: "edit" },
  ],
};
export const RVE_TEE: RawVsEditProps = {
  raw: "rve/tee-raw.mp4", edit: "rve/tee-edit.mp4", hook: "Same clip. Watch the drop 👇",
  segs: [
    { from: 0, dur: 0.8, mode: "raw" },
    { from: 0.8, dur: 1.2, mode: "wipe", wipe: 0.25 },
    { from: 2.0, dur: 3.3, mode: "edit" },
    { from: 2.6, dur: 2.6, mode: "split", note: "SIDE BY SIDE" },
    { from: 5.3, dur: 1.6, mode: "edit" },
  ],
};
export const RVE_BEHIND: RawVsEditProps = {
  raw: "rve/behind-raw.mp4", edit: "rve/behind-edit.mp4", hook: "Raw talking clip → edit 🔥",
  segs: [
    { from: 0, dur: 1.6, mode: "raw" },
    { from: 1.6, dur: 1.8, mode: "wipe", wipe: 0.6 },
    { from: 3.4, dur: 3.0, mode: "edit" },
    { from: 3.4, dur: 2.6, mode: "split", note: "SIDE BY SIDE" },
    { from: 6.4, dur: 3.6, mode: "edit" },
  ],
};
export const RVE_KRATZ: RawVsEditProps = {
  raw: "rve/kratz-raw.mp4", edit: "rve/kratz-edit.mp4", hook: "Listing video → scroll-stopping reel 🏡",
  segs: [
    { from: 5.0, dur: 1.9, mode: "raw" },
    { from: 6.9, dur: 2.0, mode: "wipe", wipe: 0.6 },
    { from: 8.9, dur: 7.0, mode: "edit" },
    { from: 15.9, dur: 3.0, mode: "split", note: "SIDE BY SIDE" },
    { from: 25.0, dur: 5.0, mode: "edit" },
  ],
};

export const RVE_DREAM: RawVsEditProps = {
  raw: "dream/raw.mp4", edit: "rve/dream-edit.mp4", hook: "Same house tour. Watch the intro 👇",
  segs: [
    { from: 0.0, dur: 1.2, mode: "raw" },
    { from: 1.2, dur: 3.4, mode: "wipe", wipe: 0.6 },
    { from: 4.6, dur: 5.0, mode: "edit" },
    { from: 12.0, dur: 3.0, mode: "split", note: "SIDE BY SIDE" },
    { from: 22.3, dur: 5.9, mode: "edit" },
  ],
};
