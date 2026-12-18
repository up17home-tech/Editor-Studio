import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Recruitment reel: commission-only sales partners (India). Brand: LeadPilot AI Agency.
const FONT = '"HRInter", "Noto Color Emoji", system-ui, Arial, sans-serif';
const BG = "#06080E";
const SURFACE = "#0D111B";
const TEXT = "#EEF1F6";
const MUTED = "#A3ACBB";
const GREEN = "#10B981";
const AMBER = "#F59E0B";

// scene length = VO length (ffprobe) * 30 + 12 frames; last scene holds the CTA longer
const SCENES = [180, 318, 258, 268, 267, 307];
const STARTS = SCENES.reduce<number[]>((a, _, i) => [...a, i === 0 ? 0 : a[i - 1] + SCENES[i - 1]], []);
export const HIRING_TOTAL_FRAMES = SCENES.reduce((a, b) => a + b, 0);

const useIn = (delay: number, damping = 13) => {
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
        lineHeight: 1.05,
        letterSpacing: -1.5,
        color,
        textAlign: "center",
        opacity: Math.min(1, s * 1.4),
        transform: `translateY(${interpolate(s, [0, 1], [60, 0])}px) scale(${interpolate(s, [0, 1], [0.85, 1])})`,
      }}
    >
      {children}
    </div>
  );
};

const Card: React.FC<{ delay: number; children: React.ReactNode; border?: string }> = ({ delay, children, border = GREEN }) => {
  const s = useIn(delay, 15);
  return (
    <div
      style={{
        background: SURFACE,
        border: `4px solid ${border}`,
        borderRadius: 36,
        padding: "40px 48px",
        width: 880,
        boxShadow: `0 0 80px ${border}33`,
        opacity: Math.min(1, s * 1.4),
        transform: `scale(${interpolate(s, [0, 1], [0.8, 1])})`,
      }}
    >
      {children}
    </div>
  );
};

const Counter: React.FC<{ to: number; delay: number; dur: number; size: number }> = ({ to, delay, dur, size }) => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [delay, delay + dur], [0, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color: GREEN, textAlign: "center", letterSpacing: -3, textShadow: `0 0 50px ${GREEN}66` }}>
      ₹{v.toLocaleString("en-IN")}
    </div>
  );
};

const Bg: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame % 300, [0, 150, 300], [0.18, 0.32, 0.18]);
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

const Stack: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 36 }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap, padding: 80 }}>{children}</AbsoluteFill>
);

const Tag: React.FC<{ delay: number; children: React.ReactNode; color?: string }> = ({ delay, children, color = GREEN }) => {
  const s = useIn(delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 40,
        letterSpacing: 4,
        color,
        border: `3px solid ${color}`,
        borderRadius: 999,
        padding: "14px 36px",
        opacity: s,
      }}
    >
      {children}
    </div>
  );
};

const Check: React.FC<{ delay: number; children: React.ReactNode }> = ({ delay, children }) => {
  const s = useIn(delay);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: s, transform: `translateX(${interpolate(s, [0, 1], [-80, 0])}px)`, width: 860 }}>
      <div style={{ width: 70, height: 70, borderRadius: 999, background: GREEN, color: BG, fontSize: 46, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, flexShrink: 0 }}>
        ✓
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: TEXT }}>{children}</div>
    </div>
  );
};

// 1. Hook
const S1: React.FC = () => (
  <Stack>
    <Tag delay={0}>WORK FROM HOME</Tag>
    <Line delay={6} size={118}>Ghar baithe</Line>
    <Line delay={14} size={118} color={GREEN}>kamana hai?</Line>
    <Line delay={70} size={58} color={MUTED} weight={700}>📱 Bas phone + internet</Line>
  </Stack>
);

// 2. What the job is
const S2: React.FC = () => (
  <Stack gap={44}>
    <Line delay={0} size={64} color={MUTED} weight={700}>LeadPilot AI Agency ko chahiye</Line>
    <Line delay={10} size={120} color={GREEN}>Sales Partners</Line>
    <Card delay={120}>
      <Line delay={125} size={52} weight={800}>Business walon ko batana:</Line>
      <div style={{ height: 24 }} />
      <Line delay={150} size={58} color={GREEN}>🎬 Reels editing</Line>
      <div style={{ height: 12 }} />
      <Line delay={185} size={58} color={GREEN}>🤖 WhatsApp AI agent</Line>
    </Card>
  </Stack>
);

// 3. Commission per deal
const S3: React.FC = () => (
  <Stack gap={30}>
    <Line delay={0} size={70} weight={800}>Har deal pe</Line>
    <Line delay={8} size={190} color={GREEN}>25%</Line>
    <Line delay={16} size={70} weight={800}>commission</Line>
    <Card delay={110} border={AMBER}>
      <Line delay={115} size={46} color={MUTED} weight={700}>1 monthly plan (10 reels) bika =</Line>
      <Counter to={2500} delay={130} dur={40} size={130} />
    </Card>
  </Stack>
);

// 4. Example month (clearly labelled as example)
const S4: React.FC = () => (
  <Stack gap={34}>
    <Tag delay={0} color={AMBER}>EXAMPLE</Tag>
    <Line delay={6} size={76} weight={800}>Mahine me 4 plan beche</Line>
    <Counter to={10000} delay={40} dur={60} size={190} />
    <Line delay={150} size={56} color={MUTED} weight={700}>Client agle mahine bhi raha?</Line>
    <Line delay={175} size={70} color={GREEN}>Commission fir se 🔁</Line>
  </Stack>
);

// 5. What we give
const S5: React.FC = () => (
  <Stack gap={40}>
    <Line delay={0} size={84}>Sab hum denge</Line>
    <div style={{ height: 10 }} />
    <Check delay={14}>Pitch script</Check>
    <Check delay={40}>Sample videos</Check>
    <Check delay={66}>Price list</Check>
    <div style={{ height: 20 }} />
    <Line delay={130} size={56} color={GREEN} weight={800}>Pehle mahine koi target nahi</Line>
    <Line delay={175} size={52} color={MUTED} weight={700}>Apne time pe kaam ⏰</Line>
  </Stack>
);

// 6. Honest note + CTA
const S6: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(frame / 6);
  return (
    <Stack gap={40}>
      <Card delay={0} border={AMBER}>
        <Line delay={4} size={50} color={AMBER} weight={800}>⚠️ Sirf commission</Line>
        <div style={{ height: 10 }} />
        <Line delay={10} size={44} color={MUTED} weight={700}>Fixed salary nahi. Kamai aapki deals par.</Line>
      </Card>
      <div style={{ height: 20 }} />
      <Line delay={150} size={80}>Judna hai?</Line>
      <div style={{ transform: `scale(${pulse})` }}>
        <Card delay={165}>
          <Line delay={170} size={52} color={MUTED} weight={700}>WhatsApp karo</Line>
          <Line delay={175} size={100} color={GREEN}>84306 53187</Line>
        </Card>
      </div>
      <Line delay={190} size={40} color={MUTED} weight={700}>LeadPilot AI Agency · leadpilotaiagency.in</Line>
    </Stack>
  );
};

const SCENE_COMPS = [S1, S2, S3, S4, S5, S6];
const SFX = ["sfx/re/woosh.wav", "sfx/re/ui-pop.wav", "sfx/re/riser.wav", "sfx/re/ui-pops.wav", "sfx/re/snap.wav", "sfx/re/woosh.wav"];

export const HiringReel: React.FC = () => {
  const [h] = useState(() => delayRender("hiring fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("HRInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("HRInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("HRInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "500 700" }).load(),
      new FontFace("Noto Color Emoji", `url(${staticFile("fonts/NotoColorEmoji.ttf")})`).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [HIRING_TOTAL_FRAMES - 30, HIRING_TOTAL_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Bg />
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={0.12 * fadeOut} />
      {SCENE_COMPS.map((C, i) => (
        <Sequence key={i} from={STARTS[i]} durationInFrames={SCENES[i]}>
          <C />
          <Sequence from={4}>
            <Audio src={staticFile(`hiring/s${i + 1}.mp3`)} />
          </Sequence>
          <Audio src={staticFile(SFX[i])} volume={0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
