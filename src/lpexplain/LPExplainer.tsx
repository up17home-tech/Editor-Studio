// LeadPilot AI Agency explainer (1080x1920, 30 fps, ~64 s). Motion graphics over a free edge-tts English voiceover.
// Two services: AI automation (lead reply, qualify, book, follow-up) and short-form video editing, with all niches.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame,
} from "remotion";
import { SFX } from "../editkit/sfx";
import SUBS from "./subs.json";

export const LPX_FPS = 30;
export const LPX_TOTAL = 1920;
// scene starts (frames), taken from the voiceover timings in subs.json
const T = { hook: 0, brand: 117, one: 297, chat: 369, niches: 652, two: 1005, edit: 1068, vniches: 1274, punch: 1580, cta: 1710 };

const INK = "#070b14", NAVY = "#0d1b2a", BLUE = "#3b82f6", CYAN = "#22d3ee", MINT = "#2fd39a", GOLD = "#f5b942", PINK = "#ff4d8d", CREAM = "#f6f4ee";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const io = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], { ...clamp, easing: ease });
const sp = (f: number, d = 13, s = 170) => spring({ frame: f, fps: LPX_FPS, config: { damping: d, stiffness: s } });
const FONT = "LPXInter, Inter, 'Noto Color Emoji', sans-serif";

// ---------- shared pieces ----------
const Bg: React.FC<{ hue?: string }> = ({ hue = BLUE }) => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 90) * 18, y = 35 + Math.cos(f / 110) * 12;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, ${hue}33 0%, ${NAVY} 45%, ${INK} 100%)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)", backgroundSize: "90px 90px", transform: `translateY(${(f * 0.6) % 90}px)` }} />
    </AbsoluteFill>
  );
};

const Lines: React.FC<{ lines: { t: string; c?: string }[]; at: number; top: number; size?: number; out?: number }> = ({ lines, at, top, size = 92, out }) => {
  const f = useCurrentFrame();
  const o = out !== undefined ? io(f, out, out + 8, 1, 0) : 1;
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, textAlign: "center", opacity: o }}>
      {lines.map((l, i) => {
        const k = io(f, at + i * 6, at + i * 6 + 14, 0, 1);
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: 6 }}>
            <div style={{ transform: `translateY(${(1 - k) * 110}%)`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.06, letterSpacing: -1.5, color: l.c ?? "#fff" }}>{l.t}</div>
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "rgba(255,255,255,.07)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 34, boxShadow: "0 30px 70px rgba(0,0,0,.45)", ...style }}>{children}</div>
);

// subtitle bar from the voiceover timings (works on mute)
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const s = (SUBS as [number, number, string][]).find(([a, b]) => f >= a && f < b);
  if (!s) return null;
  const [a, b, txt] = s;
  const words = txt.split(" ");
  const p = (f - a) / Math.max(1, b - a);
  const lit = Math.ceil(p * words.length * 1.05);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 120, textAlign: "center", opacity: io(f, a, a + 5, 0, 1) }}>
      <span style={{ display: "inline", background: "rgba(0,0,0,.62)", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: "8px 18px", borderRadius: 16, fontFamily: FONT, fontWeight: 800, fontSize: 42, lineHeight: 1.55, color: "#fff" }}>
        {words.map((w, i) => <span key={i} style={{ color: i < lit ? "#fff" : "rgba(255,255,255,.45)" }}>{w} </span>)}
      </span>
    </div>
  );
};

// ---------- scenes ----------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const notes = ["New lead: Is it still available?", "Missed call (3)", "New lead: Price please?", "DM: Can I book a visit?", "New lead: Hello??"];
  return (
    <AbsoluteFill>
      <Bg hue={PINK} />
      <Lines at={2} top={150} lines={[{ t: "Still answering" }, { t: "every lead", c: GOLD }, { t: "yourself?" }]} out={108} />
      <div style={{ position: "absolute", top: 560, left: 110, right: 110 }}>
        {notes.map((n, i) => {
          const k = sp(f - 8 - i * 9);
          return (
            <Card key={i} style={{ padding: "26px 30px", marginBottom: 22, transform: `translateX(${(1 - k) * (i % 2 ? 700 : -700)}px) rotate(${(i % 2 ? 1 : -1) * 1.2}deg)`, display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: i === 1 ? PINK : BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>{i === 1 ? "📞" : "💬"}</div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#fff" }}>{n}</div>
            </Card>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1330, width: "100%", textAlign: "center", opacity: io(f, 55, 70, 0, 1), transform: `scale(${0.8 + 0.2 * sp(f - 55)})` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: CREAM }}>🎬 Editing videos at</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: PINK, letterSpacing: -3 }}>12:00 AM</div>
      </div>
    </AbsoluteFill>
  );
};

const Brand: React.FC = () => {
  const f = useCurrentFrame() ;
  const k = sp(f - 2, 11, 140);
  const two = f > 80;
  return (
    <AbsoluteFill>
      <Bg hue={CYAN} />
      <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", transform: `scale(${0.6 + 0.4 * k})`, opacity: k }}>
        <div style={{ margin: "0 auto 40px", width: 230, height: 230, borderRadius: 60, background: `linear-gradient(135deg, ${BLUE}, ${CYAN})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 130, boxShadow: `0 0 120px ${CYAN}66` }}>✈️</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, color: "#fff", letterSpacing: -2 }}>LeadPilot</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 60, color: CYAN, letterSpacing: 8 }}>AI AGENCY</div>
      </div>
      {two && (
        <div style={{ position: "absolute", top: 1060, left: 80, right: 80, display: "flex", gap: 30 }}>
          {[["🤖", "AI Automation", BLUE], ["🎬", "Video Editing", PINK]].map(([e, t, c], i) => {
            const q = sp(f - 84 - i * 8);
            return (
              <Card key={i} style={{ flex: 1, padding: "40px 20px", textAlign: "center", transform: `translateY(${(1 - q) * 300}px)`, opacity: q, borderColor: c as string }}>
                <div style={{ fontSize: 90 }}>{e}</div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", marginTop: 10 }}>{t}</div>
              </Card>
            );
          })}
        </div>
      )}
      {two && <Lines at={100} top={1400} size={56} lines={[{ t: "Your business on autopilot", c: GOLD }]} />}
    </AbsoluteFill>
  );
};

const Chapter: React.FC<{ n: string; title: string; c: string; emoji: string }> = ({ n, title, c, emoji }) => {
  const f = useCurrentFrame();
  const k = sp(f, 10, 150);
  return (
    <AbsoluteFill>
      <Bg hue={c} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 360, lineHeight: 1, color: "transparent", WebkitTextStroke: `6px ${c}`, transform: `scale(${1.6 - 0.6 * k})`, opacity: k }}>{n}</div>
        <div style={{ fontSize: 120, marginTop: 20, transform: `scale(${sp(f - 6)})` }}>{emoji}</div>
        <Lines at={8} top={600} size={104} lines={[{ t: title, c: "#fff" }]} />
      </div>
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{ me?: boolean; at: number; children: React.ReactNode; c?: string }> = ({ me, at, children, c }) => {
  const f = useCurrentFrame();
  const k = sp(f - at, 14, 200);
  if (f < at) return null;
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 20, transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: me ? "100% 100%" : "0% 100%", opacity: k }}>
      <div style={{ maxWidth: "80%", padding: "22px 28px", borderRadius: 30, background: me ? (c ?? BLUE) : "#eef1f6", color: me ? "#fff" : "#111", fontFamily: FONT, fontWeight: 600, fontSize: 36, lineHeight: 1.3 }}>{children}</div>
    </div>
  );
};

const Chat: React.FC = () => {
  const f = useCurrentFrame();
  const book = 150; // calendar booked moment (frame 519 abs, "books the appointment")
  return (
    <AbsoluteFill>
      <Bg hue={BLUE} />
      <Lines at={0} top={100} size={70} lines={[{ t: "Reply in seconds." }, { t: "Day or night.", c: CYAN }]} />
      <div style={{ position: "absolute", top: 330, left: 110, right: 110, height: 1080, borderRadius: 50, background: "#fff", overflow: "hidden", boxShadow: "0 50px 110px rgba(0,0,0,.55)" }}>
        <div style={{ height: 120, background: "#f6f7fb", borderBottom: "2px solid #e5e7ee", display: "flex", alignItems: "center", padding: "0 34px", gap: 20 }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: `linear-gradient(135deg, ${BLUE}, ${CYAN})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38 }}>🤖</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#111" }}>LeadPilot AI Assistant</div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, color: MINT }}>● online 24×7</div>
          </div>
          <div style={{ marginLeft: "auto", fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#888" }}>2:14 AM</div>
        </div>
        <div style={{ padding: 30 }}>
          <Bubble at={6}>Hi! Is the 3-bed house still available? 🏠</Bubble>
          {f >= 20 && f < 34 && <div style={{ fontFamily: FONT, fontSize: 30, color: "#999", marginBottom: 16 }}>typing…</div>}
          <Bubble me at={34}>Yes, it is! 😊 Are you buying in the next 3 months?</Bubble>
          <Bubble at={120}>Yes, in about 2 months.</Bubble>
          <Bubble me at={140}>Great! I booked your visit: <b>Sat 11:00 AM</b> ✅ Reminder sent.</Bubble>
          <Bubble me c={MINT} at={215}>Following up tomorrow with photos & price 📩</Bubble>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        {[["⚡", "Replied in 3s", 34], ["🎯", "Qualified", 120], ["📅", "Booked", book], ["🔁", "Follow-up", 215]].map(([e, t, a], i) => {
          const q = sp(f - (a as number));
          return (
            <div key={i} style={{ padding: "16px 22px", borderRadius: 40, background: f >= (a as number) ? "rgba(47,211,154,.18)" : "rgba(255,255,255,.06)", border: `2px solid ${f >= (a as number) ? MINT : "rgba(255,255,255,.15)"}`, fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#fff", transform: `scale(${0.85 + 0.15 * q})` }}>{e} {t}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Grid: React.FC<{ title: { t: string; c?: string }[]; items: [string, string][]; start: number; gap: number; c: string; cols?: number }> = ({ title, items, start, gap, c, cols = 2 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg hue={c} />
      <Lines at={0} top={110} size={74} lines={title} />
      <div style={{ position: "absolute", top: 400, left: 70, right: 70, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 24 }}>
        {items.map(([e, t], i) => {
          const a = start + i * gap;
          const k = sp(f - a, 12, 190);
          const on = f >= a;
          return (
            <Card key={i} style={{ padding: "26px 24px", display: "flex", alignItems: "center", gap: 20, opacity: on ? 1 : 0.18, transform: `scale(${on ? 0.86 + 0.14 * k : 0.86})`, borderColor: on ? c : "rgba(255,255,255,.14)" }}>
              <div style={{ fontSize: 66 }}>{e}</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", lineHeight: 1.15 }}>{t}</div>
            </Card>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Edit: React.FC = () => {
  const f = useCurrentFrame();
  const m = io(f, 50, 80, 0, 1); // raw -> edited
  const caps = ["Just listed! 🔥", "3 bed · pool · lake view", "DM 'TOUR' to book"];
  const ci = Math.min(caps.length - 1, Math.max(0, Math.floor((f - 80) / 45)));
  return (
    <AbsoluteFill>
      <Bg hue={PINK} />
      <Lines at={0} top={100} size={70} lines={[{ t: m < 0.5 ? "Your raw clips" : "Scroll-stopping reels", c: m < 0.5 ? "#fff" : PINK }]} />
      <div style={{ position: "absolute", top: 300, left: 540 - 300, width: 600, height: 1066, borderRadius: 46, overflow: "hidden", boxShadow: "0 50px 110px rgba(0,0,0,.6)", border: "8px solid #111" }}>
        {/* footage stand-in: drawn house at golden hour */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${m > 0 ? "#ffb26b" : "#9aa3ad"} 0%, ${m > 0 ? "#ff7a59" : "#7d858e"} 45%, ${m > 0 ? "#2b6f3f" : "#5c625f"} 70%)`, filter: `saturate(${0.2 + 0.9 * m}) contrast(${0.85 + 0.25 * m})`, transform: `scale(${1 + 0.08 * m + f * 0.0006})` }}>
          <div style={{ position: "absolute", left: 110, top: 430, width: 380, height: 250, background: "#f3efe6" }} />
          <div style={{ position: "absolute", left: 80, top: 300, width: 0, height: 0, borderLeft: "220px solid transparent", borderRight: "220px solid transparent", borderBottom: `140px solid ${m > 0 ? "#7a3b2e" : "#555"}` }} />
          <div style={{ position: "absolute", left: 160, top: 500, width: 80, height: 80, background: m > 0 ? "#ffd27a" : "#888" }} />
          <div style={{ position: "absolute", left: 360, top: 500, width: 80, height: 80, background: m > 0 ? "#ffd27a" : "#888" }} />
          <div style={{ position: "absolute", left: 265, top: 560, width: 70, height: 120, background: "#6b4a3a" }} />
        </AbsoluteFill>
        {m < 1 && <div style={{ position: "absolute", top: 24, left: 24, padding: "8px 16px", borderRadius: 10, background: "rgba(0,0,0,.6)", fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#ddd", opacity: 1 - m }}>RAW · IMG_4821.MOV</div>}
        {m > 0 && <>
          <div style={{ position: "absolute", top: 70, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", textShadow: "0 6px 20px rgba(0,0,0,.6)", transform: `scale(${sp(f - 55)})` }}>$899K DREAM HOME</div>
          {f >= 80 && <div key={ci} style={{ position: "absolute", bottom: 160, left: 30, right: 30, textAlign: "center" }}>
            <span style={{ background: GOLD, color: "#111", padding: "10px 20px", borderRadius: 14, fontFamily: FONT, fontWeight: 900, fontSize: 44, display: "inline-block", transform: `scale(${sp(f - 80 - ci * 45, 11, 220)})` }}>{caps[ci]}</span>
          </div>}
          <div style={{ position: "absolute", right: 24, bottom: 40, fontSize: 52, transform: `translateY(${Math.sin(f / 6) * 6}px)` }}>🎵</div>
        </>}
      </div>
      <div style={{ position: "absolute", top: 1420, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        {[["💬", "Captions", 80], ["🪝", "Hooks", 55], ["🎵", "Music", 100], ["✅", "Ready to post", 130]].map(([e, t, a], i) => (
          <div key={i} style={{ padding: "16px 22px", borderRadius: 40, background: f >= (a as number) ? "rgba(255,77,141,.2)" : "rgba(255,255,255,.06)", border: `2px solid ${f >= (a as number) ? PINK : "rgba(255,255,255,.15)"}`, fontFamily: FONT, fontWeight: 800, fontSize: 28, color: "#fff" }}>{e} {t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Punch: React.FC = () => {
  const f = useCurrentFrame();
  const L: [string, string, number][] = [["📈 More booked calls", MINT, 0], ["✨ Better content", PINK, 42], ["⏱️ Zero extra hours", GOLD, 79]];
  return (
    <AbsoluteFill>
      <Bg hue={MINT} />
      <div style={{ position: "absolute", top: 560, left: 60, right: 60 }}>
        {L.map(([t, c, a], i) => {
          const k = sp(f - a, 11, 200);
          return f >= a ? <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: c, textAlign: "center", marginBottom: 60, transform: `scale(${0.5 + 0.5 * k})`, opacity: k }}>{t}</div> : null;
        })}
      </div>
    </AbsoluteFill>
  );
};

const CTA: React.FC = () => {
  const f = useCurrentFrame();
  const k = sp(f, 12, 150);
  const pulse = 1 + 0.035 * Math.sin(f / 5);
  return (
    <AbsoluteFill>
      <Bg hue={CYAN} />
      <Lines at={0} top={250} size={88} lines={[{ t: "Grow on" }, { t: "autopilot.", c: CYAN }]} />
      <Card style={{ position: "absolute", top: 620, left: 90, right: 90, padding: "44px 30px", textAlign: "center", transform: `translateY(${(1 - k) * 200}px)`, opacity: k }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 38, color: "#cbd5e1" }}>🌐 Visit</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 66, color: "#fff", marginTop: 8 }}>leadpilotaiagency.in</div>
      </Card>
      <div style={{ position: "absolute", top: 940, left: 90, right: 90, padding: "40px 30px", borderRadius: 34, background: "#25d366", textAlign: "center", transform: `scale(${(f > 40 ? pulse : 1) * sp(f - 40)})`, boxShadow: "0 30px 80px rgba(37,211,102,.35)" }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#06371b" }}>💬 WhatsApp us</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: "#fff", marginTop: 6 }}>+91 84306 53187</div>
      </div>
      <div style={{ position: "absolute", top: 1260, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", opacity: io(f, 90, 110, 0, 1) }}>LeadPilot AI Agency</div>
    </AbsoluteFill>
  );
};

const AUTO: [string, string][] = [["🏡", "Real estate agents & builders"], ["⚖️", "Law firms"], ["🦷", "Dental clinics"], ["🩺", "Medical clinics"], ["🎓", "Coaching & education"], ["💇", "Salons"], ["🏋️", "Gyms"], ["🔧", "Home services"], ["🍽️", "Restaurants"], ["🛒", "E-commerce stores"]];
const VIDS: [string, string][] = [["🏡", "Real estate listings"], ["🎓", "Coaches & course creators"], ["🩺", "Doctors & clinics"], ["🎙️", "Podcasters & YouTubers"], ["⭐", "Personal brands"], ["🏪", "Local businesses"], ["🛍️", "E-commerce brands"]];

export const LPExplainer: React.FC = () => {
  const [h] = useState(() => delayRender("lpx fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("LPXInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("LPXInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("LPXInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "500 700" }).load(),
      new FontFace("Noto Color Emoji", `url(${staticFile("fonts/NotoColorEmoji.ttf")})`).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const seq = (from: number, to: number, el: React.ReactNode) => <Sequence from={from} durationInFrames={to - from}>{el}</Sequence>;
  const sfx = (at: number, src: string, v = 0.45) => <Sequence from={at} durationInFrames={120}><Audio src={staticFile(src)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill style={{ background: INK }}>
      {seq(T.hook, T.brand, <Hook />)}
      {seq(T.brand, T.one, <Brand />)}
      {seq(T.one, T.chat, <Chapter n="01" title="AI Automation" c={BLUE} emoji="🤖" />)}
      {seq(T.chat, T.niches, <Chat />)}
      {seq(T.niches, T.two, <Grid title={[{ t: "AI automation for" }, { t: "your business", c: CYAN }]} items={AUTO} start={40} gap={30} c={BLUE} />)}
      {seq(T.two, T.edit, <Chapter n="02" title="Video Editing" c={PINK} emoji="🎬" />)}
      {seq(T.edit, T.vniches, <Edit />)}
      {seq(T.vniches, T.punch, <Grid title={[{ t: "We edit for" }, { t: "every niche", c: PINK }]} items={VIDS} start={30} gap={40} c={PINK} cols={1} />)}
      {seq(T.punch, T.cta, <Punch />)}
      {seq(T.cta, LPX_TOTAL, <CTA />)}
      <Subs />
      <Audio src={staticFile("heygen-first/vo.mp3")} volume={1} />
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={0.11} />
      {sfx(T.brand, SFX.woosh, 0.5)}
      {sfx(T.one, SFX.snap)}
      {sfx(T.chat + 34, SFX.uiPop)}{sfx(T.chat + 140, SFX.uiPop)}
      {sfx(T.niches + 40, SFX.uiPops, 0.35)}
      {sfx(T.two, SFX.snap)}
      {sfx(T.edit + 50, SFX.woosh, 0.5)}
      {sfx(T.vniches + 30, SFX.uiPops, 0.35)}
      {sfx(T.punch, SFX.uiRiser, 0.35)}
      {sfx(T.cta, SFX.woosh, 0.5)}
    </AbsoluteFill>
  );
};
