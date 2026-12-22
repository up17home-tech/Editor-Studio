// AI Daily YouTube thumbnail (1280x720). Rules: .claude/skills/video-thumbnail/SKILL.md
// Dark background, 2-4 huge words left, our robot (reaction) + tool logo right; "?" + arrow when the tool is hidden;
// split screen (old vs new) or red/blue battle (tool vs tool) when thumb.vs is set. Bottom-right corner stays clear (YouTube time stamp).
// Topic, mood and colours are picked from the words, so the daily pipeline only sends { brief, thumb: { text, sub } }.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Logo, findLogo } from "./logos";
import type { Brief } from "./types";

export type Topic = "voice" | "code" | "love" | "lock" | "money" | "video" | "image" | "law" | "chat" | "rocket" | "chip";
export type Mood = "shock" | "happy" | "worry";
export type ThumbSpec = { text?: string; sub?: string; topic?: Topic; mood?: Mood; mystery?: boolean; ui?: string; badge?: string; hl?: string; vs?: { left: string; right: string } };

const TOPICS: [Topic, RegExp][] = [
  ["love", /\b(wedding|married|marry|love|dating|girlfriend|boyfriend)\b/i],
  ["voice", /\b(voice|speech|speak(s|ing)?|talk(s|ing)?|audio|call(s|ing)?|podcast|listen(s|ing)?|hear(s)?)\b/i],
  ["lock", /\b(security|hack(s|ed|er|ers|ing)?|leak(s|ed)?|breach|privacy|password|scam|malware|unsafe)\b/i],
  ["law", /\b(law|laws|court|sue[sd]?|lawsuit|ban(s|ned)?|regulation|judge|copyright)\b/i],
  ["money", /\b(money|price(s|d)?|pricing|billion|million|funding|cost(s)?|cheap(er)?|paid|revenue|ipo|stock)\b/i],
  ["video", /\b(video(s)?|film|movie|sora|veo|youtube)\b/i],
  ["image", /\b(image(s)?|photo(s)?|picture(s)?|design)\b/i],
  ["code", /\b(code|codes|coding|coder|developer(s)?|programming|terminal|app(s)?|software|github)\b/i],
  ["chat", /\b(chat|chatbot|chatgpt|whatsapp|message(s)?|email(s)?|assistant)\b/i],
  ["rocket", /\b(launch(es|ed)?|new|release(s|d)?|faster|upgrade|update)\b/i],
];
const pickTopic = (...src: string[]): Topic => { for (const s of src) for (const [t, r] of TOPICS) if (r.test(s)) return t; return "chip"; };
const pickMood = (s: string): Mood =>
  /\b(hack|hacked|leak|leaked|breach|ban|banned|sue|sued|lawsuit|risk|warning|fail|failed|unsafe|scam|lost|fired|stop|stopped|down)\b/i.test(s) ? "worry"
    : /\b(free|now|new|launch|launched|faster|cheaper|easy|save|saves|win|wins|talk|talks|help|helps)\b/i.test(s) ? "happy" : "shock";

const BLUE = "#00D2FF", GREEN = "#00FF66", YELLOW = "#FFE11A", VIOLET = "#7a3cff";
/** one accent per thumbnail (+ electric blue + white) */
const accentOf = (t: Topic, m: Mood) => (m === "happy" || t === "money" || t === "code" ? GREEN : YELLOW);
const INK = "#0a0d1c";
const S = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** topic object, drawn around 0,0, about 230 px wide */
const Prop: React.FC<{ t: Topic; hi: string }> = ({ t, hi }) => {
  switch (t) {
    case "voice": return <g {...S}><rect x={-42} y={-120} width={84} height={140} rx={42} fill={hi} /><path d="M-24 -78H24M-24 -48H24" fill="none" /><path d="M-74 -30V-18A74 74 0 0 0 74 -18V-30" fill="none" stroke={INK} strokeWidth={30} /><path d="M-74 -30V-18A74 74 0 0 0 74 -18V-30" fill="none" stroke="#fff" strokeWidth={13} /><rect x={-9} y={56} width={18} height={44} fill="#fff" /><rect x={-48} y={96} width={96} height={22} rx={11} fill="#fff" /></g>;
    case "code": return <g {...S}><rect x={-130} y={-90} width={260} height={184} rx={20} fill="#10162e" stroke="#fff" /><path d="M-78 -34L-38 2L-78 38M46 -34L86 2L46 38" fill="none" stroke={hi} strokeWidth={18} /><path d="M22 -46L-14 50" stroke="#fff" strokeWidth={14} /></g>;
    case "love": return <g {...S}><circle cx={0} cy={36} r={72} fill="none" stroke={INK} strokeWidth={42} /><circle cx={0} cy={36} r={72} fill="none" stroke={hi} strokeWidth={24} /><path d="M-52 -92L-26 -124H26L52 -92L0 -34Z" fill="#bff4ff" /><path d="M-52 -92H52M-18 -92L0 -36L18 -92" fill="none" strokeWidth={6} /></g>;
    case "lock": return <g {...S}><path d="M-52 -10V-52A52 52 0 0 1 52 -52V-10" fill="none" stroke={INK} strokeWidth={42} /><path d="M-52 -10V-52A52 52 0 0 1 52 -52V-10" fill="none" stroke="#e8edff" strokeWidth={24} /><rect x={-92} y={-16} width={184} height={134} rx={22} fill={hi} /><circle cx={0} cy={38} r={17} fill={INK} /><path d="M0 44V76" strokeWidth={15} /></g>;
    case "law": return <g {...S} transform="rotate(-24)"><rect x={-14} y={-10} width={28} height={150} rx={12} fill="#c98b4a" /><rect x={-88} y={-84} width={176} height={84} rx={12} fill={hi} /><rect x={-108} y={-96} width={32} height={108} rx={10} fill="#fff" /><rect x={76} y={-96} width={32} height={108} rx={10} fill="#fff" /></g>;
    case "money": return <g {...S}><circle cx={0} cy={0} r={112} fill={hi} /><circle cx={0} cy={0} r={84} fill="none" strokeWidth={6} /><text x={0} y={52} textAnchor="middle" fontFamily="ThumbSans" fontWeight={900} fontSize={146} fill={INK} stroke="none">$</text></g>;
    case "video": return <g {...S}><rect x={-128} y={-88} width={256} height={176} rx={40} fill="#fff" /><path d="M-34 -48L52 0L-34 48Z" fill={INK} /></g>;
    case "image": return <g {...S}><rect x={-122} y={-96} width={244} height={192} rx={20} fill="#fff" /><circle cx={-54} cy={-36} r={24} fill={hi} /><path d="M-100 74L-26 -6L22 44L54 12L100 74Z" fill="#2fd37a" /></g>;
    case "chat": return <g {...S}><path d="M-124 -92H124V44H-20L-74 100V44H-124Z" fill="#fff" />{[-58, 0, 58].map((x) => <circle key={x} cx={x} cy={-24} r={18} fill={INK} stroke="none" />)}</g>;
    case "rocket": return <g {...S} transform="rotate(28)"><path d="M-28 72L0 134L28 72Z" fill={hi} /><path d="M-44 20L-86 84L-38 74ZM44 20L86 84L38 74Z" fill="#ff3b4e" /><path d="M0 -136C56 -88 56 0 40 78H-40C-56 0 -56 -88 0 -136Z" fill="#fff" /><circle cx={0} cy={-36} r={24} fill="#38c8ff" /></g>;
    default: return <g {...S}>{[-52, 0, 52].map((p) => <path key={p} d={`M${p} -124V124M-124 ${p}H124`} stroke="#fff" strokeWidth={14} />)}<rect x={-88} y={-88} width={176} height={176} rx={22} fill="#151c3c" stroke="#fff" /><text x={0} y={34} textAnchor="middle" fontFamily="ThumbSans" fontWeight={900} fontSize={96} fill={hi} stroke="none">AI</text></g>;
  }
};

/** our own mascot, glossy 3D look; box 600 x 720 */
export const Robot: React.FC<{ mood: Mood; hi: string; style?: React.CSSProperties; dull?: boolean }> = ({ mood, hi, style, dull }) => (
  <svg width={600} height={720} viewBox="0 0 600 720" style={{ position: "absolute", overflow: "visible", filter: dull ? "grayscale(1) brightness(.6)" : `drop-shadow(-6px 0 0 ${BLUE}) drop-shadow(6px 0 0 ${VIOLET}) drop-shadow(0 0 36px ${BLUE}99)`, ...style }}>
    <defs>
      <radialGradient id="rbShell" cx="36%" cy="20%" r="88%"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#dfe7ff" /><stop offset=".82" stopColor="#8d9cd6" /><stop offset="1" stopColor="#4c5aa8" /></radialGradient>
      <radialGradient id="rbScreen" cx="50%" cy="22%" r="90%"><stop offset="0" stopColor="#22306a" /><stop offset=".6" stopColor="#0b1130" /><stop offset="1" stopColor="#050819" /></radialGradient>
      <linearGradient id="rbMetal" x1="0" x2="1"><stop offset="0" stopColor="#4a578f" /><stop offset=".45" stopColor="#c9d4fb" /><stop offset="1" stopColor="#38437a" /></linearGradient>
      <radialGradient id="rbEye" cx="42%" cy="34%" r="70%"><stop offset="0" stopColor="#e6fdff" /><stop offset=".45" stopColor="#38e6ff" /><stop offset="1" stopColor="#009fd1" /></radialGradient>
      <radialGradient id="rbBulb" cx="38%" cy="30%" r="75%"><stop offset="0" stopColor="#fff" /><stop offset=".4" stopColor={hi} /><stop offset="1" stopColor={hi} stopOpacity=".75" /></radialGradient>
      <linearGradient id="rbGlare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
    </defs>
    <g transform="translate(330 0) rotate(4 0 330)">
      <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
        <path d="M-156 760V622Q-156 522 -56 522H56Q156 522 156 622V760Z" fill="url(#rbShell)" />
        <rect x={-48} y={462} width={96} height={70} fill="url(#rbMetal)" />
        <rect x={-9} y={58} width={18} height={56} fill="url(#rbMetal)" /><circle cx={0} cy={46} r={27} fill="url(#rbBulb)" />
        <rect x={-236} y={228} width={60} height={134} rx={26} fill="url(#rbMetal)" /><rect x={176} y={228} width={60} height={134} rx={26} fill="url(#rbMetal)" />
        <rect x={-204} y={104} width={408} height={380} rx={112} fill="url(#rbShell)" />
        <rect x={-166} y={152} width={332} height={284} rx={80} fill="url(#rbScreen)" />
      </g>
      <path d="M-150 172Q-120 122 -40 118" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" opacity={0.95} />
      <g style={{ filter: "drop-shadow(0 0 12px #2fdcff)" }}>
        {mood === "happy" ? <g fill="none" stroke="#5ff0ff" strokeWidth={28} strokeLinecap="round"><path d="M-116 286Q-78 222 -40 286M40 286Q78 222 116 286" /></g>
          : [-76, 76].map((x) => <g key={x}><circle cx={x} cy={268} r={mood === "shock" ? 58 : 48} fill="url(#rbEye)" /><circle cx={x - 8} cy={274} r={mood === "shock" ? 23 : 25} fill="#050819" /><circle cx={x - 18} cy={260} r={9} fill="#fff" /></g>)}
        {mood === "worry" && <path d="M-134 208L-34 180M134 208L34 180" stroke="#5ff0ff" strokeWidth={20} strokeLinecap="round" />}
      </g>
      {mood === "shock" && <ellipse cx={0} cy={382} rx={28} ry={34} fill="#ff5a7a" />}
      {mood === "happy" && <path d="M-66 338H66Q58 408 0 408Q-58 408 -66 338Z" fill="#ff5a7a" />}
      {mood === "worry" && <path d="M-52 392Q-26 356 0 382T52 376" fill="none" stroke="#ff5a7a" strokeWidth={18} strokeLinecap="round" />}
      <path d="M-128 200Q-124 168 -84 166H40Q-40 190 -128 262Z" fill="url(#rbGlare)" opacity={0.55} />
    </g>
  </svg>
);

/** best line split: biggest font that fits w x h */
const fit = (words: string[], w: number, h: number, width: (s: string) => number, max = 236) => {
  let best = { size: 0, lines: [words] as string[][] };
  const n = words.length;
  for (let mask = 0; mask < 1 << Math.max(0, n - 1); mask++) {
    const lines: string[][] = [[]];
    words.forEach((x, i) => { lines[lines.length - 1].push(x); if (i < n - 1 && mask & (1 << i)) lines.push([]); });
    if (lines.length > 4) continue;
    const size = Math.min(max, h / (lines.length * 1.1), ...lines.map((l) => w / width(l.join(" "))));
    if (size > best.size) best = { size, lines };
  }
  return best;
};

/** white app tile with the tool's own logo, or a blurred tile with "?" */
const Tile: React.FC<{ logo?: Logo; topic: Topic; hi: string; size: number; style?: React.CSSProperties }> = ({ logo, topic, hi, size, style }) => (
  <div style={{ position: "absolute", width: size, height: size, borderRadius: size * 0.22, background: logo ? "linear-gradient(160deg, #ffffff 40%, #c9d5ff)" : "#101a3d", border: `${Math.round(size * 0.035)}px solid ${logo ? "#fff" : BLUE}`, boxSizing: "border-box", boxShadow: `inset 0 -10px 18px rgba(60,80,170,.35), 0 0 0 5px ${INK}, 0 26px 40px rgba(0,0,0,.55), 0 0 60px 8px ${BLUE}cc`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", ...style }}>
    {logo ? <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24"><path d={logo.d} fill={logo.color} /></svg> : <>
      <svg width={size} height={size} viewBox="-150 -150 300 300" style={{ position: "absolute", filter: "blur(13px)", opacity: 0.75 }}><Prop t={topic} hi={BLUE} /></svg>
      <div style={{ position: "relative", fontFamily: "ThumbSans", fontWeight: 900, fontSize: size * 0.82, lineHeight: 1, color: hi, WebkitTextStroke: `${size * 0.07}px ${INK}`, paintOrder: "stroke fill" }}>?</div></>}
  </div>
);

const Arrow: React.FC<{ w: number; hi: string; style?: React.CSSProperties }> = ({ w, hi, style }) => (
  <svg width={w} height={110} viewBox={`0 0 ${w} 110`} style={{ position: "absolute", overflow: "visible", ...style }}>
    {([[34, INK], [18, hi]] as [number, string][]).map(([sw, c]) => <g key={c} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={`M10 84Q${w * 0.45} 100 ${w - 12} 46`} /><path d={`M${w - 62} 30L${w - 10} 44L${w - 34} 94`} /></g>)}
  </svg>
);

const Backdrop: React.FC<{ x: number }> = ({ x }) => (
  <AbsoluteFill style={{ background: `radial-gradient(46% 78% at ${x}% 48%, #1246c8, transparent 72%), radial-gradient(34% 60% at ${x + 18}% 92%, ${VIOLET}aa, transparent 72%), #050814` }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${BLUE}26 2px, transparent 2px), linear-gradient(90deg, ${BLUE}26 2px, transparent 2px)`, backgroundSize: "80px 80px", maskImage: `radial-gradient(50% 80% at ${x}% 50%, #000, transparent)`, WebkitMaskImage: `radial-gradient(50% 80% at ${x}% 50%, #000, transparent)` }} />
  </AbsoluteFill>
);

const Head: React.FC<{ lines: string[][]; size: number; hi: string; hl?: string; center?: boolean }> = ({ lines, size, hi, hl, center }) => {
  const flat = lines.flat(); const bare = (w: string) => w.replace(/[^A-Z0-9%$]/g, "");
  const f = hl ? flat.findIndex((w) => bare(w) === bare(hl.toUpperCase())) : -1; const on = f >= 0 ? f : flat.length - 1;
  let k = -1;
  return <>{lines.map((l, i) => (
    <div key={i} style={{ fontFamily: "ThumbHead, Impact, sans-serif", fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap", textAlign: center ? "center" : "left", color: "#fff", WebkitTextStroke: `${Math.round(size * 0.1)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${Math.round(size * 0.05)}px 0 ${INK}` }}>
      {l.map((w, n) => { k++; return <span key={n} style={{ color: k === on ? hi : "#fff" }}>{w}{n < l.length - 1 ? " " : ""}</span>; })}
    </div>
  ))}</>;
};

/** crisp crop of the UI that matters: logo + one line (prompt box, button, result) */
const UICard: React.FC<{ text: string; logo?: Logo; hi: string; w: number; measure: (s: string) => number; style?: React.CSSProperties }> = ({ text, logo, hi, w, measure, style }) => {
  const h = w * 0.25, fs = Math.min(h * 0.4, (w - h * 1.55) / measure(text));
  return (
    <div style={{ position: "absolute", width: w, height: h, borderRadius: h * 0.26, background: "linear-gradient(170deg, #ffffff, #dbe4ff)", boxShadow: `0 0 0 5px ${INK}, 0 0 0 10px ${hi}, 0 26px 44px rgba(0,0,0,.6), 0 0 60px 10px ${BLUE}aa`, display: "flex", alignItems: "center", gap: h * 0.16, paddingLeft: h * 0.2, boxSizing: "border-box", ...style }}>
      <svg width={h * 0.66} height={h * 0.66} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>{logo ? <path d={logo.d} fill={logo.color} /> : <path d="M4 12L10 18L21 6" fill="none" stroke={INK} strokeWidth={4} />}</svg>
      <div style={{ fontFamily: "ThumbSans", fontWeight: 900, fontSize: fs, color: INK, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

/** mystery reveal: the result is clear, the tool name is blurred and marked "?" */
const MysteryWindow: React.FC<{ topic: Topic; hi: string; w: number; style?: React.CSSProperties }> = ({ topic, hi, w, style }) => (
  <div style={{ position: "absolute", width: w, height: w * 0.84, borderRadius: w * 0.07, background: "linear-gradient(165deg, #1b2a66, #0a1030)", border: `${w * 0.016}px solid ${BLUE}`, boxSizing: "border-box", boxShadow: `0 0 0 5px ${INK}, 0 28px 44px rgba(0,0,0,.6), 0 0 70px 10px ${BLUE}bb`, ...style }}>
    <div style={{ height: w * 0.17, borderBottom: `3px solid ${BLUE}88`, display: "flex", alignItems: "center", paddingLeft: w * 0.05 }}>
      <div style={{ fontFamily: "ThumbSans", fontWeight: 900, fontSize: w * 0.11, color: "#fff", filter: `blur(${w * 0.022}px)` }}>AI TOOL</div>
    </div>
    <svg width={w * 0.62} height={w * 0.62} viewBox="-150 -150 300 300" style={{ position: "absolute", left: w * 0.05, top: w * 0.19 }}><Prop t={topic} hi={hi} /></svg>
    <div style={{ position: "absolute", right: -w * 0.05, top: w * 0.1, fontFamily: "ThumbSans", fontWeight: 900, fontSize: w * 0.62, lineHeight: 1, color: hi, WebkitTextStroke: `${w * 0.055}px ${INK}`, paintOrder: "stroke fill", transform: "rotate(8deg)" }}>?</div>
  </div>
);

/** small floating foreground tag: $0, BETA, 5 SEC */
const Badge: React.FC<{ text: string; hi: string; fs: number; style?: React.CSSProperties }> = ({ text, hi, fs, style }) => (
  <div style={{ position: "absolute", fontFamily: "ThumbSans", fontWeight: 900, fontSize: fs, lineHeight: 1, color: INK, background: `linear-gradient(160deg, #fff, ${hi} 45%)`, borderRadius: fs * 0.4, padding: `${fs * 0.24}px ${fs * 0.38}px`, whiteSpace: "nowrap", boxShadow: `0 0 0 5px ${INK}, 0 14px 26px rgba(0,0,0,.6)`, transform: "rotate(9deg)", ...style }}>{text}</div>
);

const Bolt: React.FC<{ hi: string; style?: React.CSSProperties }> = ({ hi, style }) => (
  <svg width={150} height={230} viewBox="0 0 150 230" style={{ position: "absolute", overflow: "visible", filter: `drop-shadow(0 0 22px ${hi})`, ...style }}><path d="M92 6L14 128H66L48 224L138 92H84Z" fill={hi} stroke={INK} strokeWidth={12} strokeLinejoin="round" /></svg>
);

/** fonts, words, topic, mood and measuring shared by both formats */
const useThumb = (brief: Brief, thumb?: ThumbSpec) => {
  const [handle] = useState(() => delayRender("thumb fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([["ThumbHead", "fonts/Anton-Regular.ttf", "400"], ["ThumbSans", "fonts/Inter-Black.otf", "900"]].map(([n, f, weight]) =>
      new FontFace(n, `url(${staticFile(f)})`, { weight }).load().then((ff) => document.fonts.add(ff)))).catch(() => undefined).then(() => setReady(true));
  }, []);
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  if (!ready) return null;
  const words = (thumb?.text || brief.title).toUpperCase().split(/\s+/).filter(Boolean).slice(0, 7);
  const sub = thumb?.sub || "";
  const topic = thumb?.topic ?? pickTopic(words.join(" "), sub, brief.title);
  const mood = thumb?.mood ?? pickMood(`${words.join(" ")} ${sub}`);
  const ctx = document.createElement("canvas").getContext("2d")!;
  const measure = (font: string) => (s: string) => { ctx.font = font; return ctx.measureText(s).width / 100; };
  return {
    words, sub, topic, mood, hi: accentOf(topic, mood),
    head: (s: string) => measure("400 100px ThumbHead, Impact, sans-serif")(s) + 0.04, sans: measure("900 100px ThumbSans, sans-serif"),
    logo: thumb?.mystery ? undefined : findLogo(words.join(" "), sub, thumb?.ui || "", brief.title),
    showProp: topic !== "chip" && topic !== "rocket" && !thumb?.mystery && !thumb?.ui,
  };
};

/** 9:16 cover for Shorts/reels (1080x1920): also shown as the first half second of the Short */
export const AIBriefCover: React.FC<{ brief: Brief; thumb?: ThumbSpec }> = ({ brief, thumb }) => {
  const d = useThumb(brief, thumb); if (!d) return null;
  const { words, sub, topic, mood, hi, head, sans, logo, showProp } = d;
  const { size, lines } = fit(words, 930, 520, head, 270);
  const subSize = sub ? Math.min(66, 840 / sans(sub)) : 0;
  return (
    <AbsoluteFill style={{ background: "#050814", overflow: "hidden" }}>
      <Backdrop x={50} />
      <Robot mood={mood} hi={hi} style={{ width: 830, height: 996, left: 170, top: 880 }} />
      {showProp && <svg width={1080} height={1920} style={{ position: "absolute", filter: `drop-shadow(0 0 22px ${BLUE}aa)` }}><g transform={logo ? "translate(800 1590) rotate(8) scale(1.15)" : "translate(290 1570) rotate(-10) scale(1.6)"}><Prop t={topic} hi={hi} /></g></svg>}
      {thumb?.ui ? <UICard text={thumb.ui} logo={logo} hi={hi} w={860} measure={sans} style={{ left: 90, top: 1500, transform: "rotate(-3deg)" }} />
        : logo ? <Tile logo={logo} topic={topic} hi={hi} size={340} style={{ left: 90, top: 1400, transform: "rotate(-7deg)" }} />
          : !showProp && <MysteryWindow topic={topic} hi={hi} w={440} style={{ left: 80, top: 1370, transform: "rotate(-5deg)" }} />}
      {thumb?.badge && <Badge text={thumb.badge} hi={hi} fs={64} style={{ right: 70, top: 1010 }} />}
      <div style={{ position: "absolute", left: 70, top: 170, fontFamily: "ThumbSans", fontWeight: 900, fontSize: 44, color: INK, background: BLUE, padding: "8px 22px", borderRadius: 10 }}>AI NEWS</div>
      <div style={{ position: "absolute", left: 70, top: 262, height: 540, display: "flex", flexDirection: "column", justifyContent: "center" }}><Head lines={lines} size={size} hi={hi} hl={thumb?.hl} /></div>
      {sub && <div style={{ position: "absolute", left: 70, top: 822, whiteSpace: "nowrap", fontFamily: "ThumbSans", fontWeight: 900, fontSize: subSize, color: INK, background: "#fff", padding: "10px 28px", borderRadius: 12 }}>{sub}</div>}
    </AbsoluteFill>
  );
};

/** many covers in one farm job: frame n = cover n */
export const AIBriefCovers: React.FC<{ covers: { title: string; thumb: ThumbSpec }[] }> = ({ covers }) => {
  const c = covers[Math.min(useCurrentFrame(), covers.length - 1)];
  return <AIBriefCover brief={{ id: "c", number: 1, title: c.title, folder: "", cast: [], scenes: [] }} thumb={c.thumb} />;
};

export const AIBriefThumb: React.FC<{ brief: Brief; thumb?: ThumbSpec }> = ({ brief, thumb }) => {
  const d = useThumb(brief, thumb); if (!d) return null;
  const { words, sub, topic, mood, hi, head, sans, logo, showProp } = d;

  if (thumb?.vs?.left && thumb.vs.right) {
    const { size, lines } = fit(words, 1180, 210, head);
    const battle = Boolean(findLogo(thumb.vs.left) && findLogo(thumb.vs.right)); // tool vs tool: logos face to face, red vs blue
    if (battle) {
      const col = (label: string, right: boolean) => (
        <div style={{ position: "absolute", left: right ? 680 : 0, top: 230, width: 600, height: 490 }}>
          <Tile logo={findLogo(label)} topic={topic} hi={hi} size={270} style={{ left: 165, top: 20, transform: `rotate(${right ? 7 : -7}deg)`, boxShadow: `inset 0 -10px 18px rgba(60,80,170,.35), 0 0 0 5px ${INK}, 0 26px 40px rgba(0,0,0,.55), 0 0 90px 20px ${right ? BLUE : "#ff2338"}` }} />
          <div style={{ position: "absolute", left: 0, width: 600, top: 336, textAlign: "center", fontFamily: "ThumbSans", fontWeight: 900, fontSize: Math.min(68, 460 / sans(label)), color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{label}</div>
        </div>
      );
      return (
        <AbsoluteFill style={{ background: "#050814", overflow: "hidden" }}>
          <AbsoluteFill style={{ background: `radial-gradient(48% 90% at 22% 60%, #c20d24, transparent 75%), radial-gradient(48% 90% at 78% 60%, #0b5fe0, transparent 75%)` }} />
          {col(thumb.vs.left, false)}{col(thumb.vs.right, true)}
          <Bolt hi={YELLOW} style={{ left: 555, top: 300, transform: "scale(1.25)" }} />
          <div style={{ position: "absolute", left: 0, width: 1280, top: 14 }}><Head lines={lines} size={size} hi={YELLOW} hl={thumb.hl} center /></div>
        </AbsoluteFill>
      );
    }
    const side = (label: string, right: boolean) => (
      <div style={{ position: "absolute", left: right ? 650 : 30, top: 220, width: 600, height: 500 }}>
        <Robot mood={right ? "happy" : "worry"} hi={hi} dull={!right} style={{ width: 400, height: 480, left: right ? 170 : 150, top: 0 }} />
        {findLogo(label) ? <Tile logo={findLogo(label)} topic={topic} hi={hi} size={170} style={{ left: right ? 60 : 40, top: 150, transform: "rotate(-6deg)", ...(right ? {} : { filter: "grayscale(1) brightness(.8)", boxShadow: `0 0 0 6px ${INK}` }) }} />
          : right && <svg width={200} height={200} viewBox="-150 -150 300 300" style={{ position: "absolute", left: 40, top: 140, overflow: "visible" }}><Prop t={topic} hi={hi} /></svg>}
        <div style={{ position: "absolute", left: 30, bottom: 40, fontFamily: "ThumbSans", fontWeight: 900, fontSize: Math.min(64, 440 / sans(label)), whiteSpace: "nowrap", padding: "6px 22px", borderRadius: 10, color: INK, background: right ? hi : "#b9c0d2" }}>{label}</div>
      </div>
    );
    return (
      <AbsoluteFill style={{ background: "#15171f", overflow: "hidden" }}>
        <AbsoluteFill style={{ clipPath: "polygon(53% 0, 100% 0, 100% 100%, 47% 100%)" }}><Backdrop x={76} /></AbsoluteFill>
        <svg width={1280} height={720} style={{ position: "absolute" }}><path d="M678 0L602 720" stroke={BLUE} strokeWidth={10} style={{ filter: `drop-shadow(0 0 16px ${BLUE})` }} /></svg>
        {side(thumb.vs.left, false)}{side(thumb.vs.right, true)}
        <Bolt hi={hi} style={{ left: 566, top: 330 }} />
        <div style={{ position: "absolute", left: 0, width: 1280, top: 14 }}><Head lines={lines} size={size} hi={hi} hl={thumb.hl} center /></div>
      </AbsoluteFill>
    );
  }

  const { size, lines } = fit(words, 655, sub ? 470 : 560, head);
  const subSize = sub ? Math.min(50, 590 / sans(sub)) : 0;
  const subEnd = sub ? 44 + 48 + sans(sub) * subSize : 380;
  const arrowW = Math.min(200, 700 - subEnd - 16);
  const tile = !thumb?.ui && (logo || !showProp); // no logo but a clear topic: the topic object itself is the hero
  return (
    <AbsoluteFill style={{ background: "#050814", overflow: "hidden" }}>
      <Backdrop x={76} />
      <Robot mood={mood} hi={hi} style={{ right: 0, top: 0 }} />
      {showProp && <svg width={1280} height={720} style={{ position: "absolute", filter: `drop-shadow(0 0 22px ${BLUE}aa)` }}><g transform={tile ? "translate(1110 548) rotate(8) scale(.82)" : "translate(850 550) rotate(-10) scale(1.2)"}><Prop t={topic} hi={hi} /></g></svg>}
      {tile && (logo ? <Tile logo={logo} topic={topic} hi={hi} size={250} style={{ left: 712, top: 436, transform: "rotate(-7deg)" }} /> : <MysteryWindow topic={topic} hi={hi} w={300} style={{ left: 706, top: 446, transform: "rotate(-5deg)" }} />)}
      {thumb?.ui && <UICard text={thumb.ui} logo={logo} hi={hi} w={520} measure={sans} style={{ left: 690, top: 500, transform: "rotate(-3deg)" }} />}
      {thumb?.badge && <Badge text={thumb.badge} hi={hi} fs={44} style={{ right: 34, top: 40 }} />}
      {tile && sub && arrowW > 90 && <Arrow w={arrowW} hi={hi} style={{ left: subEnd + 16, top: 582 }} />}
      <div style={{ position: "absolute", left: 44, top: 34, fontFamily: "ThumbSans", fontWeight: 900, fontSize: 34, color: INK, background: BLUE, padding: "7px 18px", borderRadius: 8 }}>AI NEWS</div>
      <div style={{ position: "absolute", left: 44, top: 108, height: sub ? 480 : 570, display: "flex", flexDirection: "column", justifyContent: "center" }}><Head lines={lines} size={size} hi={hi} hl={thumb?.hl} /></div>
      {sub && <div style={{ position: "absolute", left: 44, bottom: 40, whiteSpace: "nowrap", fontFamily: "ThumbSans", fontWeight: 900, fontSize: subSize, color: INK, background: "#fff", padding: "8px 24px", borderRadius: 8 }}>{sub}</div>}
    </AbsoluteFill>
  );
};
