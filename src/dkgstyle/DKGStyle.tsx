import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Freeze,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import data from "./caps.json";

// DKG presenter reel re-edited in the style of an agent "talking-head + kinetic keyword" reel:
// word captions (small white lead + big magenta glow keyword, keyword sits BEHIND the presenter via matte),
// floating cards, animated counters, tag chips, blur-zoom cuts, profile end card.

const FPS = 30;
const SRC = "dkgstyle/src.mp4";
const FG = "dkgstyle/fg.webm";
const SRC_LEN = 36.4;
const END = 4.2; // end card seconds
export const DKG_STYLE_FRAMES = Math.round((SRC_LEN + END) * FPS);

const POP = '"DSPop", "Noto Color Emoji", system-ui, sans-serif';
const MAG = "#E54BFF";
const MAG2 = "#A93BFF";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type W = [string, number]; // word, start (s)
type Group = { s: number; e: number; w: W[]; k?: string; behind?: boolean };
const D = data as unknown as { groups: Group[]; cuts: number[]; hasFg: boolean };

const useFonts = () => {
  const [h] = useState(() => delayRender("dkg fonts"));
  useEffect(() => {
    const list = [
      new FontFace("DSPop", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }),
      new FontFace("DSPop", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }),
      new FontFace("DSPop", `url(${staticFile("fonts/Poppins-Bold.ttf")})`, { weight: "700" }),
      new FontFace("DSPop", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }),
      new FontFace("Noto Color Emoji", `url(${staticFile("fonts/NotoColorEmoji.ttf")})`),
    ];
    Promise.all(list.map((f) => f.load().catch(() => null))).then((fs) => {
      fs.forEach((x) => x && document.fonts.add(x));
      continueRender(h);
    });
  }, [h]);
};

const GRADE = "contrast(1.08) saturate(1.06) brightness(1.02)";
const cover: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };

// ---------- captions ----------
const useGroup = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return { t, g: D.groups.find((g) => t >= g.s && t < g.e) };
};

const Lead: React.FC = () => {
  const { t, g } = useGroup();
  const f = useCurrentFrame();
  if (!g) return null;
  const lead = g.w.filter(([w]) => w !== g.k);
  if (!g.k) {
    // plain group: medium white words, word-by-word
    return (
      <div style={{ position: "absolute", left: 60, right: 60, top: 980, textAlign: "center", fontFamily: POP, fontWeight: 600, fontSize: 70, color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,.45)", lineHeight: 1.1 }}>
        {g.w.map(([w, s], i) => {
          const a = interpolate(f, [s * FPS, s * FPS + 4], [0, 1], clamp);
          return (
            <span key={i} style={{ opacity: a, display: "inline-block", transform: `translateY(${(1 - a) * 18}px)`, marginRight: 18 }}>
              {w}
            </span>
          );
        })}
      </div>
    );
  }
  const kIdx = g.w.findIndex(([w]) => w === g.k);
  const before = g.w.slice(0, kIdx);
  const after = g.w.slice(kIdx + 1);
  const line = (ws: W[]) =>
    ws.map(([w, s], i) => {
      const a = interpolate(f, [s * FPS, s * FPS + 4], [0, 1], clamp);
      return (
        <span key={i} style={{ opacity: a, marginRight: 12, display: "inline-block", transform: `translateY(${(1 - a) * 12}px)` }}>
          {w}
        </span>
      );
    });
  void t;
  void lead;
  return (
    <>
      {before.length ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 860, textAlign: "center", fontFamily: POP, fontWeight: 600, fontSize: 50, color: "#fff", textShadow: "0 3px 16px rgba(0,0,0,.5)" }}>{line(before)}</div>
      ) : null}
      {after.length ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1068, textAlign: "center", fontFamily: POP, fontWeight: 600, fontSize: 50, color: "#fff", textShadow: "0 3px 16px rgba(0,0,0,.5)" }}>{line(after)}</div>
      ) : null}
    </>
  );
};

const Key: React.FC = () => {
  const { g } = useGroup();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!g || !g.k) return null;
  const ks = g.w.find(([w]) => w === g.k)?.[1] ?? g.s;
  const sp = spring({ frame: f - ks * FPS, fps, config: { damping: 12, stiffness: 190 } });
  const out = interpolate(f, [g.e * FPS - 5, g.e * FPS], [1, 0], clamp);
  const size = g.k.length > 9 ? 118 : g.k.length > 6 ? 138 : 160;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 905, textAlign: "center", opacity: Math.min(1, sp * 1.3) * out }}>
      <span
        style={{
          display: "inline-block",
          fontFamily: POP,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: -2,
          background: `linear-gradient(180deg, ${MAG} 10%, ${MAG2} 95%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: `drop-shadow(0 0 18px rgba(229,75,255,.75)) drop-shadow(0 6px 18px rgba(0,0,0,.35))`,
          transform: `scale(${interpolate(sp, [0, 1], [0.6, 1])})`,
        }}
      >
        {g.k}
      </span>
    </div>
  );
};

// ---------- motion graphics ----------
const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      background: "rgba(255,255,255,.16)",
      border: "1.5px solid rgba(255,255,255,.55)",
      backdropFilter: "blur(14px)",
      borderRadius: 26,
      boxShadow: "0 20px 50px rgba(0,0,0,.28)",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

// three floating "plot" cards showing aerial frames of the project
const PlotCards: React.FC<{ from: number; dur: number }> = ({ from, dur }) => {
  const f = useCurrentFrame() - from;
  const { fps } = useVideoConfig();
  if (f < 0 || f > dur) return null;
  const shots = [10.5, 16.5, 23.5];
  const labels = ["Aerial view", "Green belt", "Wide roads"];
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, opacity: out }}>
      {shots.map((s, i) => {
        const sp = spring({ frame: f - i * 5, fps, config: { damping: 13, stiffness: 160 } });
        const bob = Math.sin((f + i * 20) / 18) * 6;
        return (
          <Glass key={i} style={{ width: 270, padding: 10, transform: `translateY(${interpolate(sp, [0, 1], [120, 0]) + bob}px) rotate(${(i - 1) * 4}deg)`, opacity: sp }}>
            <div style={{ width: 250, height: 170, borderRadius: 18, overflow: "hidden" }}>
              <Freeze frame={Math.round(s * FPS)}>
                <OffthreadVideo src={staticFile(SRC)} muted style={cover} />
              </Freeze>
            </div>
            <div style={{ fontFamily: POP, fontWeight: 700, fontSize: 26, color: "#fff", padding: "10px 6px 4px", textShadow: "0 2px 8px rgba(0,0,0,.4)" }}>{labels[i]}</div>
            <div style={{ fontFamily: POP, fontWeight: 400, fontSize: 20, color: "rgba(255,255,255,.85)", padding: "0 6px 6px" }}>DKG Landcorp</div>
          </Glass>
        );
      })}
    </div>
  );
};

// arc gauge + counter (like the reference "5,892" meter)
const Gauge: React.FC<{ from: number; dur: number; value: number; unit: string; label: string; top?: number; dec?: number }> = ({ from, dur, value, unit, label, top = 250, dec = 0 }) => {
  const f = useCurrentFrame() - from;
  if (f < 0 || f > dur) return null;
  const p = interpolate(f, [4, 40], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const R = 230;
  const len = Math.PI * R;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(f, [0, 6], [0, 1], clamp) * out }}>
      <div style={{ position: "relative", width: 520, height: 300 }}>
        <svg width="520" height="300" style={{ position: "absolute", inset: 0 }}>
          <path d={`M 30 270 A ${R} ${R} 0 0 1 490 270`} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="16" strokeLinecap="round" />
          <path
            d={`M 30 270 A ${R} ${R} 0 0 1 490 270`}
            fill="none"
            stroke="url(#gg)"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - p)}
            style={{ filter: "drop-shadow(0 0 10px rgba(229,75,255,.9))" }}
          />
          <defs>
            <linearGradient id="gg" x1="0" x2="1">
              <stop offset="0" stopColor="#7C3AED" />
              <stop offset="1" stopColor={MAG} />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: POP, fontWeight: 800, fontSize: 104, color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,.45)", lineHeight: 1 }}>
          {(value * p).toFixed(dec)}
          <span style={{ fontSize: 44, fontWeight: 700, marginLeft: 10 }}>{unit}</span>
        </div>
        <div style={{ position: "absolute", top: 236, left: 0, right: 0, textAlign: "center", fontFamily: POP, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,.92)", textShadow: "0 2px 10px rgba(0,0,0,.5)" }}>{label}</div>
      </div>
    </div>
  );
};

const BigStat: React.FC<{ from: number; dur: number; value: number; pre?: string; unit: string; label: string }> = ({ from, dur, value, pre = "", unit, label }) => {
  const f = useCurrentFrame() - from;
  const { fps } = useVideoConfig();
  if (f < 0 || f > dur) return null;
  const p = interpolate(f, [2, 24], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const sp = spring({ frame: f, fps, config: { damping: 12 } });
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: out }}>
      <div style={{ fontFamily: POP, fontWeight: 400, fontSize: 56, color: "#fff", opacity: sp, textShadow: "0 3px 14px rgba(0,0,0,.45)" }}>{label}</div>
      <div
        style={{
          fontFamily: POP,
          fontWeight: 800,
          fontSize: 190,
          lineHeight: 1,
          background: `linear-gradient(180deg, ${MAG}, ${MAG2})`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 0 20px rgba(229,75,255,.7))",
          transform: `scale(${interpolate(sp, [0, 1], [0.7, 1])})`,
        }}
      >
        {pre}
        {Math.round(value * p)}
        <span style={{ fontSize: 80 }}>{unit}</span>
      </div>
    </div>
  );
};

const Chips: React.FC<{ from: number; dur: number; items: string[]; top?: number }> = ({ from, dur, items, top = 1180 }) => {
  const f = useCurrentFrame() - from;
  const { fps } = useVideoConfig();
  if (f < 0 || f > dur) return null;
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, opacity: out }}>
      {items.map((x, i) => {
        const sp = spring({ frame: f - i * 7, fps, config: { damping: 13, stiffness: 180 } });
        return (
          <div
            key={i}
            style={{
              opacity: sp,
              transform: `scale(${interpolate(sp, [0, 1], [0.5, 1])})`,
              background: "rgba(20,20,28,.62)",
              border: "1.5px solid rgba(255,255,255,.35)",
              borderRadius: 999,
              padding: "12px 26px",
              fontFamily: POP,
              fontWeight: 600,
              fontSize: 32,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span style={{ width: 14, height: 14, borderRadius: 7, background: MAG, boxShadow: `0 0 10px ${MAG}` }} />
            {x}
          </div>
        );
      })}
    </div>
  );
};

// ---------- blur-zoom cut accents ----------
const cutFx = (f: number) => {
  let blur = 0;
  let scale = 1;
  for (const c of D.cuts) {
    const d = f - c * FPS;
    if (d > -5 && d < 7) {
      const a = d < 0 ? (d + 5) / 5 : 1 - d / 7;
      blur = Math.max(blur, a * 14);
      scale = Math.max(scale, 1 + a * 0.12);
    }
  }
  return { blur, scale };
};

// ---------- end card ----------
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - d, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(30px) brightness(0.9)", transform: "scale(1.2)" }}>
        <Freeze frame={Math.round(31 * FPS)}>
          <OffthreadVideo src={staticFile(SRC)} muted style={cover} />
        </Freeze>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,.0) 30%, rgba(70,90,150,.55) 100%)" }} />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 520, height: 640, borderRadius: 36, overflow: "hidden", border: "4px solid rgba(255,255,255,.85)", boxShadow: "0 30px 80px rgba(0,0,0,.35)", transform: `translateY(${interpolate(s(0), [0, 1], [80, 0])}px) scale(${interpolate(s(0), [0, 1], [0.85, 1])})`, opacity: s(0) }}>
          <Freeze frame={Math.round(28.5 * FPS)}>
            <OffthreadVideo src={staticFile(SRC)} muted style={{ ...cover, objectPosition: "50% 30%" }} />
          </Freeze>
        </div>
        <div style={{ marginTop: 34, fontFamily: POP, fontWeight: 700, fontSize: 70, color: "#fff", opacity: s(8), textShadow: "0 3px 16px rgba(0,0,0,.35)" }}>DKG Landcorp</div>
        <div style={{ fontFamily: POP, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: "rgba(255,255,255,.9)", opacity: s(12) }}>PLOTS · GATED TOWNSHIP</div>
        <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 18, width: 640 }}>
          {["📍 Book a site visit", "💬 WhatsApp for price list"].map((x, i) => (
            <div
              key={i}
              style={{
                opacity: s(18 + i * 6),
                transform: `translateY(${interpolate(s(18 + i * 6), [0, 1], [40, 0])}px)`,
                background: i === 0 ? `linear-gradient(90deg, ${MAG2}, ${MAG})` : "rgba(255,255,255,.2)",
                border: "1.5px solid rgba(255,255,255,.6)",
                borderRadius: 22,
                padding: "22px 0",
                textAlign: "center",
                fontFamily: POP,
                fontWeight: 700,
                fontSize: 36,
                color: "#fff",
              }}
            >
              {x}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center", fontFamily: POP, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,.75)" }}>
        Edit: LeadPilot AI Agency · WhatsApp +91 84306 53187 · Practice edit, footage © original creator
      </div>
      <Audio src={staticFile("sfx/re/ui-pops.wav")} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const DKGStyle: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const len = Math.round(SRC_LEN * FPS);
  const { blur, scale } = cutFx(f);
  const drift = 1 + 0.04 * ((f % 150) / 150);
  const { g } = (() => {
    const t = f / FPS;
    return { g: D.groups.find((x) => t >= x.s && t < x.e) };
  })();
  const behind = !!(g && g.k && g.behind && D.hasFg);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={len}>
        <AbsoluteFill style={{ transform: `scale(${scale * drift})`, filter: blur ? `blur(${blur}px)` : undefined }}>
          <AbsoluteFill style={{ filter: GRADE }}>
            <OffthreadVideo src={staticFile(SRC)} style={cover} />
          </AbsoluteFill>
          {/* keyword behind the presenter: text, then cut-out person on top */}
          {behind ? (
            <>
              <Key />
              <AbsoluteFill style={{ filter: GRADE }}>
                <OffthreadVideo src={staticFile(FG)} transparent muted style={cover} />
              </AbsoluteFill>
            </>
          ) : null}
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,.35) 100%)" }} />
        {!behind ? <Key /> : null}
        <Lead />

        {/* motion graphics (times from the transcript) */}
        <PlotCards from={Math.round(0.3 * FPS)} dur={Math.round(4.6 * FPS)} />
        {D.groups.length ? null : null}
        <Sequence from={0}>
          <MG />
        </Sequence>

        {/* SFX */}
        {D.cuts.map((c) => (
          <Sequence key={c} from={Math.max(0, Math.round(c * FPS) - 6)} durationInFrames={30}>
            <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.45} />
          </Sequence>
        ))}
        {D.groups
          .filter((x) => x.k)
          .map((x, i) => (
            <Sequence key={`k${i}`} from={Math.round((x.w.find(([w]) => w === x.k)?.[1] ?? x.s) * FPS)} durationInFrames={15}>
              <Audio src={staticFile("sfx/re/ui-pop.wav")} volume={0.3} />
            </Sequence>
          ))}
      </Sequence>
      <Sequence from={len - 45} durationInFrames={60}>
        <Audio src={staticFile("sfx/re/riser.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={len} durationInFrames={Math.round(END * FPS)}>
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};

// motion-graphic beats, filled from mg.json-like constants in caps.json
const MG: React.FC = () => {
  const m = (data as unknown as { mg: { type: string; s: number; e: number; dec?: number; value?: number; unit?: string; label?: string; pre?: string; items?: string[] }[] }).mg || [];
  return (
    <>
      {m.map((x, i) => {
        const from = Math.round(x.s * FPS);
        const dur = Math.round((x.e - x.s) * FPS);
        if (x.type === "gauge") return <Gauge key={i} from={from} dur={dur} value={x.value!} unit={x.unit!} label={x.label!} dec={x.dec} />;
        if (x.type === "stat") return <BigStat key={i} from={from} dur={dur} value={x.value!} unit={x.unit!} label={x.label!} pre={x.pre} />;
        if (x.type === "chips") return <Chips key={i} from={from} dur={dur} items={x.items!} />;
        return null;
      })}
    </>
  );
};
