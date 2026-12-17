import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// DV Studio pro edit: A-roll kept in sync (talking head), B-roll cutaways, punch-in jump cuts,
// handheld drift, whip blur, word-by-word captions, pop-up overlays, SFX, music bed, grade, grain, end card.
type W = [string, number, number];
export type Shot = { from: number; dur: number; src?: string; img?: string; at?: number; z0?: number; z1?: number; y?: number; whip?: boolean; pan?: number };
export type Ov = { k: "tag" | "title" | "chips" | "price" | "comment" | "stat" | "emoji" | "pill"; from: number; to: number; text?: string; sub?: string; items?: string[]; y?: number };
export type DVSProps = {
  aroll?: string; arollAudio?: boolean; vo?: string; voAt?: number; music?: string; musicVol?: number;
  words: W[]; shots: Shot[]; ovs: Ov[]; accent: string; capY?: number; capN?: number; grade?: string; label: string; total: number;
  end?: { from: number; title: string; sub: string; price?: string; old?: string; button: string };
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INTER = "Inter, 'Noto Sans', sans-serif";
const EMO = "'Noto Color Emoji', sans-serif";

const phrases = (words: W[], n: number) => {
  const out: { s: number; e: number; words: W[] }[] = []; let cur: W[] = [];
  const flush = () => { if (cur.length) out.push({ s: cur[0][1], e: cur[cur.length - 1][2], words: cur }); cur = []; };
  words.forEach((w, i) => { const gap = i > 0 ? w[1] - words[i - 1][2] : 0; if (cur.length && (cur.length >= n || gap > 0.3)) flush(); cur.push(w); if (/[.!?,]$/.test(w[0])) flush(); });
  flush(); return out;
};

const ShotView: React.FC<{ s: Shot; aroll?: string; i: number }> = ({ s, aroll, i }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const d = Math.round(s.dur * fps);
  const z = interpolate(f, [0, d], [s.z0 ?? 1.04, s.z1 ?? 1.1], clamp) * (1 + 0.07 * interpolate(f, [0, 7], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const t = (s.from * fps + f) / fps;
  const dx = 7 * Math.sin(t * 1.3 + i) + 4 * Math.sin(t * 3.1), dy = 6 * Math.cos(t * 1.1 + i * 2) + 3 * Math.sin(t * 2.7);
  const rot = 0.3 * Math.sin(t * 0.9 + i);
  const whip = s.whip ? interpolate(f, [0, 5], [1, 0], clamp) : 0;
  const panX = (s.pan ?? 0) * interpolate(f, [0, d], [-1, 1], clamp) * 40;
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${s.y ?? 50}%` };
  const media = s.img ? <Img src={staticFile(s.img)} style={style} />
    : <OffthreadVideo src={staticFile(s.src ?? aroll!)} muted startFrom={Math.round((s.src ? (s.at ?? 0) : s.from) * fps)} style={style} />;
  return (
    <AbsoluteFill style={{ transform: `translate(${dx + panX + whip * (i % 2 ? 160 : -160)}px, ${dy}px) rotate(${rot}deg) scale(${z})`, transformOrigin: `50% ${s.y ?? 45}%`, filter: whip ? `blur(${whip * 18}px)` : undefined }}>
      {media}
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay" }}>
      <svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 12} /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
    </AbsoluteFill>
  );
};

const Captions: React.FC<{ words: W[]; accent: string; y: number; n: number; hideFrom?: number }> = ({ words, accent, y, n, hideFrom }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  if (hideFrom !== undefined && t >= hideFrom) return null;
  const ph = phrases(words, n).find((x) => t >= x.s - 0.05 && t < x.e + 0.25);
  if (!ph) return null;
  const pin = spring({ frame: f - Math.round(ph.s * fps), fps, config: { damping: 11, stiffness: 240 } });
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, display: "flex", justifyContent: "center", flexWrap: "wrap", rowGap: 4, transform: `scale(${0.85 + 0.15 * pin})` }}>
      {ph.words.map((w, i) => {
        const nx = ph.words[i + 1]; const active = t >= w[1] - 0.03 && t < (nx ? Math.min(w[2] + 0.04, nx[1] - 0.03) : w[2] + 0.04);
        return <span key={i} style={{ margin: "0 17px", fontFamily: INTER, fontWeight: 900, fontSize: 92, lineHeight: 1.08, textTransform: "uppercase", color: active ? accent : "#fff", WebkitTextStroke: "9px rgba(0,0,0,.92)", paintOrder: "stroke", textShadow: "0 8px 24px rgba(0,0,0,.55)", display: "inline-block", transform: `scale(${active ? 1.05 : 1})` }}>{w[0].replace(/[.,!?]$/, "")}</span>;
      })}
    </div>
  );
};

const Pop: React.FC<{ from: number; to: number; y: number; children: React.ReactNode; dx?: number }> = ({ from, to, y, children, dx = 0 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = Math.round(from * fps), b = Math.round(to * fps);
  if (f < a || f > b + 6) return null;
  const sp = spring({ frame: f - a, fps, config: { damping: 12, stiffness: 200 } });
  const out = interpolate(f, [b, b + 6], [1, 0], clamp);
  return <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out, transform: `translate(${(1 - sp) * dx}px, ${(1 - sp) * 40}px) scale(${(0.6 + 0.4 * sp) * (0.9 + 0.1 * out)})` }}>{children}</div>;
};

const Overlay: React.FC<{ o: Ov; accent: string }> = ({ o, accent }) => {
  const y = o.y ?? 260;
  const card: React.CSSProperties = { background: "#fff", color: "#111", borderRadius: 30, boxShadow: "0 18px 50px rgba(0,0,0,.35)", fontFamily: INTER };
  if (o.k === "comment") return <Pop from={o.from} to={o.to} y={y}><div style={{ ...card, padding: "22px 34px", maxWidth: 820 }}><div style={{ fontSize: 28, fontWeight: 600, color: "#666" }}><span style={{ color: accent }}>●</span> Reply to {o.sub}</div><div style={{ fontSize: 46, fontWeight: 800, marginTop: 6 }}>{o.text}</div></div></Pop>;
  if (o.k === "stat") return <Pop from={o.from} to={o.to} y={y}><div style={{ ...card, padding: "18px 44px", textAlign: "center" }}><div style={{ fontSize: 96, fontWeight: 900, color: accent, lineHeight: 1 }}>{o.text}</div><div style={{ fontSize: 34, fontWeight: 700, marginTop: 6 }}>{o.sub}</div></div></Pop>;
  if (o.k === "tag") return <Pop from={o.from} to={o.to} y={y} dx={-400}><div style={{ background: accent, color: "#111", fontFamily: INTER, fontWeight: 900, fontSize: 50, letterSpacing: 4, padding: "14px 32px", borderRadius: 14 }}>{o.text}</div></Pop>;
  if (o.k === "pill") return <Pop from={o.from} to={o.to} y={y}><div style={{ background: "rgba(14,14,18,.88)", color: "#fff", fontFamily: INTER, fontWeight: 800, fontSize: 40, padding: "14px 30px", borderRadius: 60, display: "flex", alignItems: "center", gap: 14 }}><span style={{ width: 16, height: 16, borderRadius: 8, background: accent }} />{o.text}</div></Pop>;
  if (o.k === "title") return <Pop from={o.from} to={o.to} y={y}><div style={{ textAlign: "center", fontFamily: INTER }}><div style={{ fontWeight: 900, fontSize: 104, color: "#fff", WebkitTextStroke: "10px rgba(0,0,0,.9)", paintOrder: "stroke", lineHeight: 1 }}>{o.text}</div>{o.sub && <div style={{ display: "inline-block", marginTop: 16, background: accent, color: "#111", fontWeight: 900, fontSize: 38, padding: "10px 26px", borderRadius: 40 }}>{o.sub}</div>}</div></Pop>;
  if (o.k === "price") return <Pop from={o.from} to={o.to} y={y}><div style={{ ...card, borderLeft: `18px solid ${accent}`, padding: "16px 40px", fontWeight: 900, fontSize: 96 }}>{o.text}{o.sub && <div style={{ fontSize: 32, fontWeight: 700, color: "#555" }}>{o.sub}</div>}</div></Pop>;
  if (o.k === "chips") return <Pop from={o.from} to={o.to} y={y}><div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", maxWidth: 980 }}>{(o.items ?? []).map((c) => <div key={c} style={{ background: "rgba(255,255,255,.94)", color: "#111", fontFamily: INTER, fontWeight: 800, fontSize: 40, padding: "12px 26px", borderRadius: 40 }}>{c}</div>)}</div></Pop>;
  return <Pop from={o.from} to={o.to} y={y}><div style={{ fontFamily: EMO, fontSize: 150 }}>{o.text}</div></Pop>;
};

const EndCard: React.FC<{ e: NonNullable<DVSProps["end"]>; accent: string }> = ({ e, accent }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - d, fps, config: { damping: 13 } });
  const pulse = 1 + 0.04 * Math.max(0, Math.sin((f - 20) / 5));
  return (
    <AbsoluteFill style={{ background: `rgba(6,8,14,${0.72 * s(0)})`, backdropFilter: "blur(14px)", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: INTER }}>
      <div style={{ opacity: s(0), transform: `translateY(${(1 - s(0)) * 60}px)`, fontWeight: 900, fontSize: 110, color: "#fff", lineHeight: 1 }}>{e.title}</div>
      <div style={{ opacity: s(5), marginTop: 18, fontWeight: 700, fontSize: 44, color: "rgba(255,255,255,.85)" }}>{e.sub}</div>
      {e.price && <div style={{ marginTop: 40, transform: `scale(${s(9)})`, fontWeight: 900, fontSize: 100, color: "#fff" }}>{e.price} {e.old && <span style={{ fontSize: 56, color: "rgba(255,255,255,.55)", textDecoration: `line-through ${accent} 6px` }}>{e.old}</span>}</div>}
      <div style={{ marginTop: 50, transform: `scale(${s(14) * pulse})`, background: accent, color: "#111", fontWeight: 900, fontSize: 58, padding: "26px 56px", borderRadius: 90, boxShadow: `0 18px 60px ${accent}66` }}>{e.button}</div>
    </AbsoluteFill>
  );
};

export const DVSEdit: React.FC<DVSProps> = (p) => {
  const { fps, durationInFrames } = useVideoConfig(); const f = useCurrentFrame();
  const endF = p.end ? Math.round(p.end.from * fps) : durationInFrames;
  const fade = interpolate(f, [durationInFrames - 10, durationInFrames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000", opacity: fade }}>
      <AbsoluteFill style={{ filter: p.grade ?? "contrast(1.08) saturate(1.12) brightness(1.02)" }}>
        {p.shots.map((s, i) => (
          <Sequence key={i} from={Math.round(s.from * fps)} durationInFrames={Math.round(s.dur * fps)}><ShotView s={s} aroll={p.aroll} i={i} /></Sequence>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.25) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 60%, rgba(0,0,0,.45) 100%)" }} />
      <Grain />
      {p.ovs.map((o, i) => <Overlay key={i} o={o} accent={p.accent} />)}
      <Captions words={p.words} accent={p.accent} y={p.capY ?? 1240} n={p.capN ?? 3} hideFrom={p.end?.from} />
      {p.end && <Sequence from={endF}><EndCard e={p.end} accent={p.accent} /></Sequence>}
      <div style={{ position: "absolute", top: 0, left: 0, height: 10, width: `${(f / durationInFrames) * 100}%`, background: p.accent }} />
      <div style={{ position: "absolute", top: 70, right: 46, fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: "rgba(255,255,255,.7)" }}>DV STUDIO</div>
      <div style={{ position: "absolute", bottom: 64, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 600, fontSize: 25, color: "rgba(255,255,255,.62)", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>{p.label}</div>
      {p.aroll && p.arollAudio && <Audio src={staticFile(p.aroll)} />}
      {p.vo && <Sequence from={Math.round((p.voAt ?? 0) * fps)}><Audio src={staticFile(p.vo)} /></Sequence>}
      {p.music && <Audio src={staticFile(p.music)} volume={(fr) => interpolate(fr, [0, 12, durationInFrames - 20, durationInFrames], [0, p.musicVol ?? 0.09, p.musicVol ?? 0.09, 0], clamp)} />}
      {p.shots.slice(1).map((s, i) => <Sequence key={"w" + i} from={Math.max(0, Math.round((s.from - 0.12) * fps))} durationInFrames={20}><Audio src={staticFile("sfx/whoosh.wav")} volume={s.whip ? 0.5 : 0.22} /></Sequence>)}
      {p.ovs.map((o, i) => <Sequence key={"p" + i} from={Math.round(o.from * fps)} durationInFrames={15}><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>)}
      {p.end && <Sequence from={endF + 14} durationInFrames={30}><Audio src={staticFile("sfx/ding.wav")} volume={0.4} /></Sequence>}
    </AbsoluteFill>
  );
};
