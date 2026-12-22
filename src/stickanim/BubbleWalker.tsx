import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { burst } from "./motion";

// "Bubble Walker": the user's character (terrarium bubble head, cream stick body, yellow
// rain boots) walks in, splashes in a puddle, waves while a sprout grows under the rain.
export const BW_FRAMES = 360;
const BG = "#160c47", CREAM = "#f3ead6", YEL = "#f6cf2c", YEL_D = "#c79f12";
const GROUND = 1500;
const deg = (d: number) => (d * Math.PI) / 180;
type Pt = [number, number];
const seg = (p: Pt, a: number, l: number): Pt => [p[0] + Math.sin(deg(a)) * l, p[1] + Math.cos(deg(a)) * l];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const Boot: React.FC<{ at: Pt; rot: number }> = ({ at, rot }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot})`}>
    <path d="M-40,-92 L34,-92 L32,-18 L84,-8 Q102,4 98,30 L-44,30 Q-50,0 -40,-92 Z" fill={YEL} stroke={YEL_D} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-40,-92 L34,-92 L34,-74 L-41,-74 Z" fill="#ffe680" stroke={YEL_D} strokeWidth={4} />
    <path d="M-44,30 L98,30" stroke={YEL_D} strokeWidth={9} strokeDasharray="10 8" />
    <path d="M-26,-60 Q-30,-20 -24,10" stroke="#fff6b8" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7} />
  </g>
);

const Bubble: React.FC<{ c: Pt; r: number; f: number; grow: number; blink: boolean }> = ({ c, r, f, grow, blink }) => {
  const drops = Array.from({ length: 7 }, (_, i) => {
    const speed = 5 + (i % 3);
    const y = ((f * speed + i * 53) % 230);
    return { x: c[0] - 90 + i * 30 + (i % 2) * 8, y: c[1] - 95 + y, o: clamp(1 - y / 230) };
  });
  const sway = Math.sin(f / 14) * 4 * grow;
  return (
    <g>
      <defs>
        <radialGradient id="bub" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#c7e6e8" stopOpacity={0.95} />
          <stop offset="70%" stopColor="#6aa1b3" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#2f5c74" stopOpacity={0.95} />
        </radialGradient>
        <radialGradient id="sprGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c9ffcf" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#c9ffcf" stopOpacity={0} />
        </radialGradient>
        <clipPath id="inside"><circle cx={c[0]} cy={c[1]} r={r - 6} /></clipPath>
      </defs>
      <circle cx={c[0]} cy={c[1]} r={r} fill="url(#bub)" />
      <g clipPath="url(#inside)">
        {/* soil + grass */}
        <ellipse cx={c[0]} cy={c[1] + r * 0.82} rx={r * 0.95} ry={r * 0.32} fill="#4a3322" />
        <ellipse cx={c[0]} cy={c[1] + r * 0.62} rx={r * 0.9} ry={r * 0.12} fill="#6fae3c" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${c[0] - r * 0.8 + i * 26},${c[1] + r * 0.62} q4,-18 ${(i % 2 ? 6 : -4)},-28`} stroke="#86c84a" strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
        {/* sprout */}
        <circle cx={c[0]} cy={c[1] + r * 0.4} r={110 * grow} fill="url(#sprGlow)" />
        <g transform={`translate(${c[0]} ${c[1] + r * 0.62}) rotate(${sway}) scale(${grow})`}>
          <path d="M0,0 Q-4,-50 0,-95" stroke="#4f9a2c" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M0,-80 C-30,-120 -95,-110 -110,-80 C-80,-60 -30,-60 0,-80 Z" fill="#7cc53e" stroke="#4f9a2c" strokeWidth={4} />
          <path d="M0,-85 C30,-130 100,-118 112,-88 C80,-62 30,-64 0,-85 Z" fill="#8fd24a" stroke="#4f9a2c" strokeWidth={4} />
        </g>
        {/* rain */}
        {drops.map((d, i) => (
          <path key={i} d={`M${d.x},${d.y} q-7,14 0,18 q7,-4 0,-18 Z`} fill="#3fc3f0" opacity={d.o} />
        ))}
        {/* cloud */}
        <g transform={`translate(${c[0] + Math.sin(f / 30) * 10} ${c[1] - r * 0.6})`}>
          {[[-70, 10, 42], [-25, -15, 55], [35, -8, 50], [80, 14, 38], [0, 18, 48]].map(([x, y, rr], i) => (
            <circle key={i} cx={x} cy={y} r={rr} fill="#f4f6fb" />
          ))}
          <path d="M-110,30 L118,30" stroke="#c9d6e6" strokeWidth={10} strokeLinecap="round" />
        </g>
      </g>
      {/* face */}
      <ellipse cx={c[0] - 105} cy={c[1] - 10} rx={14} ry={blink ? 3 : 19} fill="#111" />
      <ellipse cx={c[0] + 105} cy={c[1] - 10} rx={14} ry={blink ? 3 : 19} fill="#111" />
      <path d={`M${c[0] - 26},${c[1] + 22} Q${c[0]},${c[1] + 48} ${c[0] + 26},${c[1] + 22}`} stroke="#111" strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* glass rim + highlights */}
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={CREAM} strokeWidth={8} opacity={0.9} />
      <path d={`M${c[0] - r * 0.78},${c[1] - r * 0.2} A${r * 0.82},${r * 0.82} 0 0 1 ${c[0] - r * 0.3},${c[1] - r * 0.74}`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.75} />
      <ellipse cx={c[0] - r * 0.78} cy={c[1] + r * 0.12} rx={9} ry={20} fill="#fff" opacity={0.7} />
    </g>
  );
};

export const BubbleWalker: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walkEnd = 150;
  const xWalk = interpolate(f, [0, walkEnd], [-260, 540], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const walking = f < walkEnd;
  const phase = (f / 16) * Math.PI; // ~16 frames per step
  const amp = walking ? interpolate(f, [walkEnd - 20, walkEnd], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  // stomp/splash beat
  const stomp = 172;
  const lift = f >= 158 && f < stomp ? Math.sin(((f - 158) / (stomp - 158)) * Math.PI) * 70 : 0;
  const settle = spring({ frame: f - walkEnd, fps, config: { damping: 8 } });
  const breath = Math.sin(f / 18) * 4;

  const hip: Pt = [xWalk, GROUND - 330 - Math.abs(Math.sin(phase)) * 10 * amp + (walking ? 0 : (1 - settle) * 12) + breath * 0.5];
  const lHip = 24 * Math.sin(phase) * amp - 6, rHip = -24 * Math.sin(phase) * amp + 6;
  const lKnee = -Math.max(0, Math.cos(phase)) * 38 * amp;
  const rKnee = -Math.max(0, -Math.cos(phase)) * 38 * amp - (lift ? 40 * (lift / 70) : 0);
  const L = 150;
  const lK = seg(hip, lHip, L), lA = seg(lK, lHip + lKnee, L);
  const rK = seg(hip, rHip + (lift ? 10 * (lift / 70) : 0), L), rA0 = seg(rK, rHip + rKnee, L);
  const rA: Pt = [rA0[0], rA0[1] - lift * 0.4];
  const neck: Pt = [hip[0] + Math.sin(phase) * 3 * amp, hip[1] - 230];
  const sh: Pt = [neck[0], neck[1] + 36];
  const head: Pt = [neck[0], neck[1] - 225 + Math.sin(phase * 2) * 4 * amp];

  // arms: swing while walking, then wave with the right hand
  const waveOn = clamp((f - 190) / 12);
  const waving = Math.sin((f - 190) / 3.2) * 22 * waveOn;
  const lSh = -25 * Math.sin(phase) * amp - 28, lEl = -30;
  const rShWalk = 25 * Math.sin(phase) * amp + 28;
  const rSh = interpolate(waveOn, [0, 1], [rShWalk, 150]);
  const rEl = interpolate(waveOn, [0, 1], [20, 30]) + waving;
  const lE = seg(sh, lSh, 120), lH = seg(lE, lSh + lEl, 115);
  const rE = seg(sh, rSh, 120), rH = seg(rE, rSh + rEl, 115);

  const grow = Easing.out(Easing.back(1.6))(clamp((f - 205) / 45));
  const blink = f % 96 > 90;
  const flies = [0, 1, 2].map((i) => {
    const a = f / (40 + i * 9) + i * 2.1;
    return [540 + Math.cos(a) * (330 + i * 30), head[1] - 40 + Math.sin(a * 1.3) * (210 + i * 25)] as Pt;
  });
  const splash = [...burst("debris", [rA[0] + 30, GROUND + 10], stomp, f, 4, 9), ...burst("debris", [lA[0] + 20, GROUND + 10], 40, f, 9, 4)];
  const ripple = (start: number, x: number) => {
    const t = clamp((f - start) / 50);
    return t > 0 && t < 1 ? <ellipse cx={x} cy={GROUND + 32} rx={60 + 220 * t} ry={14 + 40 * t} fill="none" stroke="#bfe6ff" strokeWidth={5} opacity={1 - t} /> : null;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Audio src={staticFile("stickaction/rain.wav")} loop volume={0.25} />
      <Sequence from={stomp}><Audio src={staticFile("stickaction/splash.wav")} volume={0.9} /></Sequence>
      <Sequence from={205}><Audio src={staticFile("stickaction/ding.wav")} volume={0.5} /></Sequence>
      {[16, 32, 48, 64, 80, 96, 112, 128, 144].map((s) => (
        <Sequence key={s} from={s}><Audio src={staticFile("stickaction/thud.wav")} volume={0.35} /></Sequence>
      ))}
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {/* puddle + reflections */}
        <path d="M150,1530 C120,1470 260,1450 380,1462 C520,1440 720,1450 860,1470 C980,1480 1000,1560 900,1580 C760,1610 520,1600 330,1596 C210,1594 170,1570 150,1530 Z" fill="#2c6fa3" />
        <path d="M200,1530 C200,1490 340,1480 450,1490 C600,1475 760,1482 850,1500 C930,1515 920,1560 840,1566 C700,1580 480,1576 320,1572 C240,1570 205,1555 200,1530 Z" fill="#4a95c9" opacity={0.8} />
        {[lA, rA].map((a, i) => (
          <g key={i} opacity={clamp((a[0] - 160) / 80) * clamp((900 - a[0]) / 80) * 0.7}>
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={a[0] - 30 + Math.sin(f / 5 + k) * 8} y={GROUND + 40 + k * 16} width={80 - k * 12} height={8} rx={4} fill={YEL} opacity={0.8 - k * 0.15} />
            ))}
          </g>
        ))}
        {ripple(stomp, rA[0] + 30)}{ripple(stomp + 10, rA[0] + 30)}
        {walking && [16, 32, 48, 64, 80, 96, 112, 128, 144].map((s) => ripple(s, xWalk))}
        {/* fireflies with dashed trails */}
        {flies.map((p, i) => {
          const a = f / (40 + i * 9) + i * 2.1;
          const trail = Array.from({ length: 10 }, (_, k) => {
            const b = a - (k + 1) * 0.06;
            return [540 + Math.cos(b) * (330 + i * 30), head[1] - 40 + Math.sin(b * 1.3) * (210 + i * 25)];
          });
          const glow = 0.6 + 0.4 * Math.sin(f / 6 + i);
          return (
            <g key={i}>
              {trail.map((q, k) => <circle key={k} cx={q[0]} cy={q[1]} r={3.5} fill="#ffd54a" opacity={(1 - k / 10) * 0.8} />)}
              <circle cx={p[0]} cy={p[1]} r={34} fill="#ffd54a" opacity={0.18 * glow} />
              <circle cx={p[0]} cy={p[1]} r={11} fill="#ffe680" opacity={glow} />
              <ellipse cx={p[0] - 9} cy={p[1] - 10} rx={8} ry={5} fill="#fff8d0" opacity={0.8} />
              <ellipse cx={p[0] + 9} cy={p[1] - 10} rx={8} ry={5} fill="#fff8d0" opacity={0.8} />
            </g>
          );
        })}
        {/* body */}
        <g stroke={CREAM} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${neck[0]},${neck[1]} L${hip[0]},${hip[1]}`} />
          <path d={`M${hip[0]},${hip[1]} L${lK[0]},${lK[1]} L${lA[0]},${lA[1]}`} />
          <path d={`M${hip[0]},${hip[1]} L${rK[0]},${rK[1]} L${rA[0]},${rA[1]}`} />
          <path d={`M${sh[0]},${sh[1]} L${lE[0]},${lE[1]} L${lH[0]},${lH[1]}`} />
          <path d={`M${sh[0]},${sh[1]} L${rE[0]},${rE[1]} L${rH[0]},${rH[1]}`} />
        </g>
        <circle cx={lH[0]} cy={lH[1]} r={26} fill={CREAM} />
        <circle cx={rH[0]} cy={rH[1]} r={26} fill={CREAM} />
        {waveOn > 0.5 && <path d={`M${rH[0] + 42},${rH[1] - 30} l22,-14 M${rH[0] + 48},${rH[1]} l26,0 M${rH[0] + 42},${rH[1] + 28} l22,12`} stroke="#ffe680" strokeWidth={7} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 4)} />}
        <Boot at={[lA[0], lA[1] + 62]} rot={lKnee * 0.15} />
        <Boot at={[rA[0], rA[1] + 62]} rot={rKnee * 0.15 - lift * 0.15} />
        {splash.map((p, i) => <path key={i} d={`M${p.x},${p.y} q-8,16 0,20 q8,-4 0,-20 Z`} fill="#7fd3ff" opacity={p.o} />)}
        <Bubble c={head} r={235} f={f} grow={grow} blink={blink} />
      </svg>
    </AbsoluteFill>
  );
};
