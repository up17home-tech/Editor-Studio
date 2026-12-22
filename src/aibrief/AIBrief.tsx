// AI Brief: daily 16:9 motion-graphics AI news + automation-idea video (Synapse Explorer channel).
// Props: { brief } (voiced: every line has audio + dur). Layout = scene "kind" templates, items reveal while the host talks.
import React, { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill, Audio, CalculateMetadataFunction, Img, Sequence, continueRender, delayRender, interpolate,
  random, spring, staticFile, useCurrentFrame,
} from "remotion";
import { FUN, SFX } from "../editkit/sfx";
import { BriefShortFX } from "./ShortFX";
import { findLogo } from "./logos";
import { Pic, picsFor } from "./pics";
import { BScene, BTimed, Brief, FPS, MUSIC, OUTRO, SHORT_OUTRO, briefTimeline } from "./types";

const SANS = "ABInter, Inter, Arial, sans-serif";
/** true inside the 9:16 Short */
const VCtx = React.createContext(false);
const useV = () => React.useContext(VCtx);
const C = { bg: "#060a16", ink: "#f4f7ff", dim: "#9fb0d6", cyan: "#38e1ff", violet: "#8b5cf6", lime: "#a3ff5c", amber: "#ffc43d", red: "#ff5577", card: "rgba(18,26,52,.78)", line: "rgba(120,150,255,.22)" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useFonts = () => {
  const [h] = useState(() => delayRender("aibrief fonts"));
  useEffect(() => {
    Promise.all([["fonts/Inter-Black.otf", "900"], ["fonts/Inter-ExtraBold.otf", "800"], ["fonts/Inter-SemiBold.otf", "600"]].map(([f, w]) =>
      new FontFace("ABInter", `url(${staticFile(f)})`, { weight: w }).load().then((ff) => document.fonts.add(ff))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

/** 0→1 spring that starts at second `at` (local time t) */
const useIn = () => {
  const f = useCurrentFrame();
  return (at: number, damping = 18) => spring({ frame: f - Math.round(at * FPS), fps: FPS, config: { damping, mass: 0.7 } });
};

const Background: React.FC<{ t: number; accent: string }> = ({ t, accent }) => {
  const x1 = 30 + Math.sin(t / 9) * 18, y1 = 30 + Math.cos(t / 11) * 14, x2 = 72 + Math.cos(t / 13) * 16, y2 = 70 + Math.sin(t / 10) * 12;
  const grid = (t * 14) % 80;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(38% 45% at ${x1}% ${y1}%, ${accent}33, transparent 70%), radial-gradient(40% 50% at ${x2}% ${y2}%, ${C.violet}2e, transparent 70%)` }} />
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
        backgroundSize: "80px 80px", backgroundPosition: `0 ${grid}px`, opacity: 0.35,
        maskImage: "radial-gradient(75% 70% at 50% 50%, #000 40%, transparent 100%)", WebkitMaskImage: "radial-gradient(75% 70% at 50% 50%, #000 40%, transparent 100%)",
      }} />
      <svg width="100%" height="100%" style={{ position: "absolute" }}>
        {Array.from({ length: 36 }, (_, i) => { const sp = 10 + random(`s${i}`) * 26, y = 104 - ((random(`y${i}`) * 108 + (t * sp) / 10) % 108); return <circle key={i} cx={`${random(`x${i}`) * 100 + Math.sin(t * 0.5 + i) * 1.4}%`} cy={`${y}%`} r={1.5 + random(`r${i}`) * 4} fill={i % 3 ? C.cyan : accent} opacity={0.15 + random(`o${i}`) * 0.35} />; })}
      </svg>
      <AbsoluteFill style={{ background: `linear-gradient(${100 + Math.sin(t / 6) * 18}deg, transparent ${34 + Math.sin(t / 5) * 16}%, ${accent}14 ${50 + Math.sin(t / 5) * 16}%, transparent ${66 + Math.sin(t / 5) * 16}%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(90% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.65))" }} />
    </AbsoluteFill>
  );
};

const ACCENT: Record<BScene["kind"], string> = { intro: C.cyan, chapter: C.violet, headline: C.cyan, bullets: C.lime, stat: C.amber, flow: C.cyan, compare: C.violet, tool: C.lime, quote: C.amber, cta: C.cyan, demo: C.cyan, split: C.lime };

const Pill: React.FC<{ children: React.ReactNode; color?: string; s?: number }> = ({ children, color = C.cyan, s = 1 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 5, color, border: `2px solid ${color}66`, background: `${color}14`, padding: "10px 22px", borderRadius: 999, opacity: s, transform: `translateY(${(1 - s) * 20}px)` }}>
    <div style={{ width: 12, height: 12, borderRadius: 6, background: color, boxShadow: `0 0 14px ${color}` }} />{children}
  </div>
);

/** words fly in one after another */
const Words: React.FC<{ text: string; at: number; size: number; color?: string; weight?: number; maxWidth?: number; align?: "left" | "center"; per?: number }> = ({ text, at, size, color = C.ink, weight = 900, maxWidth = 1600, align = "left", per = 0.06 }) => {
  const inn = useIn(); const V = useV();
  if (V) { size = Math.round(Math.max(size * 1.05, 84)); maxWidth = Math.min(maxWidth, 940); }
  return (
    <div style={{ fontFamily: SANS, fontWeight: weight, fontSize: size, lineHeight: 1.08, color, maxWidth, textAlign: align, letterSpacing: -1 }}>
      {text.split(/\s+/).map((w, i) => {
        const s = inn(at + i * per, 16);
        return <span key={i} style={{ display: "inline-block", marginRight: size * 0.26, opacity: s, transform: `translateY(${(1 - s) * size * 0.45}px)`, filter: `blur(${(1 - s) * 6}px)` }}>{w}</span>;
      })}
    </div>
  );
};

/** when each item appears: spread over the first 80% of the talking time */
const revealTimes = (n: number, lines: { start: number; end: number }[], base: number) => {
  if (!lines.length || !n) return Array(n).fill(0.5);
  const s0 = lines[0].start - base, span = lines[lines.length - 1].end - lines[0].start;
  return Array.from({ length: n }, (_, k) => s0 + 0.5 + (k * span * 0.8) / n);
};

const GlassCard: React.FC<{ s: number; children: React.ReactNode; style?: React.CSSProperties; accent?: string; hot?: number }> = ({ s, children, style, accent = C.cyan, hot }) => (
  <div style={{ position: "relative", background: C.card, border: `${hot ? 3 : 1.5}px solid ${accent}${hot ? "ee" : "40"}`, borderRadius: 26, boxShadow: `0 20px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08)${hot ? `, 0 0 46px ${accent}77` : ""}`, opacity: s * (hot === 0 ? 0.6 : 1), transform: `translateX(${(1 - s) * 90}px) scale(${(0.94 + s * 0.06) * (hot ? 1.015 : 1)})`, ...style }}>
    {hot ? <div style={{ position: "absolute", inset: 0, borderRadius: 24, overflow: "hidden", pointerEvents: "none" }}><div style={{ position: "absolute", top: 0, bottom: 0, width: 110, left: `${-30 + s * 150}%`, transform: "skewX(-18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent)" }} /></div> : null}
    {children}
  </div>
);

const SceneView: React.FC<{ sc: BScene; t: number; lines: { start: number; end: number }[]; base: number; date?: string; number: number }> = ({ sc, t, lines, base, date, number }) => {
  const inn = useIn();
  const a = ACCENT[sc.kind] || C.cyan;
  const items = (sc.items || []).slice(0, 6);
  const rt = revealTimes(sc.kind === "compare" ? Math.max(sc.left?.items.length || 0, sc.right?.items.length || 0) * 2 : items.length, lines, base);
  const V = useV();
  const cur = rt.filter((x) => t >= x).length - 1; const hot = (k: number) => (k === cur ? 1 : k < cur && t < (rt[items.length - 1] ?? 0) + 2.2 ? 0 : undefined); // card being said glows, earlier ones dim
  const pad: React.CSSProperties = { position: "absolute", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", ...(V ? { left: 70, right: 70, top: 260, bottom: 460 } : { left: 130, right: 130, top: 120, bottom: 190 }) };

  if (sc.kind === "intro") {
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34, paddingBottom: V ? 260 : 80, paddingLeft: V ? 60 : 0, paddingRight: V ? 60 : 0 }}>
        <Orb t={t} size={V ? 900 : 760} style={{ position: "absolute", opacity: 0.5 }} />
        {V && findLogo(sc.heading || "", sc.sub || "") && <LogoTile text={`${sc.heading} ${sc.sub || ""}`} size={250} s={inn(0)} />}
        <Pill s={inn(0.1)} color={a}>{sc.kicker || `AI DAILY${date ? " · " + date : ""}`}</Pill>
        <Words text={sc.heading || ""} at={0.3} size={112} align="center" maxWidth={1550} />
        {sc.sub && <div style={{ opacity: inn(1.1), fontFamily: SANS, fontWeight: 600, fontSize: 42, color: C.dim, textAlign: "center", maxWidth: 1300 }}>{sc.sub}</div>}
      </AbsoluteFill>
    );
  }
  if (sc.kind === "chapter") {
    const s = inn(0.05), w = interpolate(t, [0.2, 1.1], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: V ? 70 : 170, paddingBottom: V ? 200 : 60 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, color: "transparent", WebkitTextStroke: `3px ${a}55`, position: "absolute", right: V ? 40 : 140, top: V ? 330 : 210, opacity: s }}>{String(number).padStart(2, "0")}</div>
        <div style={{ alignSelf: "flex-start" }}><Pill s={s} color={a}>{sc.kicker || "NEXT UP"}</Pill></div>
        <div style={{ height: 6, width: 520 * w, background: `linear-gradient(90deg, ${a}, transparent)`, margin: "34px 0", borderRadius: 3 }} />
        <Words text={sc.heading || ""} at={0.35} size={104} maxWidth={1300} />
        {sc.sub && <div style={{ opacity: inn(1), fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.dim, marginTop: 26, maxWidth: 1200 }}>{sc.sub}</div>}
      </AbsoluteFill>
    );
  }
  if (sc.kind === "headline") {
    const s = inn(0.05);
    return (
      <div style={pad}>
        <GlassCard s={s} accent={a} style={{ padding: V ? "44px 44px" : "54px 64px", alignSelf: "stretch" }}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <Pill s={1} color={C.red}>{sc.kicker || "AI NEWS"}</Pill>
            {sc.sub && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.dim, letterSpacing: 2 }}>{sc.sub.toUpperCase()}</div>}
          </div>
          <div style={{ marginTop: 30 }}><Words text={sc.heading || ""} at={0.3} size={68} maxWidth={1560} per={0.045} /></div>
        </GlassCard>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 40, paddingLeft: 20 }}>
          {items.map((it, k) => { const q = inn(rt[k]); return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 24, opacity: q, transform: `translateX(${(1 - q) * -50}px)` }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${a}22`, border: `2px solid ${a}`, color: a, fontFamily: SANS, fontWeight: 900, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: V ? 48 : 42, color: C.ink }}>{it}</div>
            </div>); })}
        </div>
      </div>
    );
  }
  if (sc.kind === "bullets" || sc.kind === "cta") {
    const two = items.length > 3 && !V;
    return (
      <div style={pad}>
        {sc.kicker && <Pill s={inn(0.05)} color={a}>{sc.kicker}</Pill>}
        <div style={{ marginTop: sc.kicker ? 26 : 0 }}><Words text={sc.heading || ""} at={0.15} size={76} maxWidth={1600} /></div>
        <div style={{ display: "grid", gridTemplateColumns: two ? "1fr 1fr" : "1fr", gap: 26, marginTop: 46, alignSelf: "stretch" }}>
          {items.map((it, k) => { const q = inn(rt[k]); return (
            <GlassCard key={k} s={q} hot={hot(k)} accent={a} style={{ padding: "28px 34px", display: "flex", alignItems: "center", gap: 28 }}>
              <div style={{ minWidth: 70, height: 70, borderRadius: 20, background: `linear-gradient(135deg, ${a}, ${C.violet})`, fontFamily: SANS, fontWeight: 900, fontSize: 36, color: "#061021", display: "flex", alignItems: "center", justifyContent: "center" }}>{k + 1}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: V ? 50 : two ? 38 : 44, color: C.ink, lineHeight: 1.2 }}>{it}</div>
            </GlassCard>); })}
        </div>
        {sc.kind === "cta" && <div style={{ marginTop: 44, opacity: inn(rt[items.length - 1] ?? 1 + 0.8) }}><Pill color={C.lime}>LEADPILOTAIAGENCY.IN</Pill></div>}
      </div>
    );
  }
  if (sc.kind === "stat") {
    const s = inn(0.3, 22);
    const m = (sc.value || "").match(/^([^0-9]*)([0-9][0-9,.]*)(.*)$/);
    let shown = sc.value || "";
    if (m) { const n = Number(m[2].replace(/,/g, "")); const dec = (m[2].split(".")[1] || "").length; const v = n * interpolate(t, [0.3, 1.8], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }); shown = m[1] + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]; }
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", paddingBottom: V ? 300 : 90, paddingLeft: V ? 50 : 0, paddingRight: V ? 50 : 0 }}>
        {sc.heading && <div style={{ opacity: inn(0.05), fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.dim, marginBottom: 10, textAlign: "center", maxWidth: 1500 }}>{sc.heading}</div>}
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: V ? 230 : 280, lineHeight: 1, background: `linear-gradient(135deg, ${C.amber}, #ff7a3d)`, WebkitBackgroundClip: "text", color: "transparent", transform: `scale(${0.7 + s * 0.3})`, opacity: s, filter: `drop-shadow(0 0 40px ${C.amber}55)` }}>{shown}</div>
        {sc.sub && <div style={{ opacity: inn(0.9), fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.ink, marginTop: 18, textAlign: "center", maxWidth: 1500 }}>{sc.sub}</div>}
        <div style={{ display: "flex", flexDirection: V ? "column" : "row", alignItems: "center", gap: 22, marginTop: 40 }}>
          {items.slice(0, 3).map((it, k) => <Pill key={k} s={inn(rt[k])} color={C.amber}>{it.toUpperCase()}</Pill>)}
        </div>
      </AbsoluteFill>
    );
  }
  if (sc.kind === "flow") {
    const n = Math.max(1, items.length), gap = V ? 34 : 70, w = V ? 940 : Math.min(320, (1660 - gap * (n - 1)) / n);
    return (
      <div style={pad}>
        <Pill s={inn(0.05)} color={a}>{sc.kicker || "AUTOMATION FLOW"}</Pill>
        <div style={{ marginTop: 26 }}><Words text={sc.heading || ""} at={0.15} size={70} maxWidth={1600} /></div>
        <div style={{ position: "relative", alignSelf: "stretch", display: "flex", flexDirection: V ? "column" : "row", gap, marginTop: V ? 50 : 90, alignItems: "stretch" }}>
          {items.map((it, k) => {
            const q = inn(rt[k], 14);
            const lineP = k < n - 1 ? interpolate(t, [rt[k + 1] - 0.5, rt[k + 1]], [0, 1], clamp) : 0;
            const pulse = ((t * 0.7 + k * 0.25) % 1);
            return (
              <div key={k} style={{ position: "relative", width: w }}>
                <GlassCard s={q} hot={hot(k)} accent={a} style={{ padding: V ? "34px 36px" : "30px 24px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: V ? "row" : "column", gap: 18, alignItems: V ? "center" : "flex-start" }}>
                  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: V ? 28 : 24, letterSpacing: 4, color: a, minWidth: V ? 110 : 0 }}>STEP {k + 1}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: V ? 50 : n > 4 ? 32 : 38, color: C.ink, lineHeight: 1.18 }}>{it}</div>
                </GlassCard>
                {k < n - 1 && V && <div style={{ position: "absolute", left: 60, top: "100%", width: 6, height: gap * lineP, background: `linear-gradient(${a}, ${C.violet})`, boxShadow: `0 0 14px ${a}` }} />}
                {k < n - 1 && !V && (
                  <div style={{ position: "absolute", left: w, top: "50%", width: gap, height: 6, marginTop: -3 }}>
                    <div style={{ width: `${lineP * 100}%`, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${a}, ${C.violet})`, boxShadow: `0 0 16px ${a}` }} />
                    {lineP >= 1 && <div style={{ position: "absolute", top: -5, left: `${pulse * 100}%`, width: 16, height: 16, borderRadius: 8, background: "#fff", boxShadow: `0 0 18px ${a}` }} />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  if (sc.kind === "compare") {
    const L = sc.left || { title: "Before", items: [] }, R = sc.right || { title: "After", items: [] };
    const col = (cd: { title: string; items: string[] }, color: string, side: number) => (
      <GlassCard s={inn(0.2 + side * 0.25)} accent={color} style={{ flex: 1, padding: "40px 44px" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color }}>{cd.title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 30 }}>
          {cd.items.slice(0, 5).map((it, k) => { const q = inn(rt[k * 2 + side] ?? 1); return (
            <div key={k} style={{ display: "flex", gap: 18, alignItems: "flex-start", opacity: q, transform: `translateX(${(1 - q) * (side ? 40 : -40)}px)` }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 36, color }}>{side ? "✓" : "✕"}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: V ? 46 : 38, color: C.ink, lineHeight: 1.2 }}>{it}</div>
            </div>); })}
        </div>
      </GlassCard>
    );
    return (
      <div style={pad}>
        <Words text={sc.heading || ""} at={0.05} size={70} maxWidth={1600} />
        <div style={{ display: "flex", alignSelf: "stretch", flexDirection: V ? "column" : "row", gap: V ? 28 : 40, marginTop: 44 }}>{col(L, C.red, 0)}{col(R, C.lime, 1)}</div>
      </div>
    );
  }
  if (sc.kind === "tool") {
    const s = inn(0.05);
    return (
      <div style={{ ...pad, display: "flex", justifyContent: V ? "center" : "flex-start", flexDirection: V ? "column" : "row", gap: V ? 40 : 70, alignItems: V ? "flex-start" : "center" }}>
        {findLogo(sc.heading || "") ? <LogoTile text={sc.heading || ""} size={V ? 260 : 380} s={s} /> : <div style={{ width: V ? 260 : 380, height: V ? 260 : 380, borderRadius: 90, background: `linear-gradient(135deg, ${C.lime}, ${C.cyan} 55%, ${C.violet})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 200, color: "#061021", transform: `scale(${s}) rotate(${(1 - s) * -20}deg)`, boxShadow: `0 30px 90px ${C.cyan}55`, flexShrink: 0 }}>{(sc.heading || "A").trim()[0].toUpperCase()}</div>}
        <div style={{ flex: 1 }}>
          <Pill s={inn(0.2)} color={a}>{sc.kicker || "TOOL OF THE DAY"}</Pill>
          <div style={{ marginTop: 24 }}><Words text={sc.heading || ""} at={0.3} size={96} maxWidth={1100} /></div>
          {sc.sub && <div style={{ opacity: inn(0.8), fontFamily: SANS, fontWeight: 600, fontSize: 42, color: C.dim, marginTop: 16, maxWidth: 1100 }}>{sc.sub}</div>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 36 }}>
            {items.map((it, k) => { const q = inn(rt[k]); return <div key={k} style={{ opacity: q, transform: `scale(${0.8 + q * 0.2})`, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: C.ink, background: `${a}1c`, border: `2px solid ${a}66`, padding: "14px 26px", borderRadius: 18 }}>{it}</div>; })}
          </div>
        </div>
      </div>
    );
  }
  // quote
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: V ? "0 70px 300px" : "0 220px 90px" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 260, lineHeight: 0.6, color: a, opacity: inn(0.05) * 0.8 }}>“</div>
      <Words text={sc.heading || ""} at={0.2} size={70} weight={800} maxWidth={1480} per={0.05} />
      {sc.sub && <div style={{ opacity: inn(1.2), fontFamily: SANS, fontWeight: 800, fontSize: 38, color: a, marginTop: 34 }}>— {sc.sub}</div>}
    </AbsoluteFill>
  );
};

/** white app tile with the real logo of the tool named in the text */
const LogoTile: React.FC<{ text: string; size: number; s: number }> = ({ text, size, s }) => {
  const l = findLogo(text); if (!l) return null;
  return <div style={{ width: size, height: size, flexShrink: 0, borderRadius: size * 0.23, background: "linear-gradient(160deg, #fff 45%, #cdd8ff)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s}) rotate(${(1 - s) * -20 - 4}deg)`, boxShadow: `0 30px 80px rgba(0,0,0,.5), 0 0 70px ${C.cyan}88` }}><svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24"><path d={l.d} fill={l.color} /></svg></div>;
};

/** small 3D picture that follows the caption, in the free corner (skipped where the layout is full) */
const SidePic: React.FC<{ sc: BScene; t: number; pics: Pic[] }> = ({ sc, t, pics }) => {
  const p = pics.find((x) => t >= x.at && t < x.to); if (!p || sc.kind === "compare" || (sc.items?.length || 0) > 4) return null;
  const d = t - p.at, s = spring({ frame: d * FPS, fps: FPS, config: { damping: 11, mass: 0.6, stiffness: 150 } }) * interpolate(t, [p.to - 0.12, p.to], [1, 0], clamp), size = sc.kind === "chapter" ? 330 : 180;
  return <div style={{ position: "absolute", right: sc.kind === "chapter" ? 230 : 110, top: (sc.kind === "chapter" ? 500 : 730) + Math.sin(d * 2) * 7, width: size, height: size, transform: `scale(${s}) rotate(${Math.sin(d * 1.8) * 4}deg)` }}>
    <div style={{ position: "absolute", inset: -size * 0.25, background: `radial-gradient(circle, ${C.cyan}40, transparent 65%)` }} /><Img src={staticFile(`aibrief/pics/${p.pic}.png`)} style={{ position: "relative", width: "100%", height: "100%", filter: "drop-shadow(0 0 3px rgba(255,255,255,.75)) drop-shadow(0 10px 14px rgba(0,0,0,.5))" }} />
  </div>;
};

const Orb: React.FC<{ t: number; size: number; style?: React.CSSProperties }> = ({ t, size, style }) => (
  <div style={{ width: size, height: size, ...style }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", inset: i * size * 0.09, borderRadius: "50%", border: `2px solid ${[C.cyan, C.violet, C.lime][i]}55`, transform: `rotate(${t * (12 + i * 9) * (i % 2 ? -1 : 1)}deg) scaleX(${0.85 + i * 0.05})` }} />
    ))}
    <div style={{ position: "absolute", inset: size * 0.3, borderRadius: "50%", background: `radial-gradient(circle at 40% 35%, #fff, ${C.cyan} 30%, ${C.violet} 70%, transparent 72%)`, filter: "blur(2px)", opacity: 0.85 + Math.sin(t * 2) * 0.1 }} />
  </div>
);

/** caption: chunks of up to 7 words; active word lit */
const Caption: React.FC<{ text: string; t: number; start: number; end: number }> = ({ text, t, start, end }) => {
  const V = useV(); const per = V ? 4 : 7;
  const words = text.split(/\s+/).filter(Boolean);
  const weights = words.map((w) => w.length + 2); const total = weights.reduce((a, b) => a + b, 0);
  const p = interpolate(t, [start, end], [0, total], clamp);
  let acc = 0, wi = 0; for (; wi < words.length; wi++) { acc += weights[wi]; if (acc > p) break; }
  wi = Math.min(wi, words.length - 1);
  const chunks: number[][] = []; for (let i = 0; i < words.length; i += per) chunks.push([i, Math.min(words.length, i + per)]);
  if (chunks.length > 1 && chunks[chunks.length - 1][1] - chunks[chunks.length - 1][0] < (V ? 2 : 3)) { const last = chunks.pop()!; chunks[chunks.length - 1][1] = last[1]; }
  const ch = chunks.find(([a, b]) => wi >= a && wi < b) || chunks[0];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: V ? 330 : 64, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(4,8,20,.72)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 18, padding: "14px 30px", maxWidth: V ? 960 : 1600, fontFamily: SANS, fontWeight: 900, fontSize: V ? 66 : 44, lineHeight: 1.25, textAlign: "center" }}>
        {words.slice(ch[0], ch[1]).map((w, i) => <span key={i} style={{ display: "inline-block", margin: "0 0.17em", transform: `scale(${ch[0] + i === wi ? 1.08 : 1})`, color: ch[0] + i === wi ? C.cyan : ch[0] + i < wi ? "#fff" : "rgba(255,255,255,.62)", textShadow: ch[0] + i === wi ? `0 0 22px ${C.cyan}` : "none" }}>{w}</span>)}
      </div>
    </div>
  );
};

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const inn = useIn();
  return (
    <AbsoluteFill style={{ opacity: interpolate(t, [0, 0.5], [0, 1], clamp), alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 30 }}>
      <Orb t={t} size={520} style={{ position: "absolute", opacity: 0.35 }} />
      <Pill s={inn(0.1)} color={C.cyan}>SYNAPSE EXPLORER · AI DAILY</Pill>
      <Words text="Thanks for watching!" at={0.3} size={110} align="center" />
      <div style={{ opacity: inn(0.9), fontFamily: SANS, fontWeight: 600, fontSize: 42, color: C.dim, textAlign: "center", maxWidth: 1300 }}>A new AI breakdown every day. Which idea will you try first? Tell us in the comments.</div>
      <div style={{ display: "flex", gap: 30, marginTop: 20, alignItems: "center" }}>
        <div style={{ opacity: inn(1.4), transform: `scale(${0.8 + inn(1.4) * 0.2})`, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", background: "#ff2d3d", padding: "20px 50px", borderRadius: 18 }}>SUBSCRIBE</div>
        <div style={{ opacity: inn(1.8) }}><Pill color={C.lime}>NEED IT BUILT? LEADPILOTAIAGENCY.IN</Pill></div>
      </div>
    </AbsoluteFill>
  );
};

export const AIBrief: React.FC<{ brief: Brief }> = ({ brief }) => <VCtx.Provider value={false}><BriefVideo brief={brief} /></VCtx.Provider>;

/** 9:16 Short: brief.short.scenes in the same look */
export const AIBriefShort: React.FC<{ brief: Brief }> = ({ brief }) => <BriefShortFX brief={shortBrief(brief)} />;
const shortBrief = (b: Brief): Brief => ({ ...b, scenes: b.short?.scenes?.length ? b.short.scenes : b.scenes.slice(0, 3) });

const BriefVideo: React.FC<{ brief: Brief }> = ({ brief }) => {
  useFonts();
  const V = useV();
  const frame = useCurrentFrame(); const t = frame / FPS;
  const outro = V ? SHORT_OUTRO : OUTRO;
  const tm: BTimed = useMemo(() => briefTimeline(brief, outro), [brief, outro]);
  const endStart = tm.total - outro;
  const all = tm.scenes.flatMap((s) => s.lines);
  const active = all.find((l) => t >= l.start && t < l.end + 0.25);
  const si = tm.scenes.findIndex((s) => t >= s.start && t < s.end);
  const sc = si >= 0 ? brief.scenes[si] : undefined;
  const chapters = brief.scenes.map((s, i) => ({ label: s.chapter, start: tm.scenes[i].start })).filter((c) => c.label);
  const chap = [...chapters].reverse().find((c) => t >= c.start)?.label;
  const speech = (g: number) => all.some((l) => g >= l.start - 0.2 && g < l.end + 0.2);
  let chapNo = 0;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Background t={t} accent={sc ? ACCENT[sc.kind] : C.cyan} />
      {tm.scenes.map((s, i) => {
        if (brief.scenes[i].kind === "chapter") chapNo++;
        const from = Math.round(s.start * FPS), dur = Math.max(1, Math.round(s.end * FPS) - from);
        const local = t - s.start;
        const o = Math.min(interpolate(local, [0, 0.35], [0, 1], clamp), interpolate(s.end - t, [0, 0.3], [0, 1], clamp));
        const S0 = brief.scenes[i], its = S0.kind === "compare" ? Math.max(S0.left?.items.length || 0, S0.right?.items.length || 0) * 2 : Math.min(6, S0.items?.length || 0);
        let punch = 0; revealTimes(its, s.lines, s.start).forEach((b, k) => { const e = interpolate(local, [b, b + 0.5], [0, 1], clamp); punch += ((k % 2 ? 0.006 : 0.03) - punch) * e * e * (3 - 2 * e); });
        const zoom = 1 + punch + interpolate(local, [0, s.end - s.start], [0, 0.035], clamp);
        const sIn = i ? Math.pow(1 - interpolate(local, [0, 0.35], [0, 1], clamp), 3) : 0, sOut = Math.pow(1 - interpolate(s.end - t, [0, 0.28], [0, 1], clamp), 3);
        const slide = (sIn - sOut) * 700, blur = Math.min(12, (sIn + sOut) * 20);
        const hd = local - 1.8, shake = S0.kind === "stat" && hd >= 0 && hd < 0.4 ? Math.pow(1 - hd / 0.4, 2) * 12 : 0;
        const n = chapNo;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <AbsoluteFill style={{ opacity: o, filter: blur > 0.5 ? `blur(${blur}px)` : undefined, transform: `translate(${slide + (random(`a${frame}`) - 0.5) * 2 * shake}px, ${(random(`b${frame}`) - 0.5) * 2 * shake}px) scale(${zoom})` }}>
              <SceneView sc={brief.scenes[i]} t={local} lines={s.lines} base={s.start} date={brief.date} number={n} />
              <SidePic sc={S0} t={t} pics={picsFor(s.lines, s.end - 0.28, 2.5)} />
            </AbsoluteFill>
            {i > 0 && <Audio src={staticFile(SFX.woosh)} volume={0.16} />}
            {revealTimes(its, s.lines, s.start).map((b, k) => <Sequence key={k} from={Math.round(b * FPS)} durationInFrames={6}><Audio src={staticFile(SFX.uiPop)} volume={0.12} /></Sequence>)}
            {S0.kind === "stat" && <Sequence from={54} durationInFrames={39}><Audio src={staticFile(FUN.boom)} volume={0.17} /></Sequence>}
          </Sequence>
        );
      })}
      {t < endStart && (
        <>
          <div style={{ position: "absolute", left: 60, top: V ? 150 : 44, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 5, color: "rgba(255,255,255,.75)" }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: C.cyan, boxShadow: `0 0 14px ${C.cyan}` }} />SYNAPSE EXPLORER <span style={{ color: C.cyan }}>AI DAILY</span>
          </div>
          {chap && !V && <div style={{ position: "absolute", right: 60, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: "#fff", background: "rgba(139,92,246,.22)", border: "1.5px solid rgba(139,92,246,.6)", padding: "8px 20px", borderRadius: 999 }}>{chap.toUpperCase()}</div>}
          <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(t / endStart) * 100}%`, background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})` }} />
          {active && <Caption text={active.line.text} t={t} start={active.start} end={active.end} />}
        </>
      )}
      <Sequence from={Math.round(endStart * FPS)}>{V ? <ShortEnd /> : <EndCardWrap />}</Sequence>
      {all.map((l, i) => l.line.audio ? (
        <Sequence key={i} from={Math.round(l.start * FPS)} durationInFrames={Math.ceil((l.end - l.start + 0.3) * FPS)}>
          <Audio src={staticFile(`${brief.folder}/${l.line.audio}`)} />
        </Sequence>
      ) : null)}
      <Audio src={staticFile(`synapse/bgm/${MUSIC}.mp3`)} loop volume={(f) => {
        const g = f / FPS; const fade = Math.min(1, g / 1.2, (tm.total - g) / 2);
        return Math.max(0, fade) * (speech(g) ? 0.11 : 0.15) /* skill ai-video-voice: bed at 10-15% */;
      }} />
    </AbsoluteFill>
  );
};
const EndCardWrap: React.FC = () => { const f = useCurrentFrame(); return <EndCard t={f / FPS} />; };
const ShortEnd: React.FC = () => {
  const inn = useIn();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34, paddingBottom: 200 }}>
      <Words text="Full breakdown on the channel" at={0} size={92} align="center" per={0.04} />
      <div style={{ opacity: inn(0.5), transform: `scale(${0.8 + inn(0.5) * 0.2})`, fontFamily: SANS, fontWeight: 900, fontSize: 56, color: "#fff", background: "#ff2d3d", padding: "22px 56px", borderRadius: 20 }}>SUBSCRIBE</div>
    </AbsoluteFill>
  );
};

export const aiBriefMetadata: CalculateMetadataFunction<{ brief: Brief }> = ({ props }) => ({
  durationInFrames: Math.ceil(briefTimeline(props.brief).total * FPS),
});
export const aiBriefShortMetadata: CalculateMetadataFunction<{ brief: Brief }> = ({ props }) => ({
  durationInFrames: Math.ceil(briefTimeline(shortBrief(props.brief), SHORT_OUTRO).total * FPS),
});

/** 1280x720 YouTube thumbnail */
