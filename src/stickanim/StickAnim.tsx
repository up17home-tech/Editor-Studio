import React from "react";
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import durations from "./durations.json";

// LeadPilot stickman animation (9:16). Hand-drawn stick figures with round heads,
// mitten hands and oval feet; limbs are solved with 2-bone IK so every pose is
// driven by hand/foot targets.

export const FPS = 30;
const PAD = 0.35;
const TAIL = 1.6;
const INK = "#1b1b1b";
const RED = "#c62f2a";
const BG = "#fefefc";
const SW = 9;

export const sceneFrames = durations.map((d, i) =>
  Math.round((d + PAD + (i === durations.length - 1 ? TAIL : 0)) * FPS));
export const totalFrames = sceneFrames.reduce((a, b) => a + b, 0);

type Pt = [number, number];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function ik(s: Pt, t: Pt, l1: number, l2: number, bend: 1 | -1): Pt {
  const dx = t[0] - s[0], dy = t[1] - s[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
  const a = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const ang = a + bend * Math.acos(cosA);
  return [s[0] + Math.cos(ang) * l1, s[1] + Math.sin(ang) * l1];
}

// Draw-on helper: each element gets pathLength=1 and is revealed by `p` (0..1).
const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - clamp(p) });

type Face = "smile" | "grin" | "think";
type Pose = { lh: Pt; rh: Pt; lf: Pt; rf: Pt; tilt?: number; face?: Face };

const Stick: React.FC<{ x: number; y: number; pose: Pose; p: number; s?: number }> = ({ x, y, pose, p, s = 1 }) => {
  const k = (v: number) => v * s;
  const hip: Pt = [x, y];
  const neck: Pt = [x, y - k(235)];
  const sh: Pt = [x, y - k(205)];
  const r = k(82);
  const tilt = pose.tilt ?? 0;
  const head: Pt = [neck[0] + Math.sin((tilt * Math.PI) / 180) * r, neck[1] - r];
  const le = ik(sh, pose.lh, k(120), k(112), -1);
  const re = ik(sh, pose.rh, k(120), k(112), 1);
  const lk = ik(hip, pose.lf, k(138), k(138), 1);
  const rk = ik(hip, pose.rf, k(138), k(138), -1);
  const seg = (o: number) => draw((p - o) * 6); // staggered reveal
  const line = (a: Pt, b: Pt, c: Pt) => `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]}`;
  const face = pose.face ?? "smile";
  const [hx, hy] = head;
  return (
    <g stroke={INK} strokeWidth={SW * s} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={x} cy={Math.max(pose.lf[1], pose.rf[1]) + k(16)} rx={k(110)} ry={k(9)} fill="#e7e7e2" stroke="none" opacity={clamp(p * 3)} />
      <circle cx={hx} cy={hy} r={r} fill={BG} {...seg(0)} />
      <path d={`M${neck[0]},${neck[1]} L${hip[0]},${hip[1]}`} {...seg(0.1)} />
      <path d={line(sh, le, pose.lh)} {...seg(0.2)} />
      <path d={line(sh, re, pose.rh)} {...seg(0.25)} />
      <path d={line(hip, lk, pose.lf)} {...seg(0.3)} />
      <path d={line(hip, rk, pose.rf)} {...seg(0.35)} />
      <g opacity={clamp((p - 0.4) * 5)}>
        <circle cx={pose.lh[0]} cy={pose.lh[1]} r={k(13)} fill={BG} strokeWidth={SW * s * 0.7} />
        <circle cx={pose.rh[0]} cy={pose.rh[1]} r={k(13)} fill={BG} strokeWidth={SW * s * 0.7} />
        <ellipse cx={pose.lf[0] - k(14)} cy={pose.lf[1]} rx={k(27)} ry={k(13)} fill={BG} strokeWidth={SW * s * 0.7} />
        <ellipse cx={pose.rf[0] + k(14)} cy={pose.rf[1]} rx={k(27)} ry={k(13)} fill={BG} strokeWidth={SW * s * 0.7} />
        <circle cx={hx - k(26)} cy={hy - k(14)} r={k(6)} fill={INK} stroke="none" />
        <circle cx={hx + k(26)} cy={hy - k(14)} r={k(6)} fill={INK} stroke="none" />
        {face === "smile" && <path d={`M${hx - k(30)},${hy + k(18)} Q${hx},${hy + k(46)} ${hx + k(30)},${hy + k(18)}`} strokeWidth={SW * s * 0.75} />}
        {face === "grin" && <path d={`M${hx - k(34)},${hy + k(12)} Q${hx},${hy + k(62)} ${hx + k(34)},${hy + k(12)} Z`} fill={INK} strokeWidth={SW * s * 0.6} />}
        {face === "think" && <>
          <path d={`M${hx - k(40)},${hy - k(36)} Q${hx - k(26)},${hy - k(46)} ${hx - k(12)},${hy - k(36)}`} strokeWidth={SW * s * 0.6} />
          <path d={`M${hx + k(12)},${hy - k(42)} Q${hx + k(26)},${hy - k(36)} ${hx + k(40)},${hy - k(40)}`} strokeWidth={SW * s * 0.6} />
          <path d={`M${hx - k(18)},${hy + k(30)} Q${hx - k(6)},${hy + k(22)} ${hx + k(4)},${hy + k(30)} T${hx + k(24)},${hy + k(28)}`} strokeWidth={SW * s * 0.6} />
        </>}
      </g>
    </g>
  );
};

const T: React.FC<{ x: number; y: number; size: number; color?: string; o?: number; weight?: number; children: React.ReactNode }> =
  ({ x, y, size, color = INK, o = 1, weight = 700, children }) => (
    <text x={x} y={y} fontSize={size} fontFamily="Inter, sans-serif" fontWeight={weight} textAnchor="middle" fill={color} opacity={o}>{children}</text>
  );

const useLocal = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, fps, t: f / fps, p: clamp(f / (0.45 * fps)) };
};

// ---------- Scene 1: thinking ----------
const SThink: React.FC = () => {
  const { f, fps, t, p } = useLocal();
  const tilt = Math.sin(t * 2.2) * 4;
  const pop = (d: number) => spring({ frame: f - d * fps, fps, config: { damping: 12 } });
  return (
    <>
      <Stick x={430} y={1330} p={p} pose={{ tilt, face: "think", rh: [468, 1112], lh: [500, 1215], lf: [395, 1595], rf: [470, 1595] }} />
      <circle cx={590} cy={930} r={14} fill={BG} stroke={INK} strokeWidth={7} transform={`scale(1)`} opacity={pop(0.5)} />
      <circle cx={640} cy={860} r={22} fill={BG} stroke={INK} strokeWidth={7} opacity={pop(0.65)} />
      <g transform={`translate(780 650) scale(${pop(0.8)}) translate(-780 -650)`}>
        <path d="M600,700 C560,700 560,620 620,615 C620,555 700,540 730,580 C760,520 860,530 870,590 C940,580 960,660 910,690 C930,740 860,770 820,745 C790,790 700,780 690,745 C640,770 590,740 600,700 Z"
          fill={BG} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <T x={765} y={675} size={46}>More clients?</T>
      </g>
    </>
  );
};

// ---------- Scene 2: lightbulb idea ----------
const SIdea: React.FC = () => {
  const { f, fps, t, p } = useLocal();
  const bounce = -Math.abs(Math.sin(t * 5)) * 14 * clamp(1 - t / 1.6);
  const pop = spring({ frame: f - 0.35 * fps, fps, config: { damping: 9 } });
  const glow = 0.55 + 0.45 * Math.sin(t * 8);
  const y = 1330 + bounce;
  return (
    <>
      <Stick x={400} y={y} p={p} pose={{ face: "grin", rh: [520, 760 + bounce], lh: [350, y - 30], lf: [360, 1595], rf: [445, 1595] }} />
      <g transform={`translate(700 560) scale(${pop}) translate(-700 -560)`}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (-150 + i * 20) * (Math.PI / 180);
          return <line key={i} x1={700 + Math.cos(a) * 150} y1={560 + Math.sin(a) * 150} x2={700 + Math.cos(a) * 195} y2={560 + Math.sin(a) * 195}
            stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={glow} />;
        })}
        <circle cx={700} cy={560} r={118} fill="#fff6c8" opacity={glow * 0.8} />
        <path d="M640,660 C560,610 560,470 640,440 C680,422 720,422 760,440 C840,470 840,610 760,660 L752,705 L648,705 Z" fill={BG} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M655,725 L745,725 M665,750 L735,750 M680,775 L720,775" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <T x={700} y={600} size={88} weight={800}>AI</T>
      </g>
    </>
  );
};

// ---------- Scene 3: clipboard checklist ----------
const SCheck: React.FC<{ dur: number }> = ({ dur }) => {
  const { t, p } = useLocal();
  const items = [["Find leads", 0.12], ["Check the fit", 0.38], ["Personal message", 0.66]] as const;
  const active = items.reduce((acc, it, i) => (t >= it[1] * dur ? i : acc), 0);
  const writeY = 1065 + active * 95;
  const pen: Pt = [560 + Math.sin(t * 18) * 14 + clamp((t - items[active][1] * dur) / 0.6) * 60, writeY + 8];
  return (
    <>
      <g transform="rotate(-4 700 1150)">
        <rect x={450} y={960} width={540} height={390} rx={14} fill={BG} stroke={INK} strokeWidth={9} {...draw(p * 1.5)} />
        <rect x={640} y={935} width={130} height={48} rx={12} fill={BG} stroke={INK} strokeWidth={8} opacity={clamp(p * 2)} />
        {items.map(([label, at], i) => {
          const local = (t - at * dur) / 0.45;
          return (
            <g key={label}>
              <path d={`M500,${1060 + i * 95} l18,20 l36,-40`} stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" {...draw(local)} />
              <text x={575} y={1078 + i * 95} fontSize={40} fontFamily="Inter, sans-serif" fontWeight={700} fill={INK} opacity={clamp(local * 2)}>{label}</text>
            </g>
          );
        })}
      </g>
      <Stick x={330} y={1330} p={p} pose={{ face: "smile", lh: [478, 1290], rh: pen, lf: [290, 1595], rf: [375, 1595] }} />
      <line x1={pen[0]} y1={pen[1]} x2={pen[0] + 26} y2={pen[1] - 44} stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={clamp(p * 2)} />
    </>
  );
};

// ---------- Scene 4: climbing stairs to the trophy ----------
const STEPS = 5, SX = 150, SY = 1640, STW = 120, STH = 95;
const surface = (x: number) => SY - clamp(Math.floor((x - SX) / STW) + 1, 0, STEPS) * STH;
const SStairs: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, fps, t, p } = useLocal();
  const prog = clamp((t - 0.3) / (dur * 0.72));
  const e = Easing.inOut(Easing.quad)(prog);
  const hx = 180 + e * (STEPS * STW - 70);
  const phase = prog * STEPS * Math.PI;
  const lfX = hx - 18 + Math.sin(phase) * 45, rfX = hx + 18 - Math.sin(phase) * 45;
  const lf: Pt = [lfX, surface(lfX) - 14 - Math.max(0, Math.cos(phase)) * 30];
  const rf: Pt = [rfX, surface(rfX) - 14 - Math.max(0, -Math.cos(phase)) * 30];
  const hipY = Math.min(lf[1], rf[1]) - 255;
  const won = prog >= 1;
  const cheer = won ? Math.sin(t * 9) * 12 : 0;
  const stairs = Array.from({ length: STEPS }, (_, i) => `L${SX + i * STW},${SY - (i + 1) * STH} L${SX + (i + 1) * STW},${SY - (i + 1) * STH}`).join(" ");
  const shine = spring({ frame: f - (0.3 + dur * 0.72) * fps, fps, config: { damping: 10 } });
  const top = SY - STEPS * STH;
  return (
    <>
      <path d={`M60,${SY} L${SX},${SY} ${stairs} L1020,${top}`} stroke={INK} strokeWidth={9} fill="none" strokeLinejoin="round" {...draw(p * 1.3)} />
      <path d={`M260,1260 Q520,1120 760,980`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" {...draw((t - 0.4) / 1.2)} />
      <path d="M730,960 L765,978 L740,1010" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" opacity={clamp((t - 1.5) * 4)} />
      <g transform={`translate(905 ${top - 112}) scale(${0.7 + shine * 0.2})`}>
        {[-60, -25, 25, 60].map((a, i) => <line key={i} x1={Math.sin(a * Math.PI / 180) * 120} y1={-Math.cos(a * Math.PI / 180) * 120 - 20} x2={Math.sin(a * Math.PI / 180) * 160} y2={-Math.cos(a * Math.PI / 180) * 160 - 20} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={shine} />)}
        <path d="M-60,-90 L60,-90 C60,-10 30,20 0,24 C-30,20 -60,-10 -60,-90 Z" fill="#fff3c2" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-60,-70 C-110,-70 -100,-10 -50,-20 M60,-70 C110,-70 100,-10 50,-20" stroke={INK} strokeWidth={8} fill="none" />
        <path d="M0,24 L0,70 M-40,70 L40,70 L40,100 L-40,100 Z" stroke={INK} strokeWidth={8} fill={BG} />
        <path d="M0,-70 L9,-48 L32,-48 L14,-34 L21,-12 L0,-25 L-21,-12 L-14,-34 L-32,-48 L-9,-48 Z" fill={RED} stroke="none" />
      </g>
      <Stick x={hx} y={hipY} p={p} pose={{
        face: won ? "grin" : "smile",
        lh: won ? [hx - 95, hipY - 330 + cheer] : [hx - 70 - Math.sin(phase) * 30, hipY - 90],
        rh: won ? [hx + 95, hipY - 330 - cheer] : [hx + 70 + Math.sin(phase) * 30, hipY - 120],
        lf, rf,
      }} />
    </>
  );
};

// ---------- Scene 5: presenting the growth chart ----------
const SChart: React.FC<{ dur: number }> = ({ dur }) => {
  const { t, p } = useLocal();
  const labels = ["Replies", "Meetings", "Sales"];
  const grow = (i: number) => Easing.out(Easing.back(1.4))(clamp((t - (0.2 + i * dur * 0.27)) / 0.55));
  const point = clamp((t - 0.2) / dur) * 2;
  const tip: Pt = [640 + Math.min(2, point) * 110, 1080 - Math.min(2, point) * 90];
  return (
    <>
      <g stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round">
        <rect x={560} y={700} width={440} height={520} fill={BG} {...draw(p * 1.4)} />
        <line x1={540} y1={700} x2={1020} y2={700} {...draw(p * 1.4)} />
        <path d="M640,1220 L590,1480 M920,1220 L970,1480 M780,1220 L780,1480" {...draw(p * 1.2 - 0.2)} />
      </g>
      {labels.map((l, i) => {
        const h = [150, 250, 360][i] * grow(i);
        const x = 610 + i * 130;
        return (
          <g key={l}>
            <rect x={x} y={1170 - h} width={80} height={h} fill={i === 2 ? "#f6d2cf" : BG} stroke={INK} strokeWidth={8} />
            <text x={x + 40} y={1205} fontSize={28} fontFamily="Inter, sans-serif" fontWeight={700} textAnchor="middle" fill={INK} opacity={clamp(grow(i) * 2)}>{l}</text>
          </g>
        );
      })}
      <path d="M600,1050 Q760,1000 960,770" stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" {...draw((t - dur * 0.7) / 0.6)} />
      <path d="M925,775 L962,766 L960,805" stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp((t - dur * 0.7 - 0.5) * 5)} />
      <Stick x={300} y={1330} p={p} pose={{ face: "grin", rh: [470, 1060], lh: [150 + Math.sin(t * 3) * 10, 1090], lf: [260, 1595], rf: [345, 1595] }} />
      <line x1={470} y1={1060} x2={tip[0]} y2={tip[1]} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={clamp(p * 2)} />
    </>
  );
};

// ---------- Scene 6: wave + brand CTA ----------
const SWave: React.FC = () => {
  const { f, fps, t, p } = useLocal();
  const wave = Math.sin(t * 9) * 28;
  const s1 = spring({ frame: f - 0.2 * fps, fps, config: { damping: 12 } });
  const s2 = spring({ frame: f - 1.4 * fps, fps, config: { damping: 12 } });
  const s3 = spring({ frame: f - 2.6 * fps, fps, config: { damping: 12 } });
  return (
    <>
      <g transform={`translate(540 330) scale(${s1}) translate(-540 -330)`}>
        <T x={540} y={360} size={110} weight={800}>LeadPilot AI</T>
        <path d="M250,400 Q540,385 830,398" stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" {...draw((t - 0.6) / 0.5)} />
      </g>
      <g transform={`translate(540 520) scale(${s2}) translate(-540 -520)`}>
        <rect x={290} y={460} width={500} height={110} rx={55} fill={RED} />
        <T x={540} y={535} size={56} color="#fff" weight={800}>Free demo</T>
      </g>
      <g opacity={s3}>
        <T x={540} y={660} size={50} weight={700}>leadpilotaiagency.in</T>
        <T x={540} y={725} size={36} weight={600} color="#555">WhatsApp +91 84306 53187</T>
      </g>
      <Stick x={540} y={1330} p={p} pose={{ face: "smile", rh: [700 + wave, 930], lh: [480, 1300], lf: [500, 1595], rf: [585, 1595] }} />
      <path d={`M${740 + wave},880 q22,-30 10,-58 M${770 + wave},905 q30,-36 18,-75`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 9)} />
    </>
  );
};

// ---------- captions ----------
const CAPS = [
  "Ever wonder why your competitors get more clients than you?",
  "Here's their secret. They let AI do the boring work.",
  "It finds leads, checks who's a good fit, and sends a personal message to each one.",
  "So they only show up for the calls, and close the deal.",
  "More replies. More meetings. More sales.",
  "Want the same system? Get a free demo at leadpilotaiagency.in",
];
const KEY = ["competitors", "secret.", "AI", "personal", "close", "sales.", "free", "demo"];

const Caption: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const { t } = useLocal();
  const words = text.split(" ");
  // two-line chunks of max ~5 words, switched by speech progress
  const chunks: string[][] = [];
  const n = Math.ceil(words.length / 5), size = Math.ceil(words.length / n);
  for (let i = 0; i < words.length; i += size) chunks.push(words.slice(i, i + size));
  const u = clamp(t / dur);
  const ci = Math.min(chunks.length - 1, Math.floor(u * chunks.length));
  const chunk = chunks[ci];
  const within = u * chunks.length - ci;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1680, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 58, lineHeight: 1.15, color: INK }}>
      {chunk.map((w, i) => (
        <span key={i} style={{ opacity: within * chunk.length + 0.6 > i ? 1 : 0.18, color: KEY.includes(w.replace(/[,?]/g, "")) || KEY.includes(w) ? RED : INK }}>{w} </span>
      ))}
    </div>
  );
};

export const StickAnim: React.FC = () => {
  let from = 0;
  const scenes: React.FC<{ dur: number }>[] = [SThink, SIdea, SCheck, SStairs, SChart, SWave];
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => interpolate(fr, [0, 20, totalFrames - 40, totalFrames], [0, 0.09, 0.09, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {scenes.map((Sc, i) => {
        const start = from;
        from += sceneFrames[i];
        return (
          <Sequence key={i} from={start} durationInFrames={sceneFrames[i]}>
            <AbsoluteFill>
              <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
                <Sc dur={durations[i]} />
              </svg>
              <Caption text={CAPS[i]} dur={durations[i]} />
            </AbsoluteFill>
            <Sequence from={4}>
              <Audio src={staticFile(`stickanim/vo${i + 1}.mp3`)} volume={1.4} />
            </Sequence>
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", fontFamily: "Inter, sans-serif", fontSize: 26, color: "#888" }}>
        leadpilotaiagency.in · Illustrative · AI voiceover
      </div>
    </AbsoluteFill>
  );
};
