import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, Key, POSES, Pt, Rig, burst, fk, hitStopTime, jumpKeys, punchKeys, samplePose, shake, smearPath } from "./motion";

// Original demo of the stick-action toolkit: "Pilot" punches away SPAM and leaps to catch a LEAD.
const INK = "#1b1b1b", RED = "#c62f2a", BG = "#fefefc";
export const ACTION_FRAMES = 300;

const P1 = punchKeys(28, true);            // heavy punch on the spam box
const J = jumpKeys(120, 330, 18);          // leap to the lead card
const STOPS = [P1.stop];
const HITS = [{ at: P1.contact, power: 1 }, { at: J.land + 1, power: 0.35 }];
const KEYS: Key[] = [
  { f: 0, pose: POSES.idle },
  { f: 18, pose: POSES.guard, ease: EASE.inOut },
  ...P1.keys,
  { f: 105, pose: POSES.point, ease: EASE.inOut },
  { f: 119, pose: POSES.idle, ease: EASE.inOut },
  ...J.keys.slice(1),
  { f: J.land + 30, pose: POSES.cheer, ease: EASE.overshoot },
  { f: J.land + 60, pose: POSES.cheer, ease: EASE.inOut },
];

const Figure: React.FC<{ r: Rig }> = ({ r }) => {
  const l = (a: Pt, b: Pt, c: Pt) => `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]}`;
  return (
    <g stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${r.neck[0]},${r.neck[1]} L${r.hip[0]},${r.hip[1]}`} />
      <path d={l(r.sh, r.lEl, r.lHand)} /><path d={l(r.sh, r.rEl, r.rHand)} />
      <path d={l(r.hip, r.lKnee, r.lFoot)} /><path d={l(r.hip, r.rKnee, r.rFoot)} />
      <circle cx={r.head[0]} cy={r.head[1]} r={r.headR} fill={BG} />
      <circle cx={r.head[0] + 18} cy={r.head[1] - 12} r={6} fill={INK} stroke="none" />
      <circle cx={r.head[0] + 46} cy={r.head[1] - 12} r={6} fill={INK} stroke="none" />
      <path d={`M${r.head[0] + 10},${r.head[1] + 22} Q${r.head[0] + 32},${r.head[1] + 40} ${r.head[0] + 54},${r.head[1] + 20}`} strokeWidth={7} />
      <path d={`M${r.head[0] - 60},${r.head[1] - 30} L${r.head[0] + 60},${r.head[1] - 30}`} stroke={RED} strokeWidth={14} />
      {[r.lHand, r.rHand].map((h, i) => <circle key={i} cx={h[0]} cy={h[1]} r={13} fill={BG} strokeWidth={7} />)}
      {[r.lFoot, r.rFoot].map((h, i) => <ellipse key={i} cx={h[0] + 12} cy={h[1]} rx={26} ry={12} fill={BG} strokeWidth={7} />)}
    </g>
  );
};

export const StickAction: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = hitStopTime(frame, STOPS);           // animation time (freezes on hit-stop)
  const pose = samplePose(KEYS, at);
  const rig = fk([360, 1330], pose);
  const sh = shake(frame, HITS);
  const inStop = frame >= P1.stop.at && frame < P1.stop.at + P1.stop.len;
  const punchIn = interpolate(frame, [P1.contact, P1.contact + 3, P1.contact + 16], [1, 1.07, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // spam box: flies in, gets hit, tumbles off
  const hitAt = P1.contact;
  const boxIn = interpolate(frame, [0, 26], [1250, 640], { extrapolateRight: "clamp", easing: EASE.inOut });
  const flyT = Math.max(0, at - hitAt);
  const box: Pt = frame < hitAt ? [boxIn, 1010] : [640 + flyT * 38, 1010 - flyT * 30 + flyT * flyT * 1.1];
  const boxRot = frame < hitAt ? 0 : flyT * 22;

  // smear on the punch frame (1 frame before contact)
  const smear = at >= hitAt - 2 && at < hitAt
    ? smearPath(rig.sh, fk([360, 1330], samplePose(KEYS, hitAt - 3)).rHand, rig.rHand, 22) : null;

  const caught = at >= J.keys[3].f;
  const card: Pt = caught ? [rig.rHand[0] + 10, rig.rHand[1] - 70] : [560, 640];
  const title = spring({ frame: frame - (J.land + 24), fps, config: { damping: 12 } });
  const parts = [
    ...burst("sparks", [600, 1000], hitAt, frame, 3, 8),
    ...burst("debris", [620, 1010], hitAt, frame, 7, 6),
    ...burst("dust", [rig.hip[0], 1610], J.land, frame, 5, 10),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: inStop && frame === P1.stop.at ? INK : BG }}>
      <Sequence from={P1.contact - 3}><Audio src={staticFile("stickaction/whoosh.wav")} volume={0.9} /></Sequence>
      <Sequence from={P1.contact}><Audio src={staticFile("stickaction/impact.wav")} volume={1} /></Sequence>
      <Sequence from={J.keys[2].f - 2}><Audio src={staticFile("stickaction/whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={J.land}><Audio src={staticFile("stickaction/thud.wav")} volume={0.8} /></Sequence>
      <Sequence from={J.land + 24}><Audio src={staticFile("stickaction/ding.wav")} volume={0.7} /></Sequence>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${540 + sh.x} ${960 + sh.y}) rotate(${sh.rot}) scale(${punchIn}) translate(-540 -960)`}>
          <line x1={60} y1={1622} x2={1020} y2={1622} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {/* shelf with the lead card */}
          <line x1={470} y1={700} x2={760} y2={700} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <g transform={`translate(${card[0]} ${card[1]}) rotate(${caught ? -8 : 0})`}>
            <rect x={-80} y={-50} width={160} height={100} rx={14} fill="#fff" stroke={INK} strokeWidth={8} />
            <text x={0} y={16} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={44} fill={RED}>LEAD</text>
          </g>
          {box[1] < 2200 && (
            <g transform={`translate(${box[0]} ${box[1]}) rotate(${boxRot})`}>
              <rect x={-75} y={-55} width={150} height={110} rx={10} fill="#eee" stroke={INK} strokeWidth={8} />
              <text x={0} y={16} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={42} fill={INK}>SPAM</text>
            </g>
          )}
          {smear && <path d={smear} fill={INK} opacity={0.85} />}
          <Figure r={rig} />
          {parts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="none" stroke={INK} strokeWidth={5} opacity={p.o} />)}
          {inStop && <path d="M640,1010 l-70,-40 l40,10 l-30,-70 l70,60 l10,-60 l30,80 l50,-30 l-30,60 z" fill={RED} />}
        </g>
        <g opacity={title} transform={`translate(540 380) scale(${0.8 + 0.2 * title}) translate(-540 -380)`}>
          <text x={540} y={330} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={82} fill={INK}>Catch every lead.</text>
          <text x={540} y={430} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={70} fill={RED}>LeadPilot AI</text>
          <text x={540} y={500} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={600} fontSize={38} fill="#555">leadpilotaiagency.in</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

