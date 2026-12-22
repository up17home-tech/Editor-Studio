import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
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

// Demo videos that sales partners show to Indian clients (Hindi VO).
// PDemoEditing: intro → 3 before/after samples → price + free sample CTA.
// PDemoWhatsApp: night message → AI chat books a site visit → owner alert + sheet → CTA.

const FONT = '"PDInter", "Noto Color Emoji", system-ui, Arial, sans-serif';
const BG = "#06080E";
const SURFACE = "#0D111B";
const TEXT = "#EEF1F6";
const MUTED = "#A3ACBB";
const GREEN = "#10B981";
const AMBER = "#F59E0B";
const WA_BG = "#0B141A";
const WA_HEAD = "#1F2C34";
const WA_IN = "#1F2C34";
const WA_OUT = "#005C4B";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useFonts = () => {
  const [h] = useState(() => delayRender("pdemo fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("PDInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("PDInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("PDInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "400 700" }).load(),
      new FontFace("Noto Color Emoji", `url(${staticFile("fonts/NotoColorEmoji.ttf")})`).load(),
    ])
      .then((fs) => {
        fs.forEach((x) => document.fonts.add(x));
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, [h]);
};

const useIn = (delay: number, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 170 } });
};

const Line: React.FC<{ delay: number; size: number; color?: string; weight?: number; children: React.ReactNode }> = ({
  delay,
  size,
  color = TEXT,
  weight = 900,
  children,
}) => {
  const s = useIn(delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: -1,
        color,
        textAlign: "center",
        opacity: Math.min(1, s * 1.4),
        transform: `translateY(${interpolate(s, [0, 1], [50, 0])}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Card: React.FC<{ delay: number; border?: string; children: React.ReactNode; width?: number }> = ({ delay, border = GREEN, children, width = 880 }) => {
  const s = useIn(delay, 15);
  return (
    <div
      style={{
        background: SURFACE,
        border: `4px solid ${border}`,
        borderRadius: 36,
        padding: "36px 44px",
        width,
        boxShadow: `0 0 80px ${border}33`,
        opacity: Math.min(1, s * 1.4),
        transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
      }}
    >
      {children}
    </div>
  );
};

const Bg: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame % 300, [0, 150, 300], [0.16, 0.3, 0.16]);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, rgba(16,185,129,${a}) 0%, transparent 60%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
    </AbsoluteFill>
  );
};

const Stack: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 34 }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap, padding: 70 }}>{children}</AbsoluteFill>
);

const Pill: React.FC<{ delay: number; color?: string; children: React.ReactNode }> = ({ delay, color = GREEN, children }) => {
  const s = useIn(delay);
  return (
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 3, color, border: `3px solid ${color}`, borderRadius: 999, padding: "12px 34px", opacity: s }}>
      {children}
    </div>
  );
};

const Brand: React.FC = () => (
  <div style={{ position: "absolute", bottom: 70, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 34, color: MUTED }}>
    LeadPilot AI Agency · leadpilotaiagency.in
  </div>
);

const CTA: React.FC<{ delay: number; line: string }> = ({ delay, line }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.035 * Math.sin(frame / 6);
  return (
    <div style={{ transform: `scale(${pulse})` }}>
      <Card delay={delay}>
        <Line delay={delay + 4} size={46} color={MUTED} weight={700}>{line}</Line>
        <Line delay={delay + 8} size={100} color={GREEN}>84306 53187</Line>
      </Card>
    </div>
  );
};

/* ------------------------------ EDITING DEMO ------------------------------ */

const E_INTRO = 253;
const E_SAMPLES: { file: string; frames: number; label: string }[] = [
  { file: "pdemo/rve-barrett.mp4", frames: 693, label: "Sample 1 · Real estate agent" },
  { file: "pdemo/rve-behind.mp4", frames: 456, label: "Sample 2 · Text-behind effect" },
  { file: "pdemo/rve-tee.mp4", frames: 363, label: "Sample 3 · Business creator" },
];
const E_OUTRO = 474;
const E_SAMPLE_START = E_SAMPLES.reduce<number[]>((a, s, i) => [...a, i === 0 ? E_INTRO : a[i - 1] + E_SAMPLES[i - 1].frames], []);
export const PDEMO_EDIT_FRAMES = E_INTRO + E_SAMPLES.reduce((a, s) => a + s.frames, 0) + E_OUTRO;

const EditIntro: React.FC = () => (
  <Stack>
    <Pill delay={0}>VIDEO EDITING DEMO</Pill>
    <Line delay={8} size={110}>Simple video</Line>
    <Line delay={18} size={90} color={MUTED} weight={800}>↓</Line>
    <Line delay={28} size={110} color={GREEN}>Professional Reel</Line>
    <div style={{ height: 20 }} />
    <div style={{ display: "flex", gap: 30 }}>
      <Card delay={90} border={MUTED} width={380}>
        <Line delay={95} size={58} color={MUTED}>BEFORE</Line>
      </Card>
      <Card delay={120} width={380}>
        <Line delay={125} size={58} color={GREEN}>AFTER</Line>
      </Card>
    </div>
    <Brand />
  </Stack>
);

const SampleLabel: React.FC<{ text: string }> = ({ text }) => {
  const s = useIn(0);
  return (
    <div style={{ position: "absolute", bottom: 60, width: "100%", display: "flex", justifyContent: "center", opacity: s }}>
      <div style={{ background: "rgba(6,8,14,.78)", border: `2px solid ${GREEN}`, borderRadius: 999, padding: "10px 28px", fontFamily: FONT, fontWeight: 800, fontSize: 34, color: TEXT }}>
        {text}
      </div>
    </div>
  );
};

const EditOutro: React.FC = () => (
  <Stack gap={30}>
    <Line delay={0} size={78}>Sab hum karte hain</Line>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center", width: 900 }}>
      {["🎯 Hook", "💬 Captions", "🎵 Music", "✨ Effects", "📱 9:16 ready"].map((t, i) => (
        <Chip key={t} delay={20 + i * 12} text={t} />
      ))}
    </div>
    <div style={{ height: 6 }} />
    <Card delay={140} border={AMBER}>
      <Line delay={145} size={50} color={AMBER} weight={800}>🎁 Pehle 15 second FREE edit</Line>
      <div style={{ height: 14 }} />
      <Line delay={250} size={44} color={MUTED} weight={700}>Reel sirf</Line>
      <Line delay={255} size={96} color={GREEN}>₹1,499 se</Line>
    </Card>
    <CTA delay={330} line="Apna video bhejiye · WhatsApp" />
  </Stack>
);

const Chip: React.FC<{ delay: number; text: string }> = ({ delay, text }) => {
  const s = useIn(delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 42,
        color: TEXT,
        background: SURFACE,
        border: `2px solid ${GREEN}66`,
        borderRadius: 999,
        padding: "12px 28px",
        opacity: s,
        transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
      }}
    >
      {text}
    </div>
  );
};

export const PDemoEditing: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Sequence durationInFrames={E_INTRO}>
        <Bg />
        <EditIntro />
        <Sequence from={6}>
          <Audio src={staticFile("pdemo/e1.mp3")} />
        </Sequence>
        <Audio src={staticFile("daily/bgm/output003.mp3")} volume={0.12} />
        <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.35} />
      </Sequence>
      {E_SAMPLES.map((s, i) => (
        <Sequence key={s.file} from={E_SAMPLE_START[i]} durationInFrames={s.frames}>
          <OffthreadVideo src={staticFile(s.file)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <SampleLabel text={s.label} />
        </Sequence>
      ))}
      <Sequence from={PDEMO_EDIT_FRAMES - E_OUTRO} durationInFrames={E_OUTRO}>
        <Bg />
        <EditOutro />
        <Brand />
        <Sequence from={6}>
          <Audio src={staticFile("pdemo/e2.mp3")} />
        </Sequence>
        <Audio
          src={staticFile("daily/bgm/output003.mp3")}
          volume={(f) => 0.12 * interpolate(f, [E_OUTRO - 30, E_OUTRO], [1, 0], clamp)}
        />
        <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------------------------- WHATSAPP AI DEMO ---------------------------- */

const W_S1 = 268;
const W_CHAT = 520;
const W_ALERT = 270;
const W_END = 450;
export const PDEMO_WA_FRAMES = W_S1 + W_CHAT + W_ALERT + W_END;

type Msg = { at: number; me: boolean; text: string; time: string };
// "me" = AI assistant (outgoing, green). Customer = incoming.
const CHAT: Msg[] = [
  { at: 10, me: false, text: "Hi, Noida me 2BHK flat chahiye", time: "11:47 PM" },
  { at: 50, me: true, text: "Namaste! 🙏 Shree Homes me aapka swagat hai. Aapka budget kitna hai?", time: "11:47 PM" },
  { at: 120, me: false, text: "50-60 lakh tak", time: "11:48 PM" },
  { at: 160, me: true, text: "Badhiya! Sector 150 aur Sector 137 me 2BHK ₹52L se shuru. Kaunsa area pasand karenge?", time: "11:48 PM" },
  { at: 240, me: false, text: "Sector 150", time: "11:48 PM" },
  { at: 280, me: true, text: "Site visit kab karna chahenge? Sunday 11 AM ya 4 PM?", time: "11:48 PM" },
  { at: 350, me: false, text: "Sunday 11 AM", time: "11:49 PM" },
  { at: 390, me: true, text: "✅ Site visit book ho gaya! Sunday, 11 AM, Sector 150. Hamari team aapko call karegi 😊", time: "11:49 PM" },
];

const Bubble: React.FC<{ m: Msg }> = ({ m }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - m.at, fps: 30, config: { damping: 16, stiffness: 200 } });
  if (frame < m.at) return null;
  return (
    <div style={{ display: "flex", justifyContent: m.me ? "flex-end" : "flex-start", opacity: s, transform: `translateY(${interpolate(s, [0, 1], [30, 0])}px)` }}>
      <div
        style={{
          maxWidth: 560,
          background: m.me ? WA_OUT : WA_IN,
          color: "#E9EDEF",
          borderRadius: 22,
          borderTopRightRadius: m.me ? 6 : 22,
          borderTopLeftRadius: m.me ? 22 : 6,
          padding: "16px 22px 10px",
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 34,
          lineHeight: 1.3,
        }}
      >
        {m.text}
        <div style={{ fontSize: 22, color: "#8696A0", textAlign: "right", marginTop: 4 }}>
          {m.time} {m.me ? <span style={{ color: "#53BDEB" }}>✓✓</span> : null}
        </div>
      </div>
    </div>
  );
};

const Typing: React.FC = () => {
  const frame = useCurrentFrame();
  // show "typing…" in the 30 frames before each AI message
  const next = CHAT.find((m) => m.me && frame >= m.at - 30 && frame < m.at);
  if (!next) return null;
  const dots = ".".repeat(1 + (Math.floor(frame / 6) % 3));
  return <span style={{ color: GREEN }}>typing{dots}</span>;
};

const ChatPhone: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = useIn(0, 16);
  return (
    <div
      style={{
        width: 760,
        height: 1340,
        borderRadius: 60,
        border: "14px solid #1a1f2b",
        background: WA_BG,
        overflow: "hidden",
        boxShadow: `0 30px 120px rgba(0,0,0,.6), 0 0 90px ${GREEN}22`,
        transform: `scale(${interpolate(sc, [0, 1], [0.9, 1])})`,
        opacity: sc,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ background: WA_HEAD, padding: "34px 28px 22px", display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 74, height: 74, borderRadius: 99, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>🏠</div>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#E9EDEF" }}>Shree Homes · AI Assistant</div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 26, color: "#8696A0" }}>
            <Typing />
            {CHAT.some((m) => m.me && frame >= m.at - 30 && frame < m.at) ? null : "online"}
          </div>
        </div>
      </div>
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "26px 22px", display: "flex", flexDirection: "column", gap: 18 }}>
          {CHAT.map((m, i) => (
            <Bubble key={i} m={m} />
          ))}
        </div>
      </div>
    </div>
  );
};

const NightScene: React.FC = () => {
  const s = useIn(60, 13);
  return (
    <Stack gap={30}>
      <Line delay={0} size={64} color={MUTED} weight={800}>🌙 Raat</Line>
      <Line delay={6} size={170}>11:47 PM</Line>
      <div style={{ opacity: s, transform: `translateY(${interpolate(s, [0, 1], [-60, 0])}px)`, width: 880 }}>
        <div style={{ background: "rgba(255,255,255,.08)", borderRadius: 30, padding: "24px 30px", display: "flex", gap: 22, alignItems: "center", border: "1px solid rgba(255,255,255,.12)" }}>
          <div style={{ width: 70, height: 70, borderRadius: 18, background: "#25D366", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>💬</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: TEXT }}>WhatsApp · New customer</div>
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 32, color: MUTED }}>Hi, Noida me 2BHK flat chahiye…</div>
          </div>
        </div>
      </div>
      <div style={{ height: 20 }} />
      <Line delay={120} size={64} color={MUTED} weight={800}>Aap so rahe ho 😴</Line>
      <Line delay={160} size={80} color={GREEN}>AI jaag raha hai 🤖</Line>
      <Brand />
    </Stack>
  );
};

const ChatScene: React.FC = () => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 26 }}>
    <Line delay={0} size={52} color={GREEN} weight={800}>⚡ Reply in seconds · 24x7</Line>
    <ChatPhone />
  </AbsoluteFill>
);

const AlertScene: React.FC = () => {
  const s = useIn(4, 12);
  const row = useIn(120);
  return (
    <Stack gap={36}>
      <Line delay={0} size={70}>Aapko turant alert 🔔</Line>
      <div style={{ opacity: s, transform: `translateY(${interpolate(s, [0, 1], [-80, 0])}px)`, width: 900 }}>
        <div style={{ background: SURFACE, borderRadius: 30, padding: "28px 32px", border: `3px solid ${AMBER}`, boxShadow: `0 0 70px ${AMBER}33` }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: AMBER }}>🔥 New Lead</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: TEXT, marginTop: 10, lineHeight: 1.45 }}>
            Rahul · 2BHK · Sector 150, Noida
            <br />
            Budget ₹50–60L · Visit: Sun 11 AM
          </div>
        </div>
      </div>
      <Line delay={100} size={52} color={MUTED} weight={800}>Har lead sheet me save 📊</Line>
      <div style={{ width: 900, opacity: row, borderRadius: 24, overflow: "hidden", border: `2px solid ${GREEN}66` }}>
        <div style={{ display: "flex", background: GREEN, color: "#03140D", fontFamily: FONT, fontWeight: 800, fontSize: 28 }}>
          {["Name", "Need", "Budget", "Visit"].map((h) => (
            <div key={h} style={{ flex: 1, padding: "14px 16px" }}>{h}</div>
          ))}
        </div>
        <div style={{ display: "flex", background: SURFACE, color: TEXT, fontFamily: FONT, fontWeight: 700, fontSize: 28 }}>
          {["Rahul", "2BHK S-150", "₹50–60L", "Sun 11 AM"].map((h) => (
            <div key={h} style={{ flex: 1, padding: "16px 16px" }}>{h}</div>
          ))}
        </div>
      </div>
      <Brand />
    </Stack>
  );
};

const WaEnd: React.FC = () => (
  <Stack gap={28}>
    <Line delay={0} size={70}>Har business ke liye</Line>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", width: 920 }}>
      {["🏠 Real estate", "🏥 Clinic", "📚 Coaching", "💪 Gym", "💇 Salon", "🚗 Showroom"].map((t, i) => (
        <Chip key={t} delay={14 + i * 10} text={t} />
      ))}
    </div>
    <Line delay={130} size={50} color={MUTED} weight={800}>Hindi · English · Hinglish</Line>
    <Card delay={180} border={AMBER}>
      <Line delay={185} size={52} color={AMBER} weight={800}>🎁 10 min FREE demo</Line>
    </Card>
    <CTA delay={260} line="Abhi WhatsApp kijiye" />
    <Brand />
  </Stack>
);

export const PDemoWhatsApp: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [PDEMO_WA_FRAMES - 30, PDEMO_WA_FRAMES], [1, 0], clamp);
  const scenes: [number, number, React.FC, string, string][] = [
    [0, W_S1, NightScene, "pdemo/a1.mp3", "sfx/re/ui-pop.wav"],
    [W_S1, W_CHAT, ChatScene, "pdemo/a2.mp3", "sfx/re/woosh.wav"],
    [W_S1 + W_CHAT, W_ALERT, AlertScene, "pdemo/a3.mp3", "sfx/re/ui-pops.wav"],
    [W_S1 + W_CHAT + W_ALERT, W_END, WaEnd, "pdemo/a4.mp3", "sfx/re/woosh.wav"],
  ];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Bg />
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={0.11 * fade} />
      {scenes.map(([from, dur, C, vo, sfx]) => (
        <Sequence key={from} from={from} durationInFrames={dur}>
          <C />
          <Sequence from={6}>
            <Audio src={staticFile(vo)} />
          </Sequence>
          <Audio src={staticFile(sfx)} volume={0.35} />
        </Sequence>
      ))}
      {/* soft pop for each chat message */}
      {CHAT.map((m, i) => (
        <Sequence key={i} from={W_S1 + m.at}>
          <Audio src={staticFile("sfx/re/ui-pop.wav")} volume={0.25} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
