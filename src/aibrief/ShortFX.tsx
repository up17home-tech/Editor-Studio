// High-energy 9:16 Short (skill ai-video-effects): something changes every 1.5-3 s.
// Whip-pan cuts, camera punches onto the item being said, word-pop captions, UI demos, split screens, impact shake, quiet SFX.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, Img, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { FUN, SFX } from "../editkit/sfx";
import { AIBriefCover, Robot } from "./Thumb";
import { Logo, findLogo } from "./logos";
import { Pic, picsFor } from "./pics";
import { BScene, Brief, FPS, MUSIC, SHORT_OUTRO, briefTimeline } from "./types";

const C = { bg: "#050814", ink: "#ffffff", dim: "#9fb0d6", blue: "#00D2FF", green: "#00FF66", yellow: "#FFE11A", red: "#ff3b55", violet: "#7a3cff", card: "#101935" };
const HEAD = "FxHead, Impact, sans-serif", SANS = "FxSans, Inter, Arial, sans-serif";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (t: number, at: number, damping = 13) => (t < at ? 0 : spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, mass: 0.55, stiffness: 170 } }));
const ramp = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, Math.max(b, a + 0.01)], [from, to], cl);
type Lines = { start: number; end: number; line: { text: string } }[];

/** wrap simulation: biggest size that keeps text inside w and maxLines (em = average glyph width) */
const fitText = (text: string, w: number, maxLines: number, max: number, em: number) => {
  for (let s = max; s > 30; s -= 4) {
    let n = 1, x = 0, ok = true;
    for (const word of text.split(/\s+/)) { const ww = (word.length + 0.6) * em * s; if (ww > w * 1.02) ok = false; if (x + ww > w) { n++; x = ww; } else x += ww; }
    if (ok && n <= maxLines) return s;
  }
  return 30;
};

/** when each item is said: match its words in the speech, otherwise spread evenly (scene-local seconds) */
const itemTimes = (items: string[], lines: Lines, base: number) => {
  if (!lines.length) return items.map((_, i) => 0.4 + i * 0.8);
  const said = lines.flatMap((l) => { const w = l.line.text.split(/\s+/); return w.map((x, i) => ({ w: x.toLowerCase().replace(/[^a-z0-9]/g, ""), t: l.start - base + (i / w.length) * (l.end - l.start) })); });
  const s0 = lines[0].start - base, span = lines[lines.length - 1].end - lines[0].start;
  let prev = -1;
  return items.map((it, k) => {
    const keys = it.toLowerCase().split(/\s+/).map((x) => x.replace(/[^a-z0-9]/g, "")).filter((x) => x.length > 3 || /^\d/.test(x) || x === "max" || x === "pro");
    const hit = said.find((x) => x.t > prev + 0.25 && x.w.length > 2 && keys.some((q) => x.w === q || (q.length > 4 && x.w.startsWith(q.slice(0, 5)))));
    let at = hit ? hit.t - 0.1 : s0 + 0.15 + (k * span * 0.85) / items.length;
    at = Math.min(Math.max(at, prev + 0.35, 0.15), s0 + span - 0.35 + k * 0.05);
    prev = at; return at;
  });
};

const Particles: React.FC<{ t: number; accent: string }> = ({ t, accent }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {Array.from({ length: 34 }, (_, i) => {
      const sp = 24 + random(`s${i}`) * 60, y = 1980 - ((random(`y${i}`) * 2000 + t * sp) % 2050), x = random(`x${i}`) * 1080 + Math.sin(t * 0.7 + i) * 26;
      return <circle key={i} cx={x} cy={y} r={2 + random(`r${i}`) * 5} fill={i % 3 ? C.blue : accent} opacity={0.18 + random(`o${i}`) * 0.4} />;
    })}
  </svg>
);
const Backdrop: React.FC<{ t: number; accent: string }> = ({ t, accent }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(70% 38% at ${50 + Math.sin(t * 0.5) * 22}% ${36 + Math.cos(t * 0.4) * 8}%, #1246c8aa, transparent 75%), radial-gradient(60% 30% at ${70 + Math.cos(t * 0.6) * 24}% 88%, ${C.violet}88, transparent 75%), radial-gradient(45% 22% at ${20 + Math.sin(t * 0.8) * 20}% 70%, ${accent}2e, transparent 75%)` }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.blue}24 2px, transparent 2px), linear-gradient(90deg, ${C.blue}24 2px, transparent 2px)`, backgroundSize: "108px 108px", backgroundPosition: `0 ${(t * 36) % 108}px` }} />
    <Particles t={t} accent={accent} />
    <AbsoluteFill style={{ background: "radial-gradient(85% 70% at 50% 45%, transparent 50%, rgba(0,0,0,.6))" }} />
  </AbsoluteFill>
);

const LogoSvg: React.FC<{ logo: Logo; size: number; fill?: string }> = ({ logo, size, fill }) => <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path d={logo.d} fill={fill ?? logo.color} /></svg>;
const Tile: React.FC<{ logo?: Logo; size: number; style?: React.CSSProperties }> = ({ logo, size, style }) => logo ? (
  <div style={{ width: size, height: size, borderRadius: size * 0.23, background: "linear-gradient(160deg, #fff 45%, #cdd8ff)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 24px 60px rgba(0,0,0,.55), 0 0 70px ${C.blue}aa`, ...style }}><LogoSvg logo={logo} size={size * 0.66} /></div>
) : null;

/** big title: words slam in one after another, last (or longest) word in the accent colour */
const Slam: React.FC<{ text: string; t: number; at?: number; accent: string; max?: number; lines?: number; per?: number }> = ({ text, t, at = 0, accent, max = 190, lines = 3, per = 0.09 }) => {
  const words = text.toUpperCase().split(/\s+/); const size = fitText(text, 930, lines, max, 0.47);
  return (
    <div style={{ width: 960, fontFamily: HEAD, fontSize: size, lineHeight: 1.08, display: "flex", flexWrap: "wrap", columnGap: size * 0.24 }}>
      {words.map((w, i) => { const p = pop(t, at + i * per, 12); return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 60}px) scale(${1.6 - 0.6 * p})`, color: i === words.length - 1 ? accent : "#fff", textShadow: i === words.length - 1 ? `0 0 36px ${accent}88, 0 8px 0 #000` : "0 8px 0 #000", WebkitTextStroke: "3px #050814", paintOrder: "stroke fill" }}>{w}</span>; })}
    </div>
  );
};
const Tag: React.FC<{ text: string; t: number; color: string }> = ({ text, t, color }) => { const p = pop(t, 0.02); return <div style={{ alignSelf: "flex-start", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: C.bg, background: color, padding: "8px 22px", borderRadius: 10, opacity: p, transform: `translateX(${(1 - p) * -80}px)`, whiteSpace: "nowrap" }}>{text}</div>; };

/** glowing frame + light sweep on the card being talked about, everything else dims */
const Card: React.FC<{ t: number; at: number; active: boolean; passed: boolean; accent: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, active, passed, accent, children, style }) => {
  const p = pop(t, at); const sw = ramp(t, at + 0.12, at + 0.62, -40, 140);
  return (
    <div style={{ position: "relative", overflow: "hidden", borderRadius: 30, background: `linear-gradient(165deg, #1a2650, ${C.card})`, border: `4px solid ${active ? accent : "#33447c"}`, boxShadow: active ? `0 0 46px ${accent}88, 0 20px 40px rgba(0,0,0,.5)` : "0 14px 30px rgba(0,0,0,.4)", opacity: Math.min(1, p * 1.6) * (passed ? 0.55 : 1), transform: `translateX(${(1 - p) * 220}px) scale(${active ? 1.03 : 0.97})`, ...style }}>
      {children}<div style={{ position: "absolute", top: 0, bottom: 0, left: `${sw}%`, width: 120, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent)", transform: "skewX(-18deg)" }} />
    </div>
  );
};

const Cursor: React.FC<{ x: number; y: number; click: number }> = ({ x, y, click }) => (
  <svg width={90} height={110} viewBox="0 0 24 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - click * 0.2})`, transformOrigin: "0 0", filter: "drop-shadow(0 8px 10px rgba(0,0,0,.6))", zIndex: 5 }}><path d="M2 1L20 15L12 16L17 25L13 27L8.500 18L2 23Z" fill="#fff" stroke="#050814" strokeWidth={1.6} strokeLinejoin="round" /></svg>
);
const Bars: React.FC<{ t: number; n: number; h: number; w: number; color: string; live: boolean }> = ({ t, n, h, w, color, live }) => (
  <div style={{ display: "flex", alignItems: "center", gap: w * 0.8, height: h }}>{Array.from({ length: n }, (_, i) => { const mid = 1 - Math.abs(i - (n - 1) / 2) / (n / 2); const k = live ? 0.25 + 0.75 * Math.abs(Math.sin(t * (7 + (i % 4)) + i * 1.3)) * (0.45 + 0.55 * mid) : 0.3 + 0.7 * mid; return <div key={i} style={{ width: w, height: h * k, borderRadius: w, background: color }} />; })}</div>
);
const Bubble: React.FC<{ t: number; at: number; me?: boolean; children: React.ReactNode; logo?: Logo; accent?: string }> = ({ t, at, me, children, logo, accent = C.blue }) => {
  const p = pop(t, at); if (t < at) return null;
  return <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: 780, display: "flex", gap: 20, alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1.2, color: me ? C.bg : "#fff", background: me ? accent : "#22305f", padding: "26px 34px", borderRadius: me ? "34px 34px 8px 34px" : "34px 34px 34px 8px", transform: `scale(${p})`, transformOrigin: me ? "100% 100%" : "0 100%", boxShadow: "0 14px 30px rgba(0,0,0,.45)" }}>{!me && logo && <LogoSvg logo={logo} size={56} />}<span>{children}</span></div>;
};
const Win: React.FC<{ title: string; logo?: Logo; children: React.ReactNode; h?: number }> = ({ title, logo, children, h = 900 }) => (
  <div style={{ position: "relative", width: 940, height: h, borderRadius: 40, background: "linear-gradient(170deg, #18234c, #0b1230)", border: `4px solid ${C.blue}`, boxShadow: `0 0 70px ${C.blue}55, 0 30px 60px rgba(0,0,0,.55)`, boxSizing: "border-box", overflow: "hidden" }}>
    <div style={{ height: 104, display: "flex", alignItems: "center", gap: 20, padding: "0 34px", borderBottom: "3px solid #2a3a75", background: "#101a3d" }}>{logo && <LogoSvg logo={logo} size={58} />}<div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 42, color: "#fff" }}>{title}</div><div style={{ marginLeft: "auto", fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.dim }}>Illustration</div></div>
    {children}
  </div>
);
const typed = (s: string, t: number, at: number, cps = 26) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

type VP = { sc: BScene; t: number; len: number; rt: number[]; accent: string; logo?: Logo; mood?: "shock" | "happy" | "worry" };

/** drawn UI demos; phases follow the item times */
const Demo: React.FC<VP> = ({ sc, t, len, rt, accent, logo }) => {
  const [a = 0.4, b = 1.6, c = 3, d = 5] = rt; const it = sc.items || [];
  if (sc.demo === "call") {
    const inCall = t > b + 1.15 && t < d + 0.9; const cx = ramp(t, b - 0.3, b + 0.75, 780, 660), cy = ramp(t, b - 0.3, b + 0.75, 900, 690); const click = ramp(t, b + 0.95, b + 1.05) * (1 - ramp(t, b + 1.1, b + 1.25));
    const cx2 = ramp(t, d, d + 0.6, 820, 600), cy2 = ramp(t, d, d + 0.6, 880, 700);
    return (
      <Win title="Claude Code" logo={logo} h={880}>
        <div style={{ display: "flex", gap: 20, padding: "34px 40px 0" }}>{["Chat", "Code"].map((x, i) => { const on = i === 1 && t > a + 0.5; return <div key={x} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color: on ? C.bg : C.dim, background: on ? accent : "#22305f", borderRadius: 18, padding: "14px 40px", transform: `scale(${on ? 1 + 0.12 * (1 - pop(t, a + 0.5)) : 1})`, boxShadow: on ? `0 0 34px ${accent}99` : "none" }}>{x}</div>; })}</div>
        {!inCall && [620, 760, 480].map((w, i) => <div key={i} style={{ height: 34, width: w, borderRadius: 17, background: "#2a3868", margin: "36px 40px 0" }} />)}
        {inCall && <div style={{ position: "absolute", left: 40, right: 40, top: 240, height: 290, borderRadius: 34, background: "#0a1026", border: `4px solid ${accent}`, boxShadow: `0 0 60px ${accent}77`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, transform: `scale(${pop(t, b + 1.15)})` }}><Bars t={t} n={21} h={150} w={17} color={accent} live /><div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 42, color: "#fff" }}>{t > c ? "Listening..." : "Calling..."}</div></div>}
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 44, height: 220, borderRadius: 34, background: "#22305f", border: "3px solid #41549a", padding: "28px 34px", boxSizing: "border-box" }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: C.dim }}>Message Claude...</div>
          <div style={{ position: "absolute", right: 26, bottom: 24, height: 96, borderRadius: 26, display: "flex", alignItems: "center", gap: 20, padding: "0 30px", background: inCall ? C.red : "#fff", boxShadow: t > b - 0.2 ? `0 0 0 ${6 + Math.sin(t * 9) * 4}px ${inCall ? C.red : accent}, 0 0 60px ${accent}` : "none", transform: `scale(${1 - click * 0.1})` }}>
            {!inCall && <Bars t={t} n={5} h={52} w={8} color={C.bg} live={false} />}<div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: inCall ? "#fff" : C.bg }}>{inCall ? "End call" : "Talk to Claude"}</div>
          </div>
        </div>
        {t > b - 0.3 && t < b + 1.6 && <Cursor x={cx + 60} y={cy + 60} click={click} />}
        {t > d && <Cursor x={cx2 + 90} y={cy2 + 50} click={ramp(t, d + 0.75, d + 0.85) * (1 - ramp(t, d + 0.95, d + 1.05))} />}
      </Win>
    );
  }
  if (sc.demo === "approve") {
    const no = pop(t, a + 0.75, 9), allow = t > b + 1.5; const p = pop(t, a - 0.1);
    return (
      <Win title="Claude Code" logo={logo} h={700}>
        <div style={{ padding: 40, display: "flex", flexDirection: "column", gap: 30 }}>
          <div style={{ borderRadius: 30, background: "#0a1026", border: `4px solid ${allow ? C.green : C.yellow}`, boxShadow: `0 0 50px ${allow ? C.green : C.yellow}66`, padding: "34px 38px", transform: `scale(${0.9 + 0.1 * p})` }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff" }}>Allow this change?</div>
            <div style={{ fontFamily: "monospace", fontSize: 36, color: C.blue, marginTop: 18 }}>edit contact-form.js</div>
            <div style={{ display: "flex", gap: 24, marginTop: 32 }}>{["Deny", "Allow"].map((x, i) => <div key={x} style={{ flex: 1, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, padding: "22px 0", borderRadius: 22, background: i ? (allow ? C.green : "#fff") : "#2a3868", color: i ? C.bg : "#fff", boxShadow: i && t > b + 0.4 ? `0 0 0 ${6 + Math.sin(t * 9) * 4}px ${C.green}` : "none" }}>{i && allow ? "Allowed ✓" : x}</div>)}</div>
          </div>
          <div style={{ position: "relative", alignSelf: "flex-end" }}><Bubble t={t} at={a} me accent="#cfd8f7"><span style={{ display: "flex", gap: 22, alignItems: "center" }}><Bars t={t} n={7} h={56} w={9} color={C.bg} live={t < a + 0.8} />"Yes, do it!"</span></Bubble>
            {t > a + 0.75 && <div style={{ position: "absolute", left: 60, top: -26, fontFamily: HEAD, fontSize: 104, color: C.red, border: `10px solid ${C.red}`, borderRadius: 20, padding: "0 26px", background: "rgba(5,8,20,.82)", transform: `rotate(-9deg) scale(${2.2 - 1.2 * no})`, opacity: Math.min(1, no * 2) }}>NOPE</div>}</div>
        </div>
        {t > b && <Cursor x={ramp(t, b, b + 1.1, 840, 790)} y={ramp(t, b, b + 1.1, 600, 372)} click={ramp(t, b + 1.35, b + 1.45) * (1 - ramp(t, b + 1.55, b + 1.65))} />}
      </Win>
    );
  }
  if (sc.demo === "hide") {
    const rows = [["Email", "sam@example.com"], ["Billing", "Card ending 0000"], ["API key", "sk-demo-000000"]];
    return (
      <Win title="Your screen" logo={logo} h={860}>
        <div style={{ position: "absolute", right: 34, top: 130, display: "flex", gap: 14, alignItems: "center", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: "#fff", background: C.red, padding: "10px 24px", borderRadius: 14 }}><div style={{ width: 22, height: 22, borderRadius: 11, background: "#fff", opacity: Math.sin(t * 7) > 0 ? 1 : 0.3 }} />SHARING</div>
        <div style={{ padding: "120px 40px 0", display: "flex", flexDirection: "column", gap: 26 }}>
          {rows.map(([k, v], i) => { const at = rt[i] ?? 9; const h = ramp(t, at, at + 0.25); const on = t >= at && t < (rt[i + 1] ?? 99); return (
            <div key={k} style={{ position: "relative", borderRadius: 28, background: "#22305f", border: `4px solid ${on ? accent : "#41549a"}`, boxShadow: on ? `0 0 46px ${accent}88` : "none", padding: "24px 34px", transform: `scale(${on ? 1.03 : 1})` }}>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.dim }}>{k}</div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: "#fff", filter: `blur(${h * 18}px)` }}>{v}</div>
              {h > 0.5 && <div style={{ position: "absolute", right: 30, top: 42, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: C.bg, background: accent, borderRadius: 14, padding: "8px 22px", transform: `scale(${pop(t, at + 0.12)})` }}>HIDDEN</div>}
            </div>); })}
        </div>
      </Win>
    );
  }
  if (sc.demo === "file") {
    const rows = ["# My project", "What it does: booking site", "Rule: test before you finish", "Rule: ask before deleting"]; const st = c - 0.2;
    return (
      <Win title="CLAUDE.md" logo={logo} h={840}>
        <div style={{ padding: "44px 44px", display: "flex", flexDirection: "column", gap: 34 }}>
          {t < (rt[0] ?? 0) && [700, 560, 780, 480].map((w, i) => <div key={i} style={{ height: 40, width: w * (0.6 + 0.4 * Math.abs(Math.sin(t * 2.4 + i))), borderRadius: 20, background: "#2a3868" }} />)}
          {t < st && t >= (rt[0] ?? 0) && <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: "#fff", lineHeight: 1.35 }}>{it.slice(0, 2).map((x, i) => <div key={x} style={{ display: "flex", gap: 24, alignItems: "center", marginBottom: 34, opacity: pop(t, rt[i]), transform: `translateX(${(1 - pop(t, rt[i])) * 160}px)` }}><span style={{ color: C.bg, background: accent, borderRadius: 16, width: 76, height: 76, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>{x}</div>)}</div>}
          {t >= st && rows.map((r, i) => { const s = typed(r, t, st + i * 0.55, 60); return <div key={r} style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 46, color: i ? "#fff" : accent, minHeight: 60, whiteSpace: "nowrap" }}>{s}{s.length < r.length && s.length > 0 ? "▌" : ""}</div>; })}
          {t > st + 2.3 && <div style={{ alignSelf: "flex-start", fontFamily: SANS, fontWeight: 900, fontSize: 46, color: C.bg, background: accent, borderRadius: 18, padding: "16px 34px", transform: `scale(${pop(t, st + 2.3)})`, boxShadow: `0 0 50px ${accent}` }}>First draft ✓</div>}
        </div>
      </Win>
    );
  }
  // chat: a task keeps running while you ask something
  const pr = ramp(t, 0.2, len, 8, 86);
  return (
    <Win title="Claude Code" logo={logo} h={it[2] ? 820 : 640}>
      <div style={{ margin: "36px 40px 0", borderRadius: 28, background: "#0a1026", border: `4px solid ${accent}`, padding: "26px 32px", boxShadow: `0 0 40px ${accent}55` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 900, fontSize: 42, color: "#fff" }}><span>Task running</span><span style={{ color: accent }}>{Math.round(pr)}%</span></div>
        <div style={{ height: 28, borderRadius: 14, background: "#22305f", marginTop: 20, overflow: "hidden" }}><div style={{ width: `${pr}%`, height: 28, borderRadius: 14, background: `linear-gradient(90deg, ${C.blue}, ${accent})` }} /></div>
      </div>
      <div style={{ padding: "36px 40px", display: "flex", flexDirection: "column", gap: 28 }}>
        <Bubble t={t} at={a} me>{it[0]}</Bubble><Bubble t={t} at={b} logo={logo}>{it[1]}</Bubble>{it[2] && <Bubble t={t} at={c} me>{it[2]}</Bubble>}
      </div>
    </Win>
  );
};

/** prompt on top, output below, glowing divider; waiting part is sped up, then snaps to the result */
const Split: React.FC<VP> = ({ sc, t, len, rt, accent, logo }) => {
  const [a = 0.3, b = 2.2, c = 4] = rt; const it = sc.items || []; const fast = t > b - 0.9 && t < b; const div = ramp(t, 0, 0.35);
  return (
    <div style={{ width: 960, height: 960, position: "relative" }}>
      <div style={{ position: "absolute", inset: "0 0 500px 0", borderRadius: 40, background: "#141d40", border: "4px solid #41549a", padding: 40, boxSizing: "border-box" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: C.dim }}>YOU SAY</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, lineHeight: 1.15, color: "#fff", marginTop: 20 }}>{typed(it[0] || "", t, a, 24)}<span style={{ opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: accent }}>|</span></div>
        <div style={{ position: "absolute", left: 40, bottom: 34 }}><Bars t={t} n={26} h={100} w={16} color={C.blue} live={t > a && t < b} /></div>
      </div>
      <div style={{ position: "absolute", left: 480 - 520 * div, width: 1040 * div, top: 473, height: 14, borderRadius: 7, background: accent, boxShadow: `0 0 50px 8px ${accent}` }} />
      <div style={{ position: "absolute", inset: "500px 0 0 0", borderRadius: 40, background: t >= b ? "#0c2a33" : "#0d142e", border: `4px solid ${t >= b ? accent : "#2a3a75"}`, boxShadow: t >= b ? `0 0 60px ${accent}66` : "none", padding: 40, boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: accent }}>{logo && <LogoSvg logo={logo} size={52} />}{sc.sub || "AI ANSWERS"}<span style={{ fontWeight: 600, fontSize: 24, color: C.dim, position: "absolute", right: 40, bottom: 30 }}>Example</span></div>
        {fast && <><div style={{ position: "absolute", right: 40, top: 32, fontFamily: HEAD, fontSize: 70, color: "#fff" }}>▶▶ 8x</div>{Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", top: 130 + i * 38, left: ((t * 5200 + i * 330) % 1700) - 500, width: 420, height: 10, borderRadius: 5, background: "linear-gradient(90deg, transparent, #fff)", opacity: 0.55 }} />)}</>}
        {t >= b && <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, lineHeight: 1.15, color: "#fff", marginTop: 28, transform: `scale(${0.7 + 0.3 * pop(t, b, 10)})`, transformOrigin: "0 0" }}>{it[1]}</div>}
        {t >= c && <div style={{ display: "inline-block", marginTop: 34, fontFamily: SANS, fontWeight: 900, fontSize: 50, color: C.bg, background: accent, borderRadius: 20, padding: "16px 34px", transform: `scale(${pop(t, c, 10)})` }}>✓ {it[2]}</div>}
      </div>
    </div>
  );
};

const Compare: React.FC<VP> = ({ sc, t, accent, rt }) => {
  const L = sc.left || { title: "Before", items: [] }, R = sc.right || { title: "After", items: [] }; const nl = L.items.length;
  const half = (cd: typeof L, right: boolean) => {
    const col = right ? C.green : C.red, first = rt[right ? nl : 0] ?? 0.3, on = right ? t >= first - 0.4 : t < (rt[nl] ?? 99) - 0.4;
    return (
      <div style={{ height: 480, borderRadius: 40, padding: "36px 42px", boxSizing: "border-box", background: on ? (right ? "#0b2a20" : "#2c1022") : "#111833", border: `5px solid ${on ? col : "#33447c"}`, boxShadow: on ? `0 0 60px ${col}66` : "none", opacity: on ? 1 : 0.5, transform: `translateX(${(1 - pop(t, right ? 0.16 : 0.02)) * (right ? 700 : -700)}px) scale(${on ? 1 : 0.96})` }}>
        <div style={{ fontFamily: HEAD, fontSize: fitText(cd.title, 850, 1, 92, 0.47), color: col, lineHeight: 1.15 }}>{cd.title}</div>
        {cd.items.slice(0, 4).map((x, k) => { const p = pop(t, rt[(right ? nl : 0) + k] ?? 1); return <div key={k} style={{ display: "flex", gap: 22, alignItems: "center", marginTop: 26, opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * 120}px)`, fontFamily: SANS, fontWeight: 900, fontSize: 54, lineHeight: 1.12, color: "#fff" }}><span style={{ width: 26, height: 26, flexShrink: 0, borderRadius: 8, background: col, transform: "rotate(45deg)" }} />{x}</div>; })}
      </div>
    );
  };
  return <div style={{ width: 960, display: "flex", flexDirection: "column", gap: 24 }}>{half(L, false)}<div style={{ height: 12, borderRadius: 6, background: accent, boxShadow: `0 0 44px 6px ${accent}`, transform: `scaleX(${ramp(t, 0, 0.35)})` }} />{half(R, true)}</div>;
};

const Stat: React.FC<VP> = ({ sc, t, accent, rt }) => {
  const m = (sc.value || "").match(/^([^0-9]*)([0-9][0-9,.]*)(.*)$/); let shown = sc.value || "";
  if (m) { const dec = (m[2].split(".")[1] || "").length, v = Number(m[2].replace(/,/g, "")) * ramp(t, 0.1, 0.8); shown = m[1] + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]; }
  return (
    <div style={{ width: 960, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 24 }}>
      {sc.heading && <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.15, color: "#fff", opacity: pop(t, 0.02) }}>{sc.heading}</div>}
      <div style={{ fontFamily: HEAD, fontSize: fitText(sc.value || "", 940, 1, 430, 0.5), lineHeight: 1.05, color: accent, textShadow: `0 0 70px ${accent}99`, transform: `scale(${0.6 + 0.4 * pop(t, 0.1, 9) + (t > 0.8 ? 0.12 * (1 - pop(t, 0.8, 9)) : 0)})` }}>{shown}</div>
      {sc.sub && <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, lineHeight: 1.15, color: "#fff", transform: `scale(${pop(t, 0.95)})` }}>{sc.sub}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center", marginTop: 14 }}>{(sc.items || []).slice(0, 3).map((x, k) => <div key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: C.bg, background: accent, borderRadius: 16, padding: "12px 26px", transform: `scale(${pop(t, rt[k] ?? 1.4)})` }}>{x}</div>)}</div>
    </div>
  );
};

const ListView: React.FC<VP> = ({ sc, t, rt, accent, logo }) => {
  const items = (sc.items || []).slice(0, 6), n = items.length; const cur = rt.slice(0, n).filter((x) => t >= x).length - 1; const grid = n >= 4 && items.every((x) => x.length <= 12);
  return (
    <div style={{ width: 960, display: "flex", flexDirection: "column", gap: 26 }}>
      {sc.kicker && <Tag text={sc.kicker} t={t} color={sc.kind === "headline" ? C.red : accent} />}
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>{sc.kind === "tool" && logo && <Tile logo={logo} size={190} style={{ flexShrink: 0, transform: `scale(${pop(t, 0.05)}) rotate(-5deg)` }} />}<Slam text={sc.heading || ""} t={t} at={0.04} accent={accent} max={sc.kind === "headline" ? 104 : 132} lines={sc.kind === "headline" ? 4 : 2} per={0.05} /></div>
      {(sc.kind === "headline" || sc.kind === "tool") && sc.sub && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.dim, opacity: pop(t, 0.4) }}>{sc.sub}</div>}
      <div style={{ display: "grid", gridTemplateColumns: grid ? "1fr 1fr" : "1fr", gap: 24 }}>
        {items.map((x, k) => t < rt[k] ? <div key={k} style={{ height: n > 4 ? 110 : 150 }} /> : (
          <Card key={k} t={t} at={rt[k]} active={k === cur} passed={k < cur} accent={accent} style={{ minHeight: n > 4 ? 110 : 150, boxSizing: "border-box", padding: "20px 32px", display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ width: 82, height: 82, flexShrink: 0, borderRadius: 22, background: k === cur ? accent : "#3b4d8c", color: C.bg, fontFamily: HEAD, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>{sc.kind === "headline" ? "✓" : k + 1}</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: grid ? 60 : n > 4 ? 44 : 52, lineHeight: 1.12, color: "#fff" }}>{x}</div>
          </Card>))}
      </div>
    </div>
  );
};

const Face: React.FC<{ t: number; mood: "shock" | "happy" | "worry"; hi: string; top: number; w?: number }> = ({ t, mood, hi, top, w = 760 }) => {
  const p = pop(t, 0.02, 12);
  return <div style={{ position: "absolute", left: 540 - w / 2 - 30, top: top + (1 - p) * 500 + Math.sin(t * 5) * 10, transform: `rotate(${Math.sin(t * 2.6) * 3}deg)`, transformOrigin: "50% 90%" }}><Robot mood={mood} hi={hi} style={{ position: "relative", width: w, height: w * 1.2 }} /></div>;
};

/** free height left in the 1180 px content zone: the caption picture goes there, else under the captions */
const freeSpace = (sc: BScene) => {
  const n = Math.min(6, sc.items?.length || 0), title = sc.heading ? 160 : 0;
  if (sc.kind === "demo") return 1180 - title - (sc.demo === "approve" ? 700 : sc.demo === "chat" ? ((sc.items || [])[2] ? 820 : 640) : 860);
  if (sc.kind === "split" || sc.kind === "compare" || sc.kind === "stat") return 0;
  const grid = n >= 4 && (sc.items || []).every((x) => x.length <= 12);
  return 1180 - (sc.kicker ? 90 : 0) - ((sc.heading || "").length > 18 ? 320 : 170) - (sc.sub ? 80 : 0) - (grid ? Math.ceil(n / 2) : n) * (n > 4 ? 134 : 174);
};
const picBox = (sc: BScene) => {
  if (sc.kind === "intro" || sc.kind === "quote" || sc.kind === "chapter") return { size: 230, x: 890, y: 950 };
  const free = freeSpace(sc); return free >= 250 ? { size: Math.min(320, free - 30), x: 540, y: 1385 - Math.min(320, free - 30) / 2 } : { size: 230, x: 540, y: 1690 };
};
const CaptionPic: React.FC<{ p: Pic; t: number; sc: BScene; accent: string }> = ({ p, t, sc, accent }) => {
  const b = picBox(sc), s = pop(t, p.at, 9) * (1 - ramp(t, p.to - 0.12, p.to)), d = t - p.at;
  return <div style={{ position: "absolute", left: b.x - b.size / 2, top: b.y - b.size / 2 + Math.sin(d * 3) * 8, width: b.size, height: b.size, transform: `scale(${s}) rotate(${(1 - Math.min(1, s)) * -25 + Math.sin(d * 2.4) * 4}deg)` }}>
    <div style={{ position: "absolute", inset: -b.size * 0.25, background: `radial-gradient(circle, ${accent}55, transparent 65%)` }} /><Img src={staticFile(`aibrief/pics/${p.pic}.png`)} style={{ position: "relative", width: "100%", height: "100%", filter: "drop-shadow(0 0 3px rgba(255,255,255,.75)) drop-shadow(0 10px 14px rgba(0,0,0,.5))" }} />
  </div>;
};

const View: React.FC<VP> = (p) => {
  const { sc, t, accent, logo, mood = "shock" } = p;
  if (sc.kind === "intro" || sc.kind === "chapter" || sc.kind === "quote") {
    return (
      <AbsoluteFill>
        <Face t={t} mood={sc.kind === "quote" ? "happy" : mood} hi={accent} top={840} />
        {logo && sc.kind !== "quote" && <Tile logo={logo} size={250} style={{ position: "absolute", left: 90, top: 1130, transform: `scale(${pop(t, 0.35, 10)}) rotate(${-8 + Math.sin(t * 3) * 3}deg)` }} />}
        <div style={{ position: "absolute", left: 60, top: 250, display: "flex", flexDirection: "column", gap: 24 }}>
          {(sc.kicker || sc.kind === "chapter") && <Tag text={sc.kicker || "NEXT UP"} t={t} color={C.blue} />}
          <Slam text={sc.heading || ""} t={t} at={0.06} accent={accent} max={sc.kind === "intro" ? 200 : 210} lines={(sc.heading || "").length > 50 ? 5 : 3} />
          {sc.sub && <div style={{ alignSelf: "flex-start", fontFamily: SANS, fontWeight: 900, fontSize: Math.min(46, 1500 / sc.sub.length), color: C.bg, background: "#fff", borderRadius: 12, padding: "10px 24px", whiteSpace: "nowrap", transform: `scale(${pop(t, 0.75)})`, transformOrigin: "0 50%" }}>{sc.sub}</div>}
        </div>
      </AbsoluteFill>
    );
  }
  const inner = sc.kind === "demo" ? <Demo {...p} /> : sc.kind === "split" ? <Split {...p} /> : sc.kind === "compare" ? <Compare {...p} /> : sc.kind === "stat" ? <Stat {...p} /> : <ListView {...p} />;
  const titled = sc.kind === "demo" || sc.kind === "split" || sc.kind === "compare";
  return (
    <div style={{ position: "absolute", left: 60, top: 220, width: 960, height: 1180, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26 }}>
      {titled && sc.heading && <Slam text={sc.heading} t={t} at={0.03} accent={accent} max={120} lines={1} per={0.05} />}{inner}{freeSpace(sc) >= 250 && <div style={{ height: Math.min(320, freeSpace(sc) - 30), flexShrink: 0 }} />}
    </div>
  );
};

/** word-by-word captions: 1-3 words, current word bounces and glows */
const Captions: React.FC<{ text: string; t: number; start: number; end: number; accent: string }> = ({ text, t, start, end, accent }) => {
  const words = text.split(/\s+/).filter(Boolean); const w = words.map((x) => x.length + 2 + (/[.,:?!]$/.test(x) ? 3 : 0)); const total = w.reduce((a, b) => a + b, 0);
  let acc = 0; const at = w.map((x) => { const s = start + (acc / total) * (end - start); acc += x; return s; });
  const chunks: number[][] = []; let cur: number[] = [];
  words.forEach((x, i) => { const len = cur.reduce((n, k) => n + words[k].length + 1, 0) + x.length; if (cur.length && (cur.length >= 3 || len > 17 || /[.,:?!]$/.test(words[cur[cur.length - 1]]))) { chunks.push(cur); cur = []; } cur.push(i); }); if (cur.length) chunks.push(cur);
  let on = 0; at.forEach((s, i) => { if (t >= s) on = i; }); const ch = chunks.find((k) => k.includes(on)) || chunks[0];
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1440, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 36, fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1.15 }}>
      {ch.map((i) => { const hot = i === on, p = pop(t, at[i], 9), x = words[i]; return <span key={i} style={{ display: "inline-block", visibility: t >= at[i] ? "visible" : "hidden", transform: `scale(${(hot ? 1.08 : 1) * (0.7 + 0.3 * p)})`, color: hot ? accent : "#fff", textShadow: hot ? `0 0 30px ${accent}, 0 6px 0 #000` : "0 6px 0 #000", WebkitTextStroke: "14px #050814", paintOrder: "stroke fill" }}>{/[./]\w/.test(x) ? x : x.toUpperCase()}</span>; })}
    </div>
  );
};

const CUT = 0.18; // half whip-pan
export const BriefShortFX: React.FC<{ brief: Brief }> = ({ brief }) => {
  const [h] = useState(() => delayRender("short fonts"));
  useEffect(() => {
    Promise.all([["FxHead", "fonts/Anton-Regular.ttf", "400"], ["FxSans", "fonts/Inter-Black.otf", "900"], ["FxSans", "fonts/Inter-ExtraBold.otf", "800"], ["FxSans", "fonts/Inter-SemiBold.otf", "600"]].map(([n, f, weight]) =>
      new FontFace(n, `url(${staticFile(f)})`, { weight }).load().then((ff) => document.fonts.add(ff)))).catch(() => undefined).then(() => continueRender(h));
  }, [h]);
  const t = useCurrentFrame() / FPS;
  const plan = useMemo(() => {
    const tm = briefTimeline(brief, SHORT_OUTRO); const endAt = tm.total - SHORT_OUTRO;
    const scenes = brief.scenes.map((sc, i) => {
      const s = tm.scenes[i], len = s.end - s.start;
      const items = sc.kind === "compare" ? [...(sc.left?.items || []), ...(sc.right?.items || [])] : (sc.items || []).slice(0, 6);
      let rt = itemTimes(items, s.lines, s.start);
      if (sc.kind === "compare" && s.lines.length > 1) { // left items during the first half of the lines, right items after
        const nl = sc.left?.items.length || 0, cut = Math.ceil(s.lines.length / 2), a = s.lines.slice(0, cut), b = s.lines.slice(cut);
        rt = [...itemTimes(items.slice(0, nl), a, s.start), ...itemTimes(items.slice(nl), b, s.start)];
      }
      // camera beats: every reveal, plus filler so nothing stands still longer than ~2.4 s
      const beats = [...new Set([0.05, ...(sc.kind === "intro" || sc.kind === "quote" || sc.kind === "chapter" ? [] : rt)])].filter((x) => x < len).sort((x, y) => x - y); const full: number[] = [];
      beats.forEach((b, k) => { full.push(b); let x = b; const next = beats[k + 1] ?? len; while (next - x > 2.4) { x += Math.min(2, (next - x) / 2); full.push(x); } });
      return { sc, ...s, len, rt, full, pics: picsFor(s.lines, s.end - CUT), accent: [C.yellow, C.green, C.blue][i % 3] };
    });
    const hits = scenes.flatMap((s) => (s.sc.kind === "intro" ? [s.start + 0.3] : s.sc.kind === "stat" ? [s.start + 0.8] : s.sc.demo === "approve" ? [s.start + (s.rt[0] ?? 0.4) + 0.8] : []));
    return { tm, endAt, scenes, hits };
  }, [brief]);
  const { tm, endAt, scenes, hits } = plan;
  const all = tm.scenes.flatMap((s) => s.lines); const active = all.find((l) => t >= l.start && t < l.end + 0.2);
  const brand = findLogo(brief.title, ...brief.scenes.map((s) => s.heading || ""));
  const now = scenes.find((s) => t < s.end) ?? scenes[scenes.length - 1];
  let sx = 0, sy = 0, flash = 0; for (const b of hits) { const d = t - b; if (d >= 0 && d < 0.4) { const k = (1 - d / 0.4) ** 2 * 20; const f = Math.round(t * FPS); sx += (random(`x${f}`) - 0.5) * 2 * k; sy += (random(`y${f}`) - 0.5) * 2 * k; flash = Math.max(flash, 0.35 * (1 - d / 0.15)); } }
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <Backdrop t={t} accent={now.accent} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        {scenes.map((s, i) => {
          const last = i === scenes.length - 1, local = t - s.start; if (t < s.start - (i ? CUT : 0) || t > s.end + CUT) return null;
          const inn = i ? Easing.out(Easing.cubic)(ramp(t, s.start - CUT, s.start + CUT)) : 1, out = Easing.in(Easing.cubic)(ramp(t, s.end - CUT, s.end + CUT));
          const off = (1 - inn) * 1 - out, vert = (off > 0 ? i : i + 1) % 2 === 0; const mv = off * (vert ? 1920 : 1080);
          let z = 0.94, y = 0; s.full.forEach((b, k) => { const p = local < b ? 0 : Easing.out(Easing.cubic)(ramp(local, b, b + 0.4)); const list = s.sc.kind !== "intro" && s.sc.kind !== "quote"; const tz = k === 0 ? 0.94 : [1.0, 0.95, 1.02][k % 3]; const ty = !list || k === 0 ? 0 : s.sc.demo === "call" ? [0, -46, -16][k % 3] : [14, -18, 0][k % 3]; z += (tz - z) * p; y += (ty - y) * p; });
          z *= 1 + 0.03 * ramp(local, 0, s.len); // slow Ken Burns push under everything
          const blur = Math.min(16, Math.abs(off) * 26);
          return (
            <AbsoluteFill key={i} style={{ transform: `translate${vert ? "Y" : "X"}(${mv}px)`, filter: blur > 0.6 ? `blur(${blur}px)` : undefined, opacity: last && t > s.end ? 0 : 1 }}>
              <AbsoluteFill style={{ transform: `translateY(${y}px) scale(${z})`, transformOrigin: "50% 42%" }}><View sc={s.sc} t={local} len={s.len} rt={s.rt} accent={s.accent} logo={findLogo(s.sc.heading || "", s.sc.sub || "") ?? brand} mood={brief.cover?.mood} /></AbsoluteFill>
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      {t < endAt && <>
        <div style={{ position: "absolute", left: 60, top: 84, fontFamily: SANS, fontWeight: 900, fontSize: 30, color: "#fff" }}>Synapse Explorer <span style={{ color: C.blue }}>AI Daily</span></div>
        <div style={{ position: "absolute", left: 0, top: 0, height: 12, width: `${(t / endAt) * 100}%`, background: `linear-gradient(90deg, ${C.blue}, ${C.green})`, boxShadow: `0 0 20px ${C.blue}` }} />
        {scenes.map((s, i) => s.pics.map((p, k) => t >= p.at && t < p.to ? <CaptionPic key={`${i}-${k}`} p={p} t={t} sc={s.sc} accent={s.accent} /> : null))}
        {active && <Captions text={active.line.text} t={t} start={active.start} end={active.end} accent={now.accent} />}
      </>}
      {t >= endAt - 0.1 && <AbsoluteFill>
        <Face t={t - endAt} mood="happy" hi={C.green} top={960} w={640} />
        <div style={{ position: "absolute", left: 60, top: 320 }}><Slam text="Full breakdown on the channel" t={t - endAt} accent={C.yellow} max={180} lines={3} per={0.06} /></div>
        <div style={{ position: "absolute", left: 60, top: 860, fontFamily: HEAD, fontSize: 92, color: "#fff", background: "#ff2338", borderRadius: 26, padding: "10px 48px", transform: `scale(${pop(t - endAt, 0.5, 9) * (1 + Math.sin(t * 8) * 0.025)})`, boxShadow: "0 0 60px #ff2338aa" }}>SUBSCRIBE</div>
      </AbsoluteFill>}
      {brief.cover && t < 0.5 && <AbsoluteFill style={{ transform: `translateX(${-1080 * Easing.in(Easing.cubic)(ramp(t, 0.3, 0.5))}px) scale(${1 + t * 0.08})` }}><AIBriefCover brief={brief} thumb={brief.cover} /></AbsoluteFill>}

      {/* SFX: files peak at -4 dB, so 0.13-0.16 = about -20 dB peak, well under the voice */}
      {[...scenes.slice(1).map((s) => s.start), endAt].map((at, i) => <Sequence key={`w${i}`} from={Math.max(0, Math.round((at - 0.42) * FPS))} durationInFrames={36}><Audio src={staticFile(SFX.woosh)} volume={0.16} /></Sequence>)}
      {scenes.flatMap((s, i) => (s.sc.kind === "intro" || s.sc.kind === "quote" ? [] : s.rt).map((x, k) => <Sequence key={`p${i}-${k}`} from={Math.round((s.start + x) * FPS)} durationInFrames={6}><Audio src={staticFile(SFX.uiPop)} volume={0.13} /></Sequence>))}
      {hits.map((x, i) => <Sequence key={`b${i}`} from={Math.round(x * FPS)} durationInFrames={39}><Audio src={staticFile(FUN.boom)} volume={0.18} /></Sequence>)}
      {scenes.filter((s) => s.sc.kind === "split").map((s, i) => <Sequence key={`t${i}`} from={Math.round((s.start + (s.rt[0] ?? 0.3)) * FPS)} durationInFrames={35}><Audio src={staticFile(SFX.typing)} volume={0.1} /></Sequence>)}
      {all.map((l, i) => l.line.audio ? <Sequence key={`v${i}`} from={Math.round(l.start * FPS)} durationInFrames={Math.ceil((l.end - l.start + 0.3) * FPS)}><Audio src={staticFile(`${brief.folder}/${l.line.audio}`)} /></Sequence> : null)}
      <Audio src={staticFile(`synapse/bgm/${MUSIC}.mp3`)} loop volume={(f) => { const g = f / FPS; const fade = Math.min(1, g / 0.6, (tm.total - g) / 1.5); return Math.max(0, fade) * (all.some((l) => g >= l.start - 0.2 && g < l.end + 0.2) ? 0.11 : 0.15); }} />
    </AbsoluteFill>
  );
};
