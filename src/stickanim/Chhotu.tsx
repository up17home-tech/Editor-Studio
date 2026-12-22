import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { EASE, Key, POSES, Pose, Pt, burst, fk, hitStopTime, jumpKeys, pose, punchKeys, samplePose, shake } from "./motion";

// "Chhotu" — original wordless stick short built with the stick-action-animation skill.
// Beat sheet (animation time t, 30 fps):
//  0  hook: Chhotu sprints in, skids (dust)        50 notice cookie on the tall crate (!)
//  60 jump attempt — too short                     95 shrug → think → idea (bulb)
// 136 heavy punch (2-level anticipation, smear, hit-stop 5f, shake, sparks, impact flash)
// 145 crate wobbles, cookie flies on an arc         170 jump → catches cookie at apex (186)
// 205 cheer                                         240 a tiny mouse walks in
// 284 breaks the cookie, gives half (305)           330 both munch, heart → end
const PAPER = "#f4efe3", INK = "#1d1b1a", SCARF = "#ff6a2b", CRATE = "#d8c29a";
const GROUND = 1500, HIPY = GROUND - 272, CRATE_X = 820, CRATE_W = 170, CRATE_TOP = 700;
const PUNCH = punchKeys(136, true);
const J1 = jumpKeys(60, 230, 14);
const J2 = jumpKeys(170, 300, 18);
const CATCH = 170 + 7 + 9;
const STOPS = [PUNCH.stop];
const R = (t: number) => (t <= PUNCH.stop.at ? t : t + PUNCH.stop.len); // animation time → real frame
const END_T = 392;
export const CHHOTU_FRAMES = R(END_T);

const skid = pose({ lean: -16, lSh: -40, lEl: 30, rSh: 50, rEl: 40, lHip: 28, lKnee: -10, rHip: -26, rKnee: -30, dy: 20 });
const KEYS: Key[] = [
  { f: 34, pose: skid },
  { f: 40, pose: skid },
  { f: 50, pose: pose({ head: -12 }), ease: EASE.overshoot },
  { f: 57, pose: pose({ head: -18, lSh: -30, rSh: 30, squash: 1.06 }), ease: EASE.snap }, // double-take
  ...J1.keys,
  { f: 100, pose: POSES.shrug },
  { f: 112, pose: POSES.think },
  { f: 126, pose: POSES.think },
  { f: 131, pose: pose({ rSh: 150, rEl: 10, squash: 1.08 }), ease: EASE.snap }, // idea!
  ...PUNCH.keys,
  { f: 162, pose: pose({ head: -20, lSh: -20, rSh: 20 }) },
  ...J2.keys.map((k) => (k.f > 170 && k.f <= J2.land ? { ...k, pose: { ...k.pose, lSh: -150, rSh: 150, lEl: -30, rEl: 30 } } : k)),
  { f: 212, pose: POSES.cheer, ease: EASE.overshoot },
  { f: 220, pose: { ...POSES.cheer, squash: 1.1, dy: -30 }, ease: EASE.snap },
  { f: 228, pose: POSES.cheer },
  { f: 238, pose: pose({ lSh: 40, lEl: 40, rSh: 60, rEl: 50 }) },
  { f: 266, pose: pose({ lSh: 40, lEl: 40, rSh: 60, rEl: 50 }) },
  { f: 272, pose: pose({ head: 14, lSh: 40, lEl: 40, rSh: 60, rEl: 50 }), ease: EASE.snap }, // notices mouse
  { f: 284, pose: pose({ lSh: 85, lEl: -10, rSh: 95, rEl: 10 }) },
  { f: 292, pose: pose({ lSh: 55, lEl: 20, rSh: 120, rEl: -10, squash: 0.95 }), ease: EASE.snap }, // crack
  { f: 305, pose: pose({ lean: 16, head: 10, lSh: 40, lEl: 70, rSh: 75, rEl: -15, lHip: -14, lKnee: 20, rHip: 16, rKnee: -20, dy: 22 }) }, // give half
  { f: 320, pose: pose({ lean: 16, head: 10, lSh: 40, lEl: 70, rSh: 75, rEl: -15, lHip: -14, lKnee: 20, rHip: 16, rKnee: -20, dy: 22 }) },
  { f: 332, pose: pose({ lSh: 120, lEl: 137, rSh: 30, rEl: 20 }) }, // eat
];

const xAt = (t: number) => interpolate(t, [0, 40], [-160, 560], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
const runPose = (t: number): Pose => {
  const ph = (t / 9) * Math.PI, s = Math.sin(ph);
  return pose({
    lean: 14, head: 4,
    lSh: 45 * s, lEl: 75, rSh: -45 * s, rEl: 75,
    lHip: 38 * s, lKnee: -Math.max(0, -Math.cos(ph)) * 85 - 10,
    rHip: -38 * s, rKnee: -Math.max(0, Math.cos(ph)) * 85 - 10,
    dy: -Math.abs(s) * 16,
  });
};
const poseAt = (t: number): Pose => {
  let p = t < 34 ? runPose(t) : samplePose(KEYS, t);
  if (t >= 332 && t < END_T) p = { ...p, squash: 1 + Math.max(0, Math.sin((t - 332) / 3)) * 0.06 }; // chewing bob
  return p;
};
const rigAt = (t: number) => fk([xAt(t), HIPY], poseAt(t));

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const CATCH_PT = mid(rigAt(CATCH).lHand, rigAt(CATCH).rHand);
const bez = (a: Pt, c: Pt, b: Pt, u: number): Pt => [
  (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0],
  (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1],
];

const Cookie: React.FC<{ at: Pt; s: number; half?: "l" | "r"; rot?: number }> = ({ at, s, half, rot = 0 }) => {
  if (s <= 0.01) return null;
  const clip = half === "l" ? "M-40,-40 L4,-40 L-6,-8 L6,10 L-2,40 L-40,40 Z" : half === "r" ? "M40,-40 L4,-40 L-6,-8 L6,10 L-2,40 L40,40 Z" : undefined;
  const id = `ck${half ?? "w"}`;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${s})`}>
      {clip && <defs><clipPath id={id}><path d={clip} /></clipPath></defs>}
      <g clipPath={clip ? `url(#${id})` : undefined}>
        <circle r={34} fill="#c98a45" stroke={INK} strokeWidth={5} />
        {[[-14, -10], [10, -16], [14, 10], [-8, 14], [0, -2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#4a2a17" />)}
      </g>
    </g>
  );
};

const Mouse: React.FC<{ x: number; t: number; eat: boolean }> = ({ x, t, eat }) => {
  const step = Math.sin(t / 2.5) * 3;
  const chew = eat ? Math.max(0, Math.sin(t / 3)) * 4 : 0;
  return (
    <g transform={`translate(${x} ${GROUND - 56}) scale(1.4)`}>
      <path d="M60,10 C110,0 120,-40 150,-30" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={20} cy={-10 - step * 0.3} rx={58} ry={38} fill="#b9b4ad" stroke={INK} strokeWidth={5} />
      <circle cx={-30} cy={-30 - chew} r={30} fill="#b9b4ad" stroke={INK} strokeWidth={5} />
      <circle cx={-18} cy={-62 - chew} r={18} fill="#e8b4b4" stroke={INK} strokeWidth={5} />
      <circle cx={-42} cy={-34 - chew} r={5} fill={INK} />
      <circle cx={-60} cy={-24 - chew} r={6} fill="#e57a8a" />
      <path d={`M-5,26 l${step},14 M40,26 l${-step},14`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

export const Chhotu: React.FC = () => {
  const real = useCurrentFrame();
  const t = hitStopTime(real, STOPS);
  const rig = rigAt(t);
  const sh = shake(real, [{ at: R(PUNCH.stop.at), power: 1 }, { at: R(J2.land), power: 0.35 }, { at: J1.land, power: 0.3 }], 24, 1, 10);
  const punchIn = interpolate(real, [PUNCH.stop.at, PUNCH.stop.at + 2, PUNCH.stop.at + 5, PUNCH.stop.at + 16], [1, 1.07, 1.07, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = real >= PUNCH.stop.at && real < PUNCH.stop.at + 2;
  const fg = flash ? PAPER : INK, bg = flash ? INK : PAPER;

  // crate wobble after the punch (damped)
  const d = t - PUNCH.contact;
  const wob = d > 0 ? 5 * Math.exp(-d / 14) * Math.sin(d / 2.6) : 0;
  // cookie: on crate → flies on an arc → caught → split → halves
  const top: Pt = [CRATE_X + CRATE_W / 2, CRATE_TOP - 32];
  let whole: Pt | null = null, lHalf: Pt | null = null, rHalf: Pt | null = null;
  let mouseHalfS = 1, myHalfS = 1;
  if (t < PUNCH.contact) whole = top;
  else if (t < CATCH) whole = bez(top, [760, 230], CATCH_PT, Easing.inOut(Easing.sin)((t - PUNCH.contact) / (CATCH - PUNCH.contact)));
  else if (t < 290) whole = mid(rig.lHand, rig.rHand);
  else {
    lHalf = [rig.lHand[0] - 14, rig.lHand[1]];
    rHalf = [rig.rHand[0] + 14, rig.rHand[1]];
  }
  const mouseX = interpolate(t, [236, 268], [1180, 745], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  if (rHalf && t >= 318) {
    const u = clamp01((t - 318) / 10);
    rHalf = [rHalf[0] + (mouseX - 60 - rHalf[0]) * u, rHalf[1] + (GROUND - 110 - rHalf[1]) * u];
    mouseHalfS = 1 - clamp01((t - 335) / 45);
  }
  if (lHalf && t >= 332) { lHalf = [rig.lHand[0] + 6, rig.lHand[1]]; myHalfS = 1 - clamp01((t - 340) / 45); }

  // orange scarf: trails the neck positions from earlier frames (follow-through / drag)
  const scarf: Pt[] = [0, 2, 4, 6].map((k, i) => {
    const n = rigAt(t - k).neck;
    return [n[0] - i * 34, n[1] + 14 + i * 6 + Math.sin(real / 4 + i) * 6 * i];
  });
  const eyeUp = (t >= 48 && t < 95) || (t >= 155 && t < 200) ? -12 : t >= 268 && t < 330 ? 10 : 0;
  const blink = real % 110 > 105;
  const H = rig.head;
  const legs = [[rig.hip, rig.lKnee, rig.lFoot], [rig.hip, rig.rKnee, rig.rFoot]];
  const arms = [[rig.sh, rig.lEl, rig.lHand], [rig.sh, rig.rEl, rig.rHand]];
  const line = (pts: Pt[]) => `M${pts.map((p) => p.join(",")).join(" L")}`;
  const dust = [...burst("dust", [rig.lFoot[0], GROUND], 34, t, 3, 10), ...burst("dust", [xAt(J1.land), GROUND], J1.land, t, 5, 8), ...burst("dust", [xAt(J2.land), GROUND], J2.land, t, 7, 10)];
  const sparks = burst("sparks", [CRATE_X + 10, rigAt(PUNCH.contact).rHand[1]], PUNCH.stop.at, real, 9, 8);
  const debris = burst("debris", [CRATE_X + 30, rigAt(PUNCH.contact).rHand[1]], PUNCH.stop.at + 1, real, 11, 7);
  const crumbs = burst("debris", mid(rig.lHand, rig.rHand), 292, t, 13, 6);
  const glow = burst("sparks", CATCH_PT, R(CATCH), real, 15, 10);
  const smearOn = t > PUNCH.contact - 2 && t <= PUNCH.contact;

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => interpolate(fr, [0, 15, PUNCH.stop.at - 4, PUNCH.stop.at, PUNCH.stop.at + 20, CHHOTU_FRAMES - 25, CHHOTU_FRAMES], [0, 0.07, 0.07, 0.02, 0.07, 0.07, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {[0, 9, 18, 27].map((s) => <Sequence key={s} from={s} durationInFrames={10}><Audio src={staticFile("stickaction/thud.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={33}><Audio src={staticFile("chhotu/skid.wav")} volume={0.6} /></Sequence>
      <Sequence from={50}><Audio src={staticFile("chhotu/pop.wav")} volume={0.6} /></Sequence>
      <Sequence from={J1.land}><Audio src={staticFile("stickaction/thud.wav")} volume={0.7} /></Sequence>
      <Sequence from={130}><Audio src={staticFile("stickaction/ding.wav")} volume={0.5} /></Sequence>
      <Sequence from={PUNCH.contact - 3}><Audio src={staticFile("stickaction/whoosh.wav")} volume={0.8} /></Sequence>
      <Sequence from={PUNCH.contact}><Audio src={staticFile("stickaction/impact.wav")} volume={1} /></Sequence>
      <Sequence from={PUNCH.contact}><Audio src={staticFile("stickaction/thud.wav")} volume={0.9} /></Sequence>
      <Sequence from={R(171)}><Audio src={staticFile("stickaction/whoosh.wav")} volume={0.4} /></Sequence>
      <Sequence from={R(CATCH)}><Audio src={staticFile("stickaction/ding.wav")} volume={0.7} /></Sequence>
      <Sequence from={R(J2.land)}><Audio src={staticFile("stickaction/thud.wav")} volume={0.7} /></Sequence>
      <Sequence from={R(245)}><Audio src={staticFile("chhotu/squeak.wav")} volume={0.6} /></Sequence>
      <Sequence from={R(272)}><Audio src={staticFile("chhotu/pop.wav")} volume={0.5} /></Sequence>
      <Sequence from={R(292)}><Audio src={staticFile("chhotu/crunch.wav")} volume={0.8} /></Sequence>
      <Sequence from={R(330)}><Audio src={staticFile("chhotu/squeak.wav")} volume={0.5} /></Sequence>
      {[336, 348, 360].map((f) => <Sequence key={f} from={R(f)}><Audio src={staticFile("chhotu/crunch.wav")} volume={0.35} /></Sequence>)}
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${540 + sh.x} ${960 + sh.y}) rotate(${sh.rot}) scale(${1.28 * punchIn}) translate(-600 -1060)`}>
          <path d={`M-100,${GROUND} L1180,${GROUND}`} stroke={fg} strokeWidth={8} />
          {[[120, 30], [380, 22], [700, 28]].map(([x, w], i) => <path key={i} d={`M${x},${GROUND + 40 + i * 12} l${w},0`} stroke={fg} strokeWidth={5} strokeLinecap="round" opacity={0.4} />)}
          {/* crate tower */}
          <g transform={`rotate(${wob} ${CRATE_X + CRATE_W / 2} ${GROUND})`}>
            {[0, 1, 2].map((i) => {
              const h = (GROUND - CRATE_TOP) / 3, y = CRATE_TOP + i * h;
              return (
                <g key={i}>
                  <rect x={CRATE_X} y={y} width={CRATE_W} height={h} fill={flash ? INK : CRATE} stroke={fg} strokeWidth={7} />
                  <path d={`M${CRATE_X},${y} L${CRATE_X + CRATE_W},${y + h} M${CRATE_X + CRATE_W},${y} L${CRATE_X},${y + h}`} stroke={fg} strokeWidth={4} opacity={0.5} />
                </g>
              );
            })}
          </g>
          {dust.map((p, i) => <circle key={`d${i}`} cx={p.x} cy={p.y} r={p.r} fill="none" stroke={fg} strokeWidth={4} opacity={p.o * 0.6} />)}
          {/* scarf behind the body */}
          <path d={line(scarf)} stroke={SCARF} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M${scarf[3][0]},${scarf[3][1]} l-18,22 M${scarf[3][0]},${scarf[3][1]} l-26,6`} stroke={SCARF} strokeWidth={12} strokeLinecap="round" />
          {/* smear on the punch */}
          {smearOn && <path d={`M${rig.sh[0]},${rig.sh[1]} L${rig.rHand[0] - 220},${rig.rHand[1] - 60} L${rig.rHand[0]},${rig.rHand[1] - 26} L${rig.rHand[0]},${rig.rHand[1] + 26} L${rig.rHand[0] - 220},${rig.rHand[1] + 60} Z`} fill={fg} opacity={0.85} />}
          <g stroke={fg} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={line([rig.hip, rig.neck])} />
            {legs.map((l, i) => <path key={`l${i}`} d={line(l as Pt[])} />)}
            {arms.map((a, i) => <path key={`a${i}`} d={line(a as Pt[])} />)}
          </g>
          {/* scarf knot over the neck */}
          <circle cx={rig.neck[0]} cy={rig.neck[1] + 16} r={20} fill={SCARF} />
          {/* head */}
          <ellipse cx={H[0]} cy={H[1]} rx={82} ry={82 * poseAt(t).squash} fill={bg} stroke={fg} strokeWidth={14} />
          <ellipse cx={H[0] + 22} cy={H[1] - 8 + eyeUp} rx={9} ry={blink ? 2 : t >= 50 && t < 60 ? 16 : 12} fill={fg} />
          <ellipse cx={H[0] + 52} cy={H[1] - 8 + eyeUp} rx={9} ry={blink ? 2 : t >= 50 && t < 60 ? 16 : 12} fill={fg} />
          {t >= 136 && t < 150
            ? <path d={`M${H[0] + 10},${H[1] - 34} l28,10 M${H[0] + 68},${H[1] - 34} l-24,10`} stroke={fg} strokeWidth={7} strokeLinecap="round" />
            : null}
          {t >= 332
            ? <ellipse cx={H[0] + 40} cy={H[1] + 30} rx={14} ry={6 + Math.max(0, Math.sin((t - 332) / 3)) * 8} fill={fg} />
            : t >= 90 && t < 112
              ? <path d={`M${H[0] + 20},${H[1] + 34} Q${H[0] + 40},${H[1] + 22} ${H[0] + 60},${H[1] + 34}`} stroke={fg} strokeWidth={7} fill="none" strokeLinecap="round" />
              : <path d={`M${H[0] + 18},${H[1] + 26} Q${H[0] + 40},${H[1] + 44} ${H[0] + 62},${H[1] + 26}`} stroke={fg} strokeWidth={7} fill="none" strokeLinecap="round" />}
          {/* hand balls */}
          <circle cx={rig.lHand[0]} cy={rig.lHand[1]} r={14} fill={fg} />
          <circle cx={rig.rHand[0]} cy={rig.rHand[1]} r={14} fill={fg} />
          {/* cookie */}
          {whole && <Cookie at={whole} s={1} rot={t >= PUNCH.contact && t < CATCH ? (t - PUNCH.contact) * 18 : 0} />}
          {lHalf && <Cookie at={lHalf} s={myHalfS} half="l" />}
          {rHalf && <Cookie at={rHalf} s={mouseHalfS} half="r" />}
          {crumbs.map((p, i) => <circle key={`c${i}`} cx={p.x} cy={p.y} r={5} fill="#c98a45" opacity={p.o} />)}
          {t >= 236 && <Mouse x={mouseX} t={t} eat={t >= 330} />}
          {/* impact effects use the real frame (keep moving during hit-stop) */}
          {sparks.map((p, i) => <path key={`s${i}`} d={`M${p.x},${p.y} l${Math.cos(p.rot / 57.3) * 40},${Math.sin(p.rot / 57.3) * 40}`} stroke={fg} strokeWidth={7} strokeLinecap="round" opacity={p.o} />)}
          {debris.map((p, i) => <rect key={`b${i}`} x={p.x} y={p.y} width={16} height={9} fill={flash ? PAPER : "#a8895a"} transform={`rotate(${p.rot} ${p.x} ${p.y})`} opacity={p.o} />)}
          {glow.map((p, i) => <circle key={`g${i}`} cx={p.x} cy={p.y} r={8} fill="#ffb21a" opacity={p.o} />)}
          {/* acting icons */}
          {t >= 50 && t < 70 && <text x={H[0] + 70} y={H[1] - 100} fontSize={110 * Easing.out(Easing.back(3))(clamp01((t - 50) / 6))} fontWeight={900} fill={SCARF} fontFamily="Inter, sans-serif">!</text>}
          {t >= 128 && t < 142 && (
            <g transform={`translate(${H[0] + 20} ${H[1] - 150}) scale(${Easing.out(Easing.back(3))(clamp01((t - 128) / 5))})`}>
              {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0,-52 L0,-66" stroke="#ffb21a" strokeWidth={7} strokeLinecap="round" transform={`rotate(${a})`} />)}
              <circle r={34} fill="#ffd34a" stroke={INK} strokeWidth={6} />
              <rect x={-14} y={30} width={28} height={16} fill={INK} />
            </g>
          )}
          {t >= 92 && t < 112 && <text x={H[0] + 60} y={H[1] - 100} fontSize={100} fontWeight={900} fill={INK} fontFamily="Inter, sans-serif" opacity={clamp01((t - 92) / 4)}>?</text>}
          {t >= 345 && (() => {
            const u = clamp01((t - 345) / 40);
            return <path transform={`translate(${(H[0] + mouseX) / 2} ${H[1] - 40 - u * 140}) scale(${2 * Easing.out(Easing.back(2))(clamp01((t - 345) / 8))})`} d="M0,12 C-30,-10 -16,-34 0,-18 C16,-34 30,-10 0,12 Z" fill={SCARF} opacity={1 - u * 0.6} />;
          })()}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

function clamp01(v: number) { return Math.max(0, Math.min(1, v)); }
