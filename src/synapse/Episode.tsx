// Synapse Explorer — full 3D stickman story episode (16:9, 1920x1080).
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, continueRender, delayRender, interpolate, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { Action, ACTION_EXPR, Expr, Pose, actionPose, isLocomotion, lerpPose, smooth } from "./rig";
import { Stickman } from "./Stickman";
import { SetView, Chair, Box } from "./sets";
import { CastMember, Episode, GAP, INTRO, Line, OUTRO, SCENE_PAD, Scene, timeline } from "./types";
import { SFX, FUN } from "../editkit/sfx";

const FPS = 30;
const SANS = "SynInter, Inter, sans-serif";
type V2 = [number, number];
const D = 180 / Math.PI;
const angTo = (from: V2, to: V2) => Math.atan2(to[0] - from[0], to[1] - from[1]) * D;
const lerpAng = (a: number, b: number, k: number) => { let d = ((b - a + 540) % 360) - 180; return a + d * k; };
const dist = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const SEATED = new Set<Action>(["sit", "sitTalk", "type", "read", "eat"]);
const INDOOR = new Set(["home", "bedroom", "office", "cafe", "classroom"]);

// ---------- per-character state ----------
type TL = { start: number; end: number; line: Line }[];
type CState = { act: Action; pos: V2; travel: number | null; expr: Expr | null; hold?: string; speaking: boolean; look?: number };

const speedOf = (a?: Action) => (a === "run" ? 3.6 : a === "sneak" ? 0.9 : 1.35);
function charState(id: string, sc: Scene, tl: TL, t: number): CState {
  const pl = sc.place[id]; let pos: V2 = [pl[0], pl[1]];
  let base: Action = (tl[0]?.line.acts?.[id] && !tl[0].line.moves?.[id]) ? tl[0].line.acts![id] : "idle";
  let expr: Expr | null = null, hold: string | undefined, travel: number | null = null, moving: Action | null = null, look: number | undefined;
  let speaking = false;
  for (const { start, end, line } of tl) {
    if (start > t) break;
    if (line.acts?.[id]) base = line.acts[id];
    if (line.exprs?.[id]) expr = line.exprs[id];
    if (line.hold?.[id]) hold = line.hold[id] === "none" ? undefined : line.hold[id];
    look = line.look?.[id];
    const mv = line.moves?.[id];
    if (mv) {
      const loco: Action = isLocomotion(line.acts?.[id] ?? "walk") ? (line.acts?.[id] ?? "walk") : "walk";
      const d = dist(pos, mv), md = d / speedOf(loco);
      if (t < start + md && d > 0.05) {
        const k = (t - start) / md; const e = k < 0.1 ? k * k * 5 : k > 0.9 ? 1 - (1 - k) * (1 - k) * 5 : k; // soft start/stop
        travel = angTo(pos, mv); moving = loco; pos = [pos[0] + (mv[0] - pos[0]) * e, pos[1] + (mv[1] - pos[1]) * e];
        break;
      }
      pos = [mv[0], mv[1]]; if (isLocomotion(base)) base = "idle";
    }
    speaking = line.who === id && t < end;
  }
  let act: Action = moving ?? base;
  if (!moving && isLocomotion(act)) act = "idle";
  if (!moving && speaking) act = act === "idle" || act === "talk" ? "talk" : act === "sit" ? "sitTalk" : act;
  if (!moving && !speaking && (act === "talk" || act === "sitTalk")) act = act === "sitTalk" ? "sit" : "idle";
  return { act, pos, travel, expr, hold, speaking, look };
}
/** times at which a character's displayed state may change */
const eventTimes = (id: string, tl: TL) => {
  const ev: number[] = [];
  let pos: V2 | null = null;
  for (const { start, end, line } of tl) {
    ev.push(start, end);
    const mv = line.moves?.[id];
    if (mv) { ev.push(start + 0.001); ev.push(start + (pos ? dist(pos, mv) : 3) / speedOf(line.acts?.[id]) + 0.001); pos = mv; }
  }
  return ev;
};

// ---------- camera ----------
type Shot = { pos: [number, number, number]; look: [number, number, number]; fov: number };
function shotFor(spec: string, chars: Record<string, { pos: V2; face: number; scale: number }>, t: number, t0: number, indoor: boolean): Shot {
  const ids = Object.keys(chars);
  const [kind, arg = ""] = spec.split(":");
  const push = 1 - 0.06 * smooth((t - t0) / 7);
  const P = (id: string) => chars[id]?.pos ?? [0, 0];
  const H = (id: string) => (chars[id]?.scale ?? 1);
  let s: Shot;
  const wide = () => {
    const xs = ids.map((i) => P(i)[0]), zs = ids.map((i) => P(i)[1]);
    const cx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0, cz = zs.length ? zs.reduce((a, b) => a + b, 0) / zs.length : 0;
    const spread = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
    const d = (3.4 + spread * 0.72) * push;
    return { pos: [cx + 0.3 * Math.sin(t * 0.15), 1.85, cz + d], look: [cx, 1.0, cz], fov: 42 } as Shot;
  };
  if (kind === "wide" || !ids.length) s = wide();
  else if (kind === "top") { const w = wide(); s = { pos: [w.look[0], 6.8, w.look[2] + 5.2], look: [w.look[0], 0.6, w.look[2]], fov: 46 }; }
  else if (kind === "two") {
    const [a, b] = arg.split(","); const pa = P(a), pb = P(b ?? a);
    const m: V2 = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]; const d = (2.3 + dist(pa, pb) * 0.95) * push;
    s = { pos: [m[0] + 0.25 * Math.sin(t * 0.2), 1.6, m[1] + d], look: [m[0], 1.2, m[1]], fov: 40 };
  } else if (kind === "ots") {
    const [a, b] = arg.split(">"); const pa = P(a), pb = P(b ?? a);
    let dx = pb[0] - pa[0], dz = pb[1] - pa[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    let px = dz, pz = -dx; if (pz < 0) { px = -px; pz = -pz; }
    s = { pos: [pa[0] - dx * 1.0 + px * 0.55, 1.72 * H(a), pa[1] - dz * 1.0 + pz * 0.55 + 0.5], look: [pb[0], 1.45 * H(b ?? a), pb[1]], fov: 38 };
  } else {
    const id = chars[arg] ? arg : ids[0]; const p = P(id), h = H(id);
    const az = (chars[id].face * 0.3) / D;
    if (kind === "close") { const d = 1.45 * push; s = { pos: [p[0] + Math.sin(az) * d, 1.6 * h, p[1] + Math.cos(az) * d], look: [p[0], 1.52 * h, p[1]], fov: 36 }; }
    else if (kind === "low") { const d = 2.4 * push; s = { pos: [p[0] + Math.sin(az) * d, 0.45, p[1] + Math.cos(az) * d], look: [p[0], 1.35 * h, p[1]], fov: 42 }; }
    else if (kind === "orbit") { const a = 0.9 * Math.sin((t - t0) * 0.22); s = { pos: [p[0] + Math.sin(a) * 3.1, 1.7, p[1] + Math.cos(a) * 3.1], look: [p[0], 1.15 * h, p[1]], fov: 40 }; }
    else if (kind === "track") { const f = chars[id].face / D; s = { pos: [p[0] + Math.sin(f) * 1.6, 1.55, p[1] + Math.max(2.6, Math.cos(f) * 1.6 + 2.6)], look: [p[0], 1.1 * h, p[1]], fov: 40 }; }
    else { const d = 2.7 * push; s = { pos: [p[0] + Math.sin(az) * d, 1.45 * h + 0.1, p[1] + Math.cos(az) * d], look: [p[0], 1.25 * h, p[1]], fov: 38 }; }
  }
  if (indoor) { s.pos[0] = Math.max(-6.4, Math.min(6.4, s.pos[0])); s.pos[2] = Math.max(-2.6, s.pos[2]); }
  return s;
}
const CamRig: React.FC<{ shot: Shot }> = ({ shot }) => {
  const { camera } = useThree();
  const cam = camera as import("three").PerspectiveCamera;
  cam.position.set(...shot.pos); cam.fov = shot.fov; cam.near = 0.05; cam.far = 300; cam.updateProjectionMatrix(); cam.lookAt(...shot.look);
  return null;
};

const defaultCam = (line: Line, i: number, onStage: string[]) => {
  if (line.cam) return line.cam;
  if (line.who === "narrator" || !onStage.includes(line.who)) return "wide";
  const other = onStage.find((c) => c !== line.who);
  const cycle = [`medium:${line.who}`, other ? `two:${line.who},${other}` : `close:${line.who}`, `close:${line.who}`, other ? `ots:${other}>${line.who}` : `medium:${line.who}`];
  return cycle[i % cycle.length];
};

// ---------- 3D scene ----------
const SceneCanvas: React.FC<{ sc: Scene; tl: TL; cast: Record<string, CastMember>; offset: number }> = ({ sc, tl, cast, offset }) => {
  const frame = useCurrentFrame(); const { width, height } = useVideoConfig();
  const t = frame / FPS + offset;
  const ids = Object.keys(sc.place).filter((id) => cast[id]);
  const events = useMemo(() => Object.fromEntries(ids.map((id) => [id, eventTimes(id, tl)])), [tl, ids.join()]);
  const li = Math.max(0, tl.findIndex((l, k) => t >= l.start && (k === tl.length - 1 || t < tl[k + 1].start)));
  const cur = t >= (tl[0]?.start ?? 0) ? tl[li] : undefined;
  const speaker = cur && t < cur.end + GAP ? cur.line.who : undefined;

  const chars = ids.map((id, n) => {
    const st = charState(id, sc, tl, t);
    // blend from previous displayed action
    let chT = tl[0]?.start ?? 0, prev: Action = st.act;
    for (const e of events[id]) { if (e > t) break; const s2 = charState(id, sc, tl, e - 0.002).act; const s3 = charState(id, sc, tl, e).act; if (s2 !== s3) { chT = e; prev = s2; } }
    const k = smooth((t - chT) / 0.3);
    const seed = n * 1.7 + 0.3;
    let pose: Pose = actionPose(st.act, t - chT, seed);
    if (k < 1 && prev !== st.act) pose = lerpPose(actionPose(prev, t - chT, seed), pose, k);
    // facing
    const target = (tt: number): number => {
      const s = charState(id, sc, tl, tt);
      if (s.travel !== null) return s.travel;
      if (s.look !== undefined) return s.look;
      const curL = tl.find((l) => tt >= l.start && tt < l.end + GAP);
      const spk = curL?.line.who;
      if (spk && spk !== id && sc.place[spk] && cast[spk]) return lerpAng(0, angTo(s.pos, charState(spk, sc, tl, tt).pos), 0.65);
      const others = ids.filter((o) => o !== id).map((o) => charState(o, sc, tl, tt).pos);
      if (others.length) { const c: V2 = [others.reduce((a, p) => a + p[0], 0) / others.length, others.reduce((a, p) => a + p[1], 0) / others.length]; return lerpAng(0, angTo(s.pos, c), s.speaking ? 0.45 : 0.35); }
      return sc.place[id][2] ?? 0;
    };
    const lastChange = Math.max(chT, ...tl.filter((l) => l.start <= t).map((l) => l.start).slice(-1));
    const face = st.travel !== null ? st.travel : lerpAng(target(lastChange - 0.01), target(t), smooth((t - lastChange) / 0.45));
    const blinkPh = (t + n * 1.31) % 3.9; const blink = blinkPh < 0.13 ? Math.sin((blinkPh / 0.13) * Math.PI) : 0;
    const talk = st.speaking && cur && t < cur.end ? 0.15 + 0.85 * Math.abs(Math.sin(t * 11.3 + n) * Math.sin(t * 6.7 + 1)) : 0;
    const expr: Expr = st.expr ?? ACTION_EXPR[st.act] ?? "neutral";
    return { id, st, pose, face, blink, talk, expr };
  });

  const stage = Object.fromEntries(chars.map((c) => [c.id, { pos: c.st.pos, face: c.face, scale: cast[c.id].scale ?? 1 }]));
  const lineIdx = cur ? li : -1;
  const spec = t < (tl[0]?.start ?? 0) ? "wide" : defaultCam(tl[lineIdx].line, lineIdx, ids);
  const shotStart = lineIdx >= 0 ? tl[lineIdx].start : 0;
  const shot = shotFor(spec, stage, t, shotStart, INDOOR.has(sc.set));
  void speaker;
  return (
    <ThreeCanvas width={width} height={height} linear={false} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <CamRig shot={shot} />
      <SetView set={sc.set} tod={sc.tod} />
      {chars.filter((c) => SEATED.has(c.st.act)).map((c) => (
        <group key={`seat-${c.id}`} position={[c.st.pos[0], 0, c.st.pos[1]]} rotation-y={(c.face + 180) / D} scale={cast[c.id].scale ?? 1}>
          <Chair p={[0, 0, -0.12]} ry={Math.PI} c="#7b5a43" />
          {c.st.act === "type" && (<group position={[0, 0, -0.62]}>
            <Box p={[0, 0.68, 0]} s={[0.9, 0.05, 0.55]} c="#d9c7a7" /><Box p={[0, 0.34, 0]} s={[0.08, 0.66, 0.08]} c="#555" />
            <Box p={[0, 0.715, 0.05]} s={[0.42, 0.02, 0.28]} c="#30343c" />
            <Box p={[0, 0.86, -0.1]} s={[0.42, 0.28, 0.02]} c="#30343c" r={[-0.25, 0, 0]} e="#5bb8ff" ei={0.6} />
          </group>)}
        </group>
      ))}
      {chars.map((c) => {
        const m = cast[c.id];
        return <Stickman key={c.id} pose={c.pose} color={m.color} accent={m.accent} head={m.head} torso={m.torso} hold={c.st.hold}
          expr={c.expr} talk={c.talk} blink={c.blink} position={[c.st.pos[0], 0, c.st.pos[1]]} facing={c.face} scale={m.scale ?? 1} />;
      })}
    </ThreeCanvas>
  );
};

// ---------- 2D overlays ----------
const chunks = (text: string) => {
  const words = text.split(/\s+/).filter(Boolean); const out: string[] = []; let curr: string[] = [];
  words.forEach((w, i) => { curr.push(w); const end = /[.!?,;:—]$/.test(w); if (curr.length >= 9 || (end && curr.length >= 4) || i === words.length - 1) { out.push(curr.join(" ")); curr = []; } });
  return out;
};
const Subtitle: React.FC<{ line: Line; t: number; start: number; end: number; cast: Record<string, CastMember> }> = ({ line, t, start, end, cast }) => {
  const cs = chunks(line.text); const total = cs.reduce((a, c) => a + c.length, 0);
  let acc = start, idx = 0;
  for (let i = 0; i < cs.length; i++) { const d = ((end - start) * cs[i].length) / total; if (t < acc + d || i === cs.length - 1) { idx = i; break; } acc += d; }
  const m = cast[line.who]; const narr = line.who === "narrator" || !m;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {!narr && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", background: m.color, padding: "4px 16px", borderRadius: 10, letterSpacing: 1 }}>{m.name}</div>}
      <div style={{ maxWidth: 1500, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.2, color: narr ? "#fff6d8" : "#fff",
        fontStyle: narr ? "italic" : "normal", textShadow: "0 0 6px #000, 0 3px 0 #000, 0 -2px 0 #000, 3px 0 0 #000, -3px 0 0 #000", padding: "0 40px" }}>{cs[idx]}</div>
    </div>
  );
};

const useFonts = () => {
  const [h] = useState(() => delayRender("syn fonts"));
  useEffect(() => {
    Promise.all([["fonts/Inter-Black.otf", "900"], ["fonts/Inter-ExtraBold.otf", "800"], ["fonts/Inter-SemiBold.otf", "600"]].map(([f, w]) =>
      new FontFace("SynInter", `url(${staticFile(f)})`, { weight: w }).load().then((ff) => document.fonts.add(ff))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

const Title: React.FC<{ ep: Episode }> = ({ ep }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const o = interpolate(t, [0, 0.3, INTRO - 0.5, INTRO], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(t, [0, 0.6], [30, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o, background: "radial-gradient(70% 60% at 50% 50%, rgba(8,12,30,.55), rgba(8,12,30,.85))", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 10, color: "#7fd3ff" }}>SYNAPSE EXPLORER · EPISODE {ep.number}</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 104, color: "#fff", textAlign: "center", maxWidth: 1600, lineHeight: 1.05, transform: `translateY(${y}px)`, textShadow: "0 8px 30px rgba(0,0,0,.6)", marginTop: 18 }}>{ep.title}</div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ ep: Episode }> = ({ ep }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const o = interpolate(t, [0, 0.6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o, background: "linear-gradient(160deg,#0b1533,#1d2b5e 60%,#3b2a6b)", padding: 90 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 10, color: "#7fd3ff" }}>SYNAPSE EXPLORER</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 88, color: "#fff", marginTop: 20, maxWidth: 820, lineHeight: 1.05 }}>Thanks for watching!</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: "#d7e3ff", marginTop: 24, maxWidth: 800 }}>A new episode drops every day. What should happen to {ep.cast[0]?.name ?? "Max"} next? Tell us in the comments.</div>
      <div style={{ marginTop: 50, display: "inline-flex", alignSelf: "flex-start", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", background: "#ff2d3d", padding: "18px 44px", borderRadius: 16 }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};

/** consecutive scenes with the same mood share one continuous track; the end card reuses the last mood */
const musicRuns = (ep: Episode, tm: ReturnType<typeof timeline>) => {
  const runs: { mood: string; from: number; to: number }[] = [];
  const add = (mood: string, from: number, to: number) => {
    const last = runs[runs.length - 1];
    if (last && last.mood === mood) last.to = to; else { if (last) last.to = Math.max(last.to, from + 0.8); runs.push({ mood, from, to }); }
  };
  tm.scenes.forEach((s, i) => {
    let mood = ep.scenes[i].music ?? (ep.bgm as string | undefined) ?? "calm"; let from = i === 0 ? 0 : s.start;
    s.lines.forEach((l) => { if (l.line.music && l.line.music !== mood) { add(mood, from, l.start); mood = l.line.music; from = l.start; } });
    add(mood, from, s.end);
  });
  if (runs.length) runs[runs.length - 1].to = tm.total;
  return runs;
};
const sfxPath = (k?: string) => (k ? (SFX as Record<string, string>)[k] ?? (FUN as Record<string, string>)[k] : undefined);

export const SynapseEpisode: React.FC<{ ep: Episode }> = ({ ep }) => {
  useFonts();
  const frame = useCurrentFrame(); const t = frame / FPS;
  const tm = useMemo(() => timeline(ep), [ep]);
  const cast = useMemo(() => Object.fromEntries(ep.cast.map((c) => [c.id, c])), [ep]);
  const endStart = tm.total - OUTRO;
  const allLines = tm.scenes.flatMap((s) => s.lines);
  const active = allLines.find((l) => t >= l.start && t < l.end);
  const sceneIdx = tm.scenes.findIndex((s) => t >= (s === tm.scenes[0] ? 0 : s.start) && t < s.end);
  const sc = tm.scenes[sceneIdx];
  const fade = sc ? Math.max(interpolate(t - sc.start, [0, 0.5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (sceneIdx === 0 ? 0 : 1),
    interpolate(sc.end - t, [0, 0.45], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) : 0;
  const speech = (f: number) => allLines.some((l) => f / FPS >= l.start - 0.2 && f / FPS < l.end + 0.2);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {tm.scenes.map((s, i) => {
        const from = i === 0 ? 0 : Math.round(s.start * FPS);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, Math.round(s.end * FPS) - from)} premountFor={0}>
            <SceneCanvas sc={ep.scenes[i]} tl={s.lines} cast={cast} offset={from / FPS} />
            {ep.scenes[i].caption && (
              <Sequence from={Math.round((s.start - from / FPS + 0.3) * FPS)} durationInFrames={Math.round(3.2 * FPS)}>
                <div style={{ position: "absolute", left: 70, top: 60, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", background: "rgba(10,14,30,.7)", padding: "12px 26px", borderRadius: 12, borderLeft: "8px solid #7fd3ff" }}>{ep.scenes[i].caption}</div>
              </Sequence>
            )}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      {active && <Subtitle line={active.line} t={t} start={active.start} end={active.end} cast={cast} />}
      <div style={{ position: "absolute", right: 40, top: 30, fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: "rgba(255,255,255,.55)" }}>SYNAPSE EXPLORER</div>
      <Sequence durationInFrames={Math.round(INTRO * FPS)}><Title ep={ep} /></Sequence>
      <Sequence from={Math.round(endStart * FPS)}><EndCard ep={ep} /></Sequence>
      {allLines.map((l, i) => (
        <React.Fragment key={i}>
          {l.line.audio && <Sequence from={Math.round(l.start * FPS)} durationInFrames={Math.ceil((l.end - l.start + 0.3) * FPS)}><Audio src={staticFile(`${ep.folder}/${l.line.audio}`)} /></Sequence>}
          {sfxPath(l.line.sfx) && <Sequence from={Math.round(l.start * FPS)} durationInFrames={Math.round(4 * FPS)}><Audio src={staticFile(sfxPath(l.line.sfx)!)} volume={0.35} /></Sequence>}
        </React.Fragment>
      ))}
      {musicRuns(ep, tm).map((r, i) => (
        <Sequence key={`m${i}`} from={Math.round(r.from * FPS)} durationInFrames={Math.max(1, Math.round((r.to - r.from) * FPS))}>
          <Audio src={staticFile(`synapse/bgm/${r.mood}.mp3`)} loop volume={(f) => {
            const g = f / FPS + r.from; const fade = Math.min(1, (g - r.from) / 0.8, (r.to - g) / 0.8);
            return Math.max(0, fade) * (g > endStart ? 0.24 : speech(Math.round(g * FPS)) ? 0.055 : 0.13);
          }} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const synapseMetadata: CalculateMetadataFunction<{ ep: Episode }> = ({ props }) => ({
  durationInFrames: Math.ceil(timeline(props.ep).total * FPS),
});
void SCENE_PAD;
