// "Dynamic marketer" style demo (red/white, glossy 3D text, sticker cutout, glow + glass-slice transitions).
// Style study only: own footage (Rohit cutout), own copy, own VO. Scene timings in S (seconds).
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";

export const RD_FPS = 30;
const S = { a: 0, b: 2.2, c: 4.1, d: 7.0, e: 10.4, f: 13.3, end: 18.5 };
export const RD_FRAMES = Math.round(S.end * RD_FPS);
const f2 = (s: number) => Math.round(s * RD_FPS);

const RED = "#d7192d", DEEP = "#8d0613", PAPER = "#f3eeea";
const F = { bold: "RDAnton, Impact, sans-serif", body: "RDInter, sans-serif", script: "RDVibes, cursive" };
const SITE = "https://leadpilotaiagency.in";

const useFonts = () => {
  const [h] = useState(() => delayRender("rd fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("RDAnton", `url(${staticFile("fonts/Anton-Regular.ttf")})`).load(),
      new FontFace("RDInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("RDInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600" }).load(),
      new FontFace("RDVibes", `url(${staticFile("fonts/GreatVibes-Regular.ttf")})`).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const useSp = (delay: number, cfg = { damping: 13, stiffness: 170 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - f2(delay), fps, config: cfg });
};

// ---------- building blocks ---------------------------------------------------------------
const glossyText = (size: number, extrude = 10): React.CSSProperties => ({
  fontFamily: F.bold, fontSize: size, lineHeight: 0.9, textTransform: "uppercase",
  background: "linear-gradient(180deg, #ff7a86 0%, #ef2337 38%, #b30d1e 62%, #e0283a 100%)",
  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: `drop-shadow(0 ${extrude * 0.4}px 0 ${DEEP}) drop-shadow(0 ${extrude * 0.4}px 0 ${DEEP}) drop-shadow(0 ${extrude}px ${extrude * 2}px rgba(80,0,10,.45))`,
});

const Script: React.FC<{ children: string; size: number; color?: string; delay: number; style?: React.CSSProperties }> = ({ children, size, color = RED, delay, style }) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [f2(delay), f2(delay) + children.length * 1.3], [0, children.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return <div style={{ fontFamily: F.script, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap", textShadow: "0 2px 10px rgba(255,255,255,.4)", ...style }}>
    {children.slice(0, n)}</div>;
};

const Rohit: React.FC<{ h: number; outline?: boolean; style?: React.CSSProperties }> = ({ h, outline = true, style }) => (
  <Img src={staticFile("aslan/rohit.png")} style={{
    height: h, position: "absolute",
    filter: outline ? "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 30px 40px rgba(0,0,0,.35))"
      : "drop-shadow(0 30px 40px rgba(0,0,0,.35))", ...style,
  }} />
);

const GlossyIcon: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, children, style }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.26, position: "absolute",
    background: "linear-gradient(145deg, #ff6b78 0%, #e11d30 45%, #9c0818 100%)",
    boxShadow: `inset 0 ${size * 0.05}px ${size * 0.06}px rgba(255,255,255,.55), inset 0 -${size * 0.06}px ${size * 0.1}px rgba(60,0,8,.5), 0 ${size * 0.18}px ${size * 0.3}px rgba(120,0,15,.45)`,
    display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <div style={{ position: "absolute", left: "12%", top: "8%", width: "60%", height: "30%", borderRadius: "50%", background: "rgba(255,255,255,.28)", filter: "blur(4px)" }} />
    {children}
  </div>
);

const Pill: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ padding: `${size * 0.22}px ${size * 0.6}px`, borderRadius: size, fontFamily: F.body, fontWeight: 900, fontSize: size, color: "#fff",
    letterSpacing: 1, background: "linear-gradient(180deg, #ff5d6c 0%, #e3192d 50%, #b20c1d 100%)",
    boxShadow: `inset 0 ${size * 0.08}px ${size * 0.1}px rgba(255,255,255,.6), inset 0 -${size * 0.08}px ${size * 0.12}px rgba(70,0,10,.5), 0 0 ${size * 0.8}px rgba(255,40,60,.55), 0 ${size * 0.25}px ${size * 0.5}px rgba(120,0,15,.4)`,
    textShadow: "0 3px 0 rgba(90,0,10,.5)", whiteSpace: "nowrap" }}>{text}</div>
);

const Phone: React.FC<{ src: string; start: number; w: number; style?: React.CSSProperties }> = ({ src, start, w, style }) => (
  <div style={{ position: "absolute", width: w, height: w * 1.95, borderRadius: w * 0.14, background: "#111", padding: w * 0.035,
    boxShadow: "0 40px 80px rgba(60,0,10,.45), inset 0 0 0 3px #333", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.11, overflow: "hidden", background: "#000" }}>
      <OffthreadVideo src={src} startFrom={f2(start)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  </div>
);

// ---------- transitions -------------------------------------------------------------------
const GlowFlash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const d = f - f2(at);
  if (d < -6 || d > 12) return null;
  const o = interpolate(d, [-6, 0, 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ pointerEvents: "none", opacity: o,
    background: "radial-gradient(circle at 50% 55%, #fff 0%, rgba(255,255,255,.95) 35%, rgba(255,220,225,.6) 60%, rgba(255,255,255,0) 85%)" }} />;
};

const GlassWipe: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const d = f - f2(at) + 8;
  if (d < 0 || d > 18) return null;
  const strips = 7;
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: strips }).map((_, i) => {
      const p = interpolate(d - i * 1.2, [0, 12], [-1.1, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${(i / strips) * 100}%`, width: `${100 / strips + 0.3}%`,
        transform: `translateY(${p * 105}%)`, backdropFilter: "blur(14px) brightness(1.15)",
        background: "linear-gradient(90deg, rgba(255,255,255,.35), rgba(255,255,255,.08) 40%, rgba(255,255,255,.4))",
        borderLeft: "2px solid rgba(255,255,255,.7)" }} />;
    })}
  </AbsoluteFill>;
};

// ---------- scenes ---------------------------------------------------------------------------
// A: "Your ads aren't the problem."
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const big = useSp(0.1, { damping: 12, stiffness: 120 }); const me = useSp(0.25); const sub = useSp(1.0);
  const push = interpolate(f, [0, f2(2.2)], [1, 1.08]);
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #fff 0%, ${PAPER} 70%)` }}>
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center",
        transform: `perspective(1200px) rotateY(${(1 - big) * -60 - 12}deg) rotateX(8deg) scale(${0.6 + big * 0.4})`, opacity: big }}>
        <span style={glossyText(430, 18)}>ADS</span>
      </div>
      <Rohit h={1700} outline={false} style={{ left: 40, bottom: -90, transform: `translateY(${(1 - me) * 300}px)` }} />
      <div style={{ position: "absolute", top: 230, left: 90, transform: "rotate(-8deg)" }}><Script size={130} delay={0.05}>Your</Script></div>
      <div style={{ position: "absolute", top: 1430, left: 0, right: 0, textAlign: "center", opacity: sub, transform: `translateY(${(1 - sub) * 60}px) rotate(-3deg)` }}>
        <span style={{ fontFamily: F.body, fontWeight: 900, fontSize: 92, color: "#111", background: "#fff", padding: "8px 26px", borderRadius: 14,
          boxShadow: "0 14px 30px rgba(0,0,0,.18)" }}>aren't the <span style={{ color: RED }}>problem.</span></span>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// B: "Slow follow-up is."
const SceneB: React.FC = () => {
  const f = useCurrentFrame(); const pill = useSp(0.05, { damping: 9, stiffness: 200 }); const ic = useSp(0.35, { damping: 10, stiffness: 160 });
  const wob = Math.sin(f / 5) * 3;
  return <AbsoluteFill style={{ background: "linear-gradient(180deg,#fff5f5,#fde7e9)", alignItems: "center", justifyContent: "center" }}>
    <GlossyIcon size={300} style={{ top: 430, left: 390, transform: `perspective(800px) rotateY(${(1 - ic) * 90 + wob}deg) rotateX(14deg) scale(${ic})` }}>
      <svg width={170} height={170} viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round">
        <circle cx="32" cy="34" r="22" /><path d={`M32 34 L${32 + 14 * Math.sin(f / 4)} ${34 - 14 * Math.cos(f / 4)}`} /><path d="M32 34 V22" /><path d="M26 6 H38" /></svg>
    </GlossyIcon>
    <div style={{ transform: `scale(${pill}) rotate(${(1 - pill) * -10 - 2}deg)`, marginTop: 280 }}><Pill text="SLOW FOLLOW-UP" size={86} /></div>
    <div style={{ position: "absolute", top: 1300, transform: "rotate(-6deg)" }}><Script size={150} delay={0.6}>is the problem.</Script></div>
  </AbsoluteFill>;
};

// C: "We find exactly where your leads leak,"
const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const me = useSp(0.05); const l1 = useSp(0.25); const l2 = useSp(0.55); const card = useSp(0.9, { damping: 14, stiffness: 120 });
  const lens = interpolate(f, [f2(1.2), f2(2.8)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -300, top: 700, width: 2200, height: 520, background: `linear-gradient(90deg, ${RED}, #b40f20)`, transform: "rotate(-28deg)" }} />
    <div style={{ position: "absolute", left: -300, top: 1180, width: 2200, height: 120, background: DEEP, transform: "rotate(-28deg)" }} />
    <Rohit h={1500} style={{ right: -330, bottom: -260, transform: `translateX(${(1 - me) * 500}px)` }} />
    <div style={{ position: "absolute", left: 70, top: 150, transform: `translateX(${(1 - l1) * -600}px)` }}>
      <div style={{ fontFamily: F.body, fontWeight: 900, fontSize: 88, color: "#111", lineHeight: 1 }}>WE FIND</div>
      <Script size={110} delay={0.4} style={{ marginTop: 6 }}>exactly where your</Script>
    </div>
    <div style={{ position: "absolute", left: 60, top: 420, transform: `scale(${l2}) rotate(-4deg)`, transformOrigin: "left center" }}>
      <span style={glossyText(210, 12)}>LEADS LEAK</span>
    </div>
    {/* glass audit card + magnifier */}
    <div style={{ position: "absolute", left: 80, top: 1200, width: 520, height: 520, transform: `perspective(1000px) rotateX(18deg) rotateZ(-6deg) translateY(${(1 - card) * 500}px)`, opacity: card }}>
      {[2, 1, 0].map((k) => <div key={k} style={{ position: "absolute", inset: 0, transform: `translate(${k * 16}px, ${k * -16}px)`, borderRadius: 30,
        background: "rgba(255,255,255,.92)", boxShadow: "0 30px 60px rgba(80,0,10,.35)", border: "2px solid #ffd5da", opacity: 1 - k * 0.2 }} />)}
      <div style={{ position: "absolute", inset: 0, padding: 36 }}>
        <div style={{ fontFamily: F.body, fontWeight: 900, fontSize: 40, color: "#111", display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ width: 46, height: 46, borderRadius: 10, background: RED, display: "inline-block" }} />Lead audit</div>
        {["Ad → enquiry", "Reply time", "Follow-ups", "Site visits"].map((t, i) => {
          const leak = i === 1;
          return <div key={i} style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 16, fontFamily: F.body, fontWeight: 600, fontSize: 34, color: "#333" }}>
            <span style={{ width: 40, height: 40, borderRadius: 10, background: leak ? RED : "#2fbf71", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>{leak ? "!" : "✓"}</span>
            {t}<span style={{ flex: 1, height: 10, borderRadius: 5, background: "#eee", position: "relative" }}>
              <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 5, width: `${(leak ? 25 : 70 + i * 8) * Math.min(1, card)}%`, background: leak ? RED : "#2fbf71" }} /></span></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: interpolate(lens, [0, 1], [380, 170]), top: interpolate(lens, [0, 1], [380, 150]), width: 190, height: 190, borderRadius: "50%",
        border: "14px solid #222", background: "rgba(255,255,255,.18)", backdropFilter: "blur(1px) contrast(1.3) saturate(1.4)", boxShadow: "0 20px 40px rgba(0,0,0,.35), inset 0 0 30px rgba(255,255,255,.6)" }}>
        <div style={{ position: "absolute", left: 160, top: 160, width: 34, height: 140, background: "#222", borderRadius: 14, transform: "rotate(-45deg)", transformOrigin: "top center" }} />
      </div>
    </div>
  </AbsoluteFill>;
};

// D: "reply to every enquiry in seconds with AI,"
const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const ph = useSp(0.05, { damping: 14, stiffness: 120 }); const big = useSp(1.1, { damping: 10, stiffness: 160 }); const ic = useSp(0.5);
  const secs = Math.max(1, Math.round(interpolate(f, [f2(1.1), f2(2.4)], [60, 8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #c3142a 0%, #6d0410 55%, #2a0006 100%)" }}>
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: F.body, fontWeight: 900, fontSize: 70, color: "#fff", letterSpacing: 2 }}>REPLY TO EVERY ENQUIRY</div>
    </div>
    <Phone src={`${SITE}/media/scheduled/demo-whatsapp-ai.mp4`} start={6} w={470}
      style={{ left: 305, top: 290, transform: `perspective(1400px) rotateY(${(1 - ph) * 50 - 10}deg) rotateX(6deg) translateY(${(1 - ph) * 600}px)` }} />
    <GlossyIcon size={200} style={{ left: 760, top: 420, transform: `perspective(700px) rotateY(-24deg) rotateX(12deg) scale(${ic}) translateY(${Math.sin(f / 12) * 12}px)` }}>
      <svg width={110} height={110} viewBox="0 0 64 64" fill="#fff"><path d="M32 8 C17 8 6 18 6 31 c0 7 3 12 8 16 l-3 10 11-6 c3 1 6 1.5 10 1.5 15 0 26-10 26-23 S47 8 32 8z" /></svg>
    </GlossyIcon>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", transform: `scale(${big}) rotate(-3deg)` }}>
      <span style={glossyText(240, 14)}>IN {secs}s</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, display: "flex", justifyContent: "center", transform: "rotate(-5deg)" }}>
      <Script size={140} color="#fff" delay={1.6}>with AI</Script>
    </div>
  </AbsoluteFill>;
};

// E: "and turn your raw footage into reels that sell."
const SceneE: React.FC = () => {
  const f = useCurrentFrame();
  const a = useSp(0.05); const b = useSp(0.2); const c = useSp(0.35); const t = useSp(0.9, { damping: 10, stiffness: 170 });
  const phones = [
    { src: `${SITE}/media/scheduled/gym-style-ba.mp4`, st: 3, x: 40, r: -12, s: a },
    { src: `${SITE}/samples/kratz-luxury-reel.mp4`, st: 4, x: 330, r: 0, s: b },
    { src: `${SITE}/media/scheduled/dream-home-edit.mp4`, st: 2, x: 620, r: 12, s: c },
  ];
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, #fff, ${PAPER})` }}>
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center" }}>
      <span style={{ fontFamily: F.body, fontWeight: 900, fontSize: 70, color: "#111" }}>RAW FOOTAGE <span style={{ color: RED }}>→</span></span>
    </div>
    {phones.map((p, i) => <Phone key={i} src={p.src} start={p.st} w={420}
      style={{ left: p.x, top: 330 + Math.abs(p.r) * 6 + Math.sin((f + i * 15) / 14) * 10, zIndex: i === 1 ? 2 : 1,
        transform: `perspective(1400px) rotateY(${-p.r * 1.6}deg) rotate(${p.r}deg) translateY(${(1 - p.s) * 900}px) scale(${i === 1 ? 1.08 : 0.94})` }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", transform: `scale(${t}) rotate(-3deg)`, zIndex: 3 }}>
      <span style={glossyText(250, 14)}>REELS</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center", transform: "rotate(-5deg)", zIndex: 3 }}>
      <Script size={140} delay={1.4}>that sell.</Script>
    </div>
  </AbsoluteFill>;
};

// F: brand outro
const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const me = useSp(0.05); const logo = useSp(0.4, { damping: 11, stiffness: 150 }); const name = useSp(0.7);
  const glow = 30 + Math.sin(f / 7) * 12;
  return <AbsoluteFill style={{ background: `linear-gradient(160deg, #e3192d 0%, ${DEEP} 70%, #3a0008 100%)`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -200, top: 300, width: 1600, height: 260, background: "rgba(255,255,255,.09)", transform: "rotate(-28deg)" }} />
    <Rohit h={1550} style={{ left: -60, bottom: -330, transform: `translateY(${(1 - me) * 400}px)` }} />
    <div style={{ position: "absolute", left: 130, top: 180, width: 200, height: 200, borderRadius: 50, overflow: "hidden", background: "#fff",
      transform: `scale(${logo}) rotate(${(1 - logo) * -30}deg)`, boxShadow: `0 0 ${glow}px rgba(255,255,255,.7)` }}>
      <Img src={staticFile("aslan/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    <div style={{ position: "absolute", left: 380, top: 170, transform: `translateX(${(1 - name) * 400}px)`, opacity: name }}>
      <div style={{ fontFamily: F.bold, fontSize: 118, color: "#fff", lineHeight: 0.95, textShadow: `0 0 ${glow}px rgba(255,255,255,.55)` }}>LEADPILOT<br />AI AGENCY</div>
    </div>
    <div style={{ position: "absolute", right: 50, top: 520, transform: "rotate(-5deg)" }}><Script size={120} color="#fff" delay={1.3}>More leads,</Script></div>
    <div style={{ position: "absolute", right: 50, top: 650, transform: "rotate(-5deg)" }}><Script size={120} color="#ffd1d6" delay={2.0}>less chasing.</Script></div>
    <div style={{ position: "absolute", right: 60, top: 830, opacity: interpolate(f, [f2(2.4), f2(2.9)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
      <Pill text="leadpilotaiagency.in" size={52} /></div>
  </AbsoluteFill>;
};

// ---------- audio ---------------------------------------------------------------------------------
const VO: [string, number][] = [["l1", 0.25], ["l2", 2.25], ["l3", 4.25], ["l4", 7.15], ["l5", 10.55], ["l6", 13.45]];
const SFX: [string, number, number][] = [
  ["woosh.wav", 0, 0.45], ["ui-pop.wav", 0.15, 0.4],
  ["woosh.wav", S.b - 0.15, 0.5], ["ui-pop.wav", S.b + 0.1, 0.45],
  ["woosh.wav", S.c - 0.2, 0.5], ["snap.wav", S.c + 0.6, 0.35], ["ui-pops.wav", S.c + 1.0, 0.3],
  ["woosh.wav", S.d - 0.15, 0.5], ["typing.wav", S.d + 0.5, 0.2], ["snap.wav", S.d + 1.1, 0.35],
  ["woosh.wav", S.e - 0.15, 0.5], ["ui-pops.wav", S.e + 0.1, 0.35], ["snap.wav", S.e + 0.9, 0.35],
  ["ui-riser.wav", S.f - 1.2, 0.3], ["woosh.wav", S.f - 0.1, 0.55],
];

export const RedDynamic: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const scenes: [number, number, React.FC][] = [[S.a, S.b, SceneA], [S.b, S.c, SceneB], [S.c, S.d, SceneC], [S.d, S.e, SceneD], [S.e, S.f, SceneE], [S.f, S.end, SceneF]];
  const bgmVol = interpolate(f, [0, 10, RD_FRAMES - 30, RD_FRAMES], [0, 0.13, 0.13, 0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#fff" }}>
    {scenes.map(([a, b, Sc], i) => <Sequence key={i} from={f2(a)} durationInFrames={f2(b) - f2(a)}><Sc /></Sequence>)}
    <GlowFlash at={0} /><GlowFlash at={S.b} /><GlassWipe at={S.c} /><GlowFlash at={S.d} /><GlassWipe at={S.e} /><GlowFlash at={S.f} />
    <Audio src={staticFile("daily/bgm/output005.mp3")} volume={bgmVol} />
    {VO.map(([id, at]) => <Sequence key={id} from={f2(at)}><Audio src={staticFile(`aslan/vo-${id}.mp3`)} volume={1} /></Sequence>)}
    {SFX.map(([s, at, v], i) => <Sequence key={i} from={Math.max(0, f2(at))} durationInFrames={60}><Audio src={staticFile(`sfx/re/${s}`)} volume={v} /></Sequence>)}
  </AbsoluteFill>;
};
