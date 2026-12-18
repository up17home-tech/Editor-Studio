import React from "react";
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

// Daily LeadPilot reel. Everything (topic content, footage, voice, word timings) comes in as props,
// so every post gets fresh visuals. Built by scripts/reel_server/server.mjs.

export type Word = { t: string; s: number; e: number };
export type Scene =
  | { kind: "headline"; text: string }
  | { kind: "workflow"; title?: string; steps: string[] }
  | { kind: "chat"; title?: string; messages: { from: "customer" | "ai"; text: string }[] }
  | { kind: "checklist"; title: string; items: string[] }
  | { kind: "compare"; before: string; after: string }
  | { kind: "dashboard"; title: string; rows: { name: string; status: string }[] }
  | { kind: "calendar"; title: string; slots: string[] }
  | { kind: "notification"; items: string[] };
export type TimedScene = Scene & { from: number; dur: number; clip?: string | null };
export type DailyProps = {
  voice: string;
  bgm?: string | null;
  voiceDuration: number;
  words: Word[];
  scenes: TimedScene[];
  keywords: string[];
  theme: number;
  title: string;
  whatsapp: string | null;
  website: string;
  outroCta?: string | null;
};

const FPS = 30;
const OUTRO = 3.2;
const FONT = "Inter, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const THEMES = [
  { a: "#10B981", b: "#6EE7B7", c: "#38BDF8" },
  { a: "#FB4F6C", b: "#FDA4AF", c: "#FBBF24" },
  { a: "#8B5CF6", b: "#C4B5FD", c: "#FB923C" },
  { a: "#0EA5E9", b: "#7DD3FC", c: "#34D399" },
  { a: "#F59E0B", b: "#FDE68A", c: "#F472B6" },
];
export type Theme = (typeof THEMES)[number];

export const dailyDefaults: DailyProps = {
  voice: "voiceover.mp3",
  bgm: null,
  voiceDuration: 8,
  words: "Missed leads cost you sales every single day".split(" ").map((t, i) => ({ t, s: i * 0.45, e: i * 0.45 + 0.4 })),
  scenes: [
    { kind: "headline", text: "Missed leads cost you sales", from: 0, dur: 2.5 },
    { kind: "workflow", steps: ["New enquiry", "AI replies", "CRM updated", "Visit booked"], from: 2.5, dur: 3 },
    { kind: "chat", messages: [{ from: "customer", text: "Is the 3BHK available?" }, { from: "ai", text: "Yes! Want to book a site visit?" }], from: 5.5, dur: 2.5 },
  ],
  keywords: ["leads", "sales"],
  theme: 0,
  title: "Demo",
  whatsapp: "+91 84306 53187",
  website: "leadpilotaiagency.in",
};

export const calcDaily: CalculateMetadataFunction<DailyProps> = ({ props }) => ({
  durationInFrames: Math.ceil((props.voiceDuration + 0.4 + OUTRO) * FPS),
});

export const pop = (f: number, fps: number, at: number, stiff = 170) =>
  spring({ frame: f - at, fps, config: { damping: 14, stiffness: stiff } });

// ---------------- background footage ----------------
export const Footage: React.FC<{ clip?: string | null; idx: number; th: Theme; dur: number }> = ({ clip, idx, th, dur }) => {
  const f = useCurrentFrame();
  const p = f / Math.max(1, dur * FPS);
  const dir = idx % 2 === 0 ? 1 : -1;
  const sc = interpolate(p, [0, 1], [1.12, 1.24]);
  const tx = interpolate(p, [0, 1], [-20 * dir, 20 * dir]);
  return (
    <AbsoluteFill style={{ background: "#05070C", overflow: "hidden" }}>
      {clip ? (
        <AbsoluteFill style={{ transform: `scale(${sc}) translateX(${tx}px)` }}>
          <OffthreadVideo src={staticFile(clip)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(1.15) contrast(1.08) brightness(.62)" }} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${f * 0.8}px` }} />
      )}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,6,12,.55) 0%, rgba(4,6,12,.15) 30%, rgba(4,6,12,.35) 60%, rgba(4,6,12,.92) 100%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(900px 800px at ${idx % 2 ? 20 : 80}% 25%, ${th.a}33, transparent 70%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(0,0,0,.85)" }} />
    </AbsoluteFill>
  );
};

// ---------------- glass card ----------------
const Glass: React.FC<{ th: Theme; style?: React.CSSProperties; children: React.ReactNode }> = ({ th, style, children }) => (
  <div style={{ background: "rgba(12,16,26,.72)", border: `2px solid ${th.a}55`, borderRadius: 34, boxShadow: `0 30px 80px rgba(0,0,0,.55), 0 0 60px ${th.a}22`, backdropFilter: "blur(18px)", ...style }}>{children}</div>
);

const Title: React.FC<{ th: Theme; text?: string; at?: number }> = ({ th, text, at = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!text) return null;
  const s = pop(f, fps, at);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: `${th.a}26`, border: `2px solid ${th.a}`, color: "#fff", padding: "12px 26px", borderRadius: 99, fontSize: 32, fontWeight: 800, fontFamily: FONT, opacity: s, transform: `translateY(${(1 - s) * 20}px)`, marginBottom: 28 }}>
      <span style={{ width: 14, height: 14, borderRadius: 9, background: th.b, boxShadow: `0 0 14px ${th.b}` }} />
      {text}
    </div>
  );
};

// spread items across the scene so they keep appearing while the voice talks
const spread = (n: number, dur: number, i: number, lead = 8) => lead + Math.round((i * Math.max(18, dur * FPS * 0.62)) / Math.max(1, n));

// ---------------- scene graphics ----------------
const Headline: React.FC<{ th: Theme; text: string; keywords: string[] }> = ({ th, text, keywords }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  const kw = new Set(keywords.map((k) => k.toLowerCase()));
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 470, display: "flex", flexWrap: "wrap", gap: "6px 22px", justifyContent: "center" }}>
      {words.map((w, i) => {
        const s = pop(f, fps, 3 + i * 4, 210);
        const hot = kw.has(w.toLowerCase().replace(/[^a-z0-9]/g, "")) || i === words.length - 1;
        return (
          <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: words.length > 7 ? 104 : 124, lineHeight: 1.04, letterSpacing: -3, textTransform: "uppercase", color: hot ? th.b : "#fff", textShadow: hot ? `0 0 40px ${th.a}AA, 0 6px 0 rgba(0,0,0,.35)` : "0 6px 30px rgba(0,0,0,.6)", opacity: s, transform: `translateY(${(1 - s) * 60}px) scale(${0.7 + 0.3 * s})`, filter: `blur(${(1 - s) * 10}px)` }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Workflow: React.FC<{ th: Theme; steps: string[]; title?: string; dur: number }> = ({ th, steps, title, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.min(5, steps.length);
  const gap = 150;
  const icons = ["⚡", "✦", "▤", "✉", "✓"];
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 210 }}>
      <Title th={th} text={title || "How it works"} />
      <div style={{ position: "relative" }}>
        {steps.slice(0, n).map((st, i) => {
          const at = spread(n, dur, i);
          const s = pop(f, fps, at);
          const done = f > at + 14;
          const col = [th.a, th.c, th.b][i % 3];
          const line = interpolate(f, [at + 6, at + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <div key={i} style={{ position: "absolute", top: i * gap, left: 0, right: 0 }}>
              {i < n - 1 && (
                <div style={{ position: "absolute", left: 56, top: 112, width: 6, height: (gap - 112) * line + 2, background: col, boxShadow: `0 0 14px ${col}`, borderRadius: 3 }} />
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: s, transform: `translateX(${(1 - s) * -80}px)` }}>
                <div style={{ width: 118, height: 112, borderRadius: 28, background: `${col}22`, border: `3px solid ${col}`, boxShadow: done ? `0 0 40px ${col}99` : "none", color: col, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{icons[i % icons.length]}</div>
                <Glass th={th} style={{ flex: 1, padding: "26px 30px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ color: "#fff", fontSize: 40, fontWeight: 800, fontFamily: FONT }}>{st}</span>
                  {done && <span style={{ width: 46, height: 46, borderRadius: 99, background: col, color: "#06110C", fontWeight: 900, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, fps, at + 14)})` }}>✓</span>}
                </Glass>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Chat: React.FC<{ th: Theme; messages: { from: string; text: string }[]; title?: string; dur: number }> = ({ th, messages, title, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const msgs = messages.slice(0, 4);
  const appear = pop(f, fps, 0, 120);
  const nextIdx = msgs.findIndex((_, i) => f < spread(msgs.length, dur, i));
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top: 170, opacity: appear, transform: `translateY(${(1 - appear) * 120}px) rotate(${(1 - appear) * -4}deg)` }}>
      <div style={{ borderRadius: 64, background: "#0B0F17", border: "3px solid rgba(255,255,255,.14)", padding: 22, boxShadow: `0 40px 120px rgba(0,0,0,.7), 0 0 80px ${th.a}33` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 18px 22px", borderBottom: "1px solid rgba(255,255,255,.1)" }}>
          <div style={{ width: 70, height: 70, borderRadius: 99, background: `linear-gradient(135deg, ${th.a}, ${th.c})`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: 30 }}>LP</div>
          <div>
            <div style={{ color: "#fff", fontSize: 32, fontWeight: 800, fontFamily: FONT }}>{title || "LeadPilot AI Assistant"}</div>
            <div style={{ color: th.b, fontSize: 22, fontFamily: FONT }}>● online · replies instantly</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, padding: "26px 10px 18px", minHeight: 560 }}>
          {msgs.map((m, i) => {
            const at = spread(msgs.length, dur, i);
            if (f < at) return null;
            const s = pop(f, fps, at, 200);
            const me = m.from !== "ai";
            return (
              <div key={i} style={{ alignSelf: me ? "flex-start" : "flex-end", maxWidth: "82%", background: me ? "#1F2633" : `linear-gradient(135deg, ${th.a}, ${th.a}CC)`, color: "#fff", fontSize: 31, lineHeight: 1.3, fontFamily: FONT, fontWeight: 600, padding: "20px 26px", borderRadius: me ? "28px 28px 28px 8px" : "28px 28px 8px 28px", opacity: s, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: me ? "left bottom" : "right bottom" }}>
                {m.text}
              </div>
            );
          })}
          {nextIdx > 0 && msgs[nextIdx]?.from === "ai" && (
            <div style={{ alignSelf: "flex-end", background: "#1F2633", borderRadius: 24, padding: "18px 24px", display: "flex", gap: 8 }}>
              {[0, 1, 2].map((d) => <div key={d} style={{ width: 13, height: 13, borderRadius: 9, background: "#9AA4B2", opacity: 0.3 + 0.7 * Math.abs(Math.sin((f + d * 6) / 6)) }} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Checklist: React.FC<{ th: Theme; title: string; items: string[]; dur: number }> = ({ th, title, items, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const it = items.slice(0, 5);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 230 }}>
      <Title th={th} text={title} />
      <Glass th={th} style={{ padding: "18px 34px" }}>
        {it.map((x, i) => {
          const at = spread(it.length, dur, i, 10);
          const s = pop(f, fps, at);
          const tick = pop(f, fps, at + 10, 220);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, padding: "26px 0", borderBottom: i < it.length - 1 ? "1px solid rgba(255,255,255,.08)" : "none", opacity: s, transform: `translateX(${(1 - s) * 60}px)` }}>
              <div style={{ width: 62, height: 62, borderRadius: 18, border: `3px solid ${th.a}`, background: tick > 0.5 ? th.a : "transparent", color: "#04110C", fontSize: 36, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", transform: `scale(${0.8 + 0.2 * tick})`, boxShadow: tick > 0.5 ? `0 0 26px ${th.a}` : "none" }}>{tick > 0.5 ? "✓" : ""}</div>
              <span style={{ color: "#F3F4F6", fontSize: 40, fontWeight: 700, fontFamily: FONT, lineHeight: 1.2 }}>{x}</span>
            </div>
          );
        })}
      </Glass>
    </div>
  );
};

const Compare: React.FC<{ th: Theme; before: string; after: string; dur: number }> = ({ th, before, after, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, fps, 4);
  const b = pop(f, fps, Math.round(dur * FPS * 0.4));
  const card = (label: string, text: string, col: string, s: number, mark: string) => (
    <Glass th={th} style={{ padding: "34px 36px", borderColor: `${col}AA`, opacity: s, transform: `translateY(${(1 - s) * 80}px) scale(${0.9 + 0.1 * s})`, boxShadow: `0 0 60px ${col}33` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, color: col, fontSize: 30, fontWeight: 900, letterSpacing: 3, fontFamily: FONT }}>
        <span style={{ width: 50, height: 50, borderRadius: 99, background: `${col}33`, display: "flex", alignItems: "center", justifyContent: "center" }}>{mark}</span>
        {label}
      </div>
      <div style={{ color: "#fff", fontSize: 44, fontWeight: 800, marginTop: 18, lineHeight: 1.2, fontFamily: FONT }}>{text}</div>
    </Glass>
  );
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 250, display: "flex", flexDirection: "column", gap: 40 }}>
      <div style={{ opacity: interpolate(b, [0, 1], [1, 0.55]), filter: `grayscale(${b})` }}>{card("BEFORE", before, "#F87171", a, "✕")}</div>
      {card("WITH AUTOMATION", after, th.a, b, "✓")}
    </div>
  );
};

const Dashboard: React.FC<{ th: Theme; title: string; rows: { name: string; status: string }[]; dur: number }> = ({ th, title, rows, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = rows.slice(0, 5);
  const cols = [th.a, th.c, th.b, "#F472B6", "#FBBF24"];
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 220 }}>
      <Glass th={th} style={{ padding: "30px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <span style={{ color: "#fff", fontSize: 38, fontWeight: 900, fontFamily: FONT }}>{title}</span>
          <span style={{ color: th.b, fontSize: 22, fontWeight: 700, fontFamily: FONT, border: `2px solid ${th.a}88`, borderRadius: 99, padding: "6px 16px", opacity: 0.6 + 0.4 * Math.abs(Math.sin(f / 10)) }}>● LIVE · example</span>
        </div>
        {r.map((row, i) => {
          const at = spread(r.length, dur, i, 6);
          const s = pop(f, fps, at);
          const col = cols[i % cols.length];
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 6px", borderTop: "1px solid rgba(255,255,255,.08)", opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 58, height: 58, borderRadius: 99, background: `${col}33`, color: col, fontWeight: 900, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>{row.name.slice(0, 1).toUpperCase()}</div>
                <span style={{ color: "#E5E7EB", fontSize: 34, fontWeight: 700, fontFamily: FONT }}>{row.name}</span>
              </div>
              <span style={{ background: `${col}26`, color: col, border: `2px solid ${col}`, borderRadius: 99, padding: "8px 20px", fontSize: 25, fontWeight: 800, fontFamily: FONT, whiteSpace: "nowrap", transform: `scale(${pop(f, fps, at + 8)})` }}>{row.status}</span>
            </div>
          );
        })}
      </Glass>
    </div>
  );
};

const Calendar: React.FC<{ th: Theme; title: string; slots: string[]; dur: number }> = ({ th, title, slots, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const sl = slots.slice(0, 4);
  const cells = [7, 2, 16, 11];
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 220 }}>
      <Title th={th} text={title} />
      <Glass th={th} style={{ padding: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
          {days.map((d) => <div key={d} style={{ color: "#9AA4B2", fontSize: 22, fontWeight: 800, textAlign: "center", fontFamily: FONT }}>{d}</div>)}
          {Array.from({ length: 18 }).map((_, i) => {
            const k = cells.indexOf(i);
            const on = k >= 0 && k < sl.length && f > spread(sl.length, dur, k);
            const s = on ? pop(f, fps, spread(sl.length, dur, k)) : 0;
            return <div key={i} style={{ height: 96, borderRadius: 16, background: on ? `${th.a}` : "rgba(255,255,255,.05)", transform: `scale(${on ? 0.8 + 0.2 * s : 1})`, boxShadow: on ? `0 0 30px ${th.a}AA` : "none", display: "flex", alignItems: "center", justifyContent: "center", color: "#04110C", fontSize: 34, fontWeight: 900 }}>{on ? "✓" : ""}</div>;
          })}
        </div>
        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
          {sl.map((x, k) => {
            const at = spread(sl.length, dur, k);
            const s = pop(f, fps, at + 4);
            return f > at ? (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 16, color: "#fff", fontSize: 32, fontWeight: 700, fontFamily: FONT, opacity: s, transform: `translateX(${(1 - s) * 50}px)` }}>
                <span style={{ color: th.b }}>📅</span>{x}
              </div>
            ) : null;
          })}
        </div>
      </Glass>
    </div>
  );
};

const Notifications: React.FC<{ th: Theme; items: string[]; dur: number }> = ({ th, items, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const it = items.slice(0, 4);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 250, display: "flex", flexDirection: "column", gap: 24 }}>
      {it.map((x, i) => {
        const at = spread(it.length, dur, i, 4);
        const s = pop(f, fps, at, 190);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, background: "rgba(245,246,250,.94)", borderRadius: 32, padding: "26px 30px", boxShadow: `0 24px 60px rgba(0,0,0,.45), 0 0 0 3px ${th.a}55`, opacity: s, transform: `translateY(${(1 - s) * -90}px) scale(${0.85 + 0.15 * s})` }}>
            <div style={{ width: 76, height: 76, borderRadius: 20, background: `linear-gradient(135deg, ${th.a}, ${th.c})`, color: "#fff", fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", fontFamily: FONT }}>LP</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: "#6B7280", fontSize: 22, fontWeight: 700, fontFamily: FONT }}>LEADPILOT AUTOMATION · now</div>
              <div style={{ color: "#0B0F17", fontSize: 34, fontWeight: 800, fontFamily: FONT, lineHeight: 1.2, marginTop: 4 }}>{x}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SceneGraphic: React.FC<{ sc: TimedScene; th: Theme; keywords: string[] }> = ({ sc, th, keywords }) => {
  switch (sc.kind) {
    case "headline": return <Headline th={th} text={sc.text} keywords={keywords} />;
    case "workflow": return <Workflow th={th} steps={sc.steps} title={sc.title} dur={sc.dur} />;
    case "chat": return <Chat th={th} messages={sc.messages} title={sc.title} dur={sc.dur} />;
    case "checklist": return <Checklist th={th} title={sc.title} items={sc.items} dur={sc.dur} />;
    case "compare": return <Compare th={th} before={sc.before} after={sc.after} dur={sc.dur} />;
    case "dashboard": return <Dashboard th={th} title={sc.title} rows={sc.rows} dur={sc.dur} />;
    case "calendar": return <Calendar th={th} title={sc.title} slots={sc.slots} dur={sc.dur} />;
    case "notification": return <Notifications th={th} items={sc.items} dur={sc.dur} />;
    default: return null;
  }
};

// scene wrapper with an entry transition (zoom punch / whip / blur), alternating per scene
const SceneShell: React.FC<{ sc: TimedScene; i: number; th: Theme; keywords: string[] }> = ({ sc, i, th, keywords }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const mode = i === 0 ? 0 : i % 3;
  const style: React.CSSProperties =
    mode === 1 ? { transform: `translateX(${(1 - t) * 1080}px)`, filter: `blur(${(1 - t) * 24}px)` }
    : mode === 2 ? { transform: `scale(${1.35 - 0.35 * t})`, filter: `blur(${(1 - t) * 18}px)`, opacity: t }
    : { transform: `scale(${1.08 - 0.08 * t})`, opacity: Math.min(1, t * 1.5) };
  const flash = i > 0 ? interpolate(f, [0, 2, 7], [0.55, 0.35, 0], clamp) : 0;
  return (
    <AbsoluteFill style={style}>
      <Footage clip={sc.clip} idx={i} th={th} dur={sc.dur} />
      <SceneGraphic sc={sc} th={th} keywords={keywords} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// ---------------- captions: 1-3 word groups, active word highlighted ----------------
export type Group = { words: Word[]; s: number; e: number };
export const makeGroups = (words: Word[]): Group[] => {
  const out: Group[] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const pause = next ? next.s - w.e > 0.25 : true;
    const len = cur.map((x) => x.t).join(" ").length;
    if (cur.length >= 3 || pause || len > 16) {
      out.push({ words: cur, s: cur[0].s, e: next ? Math.min(next.s, w.e + 0.4) : w.e + 0.5 });
      cur = [];
    }
  });
  return out;
};

const Captions: React.FC<{ words: Word[]; th: Theme; keywords: string[]; hideUntil: number }> = ({ words, th, keywords, hideUntil }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const groups = React.useMemo(() => makeGroups(words), [words]);
  if (t < hideUntil) return null;
  const kw = new Set(keywords.map((k) => k.toLowerCase()));
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const s = spring({ frame: f - Math.round(g.s * fps), fps, config: { damping: 12, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1330, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 20px", transform: `scale(${0.75 + 0.25 * s}) translateY(${(1 - s) * 30}px)`, opacity: s }}>
      {g.words.map((w, i) => {
        const active = t >= w.s && t < (g.words[i + 1]?.s ?? g.e);
        const clean = w.t.toLowerCase().replace(/[^a-z0-9]/g, "");
        const hot = kw.has(clean);
        return (
          <span key={i} style={{ position: "relative", fontFamily: FONT, fontWeight: 900, fontSize: 92, letterSpacing: -2, textTransform: "uppercase", lineHeight: 1.1, color: hot ? th.b : "#fff", WebkitTextStroke: "3px rgba(0,0,0,.85)", paintOrder: "stroke fill", textShadow: "0 8px 24px rgba(0,0,0,.7)", padding: "4px 14px", borderRadius: 18, background: active ? th.a : "transparent", transform: `scale(${active ? 1.08 : 1}) rotate(${active ? -2 : 0}deg)`, boxShadow: active ? `0 0 40px ${th.a}99` : "none" }}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

// ---------------- chrome: brand chip, AI tag, progress ----------------
const Chrome: React.FC<{ th: Theme; total: number }> = ({ th, total }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, height: 8, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${th.a}, ${th.c})`, boxShadow: `0 0 16px ${th.a}` }} />
      <div style={{ position: "absolute", left: 50, top: 60, display: "flex", alignItems: "center", gap: 14, background: "rgba(8,10,16,.6)", border: "1.5px solid rgba(255,255,255,.18)", borderRadius: 99, padding: "10px 22px 10px 12px" }}>
        <div style={{ width: 44, height: 44, borderRadius: 99, background: `linear-gradient(135deg, ${th.a}, ${th.c})`, color: "#fff", fontWeight: 900, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>LP</div>
        <span style={{ color: "#fff", fontSize: 26, fontWeight: 800, fontFamily: FONT, letterSpacing: 1 }}>LEADPILOT AI</span>
      </div>
      <div style={{ position: "absolute", right: 50, top: 70, color: "rgba(255,255,255,.8)", fontSize: 20, fontWeight: 700, fontFamily: FONT, background: "rgba(8,10,16,.6)", borderRadius: 99, padding: "8px 18px", border: "1.5px solid rgba(255,255,255,.18)" }}>AI-generated</div>
    </>
  );
};

// ---------------- outro ----------------
export const Outro: React.FC<{ th: Theme; whatsapp: string | null; website: string; cta?: string | null }> = ({ th, whatsapp, website, cta }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, fps, 0);
  const b = pop(f, fps, 8);
  const c = pop(f, fps, 16);
  return (
    <AbsoluteFill style={{ background: "#05070C", alignItems: "center", justifyContent: "center", opacity: interpolate(f, [0, 6], [0, 1], clamp) }}>
      <AbsoluteFill style={{ background: `radial-gradient(800px 700px at 50% 45%, ${th.a}44, transparent 70%)` }} />
      <div style={{ width: 190, height: 190, borderRadius: 54, background: `linear-gradient(135deg, ${th.a}, ${th.c})`, color: "#fff", fontWeight: 900, fontSize: 84, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, transform: `scale(${a}) rotate(${(1 - a) * -20}deg)`, boxShadow: `0 0 90px ${th.a}88` }}>LP</div>
      <div style={{ marginTop: 50, color: "#fff", fontSize: 76, fontWeight: 900, fontFamily: FONT, letterSpacing: -2, textAlign: "center", lineHeight: 1.05, opacity: b, transform: `translateY(${(1 - b) * 40}px)` }}>LEADPILOT<br /><span style={{ color: th.b }}>AI AGENCY</span></div>
      {whatsapp ? (
        <div style={{ marginTop: 56, display: "flex", alignItems: "center", gap: 18, background: "#22C55E", color: "#04110C", fontSize: 44, fontWeight: 900, fontFamily: FONT, borderRadius: 99, padding: "24px 46px", opacity: c, transform: `scale(${0.8 + 0.2 * c})`, boxShadow: "0 0 60px #22C55E88" }}>💬 WhatsApp {whatsapp}</div>
      ) : (
        <div style={{ marginTop: 56, display: "flex", alignItems: "center", gap: 18, background: "#FF0033", color: "#fff", fontSize: 46, fontWeight: 900, fontFamily: FONT, borderRadius: 22, padding: "24px 50px", opacity: c, transform: `scale(${0.8 + 0.2 * c})`, boxShadow: "0 0 60px #FF003388" }}>▶ {cta || "SUBSCRIBE"}</div>
      )}
      <div style={{ marginTop: 30, color: "#CBD5E1", fontSize: 34, fontWeight: 700, fontFamily: FONT, opacity: c }}>{website}</div>
    </AbsoluteFill>
  );
};

export const DailyReel: React.FC<DailyProps> = (p) => {
  const { fps, durationInFrames } = useVideoConfig();
  const th = THEMES[Math.abs(p.theme) % THEMES.length];
  const voiceEnd = Math.ceil((p.voiceDuration + 0.4) * fps);
  const first = p.scenes[0];
  const hideUntil = first && first.kind === "headline" ? first.dur : 0;
  return (
    <AbsoluteFill style={{ background: "#05070C" }}>
      {p.scenes.map((sc, i) => {
        const from = Math.round(sc.from * fps);
        const next = p.scenes[i + 1];
        const to = next ? Math.round(next.from * fps) : voiceEnd;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
            <SceneShell sc={sc} i={i} th={th} keywords={p.keywords} />
          </Sequence>
        );
      })}
      <Sequence from={0} durationInFrames={voiceEnd}>
        <Captions words={p.words} th={th} keywords={p.keywords} hideUntil={hideUntil} />
        <Chrome th={th} total={voiceEnd} />
      </Sequence>
      <Sequence from={voiceEnd}>
        <Outro th={th} whatsapp={p.whatsapp} website={p.website} cta={p.outroCta} />
      </Sequence>
      <Audio src={staticFile(p.voice)} />
      {p.bgm && (
        <Audio src={staticFile(p.bgm)} volume={(f) => interpolate(f, [0, 15, durationInFrames - 30, durationInFrames], [0, 0.11, 0.11, 0], clamp)} />
      )}
    </AbsoluteFill>
  );
};
