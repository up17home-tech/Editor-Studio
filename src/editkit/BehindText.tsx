import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CHUNKS } from "../captions/CaptionedClip";

// "Text behind subject" edit: background video → big keyword (behind) → cut-out person (fg.webm, alpha)
// → small captions + floating UI cards in front.
export const BEHIND_FRAMES = 300;
const INTER = "Inter, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Big = { at: number; out: number; text: string; look: "cyan" | "red" | "white" | "gold" };
const BIG: Big[] = [
  { at: 0.7, out: 1.7, text: "NAMASTE", look: "white" },
  { at: 2.05, out: 3.3, text: "GROW", look: "cyan" },
  { at: 3.3, out: 5.1, text: "TAILORED", look: "gold" },
  { at: 5.6, out: 6.6, text: "WAITING?", look: "red" },
  { at: 7.5, out: 8.2, text: "TODAY", look: "cyan" },
  { at: 9.35, out: 10.1, text: "HEIGHTS", look: "gold" },
];
const LOOK: Record<Big["look"], React.CSSProperties> = {
  cyan: { color: "#7ff6ff", textShadow: "0 0 40px rgba(60,230,255,.85), 0 0 90px rgba(60,230,255,.5)" },
  red: { color: "#e3122d", textShadow: "0 10px 40px rgba(0,0,0,.45)" },
  white: { color: "#ffffff", textShadow: "0 10px 50px rgba(0,0,0,.45)" },
  gold: { background: "linear-gradient(180deg,#ffe29a,#ff9b2f)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 10px 30px rgba(0,0,0,.4))" },
};

const BigWord: React.FC<{ b: Big }> = ({ b }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = Math.round(b.at * fps), e = Math.round(b.out * fps);
  if (f < s || f > e + 6) return null;
  const sp = spring({ frame: f - s, fps, config: { damping: 14, stiffness: 160 } });
  const out = interpolate(f, [e, e + 6], [1, 0], clamp);
  const len = b.text.length;
  const size = Math.min(320, 1010 / (len * 0.66));
  return (
    <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: size, letterSpacing: -6, lineHeight: 1, opacity: Math.min(sp * 1.4, 1) * out, transform: `scale(${0.75 + 0.25 * sp}) translateY(${(1 - sp) * 60}px)`, filter: `blur(${(1 - sp) * 14}px)`, ...LOOK[b.look] }}>
      {b.text}
    </div>
  );
};

const SmallCaption: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const all = CHUNKS.flatMap((c) => c.words.map((w) => ({ t: w.t, at: w.at })));
  const i = all.findIndex((w, k) => t >= w.at && (k === all.length - 1 || t < all[k + 1].at));
  if (i < 0 || t > 10.1) return null;
  const w = all[i];
  const a = interpolate(t, [w.at, w.at + 0.08], [0, 1], clamp);
  return <div style={{ position: "absolute", top: 1240, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 600, fontSize: 54, color: "#fff", opacity: a, textShadow: "0 3px 14px rgba(0,0,0,.75)" }}>{w.t}</div>;
};

const Card: React.FC<{ at: number; out: number; x: number; y: number; tilt: number; children: React.ReactNode; w?: number }> = ({ at, out, x, y, tilt, children, w = 330 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = Math.round(at * fps), e = Math.round(out * fps);
  if (f < s || f > e + 8) return null;
  const sp = spring({ frame: f - s, fps, config: { damping: 13 } });
  const o = interpolate(f, [e, e + 8], [1, 0], clamp);
  const bob = Math.sin((f - s) / 14) * 8;
  return (
    <div style={{ position: "absolute", left: x, top: y + bob, width: w, perspective: 900, opacity: sp * o }}>
      <div style={{ transform: `rotateY(${tilt * (1.6 - sp * 0.6)}deg) scale(${0.6 + 0.4 * sp})`, borderRadius: 26, background: "rgba(255,255,255,.95)", boxShadow: "0 20px 60px rgba(0,0,0,.45)", padding: 22, fontFamily: INTER, color: "#111" }}>{children}</div>
    </div>
  );
};

export const BehindText: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cta = spring({ frame: f - Math.round(9.2 * fps), fps, config: { damping: 12 } });
  const zoom = interpolate(f, [0, BEHIND_FRAMES], [1.0, 1.06], { easing: Easing.inOut(Easing.quad) });
  const vid: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <OffthreadVideo src={staticFile("behind/src.mp4")} style={vid} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.15),rgba(0,0,0,0) 40%,rgba(0,0,0,.35))" }} />
        {BIG.map((b) => <BigWord key={b.text} b={b} />)}
        <AbsoluteFill><OffthreadVideo src={staticFile("behind/fg.webm")} transparent muted style={vid} /></AbsoluteFill>
      </AbsoluteFill>
      <Card at={2.1} out={3.3} x={40} y={420} tilt={22}>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#666" }}>New leads this month</div>
        <div style={{ fontSize: 64, fontWeight: 900 }}>+247%</div>
        <svg width="286" height="70"><polyline points="0,60 50,52 100,55 150,38 200,30 250,14 286,6" fill="none" stroke="#18b663" strokeWidth="7" strokeLinecap="round" /></svg>
      </Card>
      <Card at={2.4} out={3.3} x={700} y={560} tilt={-22} w={320}>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#18a957" }}>WhatsApp · 10s reply</div>
        <div style={{ background: "#dcf8c6", borderRadius: 16, padding: "12px 16px", marginTop: 10, fontSize: 26, fontWeight: 600 }}>Hi! Site visit kab chahiye? 🏡</div>
      </Card>
      <Card at={3.5} out={5.0} x={690} y={430} tilt={-20} w={330}>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#666" }}>Made for you</div>
        {["AI WhatsApp bot", "Auto follow-ups", "CRM + reports"].map((t) => <div key={t} style={{ fontSize: 30, fontWeight: 800, marginTop: 8 }}>✅ {t}</div>)}
      </Card>
      <Card at={6.6} out={8.4} x={40} y={470} tilt={20} w={380}>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#666" }}>Contact us today</div>
        <div style={{ fontSize: 33, fontWeight: 900, marginTop: 6, whiteSpace: "nowrap" }}>📞 +91 84306 53187</div>
      </Card>
      <SmallCaption />
      {f >= 9.2 * fps && (
        <div style={{ position: "absolute", bottom: 170, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${cta})` }}>
          <div style={{ background: "#ff5a1f", color: "#fff", fontFamily: INTER, fontWeight: 900, fontSize: 56, padding: "22px 46px", borderRadius: 80, boxShadow: "0 12px 40px rgba(0,0,0,.45)" }}>DM “GROW” · LeadPilot AI</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
