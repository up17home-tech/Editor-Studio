import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import words from "../../public/showcase/words.json";

// "RAW vs FINAL" editing showcase: small untouched clip on the left, fully edited version on the right.
export const SHOWCASE_FPS = 30;
const VO = 23.9;
const OUTRO = 3.4;
export const SHOWCASE_FRAMES = Math.ceil((VO + 0.5 + OUTRO) * SHOWCASE_FPS);

const FONT = "Inter, sans-serif";
const GREEN = "#22E57A";
const YELLOW = "#E9FF5C";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type W = { t: string; s: number; e: number };
const WORDS = words as W[];

type Overlay =
  | { kind: "headline"; lines: { t: string; c: string }[]; at: number }
  | { kind: "rera"; at: number }
  | { kind: "compare"; at: number }
  | { kind: "cost"; at: number[] };
type Scene = { clip: string; from: number; to: number; start: number; overlay?: Overlay };

const SCENES: Scene[] = [
  { clip: "c_92009.mp4", from: 0, to: 2.1, start: 1, overlay: { kind: "headline", at: 0.1, lines: [{ t: "BUYERS", c: GREEN }, { t: "BEWARE!", c: "#fff" }] } },
  { clip: "c_185341.mp4", from: 2.1, to: 5.95, start: 0.5, overlay: { kind: "headline", at: 4.45, lines: [{ t: "CHECK", c: "#fff" }, { t: "3 THINGS", c: YELLOW }] } },
  { clip: "c_143861.mp4", from: 5.95, to: 8.7, start: 0, overlay: { kind: "rera", at: 6.8 } },
  { clip: "c_211152.mp4", from: 8.7, to: 13.05, start: 1, overlay: { kind: "compare", at: 9.5 } },
  { clip: "c_29886.mp4", from: 13.05, to: 17.9, start: 3, overlay: { kind: "cost", at: [13.85, 15.45, 16.3, 16.9] } },
  { clip: "c_125777.mp4", from: 17.9, to: 20.9, start: 0.5, overlay: { kind: "headline", at: 19.4, lines: [{ t: "ASK", c: "#fff" }, { t: "FIRST", c: GREEN }] } },
  { clip: "c_92009.mp4", from: 20.9, to: VO + 0.5, start: 5, overlay: { kind: "headline", at: 21.0, lines: [{ t: "SAVE", c: YELLOW }, { t: "THIS", c: "#fff" }] } },
];
const KEY = new Set(["beware", "three", "rera", "carpet", "super", "built-up", "total", "gst", "stamp", "duty", "smart", "first", "save"]);

// ---------------- layout ----------------
const RAW = { x: 46, y: 760, w: 330, h: 587 };
const FIN = { x: 336, y: 470, w: 700, h: 1244 };

const Pill: React.FC<{ text: string; x: number; y: number; dark?: boolean; delay: number; size?: number }> = ({ text, x, y, dark, delay, size = 30 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 15, stiffness: 160 } });
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translateY(${(1 - p) * 30}px) scale(${0.8 + p * 0.2})`, opacity: p,
        padding: dark ? "14px 26px" : "8px 28px", borderRadius: dark ? 14 : 999, fontFamily: FONT, fontWeight: dark ? 800 : 600,
        fontSize: size, letterSpacing: dark ? 1 : 0.5, color: "#fff",
        background: dark ? "linear-gradient(180deg,#1A2B4A,#0F1A2E)" : "linear-gradient(180deg,#1b1f27,#0c0e12)",
        border: dark ? "1.5px solid rgba(120,160,255,.25)" : "2px solid rgba(255,255,255,.75)",
        boxShadow: dark ? "0 10px 30px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.12)" : "0 0 0 3px rgba(0,0,0,.6), 0 8px 24px rgba(0,0,0,.6)",
      }}
    >
      {text}
    </div>
  );
};

const sceneAt = (t: number) => SCENES.find((s) => t >= s.from && t < s.to) ?? SCENES[SCENES.length - 1];

// ---------------- RAW card ----------------
const RawCard: React.FC = () => (
  <AbsoluteFill style={{ background: "#111" }}>
    {SCENES.map((s, i) => (
      <Sequence key={i} from={Math.round(s.from * SHOWCASE_FPS)} durationInFrames={Math.round((s.to - s.from) * SHOWCASE_FPS)}>
        <OffthreadVideo src={staticFile(`showcase/${s.clip}`)} startFrom={Math.round(s.start * SHOWCASE_FPS)} muted
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(.7) contrast(.88) brightness(.93)" }} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

// ---------------- FINAL card pieces ----------------
const Headline: React.FC<{ o: Extract<Overlay, { kind: "headline" }>; t: number }> = ({ o, t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = Math.round(o.at * fps);
  return (
    <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center" }}>
      {o.lines.map((l, i) => {
        const p = spring({ frame: f - at - i * 5, fps, config: { damping: 11, stiffness: 200 } });
        return (
          <div key={i} style={{
            fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 118, lineHeight: 0.98, letterSpacing: -3, color: l.c,
            transform: `scale(${interpolate(p, [0, 1], [2.2, 1])}) rotate(${(1 - p) * -6}deg)`, opacity: Math.min(1, p * 2),
            textShadow: `0 6px 0 rgba(0,0,0,.35), 0 0 40px ${l.c === "#fff" ? "rgba(0,0,0,.5)" : l.c + "88"}`,
            WebkitTextStroke: "2px rgba(0,0,0,.25)",
          }}>{l.t}</div>
        );
      })}
      {t > o.at && (
        <div style={{ margin: "14px auto 0", height: 10, borderRadius: 9, background: o.lines[o.lines.length - 1].c, boxShadow: `0 0 24px ${o.lines[o.lines.length - 1].c}`,
          width: interpolate(f, [at + 8, at + 20], [0, 360], { ...clamp, easing: Easing.out(Easing.cubic) }) }} />
      )}
    </div>
  );
};

const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{
    background: "rgba(14,18,28,.72)", backdropFilter: "blur(14px)", border: "1.5px solid rgba(255,255,255,.22)", borderRadius: 26,
    boxShadow: "0 20px 50px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.15)", fontFamily: FONT, color: "#fff", ...style,
  }}>{children}</div>
);

const useIn = (at: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - Math.round(at * fps), fps, config: { damping: 13, stiffness: 170 } });
};

const Rera: React.FC<{ at: number }> = ({ at }) => {
  const p = useIn(at);
  const c = useIn(at + 0.5);
  return (
    <div style={{ position: "absolute", top: 210, left: 60, right: 60, transform: `translateY(${(1 - p) * -60}px) scale(${0.7 + p * 0.3})`, opacity: p }}>
      <Glass style={{ padding: "28px 34px", display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 92, height: 92, borderRadius: 24, background: GREEN, display: "grid", placeItems: "center", fontSize: 58, fontWeight: 900, color: "#04140A", transform: `scale(${c})` }}>✓</div>
        <div>
          <div style={{ fontSize: 26, opacity: 0.75, fontWeight: 600, letterSpacing: 2 }}>STEP 1</div>
          <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: -1 }}>RERA No.</div>
          <div style={{ fontSize: 28, color: GREEN, fontWeight: 700 }}>Verified project</div>
        </div>
      </Glass>
    </div>
  );
};

const Compare: React.FC<{ at: number }> = ({ at }) => {
  const a = useIn(at);
  const b = useIn(at + 1.6);
  const row = (p: number, ok: boolean, label: string, sub: string) => (
    <div style={{ transform: `translateX(${(1 - p) * (ok ? -500 : 500)}px)`, opacity: p, marginBottom: 22 }}>
      <Glass style={{ padding: "24px 30px", display: "flex", alignItems: "center", gap: 22, borderColor: ok ? GREEN : "#FF5A6B" }}>
        <div style={{ width: 70, height: 70, borderRadius: 18, background: ok ? GREEN : "#FF5A6B", display: "grid", placeItems: "center", fontSize: 44, fontWeight: 900, color: "#0b0b0b" }}>{ok ? "✓" : "✕"}</div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: -1, textDecoration: ok ? "none" : "line-through", textDecorationColor: "#FF5A6B" }}>{label}</div>
          <div style={{ fontSize: 24, opacity: 0.75, fontWeight: 600 }}>{sub}</div>
        </div>
      </Glass>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 190, left: 50, right: 50 }}>
      <div style={{ fontSize: 26, color: "#fff", opacity: a * 0.8, fontFamily: FONT, fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>STEP 2</div>
      {row(a, true, "Carpet area", "the space you actually use")}
      {row(b, false, "Super built-up", "includes walls & common areas")}
    </div>
  );
};

const Cost: React.FC<{ at: number[] }> = ({ at }) => {
  const items = [
    { t: "Base price", c: "#fff" },
    { t: "+ GST", c: "#fff" },
    { t: "+ Stamp duty", c: "#fff" },
    { t: "= TOTAL COST", c: YELLOW },
  ];
  return (
    <div style={{ position: "absolute", top: 180, left: 70, right: 70 }}>
      <Glass style={{ padding: "26px 34px" }}>
        <div style={{ fontSize: 26, opacity: 0.75, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>STEP 3</div>
        {items.map((it, i) => <CostRow key={i} at={at[i]} {...it} last={i === items.length - 1} />)}
      </Glass>
    </div>
  );
};
const CostRow: React.FC<{ at: number; t: string; c: string; last: boolean }> = ({ at, t, c, last }) => {
  const p = useIn(at);
  return (
    <div style={{
      fontSize: last ? 56 : 44, fontWeight: last ? 900 : 800, color: c, letterSpacing: -1, opacity: p, transform: `translateX(${(1 - p) * 80}px)`,
      borderTop: last ? "2px dashed rgba(255,255,255,.35)" : "none", paddingTop: last ? 12 : 4, marginTop: last ? 10 : 0,
      textShadow: last ? `0 0 30px ${YELLOW}66` : "none",
    }}>{t}</div>
  );
};

// Captions: 3-word groups, active word highlighted.
const GROUPS: W[][] = (() => {
  const g: W[][] = [];
  let cur: W[] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const next = WORDS[i + 1];
    const endSent = /[.!?:,]$/.test(w.t) || (next && next.s - w.e > 0.35);
    if (cur.length >= 3 || endSent || !next) { g.push(cur); cur = []; }
  });
  return g;
})();

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gi = GROUPS.findIndex((g, i) => t >= g[0].s - 0.05 && t < (GROUPS[i + 1]?.[0].s ?? g[g.length - 1].e + 0.6) - 0.05);
  if (gi < 0) return null;
  if (SCENES.some((sc) => sc.overlay?.kind === "headline" && t >= sc.overlay.at - 0.1 && t < sc.to)) return null;
  const g = GROUPS[gi];
  const gStart = Math.round((g[0].s - 0.05) * fps);
  const p = spring({ frame: f - gStart, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 230, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 16px",
      transform: `translateY(${(1 - p) * 26}px)`, opacity: p }}>
      {g.map((w, i) => {
        const clean = w.t.toLowerCase().replace(/[^a-z-]/g, "");
        const active = t >= w.s && t < w.e + 0.15;
        const key = KEY.has(clean);
        const wp = spring({ frame: f - Math.round(w.s * fps), fps, config: { damping: 10, stiffness: 260 } });
        return (
          <span key={i} style={{
            fontFamily: FONT, fontWeight: 900, fontSize: 64, letterSpacing: -1.5, textTransform: "uppercase",
            color: active ? (key ? "#06140B" : "#fff") : t > w.e ? "#fff" : "rgba(255,255,255,.55)",
            background: active && key ? GREEN : "transparent", borderRadius: 14, padding: "0 12px",
            transform: `scale(${active ? 1 + 0.12 * wp : 1})`, display: "inline-block",
            textShadow: active && key ? "none" : "0 4px 14px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.9)",
          }}>{w.t.replace(/[.,!:]/g, "")}</span>
        );
      })}
    </div>
  );
};

const FinalCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const sc = sceneAt(t);
  const sf = Math.round(sc.from * fps);
  // punch-in on emphasised words
  const punch = WORDS.reduce((acc, w) => {
    if (!KEY.has(w.t.toLowerCase().replace(/[^a-z-]/g, ""))) return acc;
    const d = f - Math.round(w.s * fps);
    return d >= 0 && d < 14 ? Math.max(acc, interpolate(d, [0, 3, 14], [0, 0.06, 0.03])) : acc;
  }, 0);
  const flash = interpolate(f - sf, [0, 2, 7], [0.85, 0.5, 0], clamp);
  const enter = spring({ frame: f - sf, fps, config: { damping: 20, stiffness: 140 } });
  const prog = Math.min(1, t / VO);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {SCENES.map((s, i) => {
        const from = Math.round(s.from * fps);
        const dur = Math.round((s.to - s.from) * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <AbsoluteFill style={{
              transform: `scale(${(i === 0 ? 1.08 : interpolate(enter, [0, 1], [1.35, 1.08])) + interpolate(f - from, [0, dur], [0, 0.07]) + punch}) rotate(${i % 2 ? 0.6 : -0.6}deg)`,
              filter: `contrast(1.12) saturate(1.35) brightness(1.04) blur(${interpolate(f - from, [0, 5], [i ? 6 : 0, 0], clamp)}px)`,
            }}>
              <OffthreadVideo src={staticFile(`showcase/${s.clip}`)} startFrom={Math.round(s.start * fps)} muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {/* grade + vignette + light leak */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,30,60,.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${20 + 60 * ((t * 0.07) % 1)}% 10%, rgba(255,170,80,.18), rgba(0,0,0,0) 45%)`, mixBlendMode: "screen" }} />
      {/* overlays */}
      {SCENES.map((s, i) => s.overlay && t >= s.from && t < s.to ? (
        <React.Fragment key={i}>
          {s.overlay.kind === "headline" && <Headline o={s.overlay} t={t} />}
          {s.overlay.kind === "rera" && <Rera at={s.overlay.at} />}
          {s.overlay.kind === "compare" && <Compare at={s.overlay.at} />}
          {s.overlay.kind === "cost" && <Cost at={s.overlay.at} />}
        </React.Fragment>
      ) : null)}
      <Captions t={t} />
      <div style={{ position: "absolute", bottom: 60, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 300, fontSize: 40, letterSpacing: 6, color: "rgba(255,255,255,.4)" }}>LEADPILOT</div>
      <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${prog * 100}%`, background: `linear-gradient(90deg, ${GREEN}, ${YELLOW})` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: f - sf < 8 && sc !== SCENES[0] ? flash : 0 }} />
    </AbsoluteFill>
  );
};

// ---------------- outro ----------------
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (d: number) => spring({ frame: f - d, fps, config: { damping: 14, stiffness: 150 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
      <div style={{ fontSize: 44, fontWeight: 600, opacity: p(0) * 0.8, letterSpacing: 4 }}>WANT EDITS LIKE THIS?</div>
      <div style={{ fontSize: 132, fontWeight: 900, fontStyle: "italic", letterSpacing: -4, lineHeight: 1, marginTop: 24, transform: `scale(${0.6 + p(6) * 0.4})`, opacity: p(6) }}>
        RAW <span style={{ color: GREEN }}>→</span> <span style={{ color: GREEN }}>VIRAL</span>
      </div>
      <div style={{ marginTop: 70, opacity: p(14), transform: `translateY(${(1 - p(14)) * 40}px)`, background: GREEN, color: "#04140A", borderRadius: 999, padding: "26px 54px", fontSize: 50, fontWeight: 900 }}>
        WhatsApp +91 84306 53187
      </div>
      <div style={{ marginTop: 34, fontSize: 38, opacity: p(20) * 0.75, fontWeight: 500 }}>leadpilotaiagency.in</div>
    </AbsoluteFill>
  );
};

// ---------------- main ----------------
export const ShowcaseReel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outroAt = Math.round((VO + 0.5) * fps);
  const intro = (d: number) => spring({ frame: f - d, fps, config: { damping: 18, stiffness: 120 } });
  const out = interpolate(f, [outroAt - 4, outroAt + 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const rawP = intro(4);
  const finP = intro(10);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #142440 0%, #0A1222 45%, #05080F 100%)" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 85% 20%, rgba(34,229,122,.10), transparent 40%), radial-gradient(circle at 10% 85%, rgba(80,120,255,.12), transparent 45%)" }} />
      <div style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.15})`, position: "absolute", inset: 0 }}>
        <Pill text="EDITED BY LEADPILOT" x={46} y={330} dark delay={0} size={32} />
        <Pill text="RAW" x={RAW.x + 108} y={RAW.y - 70} delay={6} />
        <Pill text="FINAL" x={FIN.x + 60} y={FIN.y - 72} delay={12} size={34} />
        <div style={{ position: "absolute", left: RAW.x, top: RAW.y, width: RAW.w, height: RAW.h, borderRadius: 22, overflow: "hidden",
          transform: `translateX(${(1 - rawP) * -400}px)`, opacity: 0.92, boxShadow: "0 20px 50px rgba(0,0,0,.6)", border: "1.5px solid rgba(255,255,255,.15)" }}>
          <RawCard />
        </div>
        <div style={{ position: "absolute", left: FIN.x, top: FIN.y, width: FIN.w, height: FIN.h, borderRadius: 34, overflow: "hidden",
          transform: `translateX(${(1 - finP) * 700}px)`, boxShadow: "0 30px 80px rgba(0,0,0,.7), 0 0 0 2px rgba(255,255,255,.18)" }}>
          <FinalCard />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1765, textAlign: "center", fontFamily: FONT, fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,.7)", opacity: intro(30) }}>
          Captions · Color grade · Motion graphics · Sound
        </div>
      </div>
      <Sequence from={outroAt}><Outro /></Sequence>
      <Audio src={staticFile("showcase/vo.mp3")} />
      <Audio src={staticFile("daily/bgm/output005.mp3")} volume={(fr) => interpolate(fr, [0, 15, SHOWCASE_FRAMES - 30, SHOWCASE_FRAMES], [0, 0.09, 0.09, 0], clamp)} />
    </AbsoluteFill>
  );
};
