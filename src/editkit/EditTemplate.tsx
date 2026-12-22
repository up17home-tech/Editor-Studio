import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import realtorWords from "../../public/realtor/words.json";

// Reusable edit templates: same footage + voiceover, 6 different edit "looks".
// Pick one by number:  1 bold | 2 cinematic | 3 minimal | 4 hype | 5 realestate | 6 frame
export type EditStyle = "bold" | "cinematic" | "minimal" | "hype" | "realestate" | "frame";
export const STYLES: { id: EditStyle; name: string; hint: string }[] = [
  { id: "bold", name: "Bold Pop", hint: "Big word-by-word captions, punch zooms" },
  { id: "cinematic", name: "Cinematic Luxury", hint: "Letterbox, slow moves, elegant serif" },
  { id: "minimal", name: "Clean Minimal", hint: "Caption box, smooth slides, calm" },
  { id: "hype", name: "Hype Fast", hint: "Fast cuts, flashes, shake, huge words" },
  { id: "realestate", name: "Listing Pro", hint: "Tags, price card, feature chips, CTA" },
  { id: "frame", name: "Story Frame", hint: "Framed video, headline + subtitles" },
];
type Word = [string, number, number];
export type EditProps = {
  style: EditStyle;
  clips: string[];
  words: Word[];
  vo?: string;
  music?: string;
  brand: { name: string; color: string; cta: string };
  headline?: string;
  tag?: string;
  price?: string;
  chips?: string[];
  seconds: number;
};
export const DEFAULT_PROPS: EditProps = {
  style: "bold",
  clips: ["realtor/s1.mp4", "realtor/s2.mp4", "realtor/s3.mp4", "realtor/s4.mp4", "realtor/s5.mp4"],
  words: (realtorWords as Word[]).reduce<Word[]>((acc, w) => { if (/^[,.]/.test(w[0]) && acc.length) { const l = acc[acc.length - 1]; acc[acc.length - 1] = [l[0] + w[0], l[1], w[2]]; } else acc.push(w); return acc; }, []),
  vo: "realtor/vo.mp3",
  music: "daily/bgm/output002.mp3",
  brand: { name: "LeadPilot Realty", color: "#ff5a1f", cta: "DM “TOUR” today" },
  headline: "Just listed in Miami Beach",
  tag: "JUST LISTED",
  price: "$410,000",
  chips: ["2 Beds", "2 Baths", "Ocean view"],
  seconds: 12.5,
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INTER = "Inter, sans-serif";
const SERIF = "'Liberation Serif', 'DejaVu Serif', serif";

// group words into short phrases (≤ n words, break on punctuation / pauses)
const phrases = (words: Word[], n: number) => {
  const out: { text: string; s: number; e: number; words: Word[] }[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) out.push({ text: cur.map((w) => w[0]).join(" "), s: cur[0][1], e: cur[cur.length - 1][2], words: cur }); cur = []; };
  words.forEach((w, i) => {
    const gap = i > 0 ? w[1] - words[i - 1][2] : 0;
    if (cur.length && (cur.length >= n || gap > 0.35)) flush();
    cur.push(w);
    if (/[.!?,]$/.test(w[0])) flush();
  });
  flush();
  // merge "$410" + ",000."
  return out.map((p) => ({ ...p, text: p.text.replace(/ ,/g, ",") }));
};

// ---- footage with per-style cut timing and camera move ----
const Footage: React.FC<{ p: EditProps; cut: number; move: "punch" | "kenburns" | "slide" | "whip" | "none" }> = ({ p, cut, move }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const segF = Math.round(cut * fps);
  const n = Math.ceil(durationInFrames / segF);
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const from = i * segF;
        const local = frame - from;
        let tf = "";
        let op = 1;
        if (move === "punch") tf = `scale(${interpolate(local, [0, 4, segF], [1.18, 1.06, 1.1], clamp)})`;
        if (move === "kenburns") { tf = `scale(${interpolate(local, [0, segF + 12], [1.04, 1.14], clamp)}) translateX(${(i % 2 ? -1 : 1) * interpolate(local, [0, segF + 12], [-18, 18], clamp)}px)`; op = interpolate(local, [-12, 0], [0, 1], clamp); }
        if (move === "slide") tf = `translateX(${interpolate(local, [0, 10], [i === 0 ? 0 : 1080, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px) scale(1.04)`;
        if (move === "whip") tf = `scale(${interpolate(local, [0, 5, segF], [1.35, 1.08, 1.14], clamp)}) rotate(${interpolate(local, [0, 5], [i % 2 ? 4 : -4, 0], clamp)}deg)`;
        const overlap = move === "kenburns" ? 12 : move === "slide" ? 10 : 0;
        return (
          <Sequence key={i} from={Math.max(0, from - overlap)} durationInFrames={segF + overlap}>
            <AbsoluteFill style={{ transform: tf, opacity: op }}>
              <OffthreadVideo src={staticFile(p.clips[i % p.clips.length])} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} startFrom={30} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- caption renderers ----
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };

const BoldCaptions: React.FC<{ p: EditProps }> = ({ p }) => {
  const { t, f, fps } = useT();
  const ph = phrases(p.words, 3).find((x) => t >= x.s - 0.05 && t < x.e + 0.35);
  if (!ph) return null;
  return (
    <div style={{ position: "absolute", top: 1180, width: "100%", display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 18, padding: "0 70px" }}>
      {ph.words.map((w, i) => {
        const on = t >= w[1];
        const active = t >= w[1] && t < w[2] + 0.05;
        const sp = spring({ frame: f - Math.round(w[1] * fps), fps, config: { damping: 12, stiffness: 220 } });
        return (
          <span key={i} style={{ fontFamily: INTER, fontWeight: 900, fontSize: 104, textTransform: "uppercase", color: active ? "#111" : "#fff", background: active ? "#ffe03a" : "transparent", borderRadius: 18, padding: "0 16px", WebkitTextStroke: active ? "0" : "6px #000", paintOrder: "stroke", opacity: on ? 1 : 0.35, transform: `scale(${on ? 0.7 + 0.3 * sp : 1})`, display: "inline-block" }}>{w[0]}</span>
        );
      })}
    </div>
  );
};

const CineCaptions: React.FC<{ p: EditProps }> = ({ p }) => {
  const { t } = useT();
  const ph = phrases(p.words, 6).find((x) => t >= x.s - 0.1 && t < x.e + 0.6);
  if (!ph) return null;
  const a = interpolate(t, [ph.s - 0.1, ph.s + 0.25, ph.e + 0.3, ph.e + 0.6], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", bottom: 300, width: "100%", textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: "#f6ead2", letterSpacing: 1, opacity: a, transform: `translateY(${(1 - a) * 14}px)`, textShadow: "0 3px 18px rgba(0,0,0,.8)" }}>{ph.text}</div>
  );
};

const MinimalCaptions: React.FC<{ p: EditProps }> = ({ p }) => {
  const { t } = useT();
  const ph = phrases(p.words, 5).find((x) => t >= x.s - 0.05 && t < x.e + 0.3);
  if (!ph) return null;
  const a = interpolate(t, [ph.s - 0.05, ph.s + 0.12], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", bottom: 260, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(255,255,255,.94)", color: "#141414", fontFamily: INTER, fontWeight: 700, fontSize: 56, padding: "20px 38px", borderRadius: 26, maxWidth: 900, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>{ph.text}</div>
    </div>
  );
};

const HypeCaptions: React.FC<{ p: EditProps }> = ({ p }) => {
  const { t, f, fps } = useT();
  const i = p.words.findIndex((w) => t >= w[1] && t < w[2] + 0.12);
  if (i < 0) return null;
  const w = p.words[i];
  const sp = spring({ frame: f - Math.round(w[1] * fps), fps, config: { damping: 9, stiffness: 260 } });
  const cols = ["#ffffff", "#ffe03a", "#3af2ff"];
  const txt = w[0].replace(/[.,!?]$/, "").toUpperCase();
  return (
    <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center" }}>
      <span style={{ position: "absolute", left: 0, right: 0, fontFamily: INTER, fontWeight: 900, fontSize: 170, color: "rgba(255,0,80,.7)", transform: `translateX(${(1 - sp) * 14 + 6}px) scale(${0.5 + 0.5 * sp})` }}>{txt}</span>
      <span style={{ position: "relative", fontFamily: INTER, fontWeight: 900, fontSize: 170, color: cols[i % 3], WebkitTextStroke: "8px #000", paintOrder: "stroke", display: "inline-block", transform: `scale(${0.5 + 0.5 * sp}) rotate(${(i % 2 ? 1 : -1) * 3}deg)` }}>{txt}</span>
    </div>
  );
};

const KaraokeLine: React.FC<{ p: EditProps; y: number; size: number; color: string }> = ({ p, y, size, color }) => {
  const { t } = useT();
  const ph = phrases(p.words, 4).find((x) => t >= x.s - 0.05 && t < x.e + 0.3);
  if (!ph) return null;
  return (
    <div style={{ position: "absolute", top: y, width: "100%", textAlign: "center", padding: "0 60px", fontFamily: INTER, fontWeight: 800, fontSize: size, lineHeight: 1.15 }}>
      {ph.words.map((w, i) => (
        <span key={i} style={{ color: t >= w[1] ? color : "rgba(255,255,255,.85)", textShadow: "0 4px 14px rgba(0,0,0,.7)" }}>{w[0]} </span>
      ))}
    </div>
  );
};

// ---- overlays ----
const ProgressBar: React.FC<{ color: string }> = ({ color }) => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: `${(f / durationInFrames) * 100}%`, background: color }} />;
};
const CTA: React.FC<{ p: EditProps; look: "pill" | "serif" | "card" }> = ({ p, look }) => {
  const { f, fps } = useT(); const { durationInFrames } = useVideoConfig();
  const start = durationInFrames - Math.round(1.8 * fps);
  if (f < start) return null;
  const sp = spring({ frame: f - start, fps, config: { damping: 12 } });
  if (look === "serif") return <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center", fontFamily: SERIF, fontSize: 80, color: "#f6ead2", opacity: sp, letterSpacing: 4 }}>{p.brand.name}<div style={{ fontSize: 40, fontStyle: "italic", marginTop: 14 }}>{p.brand.cta}</div></div>;
  return (
    <div style={{ position: "absolute", top: 1380, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${sp})` }}>
      <div style={{ background: p.brand.color, color: "#fff", fontFamily: INTER, fontWeight: 900, fontSize: 58, padding: look === "card" ? "30px 50px" : "22px 46px", borderRadius: look === "card" ? 28 : 80, boxShadow: "0 12px 40px rgba(0,0,0,.45)", textAlign: "center" }}>
        {look === "card" && <div style={{ fontSize: 34, fontWeight: 700, opacity: 0.9 }}>{p.brand.name}</div>}
        {p.brand.cta}
      </div>
    </div>
  );
};

// ---- the template ----
export const EditTemplate: React.FC<EditProps> = (p) => {
  const { f, fps } = useT();
  const { durationInFrames } = useVideoConfig();
  const music = p.music ? <Audio src={staticFile(p.music)} volume={(fr) => interpolate(fr, [0, 10, durationInFrames - 15, durationInFrames], [0, 0.1, 0.1, 0], clamp)} /> : null;
  const vo = p.vo ? <Sequence from={8}><Audio src={staticFile(p.vo)} /></Sequence> : null;
  const shifted: EditProps = { ...p, words: p.words.map(([w, s, e]) => [w, s + 8 / fps, e + 8 / fps]) };

  if (p.style === "bold") return (
    <AbsoluteFill style={{ background: "#000" }}>{music}{vo}
      <Footage p={p} cut={2.5} move="punch" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,0) 50%,rgba(0,0,0,.55) 100%)" }} />
      <BoldCaptions p={shifted} /><ProgressBar color="#ffe03a" /><CTA p={p} look="pill" />
    </AbsoluteFill>
  );

  if (p.style === "cinematic") {
    const bars = interpolate(f, [0, 20], [0, 300], { ...clamp, easing: Easing.out(Easing.cubic) });
    const title = interpolate(f, [10, 30, 70, 90], [0, 1, 1, 0], clamp);
    return (
      <AbsoluteFill style={{ background: "#000" }}>{music}{vo}
        <AbsoluteFill style={{ filter: "sepia(.18) saturate(1.1) contrast(1.06)" }}><Footage p={p} cut={3.2} move="kenburns" /></AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: bars, background: "#000" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: bars, background: "#000" }} />
        <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", fontFamily: SERIF, color: "#f6ead2", fontSize: 44, letterSpacing: 14, opacity: title }}>{(p.headline ?? "").toUpperCase()}</div>
        <CineCaptions p={shifted} /><CTA p={p} look="serif" />
      </AbsoluteFill>
    );
  }

  if (p.style === "minimal") return (
    <AbsoluteFill style={{ background: "#fff" }}>{music}{vo}
      <Footage p={p} cut={2.8} move="slide" />
      <div style={{ position: "absolute", top: 70, left: 60, fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "#fff", background: "rgba(0,0,0,.35)", padding: "10px 22px", borderRadius: 40 }}>{p.brand.name}</div>
      <MinimalCaptions p={shifted} /><CTA p={p} look="pill" />
    </AbsoluteFill>
  );

  if (p.style === "hype") {
    const segF = Math.round(1.25 * fps);
    const local = f % segF;
    const flash = local < 3 && f > 3 ? interpolate(local, [0, 3], [0.85, 0]) : 0;
    const sh = local < 6 && f > 3 ? Math.sin(f * 2.7) * (6 - local) * 3 : 0;
    return (
      <AbsoluteFill style={{ background: "#000" }}>{music}{vo}
        <AbsoluteFill style={{ transform: `translate(${sh}px, ${-sh * 0.6}px)`, filter: "saturate(1.35) contrast(1.12)" }}><Footage p={p} cut={1.25} move="whip" /></AbsoluteFill>
        <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
        <HypeCaptions p={shifted} /><ProgressBar color={p.brand.color} /><CTA p={p} look="pill" />
      </AbsoluteFill>
    );
  }

  if (p.style === "realestate") {
    const tagIn = spring({ frame: f - 6, fps, config: { damping: 12 } });
    const priceAt = Math.round(((p.words.find((w) => w[0].startsWith("$"))?.[1] ?? 6) * fps)) + 8;
    const priceIn = spring({ frame: f - priceAt, fps, config: { damping: 10 } });
    return (
      <AbsoluteFill style={{ background: "#000" }}>{music}{vo}
        <Footage p={p} cut={2.5} move="kenburns" />
        <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 55%,rgba(0,0,0,.7) 100%)" }} />
        <div style={{ position: "absolute", top: 120, left: 60, transform: `translateX(${(1 - tagIn) * -500}px)`, background: p.brand.color, color: "#fff", fontFamily: INTER, fontWeight: 900, fontSize: 52, padding: "14px 30px", borderRadius: 12, letterSpacing: 3 }}>{p.tag}</div>
        <div style={{ position: "absolute", top: 220, left: 60, right: 60, fontFamily: INTER, fontWeight: 800, fontSize: 64, color: "#fff", opacity: tagIn, textShadow: "0 4px 16px rgba(0,0,0,.6)" }}>{p.headline}</div>
        <div style={{ position: "absolute", top: 1000, left: 60, display: "flex", gap: 16 }}>
          {(p.chips ?? []).map((c, i) => {
            const s = spring({ frame: f - 60 - i * 8, fps, config: { damping: 12 } });
            return <div key={c} style={{ background: "rgba(255,255,255,.92)", color: "#111", fontFamily: INTER, fontWeight: 800, fontSize: 38, padding: "12px 24px", borderRadius: 40, transform: `scale(${s})` }}>{c}</div>;
          })}
        </div>
        {f >= priceAt && <div style={{ position: "absolute", top: 1100, left: 60, transform: `scale(${priceIn})`, transformOrigin: "left center", background: "#fff", borderLeft: `16px solid ${p.brand.color}`, padding: "18px 34px", borderRadius: 16, fontFamily: INTER, fontWeight: 900, fontSize: 96, color: "#111" }}>{p.price}</div>}
        <KaraokeLine p={shifted} y={1560} size={58} color="#ffd84a" /><CTA p={p} look="card" />
      </AbsoluteFill>
    );
  }

  // frame: story/podcast style
  return (
    <AbsoluteFill style={{ background: "#101114" }}>{music}{vo}
      <div style={{ position: "absolute", top: 150, left: 70, right: 70, fontFamily: INTER, fontWeight: 900, fontSize: 76, lineHeight: 1.05, color: "#fff" }}>
        {p.headline} <span style={{ color: p.brand.color }}>🔥</span>
      </div>
      <div style={{ position: "absolute", top: 400, left: 60, width: 960, height: 1000, borderRadius: 40, overflow: "hidden", border: `6px solid ${p.brand.color}`, transform: "translateZ(0)" }}>
        <Footage p={p} cut={2.5} move="punch" />
      </div>
      <KaraokeLine p={shifted} y={1470} size={60} color={p.brand.color} />
      <div style={{ position: "absolute", bottom: 90, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 38, color: "rgba(255,255,255,.7)" }}>@{p.brand.name.replace(/\s/g, "").toLowerCase()}</div>
      <CTA p={p} look="pill" />
    </AbsoluteFill>
  );
};

// ---- showcase: every style back-to-back with a numbered label card ----
const LABEL = 30;
export const STYLES_SHOWCASE_FRAMES = STYLES.length * (LABEL + Math.round(DEFAULT_PROPS.seconds * 30));
export const EditStylesShowcase: React.FC = () => {
  const per = LABEL + Math.round(DEFAULT_PROPS.seconds * 30);
  return (
    <AbsoluteFill style={{ background: "#0b0b0f" }}>
      {STYLES.map((s, i) => (
        <Sequence key={s.id} from={i * per} durationInFrames={per}>
          <Sequence durationInFrames={LABEL}><Label n={i + 1} name={s.name} hint={s.hint} /></Sequence>
          <Sequence from={LABEL}>
            <EditTemplate {...DEFAULT_PROPS} style={s.id} />
            <div style={{ position: "absolute", top: 40, right: 40, background: "rgba(0,0,0,.6)", color: "#fff", fontFamily: INTER, fontWeight: 900, fontSize: 40, padding: "8px 22px", borderRadius: 30 }}>#{i + 1}</div>
          </Sequence>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const Label: React.FC<{ n: number; name: string; hint: string }> = ({ n, name, hint }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 6, 24, 30], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#0b0b0f", alignItems: "center", justifyContent: "center", opacity: a }}>
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 260, color: "#ff5a1f", lineHeight: 1 }}>{n}</div>
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 84, color: "#fff", marginTop: 20 }}>{name}</div>
      <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 40, color: "rgba(255,255,255,.65)", marginTop: 18 }}>{hint}</div>
    </AbsoluteFill>
  );
};
