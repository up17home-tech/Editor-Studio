import React, { useEffect, useState } from "react";
import { CaptionActivePop } from "../components/remocn/caption-active-pop";
import type { Caption } from "../lib/remocn/captions-shim";
import {
  AbsoluteFill,
  Audio,
  Freeze,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Before → After practice edits of the saved style-reference reels (references/INDEX.md #1–#9).
// Timeline: hook (1.3s) → BEFORE original (4s) → wipe → AFTER full edit → side-by-side → CTA.

export const FPS = 30;
const FONT = '"RBInter", "RBDeva", "Noto Color Emoji", system-ui, Arial, sans-serif';
const SERIF = '"RBPlay", Georgia, serif';
const TEXT = "#EEF1F6";
const MUTED = "#A3ACBB";
const GREEN = "#10B981";
const AMBER = "#F59E0B";
const RED = "#F43F5E";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Cap = { s: number; e: number; t: string };
export type Txt = { s: number; e: number; t: string; sub?: string; pos?: "top" | "mid" | "low"; style?: "bold" | "serif" | "chip" };
export type RefProps = {
  src: string;
  srcDur: number; // seconds of source available
  landscape?: boolean; // 16:9 source
  rotate?: number; // css rotation for sideways-stored sources
  inS: number; // after: source in-point (s)
  outS: number; // after: source out-point (s)
  beforeS?: number; // which source second the BEFORE starts at
  niche: string;
  hook: string;
  grade: string; // css filter for AFTER
  tint?: string; // overlay colour (soft-light)
  letterbox?: boolean;
  grain?: boolean;
  leaks?: number[]; // light-leak times (s, relative to after)
  punches?: number[]; // punch-in zoom pulses (s, relative to after)
  flashes?: number[]; // white flash + woosh (s, relative to after)
  stepPrint?: [number, number][]; // step-print ranges (s, relative to after)
  bwDrag?: [number, number][]; // B&W shutter-drag ranges (s, relative to after)
  shake?: number[]; // impact shakes
  zoomDrift?: number; // slow push-in amount over the after section
  focusY?: number; // object-position Y % for crop moves
  caps?: Caption[]; // word captions (ms, relative to after start) — remocn caption-active-pop
  texts?: Txt[]; // titles (s, relative to after)
  srcVol?: number; // original audio volume in AFTER
  bgm?: number; // bgm volume (0 = none)
  edits: string[]; // what was done (shown at the end)
};

const useFonts = () => {
  const [h] = useState(() => delayRender("refedit fonts"));
  useEffect(() => {
    const list = [
      new FontFace("RBInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }),
      new FontFace("RBInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }),
      new FontFace("RBInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "400 700" }),
      new FontFace("RBPlay", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }),
      new FontFace("Noto Color Emoji", `url(${staticFile("fonts/NotoColorEmoji.ttf")})`),
    ];
    Promise.all(list.map((f) => f.load().catch(() => null)))
      .then((fs) => {
        fs.forEach((x) => x && document.fonts.add(x));
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, [h]);
};

export const HOOK = 40;
export const BEFORE = 120;
export const WIPE = 18;
export const COMPARE = 105;
export const CTA = 84;
export const refFrames = (p: RefProps) =>
  HOOK + BEFORE + Math.round((p.outS - p.inS) * FPS) + COMPARE + CTA - WIPE;

// ---------- media layer: handles landscape / sideways / crop ----------
const Media: React.FC<{ p: RefProps; startS: number; filter?: string; vol?: number; fit?: "cover" | "fit"; muted?: boolean; rate?: number }> = ({
  p,
  startS,
  filter,
  vol = 1,
  fit = "cover",
  muted,
  rate = 1,
}) => {
  const startFrom = Math.max(0, Math.round(startS * FPS));
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${p.focusY ?? 50}%` };
  const vid = (m: boolean, st: React.CSSProperties) => (
    <OffthreadVideo src={staticFile(p.src)} startFrom={startFrom} muted={m} volume={vol} playbackRate={rate} style={st} />
  );
  if (p.rotate || p.landscape) {
    // landscape frame inside 1080 wide; sideways sources are rotated into it
    const W = 1080;
    const H = Math.round((1080 * 9) / 16);
    const inner = (m: boolean) =>
      p.rotate ? (
        <div style={{ position: "absolute", left: (W - H) / 2, top: (H - W) / 2, width: H, height: W, transform: `rotate(${p.rotate}deg)` }}>
          {vid(m, { width: "100%", height: "100%", objectFit: "cover" })}
        </div>
      ) : (
        vid(m, { width: "100%", height: "100%", objectFit: "cover" })
      );
    if (fit === "fit") {
      return (
        <AbsoluteFill style={{ background: "#000", filter }}>
          <div style={{ position: "absolute", left: 0, top: (1920 - H) / 2, width: W, height: H, overflow: "hidden" }}>{inner(!!muted)}</div>
        </AbsoluteFill>
      );
    }
    // AFTER: blurred fill + larger centred frame (zoomed to 1.32 → 1426x802 crop window)
    const S = 1.62;
    return (
      <AbsoluteFill style={{ background: "#000", filter }}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: (W - W * 3.2) / 2, top: (1920 - H * 3.2) / 2, width: W * 3.2, height: H * 3.2, filter: "blur(38px) brightness(0.55) saturate(1.2)" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(3.2)`, transformOrigin: "0 0" }}>{inner(true)}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: (W - W * S) / 2, top: (1920 - H * S) / 2, width: W * S, height: H * S, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
          <div style={{ width: W, height: H, transform: `scale(${S})`, transformOrigin: "0 0", position: "relative" }}>{inner(!!muted)}</div>
        </div>
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={{ filter }}>{vid(!!muted, style)}</AbsoluteFill>;
};

// ---------- small UI ----------
export const Label: React.FC<{ kind: "before" | "after"; from: number }> = ({ kind, from }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - from, fps, config: { damping: 14, stiffness: 180 } });
  const c = kind === "before" ? RED : GREEN;
  return (
    <div
      style={{
        position: "absolute",
        top: 120,
        left: 60,
        padding: "14px 30px",
        borderRadius: 999,
        background: "rgba(6,8,14,.72)",
        border: `3px solid ${c}`,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 46,
        letterSpacing: 4,
        color: TEXT,
        display: "flex",
        alignItems: "center",
        gap: 16,
        transform: `translateX(${interpolate(s, [0, 1], [-420, 0])}px)`,
      }}
    >
      <div style={{ width: 22, height: 22, borderRadius: 11, background: c }} />
      {kind === "before" ? "BEFORE" : "AFTER"}
    </div>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 8;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.22, pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const Leak: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 2, at + 8, at + 30], [0, 0.85, 0], clamp);
  if (o <= 0) return null;
  const x = interpolate(f, [at - 2, at + 30], [-20, 120]);
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: "screen",
        opacity: o,
        background: `radial-gradient(circle at ${x}% 30%, rgba(255,150,60,.95), rgba(255,60,90,.45) 30%, rgba(0,0,0,0) 60%)`,
      }}
    />
  );
};

const Flash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 1, at, at + 5], [0, 0.9, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o }} /> : null;
};

const Title: React.FC<{ x: Txt; from: number; to: number }> = ({ x, from, to }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - from, fps, config: { damping: 13, stiffness: 160 } });
  const out = interpolate(f, [to - 8, to], [1, 0], clamp);
  const top = x.pos === "top" ? 300 : x.pos === "mid" ? 820 : 1330;
  if (x.style === "chip") {
    return (
      <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
        <div
          style={{
            transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
            opacity: Math.min(1, s * 1.5),
            background: "rgba(255,255,255,.94)",
            color: "#0B0F17",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            padding: "18px 34px",
            borderRadius: 26,
            boxShadow: "0 18px 40px rgba(0,0,0,.35)",
            textAlign: "center",
          }}
        >
          {x.t}
          {x.sub ? <div style={{ fontWeight: 700, fontSize: 30, color: "#4B5563", marginTop: 4 }}>{x.sub}</div> : null}
        </div>
      </div>
    );
  }
  const serif = x.style === "serif";
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", opacity: out }}>
      <div
        style={{
          fontFamily: serif ? SERIF : FONT,
          fontStyle: serif ? "italic" : "normal",
          fontWeight: serif ? 400 : 900,
          fontSize: serif ? 108 : 92,
          lineHeight: 1.02,
          letterSpacing: serif ? 0 : -2,
          color: TEXT,
          textShadow: "0 6px 30px rgba(0,0,0,.65)",
          opacity: Math.min(1, s * 1.4),
          transform: `translateY(${interpolate(s, [0, 1], [60, 0])}px)`,
          filter: `blur(${interpolate(s, [0, 1], [10, 0])}px)`,
        }}
      >
        {x.t}
      </div>
      {x.sub ? (
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: serif ? 10 : 3,
            textTransform: "uppercase",
            color: serif ? "#F5E6C8" : AMBER,
            textShadow: "0 4px 18px rgba(0,0,0,.7)",
            opacity: interpolate(f, [from + 8, from + 20], [0, 1], clamp),
          }}
        >
          {x.sub}
        </div>
      ) : null}
    </div>
  );
};

export const Captions: React.FC<{ caps: Cap[]; inS: number; letterbox?: boolean }> = ({ caps, inS, letterbox }) => {
  const f = useCurrentFrame();
  const t = f / FPS + inS;
  const c = caps.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const words = c.t.split(" ");
  const local = (t - c.s) / Math.max(0.3, c.e - c.s);
  const active = Math.min(words.length - 1, Math.floor(local * words.length));
  const pop = interpolate(f - Math.round((c.s - inS) * FPS), [0, 5], [0.8, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: letterbox ? 1380 : 1290, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `scale(${pop})`,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 64,
          lineHeight: 1.15,
          textAlign: "center",
          color: "#fff",
          WebkitTextStroke: "2px rgba(0,0,0,.55)",
          textShadow: "0 5px 0 rgba(0,0,0,.55), 0 10px 30px rgba(0,0,0,.6)",
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={{ color: i === active ? AMBER : "#fff" }}>
            {w}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------- AFTER section ----------
const After: React.FC<{ p: RefProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const len = Math.round((p.outS - p.inS) * FPS);
  const inR = (r?: [number, number][]) => (r || []).find(([a, b]) => f >= a * FPS && f < b * FPS);
  const step = inR(p.stepPrint);
  const drag = inR(p.bwDrag);

  // punch-in pulses + slow drift
  let scale = 1 + (p.zoomDrift ?? 0.06) * (f / Math.max(1, len));
  for (const t of p.punches || []) {
    const d = f - t * FPS;
    if (d >= 0 && d < 20) scale += 0.14 * Math.exp(-d / 6);
  }
  let sx = 0;
  let sy = 0;
  for (const t of p.shake || []) {
    const d = f - t * FPS;
    if (d >= 0 && d < 10) {
      const a = 18 * (1 - d / 10);
      sx += (random(`x${t}${d}`) - 0.5) * a * 2;
      sy += (random(`y${t}${d}`) - 0.5) * a * 2;
    }
  }

  const baseFilter = drag ? `${p.grade} grayscale(1) contrast(1.25)` : p.grade;
  const srcAt = (frameInAfter: number) => p.inS + frameInAfter / FPS;

  let body: React.ReactNode;
  if (step) {
    const held = Math.floor(f / 3) * 3; // step-print: hold every frame x3
    body = (
      <Freeze frame={held}>
        <Media p={p} startS={p.inS} filter={baseFilter} muted />
      </Freeze>
    );
  } else if (drag) {
    // shutter-drag: current frame + 2 ghost trails
    body = (
      <>
        <Freeze frame={Math.max(0, f - 6)}>
          <Media p={p} startS={p.inS} filter={baseFilter} muted />
        </Freeze>
        <AbsoluteFill style={{ opacity: 0.55 }}>
          <Freeze frame={Math.max(0, f - 3)}>
            <Media p={p} startS={p.inS} filter={baseFilter} muted />
          </Freeze>
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: 0.6 }}>
          <Media p={p} startS={p.inS} filter={baseFilter} muted />
        </AbsoluteFill>
      </>
    );
  } else {
    body = <Media p={p} startS={p.inS} filter={baseFilter} muted />;
  }
  void srcAt;

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${scale})` }}>{body}</AbsoluteFill>
      {/* original sound runs continuously underneath the visual effects */}
      <Audio src={staticFile(p.src)} startFrom={Math.round(p.inS * FPS)} volume={p.srcVol ?? 1} />
      {p.tint ? <AbsoluteFill style={{ background: p.tint, mixBlendMode: "soft-light", opacity: 0.72 }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
      {p.grain ? <Grain /> : null}
      {(p.leaks || []).map((t) => (
        <Leak key={t} at={t * FPS} />
      ))}
      {p.letterbox ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 170, background: "#000" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "#000" }} />
        </>
      ) : null}
      {(p.flashes || []).map((t) => (
        <Flash key={t} at={t * FPS} />
      ))}
      {(p.texts || []).map((x, i) => (
        <Sequence key={i} from={0} durationInFrames={len}>
          {f >= x.s * FPS && f < x.e * FPS ? <Title x={x} from={Math.round(x.s * FPS)} to={Math.round(x.e * FPS)} /> : null}
        </Sequence>
      ))}
      {p.caps && p.caps.length ? (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1240, paddingInline: 80, fontFamily: FONT }}>
          <CaptionActivePop captions={p.caps} fontSize={68} fontWeight={900} activeColor={AMBER} popScale={1.15} combineTokensWithinMilliseconds={1400} />
        </AbsoluteFill>
      ) : null}
      {(p.flashes || []).map((t) => (
        <Sequence key={`w${t}`} from={Math.max(0, Math.round(t * FPS) - 6)} durationInFrames={30}>
          <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.55} />
        </Sequence>
      ))}
      {(p.shake || []).map((t) => (
        <Sequence key={`s${t}`} from={Math.round(t * FPS)} durationInFrames={20}>
          <Audio src={staticFile("sfx/re/snap.wav")} volume={0.7} />
        </Sequence>
      ))}
      {(p.texts || []).map((x, i) => (
        <Sequence key={`p${i}`} from={Math.round(x.s * FPS)} durationInFrames={15}>
          <Audio src={staticFile("sfx/re/ui-pop.wav")} volume={0.45} />
        </Sequence>
      ))}
      {p.bgm ? <Audio src={staticFile("daily/bgm/output003.mp3")} volume={p.bgm} /> : null}
      <Label kind="after" from={0} />
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const RefBeforeAfter: React.FC<RefProps> = (p) => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = Math.round((p.outS - p.inS) * FPS);
  const aStart = HOOK + BEFORE - WIPE;
  const cStart = aStart + len;
  const ctaStart = cStart + COMPARE;
  const wipe = interpolate(f, [aStart, aStart + WIPE], [0, 1], clamp);
  const ease = 1 - Math.pow(1 - wipe, 3);
  const hs = spring({ frame: f, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ background: "#06080E", fontFamily: FONT }}>
      {/* HOOK */}
      <Sequence durationInFrames={HOOK + 6}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, background: "radial-gradient(circle at 50% 40%, #142033, #06080E 70%)" }}>
          <div style={{ fontWeight: 800, fontSize: 38, letterSpacing: 8, color: AMBER, opacity: hs }}>{p.niche.toUpperCase()}</div>
          <div style={{ fontWeight: 900, fontSize: 104, color: TEXT, textAlign: "center", lineHeight: 1.02, letterSpacing: -2, transform: `scale(${interpolate(hs, [0, 1], [0.8, 1])})`, opacity: hs, padding: "0 70px" }}>
            {p.hook}
          </div>
          <div style={{ display: "flex", gap: 24, alignItems: "center", fontWeight: 900, fontSize: 52, opacity: interpolate(f, [12, 22], [0, 1], clamp) }}>
            <span style={{ color: RED }}>BEFORE</span>
            <span style={{ color: MUTED }}>→</span>
            <span style={{ color: GREEN }}>AFTER</span>
          </div>
        </AbsoluteFill>
        <Audio src={staticFile("sfx/re/riser.wav")} volume={0.45} />
      </Sequence>

      {/* BEFORE (original, untouched) */}
      <Sequence from={HOOK} durationInFrames={BEFORE}>
        <Media p={p.rotate ? { ...p, rotate: undefined } : p} startS={p.beforeS ?? p.inS} fit="fit" />
        <Label kind="before" from={0} />
        <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center", color: MUTED, fontWeight: 700, fontSize: 36, textShadow: "0 3px 12px #000" }}>
          Original clip · no edit
        </div>
      </Sequence>

      {/* AFTER (revealed by a diagonal wipe) */}
      <Sequence from={aStart} durationInFrames={len}>
        <AbsoluteFill style={{ clipPath: wipe < 1 ? `polygon(0 0, ${ease * 140}% 0, ${ease * 140 - 40}% 100%, 0 100%)` : undefined }}>
          <After p={p} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={aStart - 4} durationInFrames={30}>
        <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.8} />
      </Sequence>
      {wipe > 0 && wipe < 1 ? (
        <div style={{ position: "absolute", top: -200, bottom: -200, width: 14, left: `${(ease * 140 - 20) * 10.8}px`, background: "#fff", boxShadow: "0 0 40px 12px rgba(255,255,255,.7)", transform: "rotate(12deg)" }} />
      ) : null}

      {/* SIDE BY SIDE */}
      <Sequence from={cStart} durationInFrames={COMPARE}>
        <Compare p={p} />
      </Sequence>

      {/* CTA */}
      <Sequence from={ctaStart} durationInFrames={CTA}>
        <End p={p} />
      </Sequence>
    </AbsoluteFill>
  );
};

const Compare: React.FC<{ p: RefProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const split = interpolate(f, [0, 70], [0.15, 0.85], { ...clamp, easing: (t) => 0.5 - Math.cos(Math.PI * t) / 2 });
  const mid = Math.max(p.inS, (p.inS + p.outS) / 2 - 1);
  return (
    <AbsoluteFill>
      <Media p={p} startS={mid} muted fit={p.landscape || p.rotate ? "fit" : "cover"} />
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${split * 100}%)` }}>
        <Media p={p} startS={mid} muted filter={p.grade} />
        {p.tint ? <AbsoluteFill style={{ background: p.tint, mixBlendMode: "soft-light", opacity: 0.72 }} /> : null}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: `${split * 100}%`, width: 8, marginLeft: -4, background: "#fff", boxShadow: "0 0 30px rgba(255,255,255,.8)" }} />
      <div style={{ position: "absolute", top: 130, left: 40, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: RED, textShadow: "0 3px 12px #000" }}>BEFORE</div>
      <div style={{ position: "absolute", top: 130, right: 40, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: GREEN, textShadow: "0 3px 12px #000" }}>AFTER</div>
      <Audio src={staticFile("sfx/re/ui-riser.wav")} volume={0.4} />
      {p.bgm ? <Audio src={staticFile("daily/bgm/output003.mp3")} startFrom={300} volume={p.bgm} /> : <Audio src={staticFile(p.src)} startFrom={Math.round(mid * FPS)} volume={0.6} />}
    </AbsoluteFill>
  );
};

const End: React.FC<{ p: RefProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - d, fps, config: { damping: 14, stiffness: 170 } });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #132033, #06080E 72%)", justifyContent: "center", alignItems: "center", padding: 70 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: AMBER, opacity: s(0) }}>WHAT WE DID</div>
      <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
        {p.edits.map((e, i) => (
          <div
            key={i}
            style={{
              opacity: s(4 + i * 4),
              transform: `translateX(${interpolate(s(4 + i * 4), [0, 1], [-80, 0])}px)`,
              background: "#0D111B",
              border: "2px solid #1E293B",
              borderRadius: 22,
              padding: "18px 26px",
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 36,
              color: TEXT,
              display: "flex",
              gap: 16,
            }}
          >
            <span style={{ color: GREEN }}>✓</span>
            {e}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 50, fontFamily: FONT, fontWeight: 900, fontSize: 60, color: TEXT, opacity: s(30), textAlign: "center" }}>LeadPilot AI Agency</div>
      <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 800, fontSize: 42, color: GREEN, opacity: s(36) }}>WhatsApp +91 84306 53187</div>
      <div style={{ position: "absolute", bottom: 70, fontFamily: FONT, fontWeight: 600, fontSize: 24, color: "#6B7280" }}>Practice edit · footage © original creator</div>
      <Audio src={staticFile("sfx/re/ui-pops.wav")} volume={0.4} />
    </AbsoluteFill>
  );
};
