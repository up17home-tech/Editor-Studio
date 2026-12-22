import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import alisaWords from "../../public/alisa/words.json";
import realtorWords from "../../public/realtor/words.json";

// Spec sample for a prospect (Make Vision pitch): listing promo built from public listing text + stock footage.
const FPS = 30;
const FONT = "'Inter Display', Inter, sans-serif";
const GOLD = "#E8C27A";
const AQUA = "#3FD6E8";

type W = [string, number, number];
// Clean speech-to-text tokens: merge "$410" + ",000" and fix the name spelling.
const clean = (raw: W[]): W[] => {
  const out: W[] = [];
  for (const [w, s, e] of raw) {
    if (w.startsWith(",000")) { out[out.length - 1] = ["$410,000", out[out.length - 1][1], e]; continue; }
    out.push([w === "Elisa" ? "Alisa" : w === "Berkovich" ? "Bercovich" : w, s, e]);
  }
  return out;
};
const OUTRO = 3.2;
type CardT = { from: number; to: number; label: string; value: string; gold: boolean };
type Variant = {
  dir: string; words: W[]; scenes: { clip: string; at: number }[]; cards: CardT[];
  outro: { kicker: string; name: string; sub: string; cta: string; site: string };
};
const mk = (dir: string, raw: unknown, scenes: Variant["scenes"], cards: (end: number) => CardT[], outro: Variant["outro"]): Variant => {
  const words = clean(raw as W[]);
  const end = words[words.length - 1][2] + 0.4;
  return { dir, words, scenes, cards: cards(end), outro };
};
export const VARIANTS: Record<string, Variant> = {
  alisa: mk("alisa", alisaWords,
    [{ clip: "s1", at: 0 }, { clip: "s4", at: 2.0 }, { clip: "s2", at: 5.3 }, { clip: "s3", at: 8.1 }, { clip: "s5", at: 12.4 }],
    (end) => [
      { from: 0.1, to: 2.0, label: "JUST LISTED", value: "Miami Beach, FL", gold: true },
      { from: 2.0, to: 5.2, label: "ADDRESS", value: "1245 West Ave #302", gold: false },
      { from: 5.4, to: 8.0, label: "OFFERED AT", value: "$410,000", gold: true },
      { from: 12.5, to: end, label: "PRIVATE TOURS", value: "Alisa Bercovich", gold: true },
    ],
    { kicker: "MIAMI REAL ESTATE", name: "Alisa Bercovich", sub: "Buy • Sell • Invest • Rent", cta: "DM for a private tour", site: "bercovichrealty.com" }),
  realtor: mk("realtor", realtorWords,
    [{ clip: "s1", at: 0 }, { clip: "s2", at: 2.1 }, { clip: "s3", at: 4.0 }, { clip: "s4", at: 5.7 }, { clip: "s5", at: 8.5 }],
    (end) => [
      { from: 0.1, to: 2.0, label: "JUST LISTED", value: "Miami Beach, FL", gold: true },
      { from: 2.1, to: 5.5, label: "THE HOME", value: "Modern • Near the beach", gold: false },
      { from: 5.7, to: 8.4, label: "OFFERED AT", value: "$410,000", gold: true },
      { from: 8.5, to: end, label: "PRIVATE TOURS", value: "Your Name Here", gold: true },
    ],
    { kicker: "YOUR BRAND HERE", name: "Your Name", sub: "Your logo, colors & contact", cta: "DM for a private tour", site: "yourwebsite.com" }),
};
export const lsTotal = (v: string) => {
  const w = VARIANTS[v].words;
  return Math.round((w[w.length - 1][2] + 0.4 + OUTRO) * FPS);
};
export const LS_TOTAL = lsTotal("alisa");

const KEY: Record<string, string> = {
  modern: AQUA, ocean: AQUA, sand: GOLD, today: GOLD,
  listed: GOLD, miami: AQUA, beach: AQUA, "$410000": GOLD, minutes: GOLD,
  bay: AQUA, south: AQUA, living: GOLD, private: GOLD, tour: GOLD, alisa: GOLD, bercovich: GOLD,
};
const k = (w: string) => w.toLowerCase().replace(/[.,!?]/g, "");

const Caption: React.FC<{ words: W[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let i = -1;
  for (let x = 0; x < words.length; x++) if (t >= words[x][1] - 0.03) i = x;
  const VO_END = words[words.length - 1][2] + 0.4;
  if (i < 0 || t > VO_END) return null;
  const [w, s] = words[i];
  if (t > Math.min(words[i + 1]?.[1] ?? s + 1, s + 1.0)) return null;
  const c = KEY[k(w)];
  const pop = spring({ frame: frame - Math.round((s - 0.03) * fps), fps, config: { damping: 12, stiffness: 230, mass: 0.6 } });
  const text = w.replace(/[,.?!]+$/, "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1180 }}>
      <div style={{
        fontFamily: FONT, fontWeight: 900, fontSize: c ? 150 : 118, letterSpacing: -2, color: c ?? "#fff",
        textTransform: c ? "uppercase" : "none", textAlign: "center", padding: "0 50px",
        transform: `translateY(${(1 - pop) * 36}px) scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
        textShadow: "0 6px 0 rgba(0,0,0,.35), 0 12px 40px rgba(0,0,0,.6)",
      }}>{text}</div>
    </AbsoluteFill>
  );
};

const Card: React.FC<{ from: number; to: number; top: number; label: string; value: string; color: string }> = ({ from, to, top, label, value, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < from || t > to) return null;
  const a = spring({ frame: frame - from * fps, fps, config: { damping: 14 } });
  const out = interpolate(t, [to - 0.25, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", top }}>
      <div style={{
        opacity: Math.min(a, out), transform: `translateY(${(1 - a) * -40}px)`,
        background: "rgba(10,14,22,.72)", border: `2px solid ${color}`, borderRadius: 28, padding: "22px 46px",
        fontFamily: FONT, color: "#fff", textAlign: "center", backdropFilter: "blur(8px)",
      }}>
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 6, color }}>{label}</div>
        <div style={{ fontSize: 64, fontWeight: 900, marginTop: 6 }}>{value}</div>
      </div>
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ dir: string; clip: string; dur: number; first: boolean }> = ({ dir, clip, dur, first }) => {
  const frame = useCurrentFrame();
  const inP = first ? 1 : interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const zoom = 1.04 + 0.08 * (frame / dur);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translateX(${(1 - inP) * 360}px) scale(${zoom})`, filter: `blur(${(1 - inP) * 26}px)` }}>
        <OffthreadVideo src={staticFile(`${dir}/${clip}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ o: Variant["outro"] }> = ({ o }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 14 } });
  const b = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #16202e 0%, #05070b 72%)", justifyContent: "center", alignItems: "center", fontFamily: FONT, color: "#fff", textAlign: "center" }}>
      <div style={{ fontSize: 40, letterSpacing: 10, color: GOLD, fontWeight: 700, opacity: a }}>{o.kicker}</div>
      <div style={{ fontSize: 104, fontWeight: 900, letterSpacing: -2, marginTop: 18, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>{o.name}</div>
      <div style={{ fontSize: 44, marginTop: 14, opacity: b * 0.9 }}>{o.sub}</div>
      <div style={{ marginTop: 64, padding: "26px 56px", borderRadius: 999, background: GOLD, color: "#111", fontWeight: 900, fontSize: 54, transform: `scale(${interpolate(b, [0, 1], [0.7, 1])})`, opacity: b }}>
        {o.cta}
      </div>
      <div style={{ marginTop: 36, fontSize: 38, color: AQUA, opacity: b }}>{o.site}</div>
    </AbsoluteFill>
  );
};

export const ListingSample: React.FC<{ variant: string }> = ({ variant }) => {
  const V = VARIANTS[variant];
  const total = lsTotal(variant);
  const vo = Math.round((V.words[V.words.length - 1][2] + 0.4) * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {V.scenes.map((s, i) => {
        const from = Math.round(s.at * FPS);
        const to = i + 1 < V.scenes.length ? Math.round(V.scenes[i + 1].at * FPS) : vo;
        return (
          <Sequence key={s.clip} from={from} durationInFrames={to - from}>
            <Scene dir={V.dir} clip={s.clip} dur={to - from} first={i === 0} />
          </Sequence>
        );
      })}
      <Sequence durationInFrames={vo}>
        {V.cards.map((c) => <Card key={c.label} from={c.from} to={c.to} top={170} label={c.label} value={c.value} color={c.gold ? GOLD : AQUA} />)}
        <Caption words={V.words} />
      </Sequence>
      <Sequence from={vo} durationInFrames={total - vo}>
        <Outro o={V.outro} />
      </Sequence>
      {/* Small mark so viewers know this is a concept edit with stock footage. */}
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-end", padding: 30 }}>
        <div style={{ fontFamily: FONT, fontSize: 24, color: "rgba(255,255,255,.75)", background: "rgba(0,0,0,.35)", padding: "8px 16px", borderRadius: 10 }}>
          Sample edit · stock footage · by @make_vision_video
        </div>
      </AbsoluteFill>
      <Audio src={staticFile(`${V.dir}/vo.mp3`)} />
      <Audio src={staticFile("daily/bgm/output005.mp3")} volume={(f) => interpolate(f, [0, 10, vo, vo + 8, total - 10, total], [0, 0.1, 0.1, 0.25, 0.25, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
