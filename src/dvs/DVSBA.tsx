import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DVSEdit, DVSProps } from "./DVSEdit";

// DV Studio BEFORE / AFTER reel. raw (video file, time-aligned with the edit) vs the edit
// (rendered inline from DVSEdit props, or an edit video file). Raw audio plays in raw parts.
type Mode = "raw" | "edit" | "wipe" | "split";
export type BASeg = { from: number; dur: number; mode: Mode; wipe?: number; note?: string };
export type BAProps = {
  raw: string; rawFit?: "cover" | "contain"; editVideo?: string; edit?: DVSProps; hook: string; segs: BASeg[];
  end?: number; audience: string; cta: string; label: string;
};
const INTER = "Inter, sans-serif"; const EMO = "'Noto Color Emoji', sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const AC = "#ffd23f";

export const baMetadata: CalculateMetadataFunction<BAProps> = ({ props }) => ({
  durationInFrames: Math.round((props.segs.reduce((a, s) => a + s.dur, 0) + (props.end ?? 3)) * 30),
});
export const editMetadata: CalculateMetadataFunction<DVSProps> = ({ props }) => ({ durationInFrames: Math.round(props.total * 30) });

const EditLayer: React.FC<{ p: BAProps; at: number; muted: boolean }> = ({ p, at, muted }) => {
  const { fps } = useVideoConfig();
  if (p.editVideo) return <OffthreadVideo src={staticFile(p.editVideo)} startFrom={Math.round(at * fps)} muted={muted} style={{ width: "100%", height: "100%" }} />;
  const e = p.edit!;
  return <Sequence from={-Math.round(at * fps)}><DVSEdit {...e} musicVol={muted ? 0 : e.musicVol} arollAudio={muted ? false : e.arollAudio} vo={muted ? undefined : e.vo} /></Sequence>;
};

const Chip: React.FC<{ text: string; bg: string; fg: string; right?: boolean; o: number }> = ({ text, bg, fg, right, o }) => (
  <div style={{ position: "absolute", top: 150, [right ? "right" : "left"]: 44, opacity: o, background: bg, color: fg, fontFamily: INTER, fontWeight: 900, fontSize: 44, letterSpacing: 5, padding: "12px 28px", borderRadius: 40, boxShadow: "0 10px 30px rgba(0,0,0,.45)" }}>{text}</div>
);

const SegView: React.FC<{ s: BASeg; p: BAProps; first: boolean }> = ({ s, p, first }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const wd = s.wipe ?? 0.6;
  const k = s.mode === "raw" ? 0 : s.mode === "edit" ? 1
    : s.mode === "wipe" ? interpolate(t, [0, wd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })
    : interpolate(t, [0, 0.5], [1, 0.5], { ...clamp, easing: Easing.out(Easing.cubic) }) + 0.14 * Math.sin(Math.max(0, t - 0.5) * 2.2) * interpolate(t, [0.5, 1], [0, 1], clamp);
  const line = (1 - k) * 1080;
  const cut = spring({ frame: f, fps, config: { damping: 20, stiffness: 300 } });
  const rawAudio = s.mode === "raw";
  return (
    <AbsoluteFill style={{ transform: first ? undefined : `scale(${1.04 - 0.04 * cut})` }}>
      <AbsoluteFill style={{ background: "#000", filter: "saturate(.9)" }}>
        <OffthreadVideo src={staticFile(p.raw)} startFrom={Math.round(s.from * fps)} muted={!rawAudio} style={{ width: "100%", height: "100%", objectFit: p.rawFit ?? "cover" }} />
      </AbsoluteFill>
      {k > 0.001 && <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${line}px)` }}><EditLayer p={p} at={s.from} muted={rawAudio} /></AbsoluteFill>}
      {k > 0.005 && k < 0.995 && (
        <div style={{ position: "absolute", left: line - 4, top: 0, width: 8, height: "100%", background: "#fff", boxShadow: "0 0 30px rgba(255,255,255,.9)" }}>
          <div style={{ position: "absolute", top: 900, left: -40, width: 88, height: 88, borderRadius: 44, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: 36, color: "#111" }}>‹ ›</div>
        </div>
      )}
      <Chip text="BEFORE" bg="rgba(20,20,20,.88)" fg="#fff" o={k < 0.9 ? 1 : 0} />
      <Chip text="AFTER" bg={AC} fg="#111" right o={k > 0.1 ? 1 : 0} />
      {s.note && <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,.9)" }}>{s.note}</div>}
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 13 } });
  const o = interpolate(f, [2.4 * fps, 2.8 * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 1480, width: "100%", display: "flex", justifyContent: "center", opacity: o, transform: `scale(${0.8 + 0.2 * sp})` }}>
      <div style={{ background: "#fff", color: "#111", fontFamily: INTER, fontWeight: 900, fontSize: 54, padding: "22px 42px", borderRadius: 28, boxShadow: "0 14px 44px rgba(0,0,0,.45)", textAlign: "center", maxWidth: 960 }}>{text}</div>
    </div>
  );
};

const End: React.FC<{ p: BAProps; at: number }> = ({ p, at }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 14 } });
  const sp2 = spring({ frame: f - 8, fps, config: { damping: 11 } });
  return (
    <AbsoluteFill style={{ background: "#06080e" }}>
      <AbsoluteFill style={{ filter: "blur(22px) brightness(.4)", transform: "scale(1.12)" }}><EditLayer p={p} at={at} muted /></AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: 60, fontFamily: INTER }}>
        <div style={{ opacity: sp, transform: `translateY(${(1 - sp) * 50}px)` }}>
          <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: 10, color: AC }}>{p.audience}</div>
          <div style={{ fontWeight: 900, fontSize: 120, color: "#fff", lineHeight: 1.02, margin: "18px 0" }}>Your raw clip<br /><span style={{ color: AC }}>→</span> this edit</div>
          <div style={{ fontWeight: 700, fontSize: 40, color: "#cfd6e2" }}>Captions · cuts · B-roll · sound · 48h</div>
        </div>
        <div style={{ marginTop: 60, background: AC, color: "#111", fontWeight: 900, fontSize: 58, padding: "24px 52px", borderRadius: 80, transform: `scale(${sp2})`, boxShadow: "0 16px 50px rgba(255,210,63,.4)" }}>{p.cta} <span style={{ fontFamily: EMO }}>✂️</span></div>
        <div style={{ marginTop: 44, fontWeight: 900, fontSize: 52, letterSpacing: 6, color: "#fff", opacity: sp }}>DV <span style={{ color: AC }}>STUDIO</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const DVSBA: React.FC<BAProps> = (p) => {
  const { fps } = useVideoConfig();
  let acc = 0;
  const last = p.segs[p.segs.length - 1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {p.segs.map((s, i) => {
        const from = Math.round(acc * fps); acc += s.dur;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.round(s.dur * fps)}>
            <SegView s={s} p={p} first={i === 0} />
            {s.mode === "wipe" && <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />}
          </Sequence>
        );
      })}
      <Sequence durationInFrames={Math.round(2.8 * fps)}><Hook text={p.hook} /></Sequence>
      <Sequence from={Math.round(acc * fps)}>
        <End p={p} at={Math.max(0, last.from + last.dur - 0.5)} />
        <Audio src={staticFile("sfx/ding.wav")} volume={0.35} />
      </Sequence>
      <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,.6)", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>{p.label}</div>
    </AbsoluteFill>
  );
};
