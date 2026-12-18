import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { burst, hitStopTime, shake } from "./motion";

// MindDrop — wordless mood-weather character (user's original concept).
// The weather inside the bubble head follows the mood:
// happy = sun, sad = rain, angry = lightning, love = flowers, scared = storm.
type Mood = "happy" | "sad" | "angry" | "love" | "scared";
type Pt = [number, number];
const BG = "#160c47", CREAM = "#f3ead6", YEL = "#f6cf2c", YEL_D = "#c79f12";
const GROUND = 1500;
const deg = (d: number) => (d * Math.PI) / 180;
const seg = (p: Pt, a: number, l: number): Pt => [p[0] + Math.sin(deg(a)) * l, p[1] + Math.cos(deg(a)) * l];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- episode timeline ----------
const T = { walkEnd: 140, puddle: 150, sad: 156, thunder: 270, angry: 372, stomp1: 395, stomp2: 425, love: 470, land: 520, happy2: 600, end: 690 };
export const MD_FRAMES = T.end;
const MOODS: [number, Mood][] = [[0, "happy"], [T.sad, "sad"], [T.thunder, "scared"], [T.angry, "angry"], [T.love, "love"], [T.happy2, "happy"]];
const STOPS = [{ at: T.stomp1, len: 4 }, { at: T.stomp2, len: 5 }];
const HITS = [{ at: T.thunder, power: 0.8 }, { at: T.stomp1, power: 0.7 }, { at: T.stomp2, power: 1 }];
const FADE = 14;
const weight = (m: Mood, f: number) => {
  let w = 0;
  MOODS.forEach(([at, mood], i) => {
    const end = i + 1 < MOODS.length ? MOODS[i + 1][0] : 1e9;
    if (mood !== m) return;
    w = Math.max(w, Math.min(clamp((f - at) / FADE + (at === 0 ? 1 : 0)), clamp((end - f) / FADE + 0.0001 + (end > 1e8 ? 1 : 0))));
  });
  return w;
};
const moodAt = (f: number): Mood => MOODS.reduce((m, [at, mood]) => (f >= at ? mood : m), "happy" as Mood);

const Boot: React.FC<{ at: Pt; rot: number }> = ({ at, rot }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot})`}>
    <path d="M-40,-92 L34,-92 L32,-18 L84,-8 Q102,4 98,30 L-44,30 Q-50,0 -40,-92 Z" fill={YEL} stroke={YEL_D} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-40,-92 L34,-92 L34,-74 L-41,-74 Z" fill="#ffe680" stroke={YEL_D} strokeWidth={4} />
    <path d="M-44,30 L98,30" stroke={YEL_D} strokeWidth={9} strokeDasharray="10 8" />
    <path d="M-26,-60 Q-30,-20 -24,10" stroke="#fff6b8" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7} />
  </g>
);

const Cloud: React.FC<{ x: number; y: number; dark: number; s?: number }> = ({ x, y, dark, s = 1 }) => {
  const c = `rgb(${Math.round(244 - 170 * dark)},${Math.round(246 - 170 * dark)},${Math.round(251 - 150 * dark)})`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[-70, 10, 42], [-25, -15, 55], [35, -8, 50], [80, 14, 38], [0, 18, 48]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={c} />)}
    </g>
  );
};

const Flower: React.FC<{ x: number; y: number; s: number; hue: string }> = ({ x, y, s, hue }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,0 L0,-55" stroke="#4f9a2c" strokeWidth={6} />
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={Math.sin(deg(a)) * 16} cy={-60 - Math.cos(deg(a)) * 16} rx={11} ry={15} transform={`rotate(${-a} ${Math.sin(deg(a)) * 16} ${-60 - Math.cos(deg(a)) * 16})`} fill={hue} />)}
    <circle cx={0} cy={-60} r={9} fill="#ffd54a" />
  </g>
);

const Heart: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,12 C-30,-10 -16,-34 0,-18 C16,-34 30,-10 0,12 Z" fill="#ff5d8f" opacity={o} />
);

const Bubble: React.FC<{ c: Pt; r: number; f: number }> = ({ c, r, f }) => {
  const W = { happy: weight("happy", f), sad: weight("sad", f), angry: weight("angry", f), love: weight("love", f), scared: weight("scared", f) };
  const mood = moodAt(f);
  const bolt = W.angry > 0.5 && f % 22 < 4;
  const drops = (n: number, slant: number, speed: number) => Array.from({ length: n }, (_, i) => {
    const y = (f * (speed + (i % 3)) + i * 53) % 230;
    return { x: c[0] - 110 + ((i * 37) % 220) + y * slant, y: c[1] - 95 + y, o: clamp(1 - y / 230) };
  });
  const grow = clamp(0.55 + W.happy * 0.45 + W.love * 0.45 - W.sad * 0.1);
  const droop = W.sad * 18 + W.scared * 8;
  const blink = f % 96 > 91;
  const eyeR = 19 + W.scared * 9;
  return (
    <g>
      <defs>
        <radialGradient id="mdBub" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#c7e6e8" stopOpacity={0.95} />
          <stop offset="70%" stopColor="#6aa1b3" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#2f5c74" stopOpacity={0.95} />
        </radialGradient>
        <clipPath id="mdIn"><circle cx={c[0]} cy={c[1]} r={r - 6} /></clipPath>
      </defs>
      <circle cx={c[0]} cy={c[1]} r={r} fill="url(#mdBub)" />
      <g clipPath="url(#mdIn)">
        {/* mood tints */}
        <circle cx={c[0]} cy={c[1]} r={r} fill="#ffe08a" opacity={W.happy * 0.45} />
        <circle cx={c[0]} cy={c[1]} r={r} fill="#ff9ac0" opacity={W.love * 0.45} />
        <circle cx={c[0]} cy={c[1]} r={r} fill="#7a1010" opacity={W.angry * 0.45 + (bolt ? 0.2 : 0)} />
        <circle cx={c[0]} cy={c[1]} r={r} fill="#0b1a33" opacity={W.scared * 0.55 + W.sad * 0.2} />
        {/* sun */}
        <g opacity={W.happy} transform={`translate(${c[0]} ${c[1] - r * 0.55}) rotate(${f * 1.2})`}>
          {Array.from({ length: 10 }, (_, i) => <path key={i} d="M0,-62 L0,-86" stroke="#ffd23d" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 36})`} />)}
          <circle r={48} fill="#ffcf2e" />
        </g>
        {/* soil, grass */}
        <ellipse cx={c[0]} cy={c[1] + r * 0.82} rx={r * 0.95} ry={r * 0.32} fill="#4a3322" />
        <ellipse cx={c[0]} cy={c[1] + r * 0.62} rx={r * 0.9} ry={r * 0.12} fill="#6fae3c" />
        {/* sprout (droops when sad) */}
        <g transform={`translate(${c[0]} ${c[1] + r * 0.62}) rotate(${Math.sin(f / 14) * 4 - droop * 0.6}) scale(${grow})`}>
          <path d={`M0,0 Q-4,-50 ${droop * 0.8},-95`} stroke="#4f9a2c" strokeWidth={9} fill="none" strokeLinecap="round" />
          <g transform={`translate(${droop * 0.8} 0) rotate(${droop})`}>
            <path d="M0,-80 C-30,-120 -95,-110 -110,-80 C-80,-60 -30,-60 0,-80 Z" fill="#7cc53e" stroke="#4f9a2c" strokeWidth={4} />
            <path d="M0,-85 C30,-130 100,-118 112,-88 C80,-62 30,-64 0,-85 Z" fill="#8fd24a" stroke="#4f9a2c" strokeWidth={4} />
          </g>
        </g>
        {/* love: flowers + hearts */}
        {[[-140, 0.0, "#ff7aa8"], [-80, 0.15, "#ffffff"], [90, 0.3, "#ff7aa8"], [150, 0.45, "#ffd1e3"]].map(([dx, d, hue], i) => (
          <Flower key={i} x={c[0] + (dx as number)} y={c[1] + r * 0.66} s={Easing.out(Easing.back(2))(clamp(W.love * 1.6 - (d as number)))} hue={hue as string} />
        ))}
        {Array.from({ length: 5 }, (_, i) => {
          const t = ((f * 2 + i * 40) % 200) / 200;
          return <Heart key={i} x={c[0] - 120 + i * 60 + Math.sin(f / 10 + i) * 10} y={c[1] + 60 - t * 230} s={1 + (i % 2) * 0.4} o={W.love * (1 - t)} />;
        })}
        {/* rain (sad) / storm rain (scared) */}
        {drops(8, 0, 5).map((d, i) => <path key={`r${i}`} d={`M${d.x},${d.y} q-7,14 0,18 q7,-4 0,-18 Z`} fill="#3fc3f0" opacity={d.o * W.sad} />)}
        {drops(14, 0.45, 11).map((d, i) => <path key={`s${i}`} d={`M${d.x},${d.y} l${-10},22`} stroke="#9fdcff" strokeWidth={4} strokeLinecap="round" opacity={d.o * W.scared} />)}
        {/* storm swirl */}
        <g opacity={W.scared} transform={`translate(${c[0]} ${c[1] - 40}) rotate(${-f * 6})`}>
          {[60, 100, 140].map((rr, i) => <path key={i} d={`M${rr},0 A${rr},${rr * 0.55} 0 1 1 ${-rr * 0.6},${rr * 0.3}`} stroke="#c6d4ee" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />)}
        </g>
        {/* clouds */}
        <g opacity={Math.max(W.sad, W.angry, W.scared, W.happy * 0.6)}>
          <Cloud x={c[0] + Math.sin(f / 30) * 10 + (W.scared ? Math.sin(f / 2) * 6 : 0)} y={c[1] - r * 0.6} dark={Math.max(W.angry, W.scared) * 0.9 + W.sad * 0.35} s={1 - W.happy * 0.25} />
        </g>
        {/* lightning */}
        {bolt && <path d={`M${c[0] - 10},${c[1] - 110} L${c[0] - 50},${c[1] - 10} L${c[0] - 5},${c[1] - 20} L${c[0] - 40},${c[1] + 80} L${c[0] + 45},${c[1] - 40} L${c[0]},${c[1] - 30} L${c[0] + 30},${c[1] - 110} Z`} fill="#ffe14a" stroke="#fff" strokeWidth={4} />}
      </g>
      {/* face */}
      {mood === "love" && W.love > 0.6 ? (
        <>
          <Heart x={c[0] - 105} y={c[1] - 6} s={1.3} o={1} />
          <Heart x={c[0] + 105} y={c[1] - 6} s={1.3} o={1} />
        </>
      ) : (
        <>
          <ellipse cx={c[0] - 105} cy={c[1] - 10} rx={14 + W.scared * 6} ry={blink ? 3 : eyeR} fill="#111" />
          <ellipse cx={c[0] + 105} cy={c[1] - 10} rx={14 + W.scared * 6} ry={blink ? 3 : eyeR} fill="#111" />
          {W.scared > 0.3 && <><circle cx={c[0] - 100} cy={c[1] - 18} r={6} fill="#fff" /><circle cx={c[0] + 110} cy={c[1] - 18} r={6} fill="#fff" /></>}
        </>
      )}
      {/* brows */}
      <g stroke="#111" strokeWidth={8} strokeLinecap="round" opacity={Math.max(W.angry, W.sad, W.scared)}>
        <path d={`M${c[0] - 135},${c[1] - 52 + (W.angry ? -12 : 8) * 1} L${c[0] - 80},${c[1] - 52 + (W.angry ? 10 : -8)}`} />
        <path d={`M${c[0] + 80},${c[1] - 52 + (W.angry ? 10 : -8)} L${c[0] + 135},${c[1] - 52 + (W.angry ? -12 : 8)}`} />
      </g>
      {(() => {
        // mouth: smile (happy/love), frown (sad/angry), "o" (scared)
        const curve = (W.happy + W.love) * 26 - (W.sad + W.angry) * 22;
        if (W.scared > 0.5) return <ellipse cx={c[0]} cy={c[1] + 34} rx={14} ry={20} fill="#111" />;
        return <path d={`M${c[0] - 28},${c[1] + 30} Q${c[0]},${c[1] + 30 + curve} ${c[0] + 28},${c[1] + 30}`} stroke="#111" strokeWidth={8} fill="none" strokeLinecap="round" />;
      })()}
      {W.sad > 0.5 && <path d={`M${c[0] + 120},${c[1] + 20 + ((f * 3) % 60)} q-6,12 0,15 q6,-3 0,-15 Z`} fill="#7fd3ff" />}
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={CREAM} strokeWidth={8} opacity={0.9} />
      <path d={`M${c[0] - r * 0.78},${c[1] - r * 0.2} A${r * 0.82},${r * 0.82} 0 0 1 ${c[0] - r * 0.3},${c[1] - r * 0.74}`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.75} />
    </g>
  );
};

export const MindDrop: React.FC = () => {
  const real = useCurrentFrame();
  const f = hitStopTime(real, STOPS);
  const sh = shake(real, HITS, 26, 1.2, 9);
  const W = { sad: weight("sad", f), scared: weight("scared", f), angry: weight("angry", f), love: weight("love", f), happy: weight("happy", f) };

  // locomotion: walk in (happy) then stay at the puddle; a short happy stroll at the end
  const x = interpolate(f, [0, T.walkEnd], [-260, 470], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const walking = f < T.walkEnd;
  const phase = (f / 16) * Math.PI;
  const amp = walking ? clamp((T.walkEnd - f) / 20) : 0;
  const tremble = W.scared * Math.sin(real * 2.3) * 5;
  // angry stomps lift the right boot
  const stompLift = (at: number) => (f >= at - 12 && f < at ? Math.sin(((f - (at - 12)) / 12) * Math.PI * 0.5) * 90 : f >= at && f < at + 3 ? 0 : 0);
  const lift = Math.max(stompLift(T.stomp1), stompLift(T.stomp2));
  const slump = W.sad * 26 + W.scared * 14;

  const hip: Pt = [x + tremble, GROUND - 330 - Math.abs(Math.sin(phase)) * 10 * amp + slump * 0.6 + Math.sin(f / 18) * 2];
  const lHipA = 24 * Math.sin(phase) * amp - 8 - W.scared * 6, rHipA = -24 * Math.sin(phase) * amp + 8 + W.scared * 6 + lift * 0.25;
  const lKneeA = -Math.max(0, Math.cos(phase)) * 38 * amp - slump * 0.5;
  const rKneeA = -Math.max(0, -Math.cos(phase)) * 38 * amp - slump * 0.5 - lift * 0.6;
  const lK = seg(hip, lHipA, 150), lA = seg(lK, lHipA + lKneeA, 150);
  const rK = seg(hip, rHipA, 150), rA = seg(rK, rHipA + rKneeA, 150);
  const lean = -W.sad * 10;
  const neck: Pt = [hip[0] + Math.sin(deg(lean)) * 230, hip[1] - Math.cos(deg(lean)) * 230];
  const sh0: Pt = [neck[0], neck[1] + 36];
  const head: Pt = [neck[0] + Math.sin(deg(lean)) * 225 + tremble, neck[1] - Math.cos(deg(lean)) * 245 + W.sad * 30];

  // arms per mood (shoulder abs angle, elbow rel angle)
  const walkSwing = 25 * Math.sin(phase) * amp;
  const wave = Math.sin(real / 3.2) * 22;
  const landed = f >= T.land;
  const A = {
    happyL: [-28 - walkSwing, -30], happyR: [28 + walkSwing, 20],
    sadL: [-8, -5], sadR: [8, 5],
    scaredL: [-100 + tremble * 2, -40], scaredR: [100 - tremble * 2, 40],
    angryL: [-40, -100], angryR: [40, 100],
    loveL: [landed ? -100 : -40, landed ? -30 : -40], loveR: [40, 60],
    waveR: [100, 32 + wave],
  };
  const mix = (k: "L" | "R") => {
    const keys = ["happy", "sad", "scared", "angry", "love"] as const;
    let a = 0, b = 0, tot = 0;
    keys.forEach((m) => {
      const w = W[m]; if (!w) return;
      let v = A[`${m}${k}` as keyof typeof A];
      if (m === "happy" && k === "R" && real >= T.happy2) v = A.waveR;
      a += v[0] * w; b += v[1] * w; tot += w;
    });
    return tot ? [a / tot, b / tot] : [0, 0];
  };
  const [lShA, lElA] = mix("L"), [rShA, rElA] = mix("R");
  const lE = seg(sh0, lShA, 120), lH = seg(lE, lShA + lElA, 115);
  const rE = seg(sh0, rShA, 120), rH = seg(rE, rShA + rElA, 115);

  // firefly: orbits, then lands on the raised left hand during "love"
  const flyFree: Pt = [540 + Math.cos(real / 40) * 340, 700 + Math.sin(real / 31) * 230];
  const landT = Easing.inOut(Easing.cubic)(clamp((f - T.love) / (T.land - T.love)));
  const leave = clamp((f - T.happy2) / 30);
  const fly: Pt = [flyFree[0] + (lH[0] - flyFree[0]) * landT * (1 - leave), flyFree[1] + (lH[1] - 40 - flyFree[1]) * landT * (1 - leave)];
  const flash = Math.max(real >= T.thunder && real < T.thunder + 3 ? 1 : 0, real >= T.thunder + 6 && real < T.thunder + 8 ? 0.7 : 0);
  const splash = [
    ...burst("debris", [lA[0] + 20, GROUND + 10], T.puddle, real, 4, 10),
    ...burst("debris", [rA[0] + 30, GROUND + 10], T.stomp1, real, 6, 10),
    ...burst("debris", [rA[0] + 30, GROUND + 10], T.stomp2, real, 8, 14),
  ];
  const ripple = (start: number, rx: number) => {
    const t = clamp((real - start) / 50);
    return t > 0 && t < 1 ? <ellipse key={`${start}-${rx}`} cx={rx} cy={GROUND + 32} rx={60 + 220 * t} ry={14 + 40 * t} fill="none" stroke="#bfe6ff" strokeWidth={5} opacity={1 - t} /> : null;
  };
  const bg = W.angry > 0.5 ? "#2a0c2e" : W.love > 0.5 ? "#2a1250" : W.scared > 0.5 ? "#0b0826" : BG;
  const steps = [16, 32, 48, 64, 80, 96, 112, 128];

  return (
    <AbsoluteFill style={{ backgroundColor: flash ? `rgba(230,236,255,${flash})` : bg }}>
      <Audio src={staticFile("daily/bgm/output005.mp3")} volume={(fr) => interpolate(fr, [0, 20, T.end - 30, T.end], [0, 0.05, 0.05, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {steps.map((s) => <Sequence key={s} from={s} durationInFrames={20}><Audio src={staticFile("stickaction/thud.wav")} volume={0.3} /></Sequence>)}
      <Sequence from={T.puddle}><Audio src={staticFile("stickaction/splash.wav")} volume={0.9} /></Sequence>
      <Sequence from={T.sad} durationInFrames={T.angry - T.sad}><Audio src={staticFile("stickaction/rain.wav")} volume={(fr) => interpolate(fr, [0, 15], [0, 0.3], { extrapolateRight: "clamp" })} /></Sequence>
      <Sequence from={T.thunder}><Audio src={staticFile("stickaction/thunder.wav")} volume={1} /></Sequence>
      <Sequence from={T.stomp1}><Audio src={staticFile("stickaction/impact.wav")} volume={0.8} /></Sequence>
      <Sequence from={T.stomp1}><Audio src={staticFile("stickaction/splash.wav")} volume={0.7} /></Sequence>
      <Sequence from={T.stomp2}><Audio src={staticFile("stickaction/impact.wav")} volume={1} /></Sequence>
      <Sequence from={T.stomp2}><Audio src={staticFile("stickaction/splash.wav")} volume={0.9} /></Sequence>
      <Sequence from={T.land}><Audio src={staticFile("stickaction/ding.wav")} volume={0.6} /></Sequence>
      <Sequence from={T.happy2}><Audio src={staticFile("stickaction/ding.wav")} volume={0.4} /></Sequence>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${540 + sh.x} ${960 + sh.y}) rotate(${sh.rot}) translate(-540 -960)`}>
          <path d="M150,1530 C120,1470 260,1450 380,1462 C520,1440 720,1450 860,1470 C980,1480 1000,1560 900,1580 C760,1610 520,1600 330,1596 C210,1594 170,1570 150,1530 Z" fill="#2c6fa3" />
          <path d="M200,1530 C200,1490 340,1480 450,1490 C600,1475 760,1482 850,1500 C930,1515 920,1560 840,1566 C700,1580 480,1576 320,1572 C240,1570 205,1555 200,1530 Z" fill="#4a95c9" opacity={0.8} />
          {[lA, rA].map((a, i) => (
            <g key={i} opacity={clamp((a[0] - 160) / 80) * clamp((900 - a[0]) / 80) * 0.7}>
              {[0, 1, 2, 3].map((k) => <rect key={k} x={a[0] - 30 + Math.sin(real / 5 + k) * 8} y={GROUND + 40 + k * 16} width={80 - k * 12} height={8} rx={4} fill={YEL} opacity={0.8 - k * 0.15} />)}
            </g>
          ))}
          {ripple(T.puddle, lA[0] + 20)}{ripple(T.stomp1, rA[0] + 30)}{ripple(T.stomp2, rA[0] + 30)}{ripple(T.stomp2 + 10, rA[0] + 30)}
          {walking && steps.map((s) => ripple(s, x))}
          <g stroke={CREAM} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={`M${neck[0]},${neck[1]} L${hip[0]},${hip[1]}`} />
            <path d={`M${hip[0]},${hip[1]} L${lK[0]},${lK[1]} L${lA[0]},${lA[1]}`} />
            <path d={`M${hip[0]},${hip[1]} L${rK[0]},${rK[1]} L${rA[0]},${rA[1]}`} />
            <path d={`M${sh0[0]},${sh0[1]} L${lE[0]},${lE[1]} L${lH[0]},${lH[1]}`} />
            <path d={`M${sh0[0]},${sh0[1]} L${rE[0]},${rE[1]} L${rH[0]},${rH[1]}`} />
          </g>
          <circle cx={lH[0]} cy={lH[1]} r={26} fill={CREAM} />
          <circle cx={rH[0]} cy={rH[1]} r={26} fill={CREAM} />
          <Boot at={[lA[0], lA[1] + 62]} rot={lKneeA * 0.15} />
          <Boot at={[rA[0], rA[1] + 62]} rot={rKneeA * 0.15} />
          {splash.map((p, i) => <path key={i} d={`M${p.x},${p.y} q-8,16 0,20 q8,-4 0,-20 Z`} fill="#7fd3ff" opacity={p.o} />)}
          <Bubble c={head} r={212} f={f} />
          {/* firefly */}
          <circle cx={fly[0]} cy={fly[1]} r={40} fill="#ffd54a" opacity={0.2 + 0.1 * Math.sin(real / 6)} />
          <circle cx={fly[0]} cy={fly[1]} r={12} fill="#ffe680" />
          <ellipse cx={fly[0] - 10} cy={fly[1] - 11} rx={9} ry={5} fill="#fff8d0" opacity={0.85} transform={`rotate(${Math.sin(real) * 25} ${fly[0] - 10} ${fly[1] - 11})`} />
          <ellipse cx={fly[0] + 10} cy={fly[1] - 11} rx={9} ry={5} fill="#fff8d0" opacity={0.85} transform={`rotate(${-Math.sin(real) * 25} ${fly[0] + 10} ${fly[1] - 11})`} />
          {/* outside hearts when the firefly lands */}
          {landed && real < T.happy2 + 20 && Array.from({ length: 4 }, (_, i) => {
            const t = clamp((real - T.land - i * 8) / 50);
            return <Heart key={i} x={lH[0] + (i - 1.5) * 30} y={lH[1] - 60 - t * 160} s={1.2} o={1 - t} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
