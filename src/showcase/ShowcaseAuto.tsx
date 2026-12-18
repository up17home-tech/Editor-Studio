import React, { createContext, useContext, useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CalculateMetadataFunction } from "remotion";

// Props-driven "RAW vs FINAL" editing showcase (Make Vision Instagram). Built by scripts/reel_server/server.mjs.
export type SWord = { t: string; s: number; e: number };
type Tone = "green" | "yellow" | "white";
export type SOverlay =
  | { kind: "headline"; lines: { t: string; c: Tone }[] }
  | { kind: "card"; label: string; title: string; sub: string }
  | { kind: "compare"; label: string; good: string; goodSub: string; bad: string; badSub: string }
  | { kind: "stack"; label: string; items: string[] };
export type SScene = { clip: string | null; from: number; to: number; start: number; overlay?: SOverlay | null };
export type ShowProps = {
  voice: string;
  bgm?: string | null;
  voiceDuration: number;
  words: SWord[];
  scenes: SScene[];
  keywords: string[];
  brand: string; // e.g. MAKE VISION
  handle: string; // e.g. @make_vision_video
  accent: number;
};

const FPS = 30;
const OUTRO = 3.6;
const FONT = "Inter, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ACCENTS = [
  { a: "#22E57A", b: "#E9FF5C" },
  { a: "#38BDF8", b: "#FDE047" },
  { a: "#F472B6", b: "#FDE68A" },
  { a: "#A78BFA", b: "#5EEAD4" },
  { a: "#FB923C", b: "#BEF264" },
];

export const showAutoDefaults: ShowProps = {
  voice: "showcase/vo.mp3",
  bgm: "daily/bgm/output005.mp3",
  voiceDuration: 23.9,
  words: [],
  scenes: [
    { clip: "showcase/c_92009.mp4", from: 0, to: 6, start: 1, overlay: { kind: "headline", lines: [{ t: "BUYERS", c: "green" }, { t: "BEWARE!", c: "white" }] } },
    { clip: "showcase/c_143861.mp4", from: 6, to: 12, start: 0, overlay: { kind: "card", label: "STEP 1", title: "RERA No.", sub: "Verified project" } },
    { clip: "showcase/c_211152.mp4", from: 12, to: 18, start: 1, overlay: { kind: "compare", label: "STEP 2", good: "Carpet area", goodSub: "space you use", bad: "Super built-up", badSub: "walls & common areas" } },
    { clip: "showcase/c_29886.mp4", from: 18, to: 24.4, start: 3, overlay: { kind: "stack", label: "STEP 3", items: ["Base price", "+ GST", "+ Stamp duty", "= TOTAL COST"] } },
  ],
  keywords: [],
  brand: "MAKE VISION",
  handle: "@make_vision_video",
  accent: 0,
};

export const calcShowAuto: CalculateMetadataFunction<ShowProps> = ({ props }) => ({
  durationInFrames: Math.ceil((props.voiceDuration + 0.5 + OUTRO) * FPS),
});

type Ctx = ShowProps & { A: string; B: string; key: Set<string>; groups: SWord[][]; end: number };
const C = createContext<Ctx | null>(null);
const useC = () => useContext(C)!;
const tone = (c: Tone, x: Ctx) => (c === "green" ? x.A : c === "yellow" ? x.B : "#fff");
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, "");

const RAW = { x: 46, y: 760, w: 330, h: 587 };
const FIN = { x: 336, y: 470, w: 700, h: 1244 };

const Pill: React.FC<{ text: string; x: number; y: number; dark?: boolean; delay: number; size?: number }> = ({ text, x, y, dark, delay, size = 30 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 15, stiffness: 160 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translateY(${(1 - p) * 30}px) scale(${0.8 + p * 0.2})`, opacity: p,
      padding: dark ? "14px 26px" : "8px 28px", borderRadius: dark ? 14 : 999, fontFamily: FONT, fontWeight: dark ? 800 : 600,
      fontSize: size, letterSpacing: dark ? 1 : 0.5, color: "#fff",
      background: dark ? "linear-gradient(180deg,#1A2B4A,#0F1A2E)" : "linear-gradient(180deg,#1b1f27,#0c0e12)",
      border: dark ? "1.5px solid rgba(120,160,255,.25)" : "2px solid rgba(255,255,255,.75)",
      boxShadow: dark ? "0 10px 30px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.12)" : "0 0 0 3px rgba(0,0,0,.6), 0 8px 24px rgba(0,0,0,.6)",
    }}>{text}</div>
  );
};

const Clip: React.FC<{ s: SScene; style?: React.CSSProperties }> = ({ s, style }) =>
  s.clip ? (
    <OffthreadVideo src={staticFile(s.clip)} startFrom={Math.round(s.start * FPS)} muted style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
  ) : (
    <AbsoluteFill style={{ background: "linear-gradient(160deg,#1e293b,#0b1220)" }} />
  );

const RawCard: React.FC = () => {
  const x = useC();
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      {x.scenes.map((s, i) => (
        <Sequence key={i} from={Math.round(s.from * FPS)} durationInFrames={Math.max(1, Math.round((s.to - s.from) * FPS))}>
          <Clip s={s} style={{ filter: "saturate(.7) contrast(.88) brightness(.93)" }} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const useIn = (at: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - Math.round(at * fps), fps, config: { damping: 13, stiffness: 170 } });
};

const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{
    background: "rgba(14,18,28,.74)", border: "1.5px solid rgba(255,255,255,.22)", borderRadius: 26,
    boxShadow: "0 20px 50px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.15)", fontFamily: FONT, color: "#fff", ...style,
  }}>{children}</div>
);

const Headline: React.FC<{ o: Extract<SOverlay, { kind: "headline" }>; at: number }> = ({ o, at }) => {
  const x = useC();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const af = Math.round(at * fps);
  const last = tone(o.lines[o.lines.length - 1].c, x);
  return (
    <div style={{ position: "absolute", top: 180, left: 20, right: 20, textAlign: "center" }}>
      {o.lines.map((l, i) => {
        const p = spring({ frame: f - af - i * 5, fps, config: { damping: 11, stiffness: 200 } });
        const c = tone(l.c, x);
        const size = l.t.length > 10 ? 92 : 118;
        return (
          <div key={i} style={{
            fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: size, lineHeight: 0.98, letterSpacing: -3, color: c,
            transform: `scale(${interpolate(p, [0, 1], [2.2, 1])}) rotate(${(1 - p) * -6}deg)`, opacity: Math.min(1, p * 2),
            textShadow: `0 6px 0 rgba(0,0,0,.35), 0 0 40px ${c === "#fff" ? "rgba(0,0,0,.5)" : c + "88"}`,
          }}>{l.t}</div>
        );
      })}
      <div style={{ margin: "14px auto 0", height: 10, borderRadius: 9, background: last, boxShadow: `0 0 24px ${last}`,
        width: interpolate(f, [af + 8, af + 20], [0, 360], { ...clamp, easing: Easing.out(Easing.cubic) }) }} />
    </div>
  );
};

const Card: React.FC<{ o: Extract<SOverlay, { kind: "card" }>; at: number }> = ({ o, at }) => {
  const x = useC();
  const p = useIn(at);
  const c = useIn(at + 0.5);
  return (
    <div style={{ position: "absolute", top: 210, left: 50, right: 50, transform: `translateY(${(1 - p) * -60}px) scale(${0.7 + p * 0.3})`, opacity: p }}>
      <Glass style={{ padding: "28px 32px", display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ flex: "0 0 92px", height: 92, borderRadius: 24, background: x.A, display: "grid", placeItems: "center", fontSize: 58, fontWeight: 900, color: "#04140A", transform: `scale(${c})` }}>✓</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 26, opacity: 0.75, fontWeight: 700, letterSpacing: 2 }}>{o.label}</div>
          <div style={{ fontSize: o.title.length > 14 ? 42 : 54, fontWeight: 900, letterSpacing: -1, lineHeight: 1.05 }}>{o.title}</div>
          <div style={{ fontSize: 28, color: x.A, fontWeight: 700, marginTop: 4 }}>{o.sub}</div>
        </div>
      </Glass>
    </div>
  );
};

const Compare: React.FC<{ o: Extract<SOverlay, { kind: "compare" }>; at: number; dur: number }> = ({ o, at, dur }) => {
  const x = useC();
  const b = useIn(at);
  const a = useIn(at + Math.min(1.6, dur * 0.4));
  const row = (p: number, ok: boolean, label: string, sub: string) => (
    <div style={{ transform: `translateX(${(1 - p) * (ok ? -500 : 500)}px)`, opacity: p, marginBottom: 22 }}>
      <Glass style={{ padding: "24px 28px", display: "flex", alignItems: "center", gap: 22, borderColor: ok ? x.A : "#FF5A6B" }}>
        <div style={{ flex: "0 0 70px", height: 70, borderRadius: 18, background: ok ? x.A : "#FF5A6B", display: "grid", placeItems: "center", fontSize: 44, fontWeight: 900, color: "#0b0b0b" }}>{ok ? "✓" : "✕"}</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: label.length > 16 ? 36 : 44, fontWeight: 900, letterSpacing: -1, lineHeight: 1.05, textDecoration: ok ? "none" : "line-through", textDecorationColor: "#FF5A6B" }}>{label}</div>
          <div style={{ fontSize: 24, opacity: 0.75, fontWeight: 600 }}>{sub}</div>
        </div>
      </Glass>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 190, left: 46, right: 46 }}>
      <div style={{ fontSize: 26, color: "#fff", opacity: b * 0.8, fontFamily: FONT, fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>{o.label}</div>
      {row(b, false, o.bad, o.badSub)}
      {row(a, true, o.good, o.goodSub)}
    </div>
  );
};

const StackRow: React.FC<{ at: number; t: string; last: boolean }> = ({ at, t, last }) => {
  const x = useC();
  const p = useIn(at);
  return (
    <div style={{
      fontSize: last ? 52 : 42, fontWeight: last ? 900 : 800, color: last ? x.B : "#fff", letterSpacing: -1, opacity: p, transform: `translateX(${(1 - p) * 80}px)`,
      borderTop: last ? "2px dashed rgba(255,255,255,.35)" : "none", paddingTop: last ? 12 : 4, marginTop: last ? 10 : 0, lineHeight: 1.1,
      textShadow: last ? `0 0 30px ${x.B}66` : "none",
    }}>{t}</div>
  );
};
const Stack: React.FC<{ o: Extract<SOverlay, { kind: "stack" }>; at: number; dur: number }> = ({ o, at, dur }) => {
  const n = o.items.length;
  const span = Math.max(0.8, dur * 0.7);
  return (
    <div style={{ position: "absolute", top: 180, left: 60, right: 60 }}>
      <Glass style={{ padding: "26px 32px" }}>
        <div style={{ fontSize: 26, opacity: 0.75, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>{o.label}</div>
        {o.items.map((t, i) => <StackRow key={i} at={at + (n > 1 ? (span * i) / (n - 1) : 0)} t={t} last={i === n - 1 && n > 2} />)}
      </Glass>
    </div>
  );
};

const Captions: React.FC<{ t: number; hide: boolean }> = ({ t, hide }) => {
  const x = useC();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = x.groups;
  const gi = G.findIndex((g, i) => t >= g[0].s - 0.05 && t < (G[i + 1]?.[0].s ?? g[g.length - 1].e + 0.6) - 0.05);
  if (gi < 0 || hide) return null;
  const g = G[gi];
  const p = spring({ frame: f - Math.round((g[0].s - 0.05) * fps), fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 230, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 16px",
      transform: `translateY(${(1 - p) * 26}px)`, opacity: p }}>
      {g.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.15;
        const key = x.key.has(norm(w.t));
        const wp = spring({ frame: f - Math.round(w.s * fps), fps, config: { damping: 10, stiffness: 260 } });
        return (
          <span key={i} style={{
            fontFamily: FONT, fontWeight: 900, fontSize: 62, letterSpacing: -1.5, textTransform: "uppercase",
            color: active ? (key ? "#06140B" : "#fff") : t > w.e ? "#fff" : "rgba(255,255,255,.55)",
            background: active && key ? x.A : "transparent", borderRadius: 14, padding: "0 12px",
            transform: `scale(${active ? 1 + 0.12 * wp : 1})`, display: "inline-block",
            textShadow: active && key ? "none" : "0 4px 14px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.9)",
          }}>{w.t.replace(/[.,!:;?"]/g, "")}</span>
        );
      })}
    </div>
  );
};

const FinalCard: React.FC = () => {
  const x = useC();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const S = x.scenes;
  const sc = S.find((s) => t >= s.from && t < s.to) ?? S[S.length - 1];
  const si = S.indexOf(sc);
  const sf = Math.round(sc.from * fps);
  const punch = x.words.reduce((acc, w) => {
    if (!x.key.has(norm(w.t))) return acc;
    const d = f - Math.round(w.s * fps);
    return d >= 0 && d < 14 ? Math.max(acc, interpolate(d, [0, 3, 14], [0, 0.06, 0.03])) : acc;
  }, 0);
  const flash = interpolate(f - sf, [0, 2, 7], [0.85, 0.5, 0], clamp);
  const enter = spring({ frame: f - sf, fps, config: { damping: 20, stiffness: 140 } });
  const hideCaps = sc.overlay?.kind === "headline";
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {S.map((s, i) => {
        const from = Math.round(s.from * fps);
        const dur = Math.max(1, Math.round((s.to - s.from) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <AbsoluteFill style={{
              transform: `scale(${(i === 0 ? 1.08 : interpolate(enter, [0, 1], [1.35, 1.08])) + interpolate(f - from, [0, dur], [0, 0.07]) + punch}) rotate(${i % 2 ? 0.6 : -0.6}deg)`,
              filter: `contrast(1.12) saturate(1.35) brightness(1.04) blur(${interpolate(f - from, [0, 5], [i ? 6 : 0, 0], clamp)}px)`,
            }}>
              <Clip s={s} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,30,60,.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${20 + 60 * ((t * 0.07) % 1)}% 10%, rgba(255,170,80,.18), rgba(0,0,0,0) 45%)`, mixBlendMode: "screen" }} />
      {sc.overlay && t < x.end && (() => {
        const o = sc.overlay;
        const dur = sc.to - sc.from;
        const at = sc.from + (o.kind === "headline" ? 0.05 : 0.45);
        if (o.kind === "headline") return <Headline o={o} at={at} />;
        if (o.kind === "card") return <Card o={o} at={at} />;
        if (o.kind === "compare") return <Compare o={o} at={at} dur={dur} />;
        return <Stack o={o} at={at} dur={dur} />;
      })()}
      <Captions t={t} hide={hideCaps} />
      <div style={{ position: "absolute", bottom: 60, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 300, fontSize: 38, letterSpacing: 6, color: "rgba(255,255,255,.4)" }}>{x.brand}</div>
      <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${Math.min(1, t / x.voiceDuration) * 100}%`, background: `linear-gradient(90deg, ${x.A}, ${x.B})` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: f - sf < 8 && si > 0 ? flash : 0 }} />
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const x = useC();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (d: number) => spring({ frame: f - d, fps, config: { damping: 14, stiffness: 150 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
      <div style={{ fontSize: 44, fontWeight: 600, opacity: p(0) * 0.8, letterSpacing: 4 }}>WANT EDITS LIKE THIS?</div>
      <div style={{ fontSize: 132, fontWeight: 900, fontStyle: "italic", letterSpacing: -4, lineHeight: 1, marginTop: 24, transform: `scale(${0.6 + p(6) * 0.4})`, opacity: p(6) }}>
        RAW <span style={{ color: x.A }}>→</span> <span style={{ color: x.A }}>VIRAL</span>
      </div>
      <div style={{ marginTop: 70, opacity: p(14), transform: `translateY(${(1 - p(14)) * 40}px)`, background: x.A, color: "#04140A", borderRadius: 999, padding: "26px 54px", fontSize: 50, fontWeight: 900 }}>
        Comment "EDIT" for a free sample
      </div>
      <div style={{ marginTop: 34, fontSize: 40, opacity: p(20) * 0.8, fontWeight: 600 }}>{x.handle}</div>
    </AbsoluteFill>
  );
};

export const ShowcaseAuto: React.FC<ShowProps> = (props) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ctx = useMemo<Ctx>(() => {
    const acc = ACCENTS[((props.accent % ACCENTS.length) + ACCENTS.length) % ACCENTS.length];
    const groups: SWord[][] = [];
    let cur: SWord[] = [];
    props.words.forEach((w, i) => {
      cur.push(w);
      const next = props.words[i + 1];
      const endSent = /[.!?:,;]$/.test(w.t) || (next && next.s - w.e > 0.35);
      if (cur.length >= 3 || endSent || !next) { groups.push(cur); cur = []; }
    });
    return { ...props, A: acc.a, B: acc.b, key: new Set(props.keywords.map(norm)), groups, end: props.voiceDuration + 0.5 };
  }, [props]);
  const outroAt = Math.round(ctx.end * fps);
  const intro = (d: number) => spring({ frame: f - d, fps, config: { damping: 18, stiffness: 120 } });
  const out = interpolate(f, [outroAt - 4, outroAt + 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <C.Provider value={ctx}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #142440 0%, #0A1222 45%, #05080F 100%)" }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 85% 20%, ${ctx.A}1A, transparent 40%), radial-gradient(circle at 10% 85%, rgba(80,120,255,.12), transparent 45%)` }} />
        <div style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.15})`, position: "absolute", inset: 0 }}>
          <Pill text={`EDITED BY ${props.brand}`} x={46} y={330} dark delay={0} size={32} />
          <Pill text="RAW" x={RAW.x + 108} y={RAW.y - 70} delay={6} />
          <Pill text="FINAL" x={FIN.x + 60} y={FIN.y - 72} delay={12} size={34} />
          <div style={{ position: "absolute", left: RAW.x, top: RAW.y, width: RAW.w, height: RAW.h, borderRadius: 22, overflow: "hidden",
            transform: `translateX(${(1 - intro(4)) * -400}px)`, opacity: 0.92, boxShadow: "0 20px 50px rgba(0,0,0,.6)", border: "1.5px solid rgba(255,255,255,.15)" }}>
            <RawCard />
          </div>
          <div style={{ position: "absolute", left: FIN.x, top: FIN.y, width: FIN.w, height: FIN.h, borderRadius: 34, overflow: "hidden",
            transform: `translateX(${(1 - intro(10)) * 700}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.7), 0 0 0 2px rgba(255,255,255,.18)" }}>
            <FinalCard />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1765, textAlign: "center", fontFamily: FONT, fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,.7)", opacity: intro(30) }}>
            Captions · Color grade · Motion graphics · Sound
          </div>
        </div>
        <Sequence from={outroAt}><Outro /></Sequence>
        <Audio src={staticFile(props.voice)} />
        {props.bgm ? <Audio src={staticFile(props.bgm)} volume={(fr) => interpolate(fr, [0, 15, durationInFrames - 30, durationInFrames], [0, 0.09, 0.09, 0], clamp)} /> : null}
      </AbsoluteFill>
    </C.Provider>
  );
};
