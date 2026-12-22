// Stick-action motion toolkit for Remotion (CPU-friendly, no extra deps).
// Implements the techniques in .claude/skills/stick-action-animation/SKILL.md:
// FK pose keyframes with per-segment easing + shortest-angle arcs, child-joint
// drag (overlap), hit-stop time remap, trauma-based screen shake, seeded
// particles and smear geometry.
import { Easing } from "remotion";

export type Pt = [number, number];
export type EaseFn = (t: number) => number;

// ---------- FK pose ----------
// Angles in degrees, 0 = pointing straight down, +90 = pointing right (screen).
// Upper limbs (sh/hip) are absolute; lower limbs (elbow/knee) are RELATIVE to the parent.
export type Pose = {
  lean: number;            // torso lean (deg, + = right)
  head: number;            // head tilt (deg)
  lSh: number; lEl: number; rSh: number; rEl: number;
  lHip: number; lKnee: number; rHip: number; rKnee: number;
  dx: number; dy: number;  // root (hip) offset in px
  squash: number;          // head squash/stretch: 1 = normal, <1 squash, >1 stretch
};

export const BASE: Pose = { lean: 0, head: 0, lSh: -15, lEl: 0, rSh: 15, rEl: 0, lHip: -10, lKnee: 0, rHip: 10, rKnee: 0, dx: 0, dy: 0, squash: 1 };
export const pose = (p: Partial<Pose>): Pose => ({ ...BASE, ...p });

// A small original pose library (business-explainer acting + action beats).
export const POSES = {
  idle: pose({}),
  guard: pose({ lean: 6, lSh: 140, lEl: 60, rSh: 120, rEl: 80, lHip: -22, lKnee: 18, rHip: 20, rKnee: -12 }),
  load: pose({ lean: -14, lSh: 150, lEl: 70, rSh: -60, rEl: 110, lHip: -28, lKnee: 24, rHip: 18, rKnee: -16, dx: -18, squash: 0.92 }),
  punch: pose({ lean: 18, lSh: 150, lEl: 50, rSh: 90, rEl: 0, lHip: -30, lKnee: 10, rHip: 26, rKnee: -6, dx: 30 }),
  crouch: pose({ lean: 8, lSh: -40, lEl: -30, rSh: 40, rEl: 30, lHip: -60, lKnee: 110, rHip: 60, rKnee: -110, dy: 70, squash: 0.85 }),
  leap: pose({ lean: 0, lSh: -160, lEl: 0, rSh: 160, rEl: 0, lHip: -8, lKnee: 0, rHip: 8, rKnee: 0, dy: -20, squash: 1.12 }),
  point: pose({ rSh: 120, rEl: 10, lSh: -25, lEl: -40 }),
  cheer: pose({ lSh: -160, lEl: -10, rSh: 160, rEl: 10, squash: 1.05 }),
  think: pose({ head: 8, rSh: 40, rEl: 130, lSh: 20, lEl: 85 }),
  shrug: pose({ lSh: -70, lEl: 80, rSh: 70, rEl: -80, head: -6 }),
};

// Shortest-path angle interpolation keeps limbs on arcs instead of spinning the long way.
const lerpAngle = (a: number, b: number, t: number) => {
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * t;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Key = { f: number; pose: Pose; ease?: EaseFn };
export const EASE = {
  inOut: Easing.inOut(Easing.cubic),
  snap: Easing.out(Easing.exp),          // fast actions: most motion in first frames
  load: Easing.in(Easing.quad),          // anticipation: slow in
  overshoot: Easing.out(Easing.back(1.8)),
  linear: (t: number) => t,
  hold: () => 0,                          // stay on previous key until next (stepped)
};

const ANG: (keyof Pose)[] = ["lean", "head", "lSh", "lEl", "rSh", "rEl", "lHip", "lKnee", "rHip", "rKnee"];
// Child joints sample slightly later than parents = drag / overlapping action.
const LAG: Partial<Record<keyof Pose, number>> = { lEl: 1.5, rEl: 1.5, lKnee: 1, rKnee: 1, head: 2 };

const sampleAt = (keys: Key[], f: number): Pose => {
  if (f <= keys[0].f) return keys[0].pose;
  const last = keys[keys.length - 1];
  if (f >= last.f) return last.pose;
  let i = 0;
  while (i < keys.length - 2 && f >= keys[i + 1].f) i++;
  const a = keys[i], b = keys[i + 1];
  const u = (b.ease ?? EASE.inOut)((f - a.f) / (b.f - a.f));
  const out = { ...a.pose } as Pose;
  for (const k of ANG) (out[k] as number) = lerpAngle(a.pose[k], b.pose[k], u);
  out.dx = lerp(a.pose.dx, b.pose.dx, u);
  out.dy = lerp(a.pose.dy, b.pose.dy, u);
  out.squash = lerp(a.pose.squash, b.pose.squash, u);
  return out;
};

/** Sample a keyframed pose track at frame f (with per-joint drag). Keys must be sorted by f. */
export const samplePose = (keys: Key[], f: number, drag = true): Pose => {
  const p = sampleAt(keys, f);
  if (!drag) return p;
  for (const k of Object.keys(LAG) as (keyof Pose)[]) (p[k] as number) = sampleAt(keys, f - (LAG[k] ?? 0))[k] as number;
  return p;
};

// ---------- FK -> points ----------
export type Rig = { hip: Pt; neck: Pt; sh: Pt; head: Pt; headR: number; lEl: Pt; lHand: Pt; rEl: Pt; rHand: Pt; lKnee: Pt; lFoot: Pt; rKnee: Pt; rFoot: Pt };
const dir = (deg: number): Pt => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
const add = (p: Pt, d: Pt, l: number): Pt => [p[0] + d[0] * l, p[1] + d[1] * l];

export const fk = (root: Pt, p: Pose, s = 1): Rig => {
  const L = { torso: 235 * s, upArm: 120 * s, loArm: 112 * s, thigh: 138 * s, shin: 138 * s, r: 82 * s };
  const hip: Pt = [root[0] + p.dx, root[1] + p.dy];
  const up = dir(180 + p.lean);
  const neck = add(hip, up, L.torso);
  const sh = add(hip, up, L.torso - 30 * s);
  const head = add(neck, dir(180 + p.lean + p.head), L.r * p.squash);
  const lEl = add(sh, dir(p.lSh), L.upArm), lHand = add(lEl, dir(p.lSh + p.lEl), L.loArm);
  const rEl = add(sh, dir(p.rSh), L.upArm), rHand = add(rEl, dir(p.rSh + p.rEl), L.loArm);
  const lKnee = add(hip, dir(p.lHip), L.thigh), lFoot = add(lKnee, dir(p.lHip + p.lKnee), L.shin);
  const rKnee = add(hip, dir(p.rHip), L.thigh), rFoot = add(rKnee, dir(p.rHip + p.rKnee), L.shin);
  return { hip, neck, sh, head, headR: L.r, lEl, lHand, rEl, rHand, lKnee, lFoot, rKnee, rFoot };
};

// ---------- hit-stop ----------
// Remap the real frame to "animation time": during a stop the characters freeze,
// while camera shake / flashes keep using the real frame.
export type Stop = { at: number; len: number };
export const hitStopTime = (frame: number, stops: Stop[]) => {
  let lost = 0;
  for (const s of stops) {
    if (frame >= s.at + s.len) lost += s.len;
    else if (frame >= s.at) return s.at - lost;
  }
  return frame - lost;
};

// ---------- deterministic noise + screen shake ----------
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise1 = (t: number, seed: number) => {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 101), hash(i + 1 + seed * 101), u) * 2 - 1;
};
export type Hit = { at: number; power: number }; // power 0..1 (0.3 light, 1 heavy)
/** Trauma-based shake (offset px + rotation deg). Trauma decays; shake = trauma². */
export const shake = (frame: number, hits: Hit[], maxPx = 22, maxRot = 1, decayFrames = 8) => {
  let trauma = 0;
  for (const h of hits) if (frame >= h.at) trauma = Math.max(trauma, h.power * (1 - (frame - h.at) / decayFrames));
  const s = Math.max(0, trauma) ** 2;
  return { x: maxPx * s * noise1(frame * 1.7, 1), y: maxPx * s * noise1(frame * 1.7, 2), rot: maxRot * s * noise1(frame * 1.7, 3) };
};

// ---------- particles ----------
export type Particle = { x: number; y: number; r: number; o: number; rot: number };
/** Seeded burst. kind: dust (puffs rise/fade), debris (gravity arcs), sparks (radial lines). */
export const burst = (kind: "dust" | "debris" | "sparks", origin: Pt, startFrame: number, frame: number, seed = 1, count = 10): Particle[] => {
  const t = frame - startFrame;
  const life = kind === "sparks" ? 6 : kind === "dust" ? 18 : 24;
  if (t < 0 || t > life) return [];
  const u = t / life;
  return Array.from({ length: count }, (_, i) => {
    const a = (kind === "debris" ? -Math.PI * (0.15 + 0.7 * hash(i + seed)) : hash(i + seed) * Math.PI * 2);
    const sp = (kind === "sparks" ? 90 : kind === "dust" ? 55 : 120) * (0.5 + hash(i * 3 + seed));
    const ease = 1 - (1 - u) ** 2;
    let x = origin[0] + Math.cos(a) * sp * ease;
    let y = origin[1] + Math.sin(a) * sp * ease;
    if (kind === "dust") y -= 25 * ease;
    if (kind === "debris") y += 420 * u * u; // gravity
    return { x, y, r: kind === "dust" ? 10 + 18 * ease : 6, o: 1 - u, rot: a * 57.3 + t * 25 };
  });
};

// ---------- smear ----------
/** Polygon filling the swept arc of a limb between two hand positions around a pivot (Becker's arc smear). */
export const smearPath = (pivot: Pt, from: Pt, to: Pt, width = 16) => {
  const a0 = Math.atan2(from[1] - pivot[1], from[0] - pivot[0]);
  let a1 = Math.atan2(to[1] - pivot[1], to[0] - pivot[0]);
  const d = ((((a1 - a0) * 180) / Math.PI + 540) % 360 - 180) * (Math.PI / 180);
  a1 = a0 + d;
  const r0 = Math.hypot(from[0] - pivot[0], from[1] - pivot[1]);
  const r1 = Math.hypot(to[0] - pivot[0], to[1] - pivot[1]);
  const n = 10, outer: string[] = [], inner: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + d * u, r = lerp(r0, r1, u), w = width * Math.sin(Math.PI * u) + 2;
    outer.push(`${pivot[0] + Math.cos(a) * (r + w)},${pivot[1] + Math.sin(a) * (r + w)}`);
    inner.unshift(`${pivot[0] + Math.cos(a) * (r - w)},${pivot[1] + Math.sin(a) * (r - w)}`);
  }
  return `M${outer.join(" L")} L${inner.join(" L")} Z`;
};

// ---------- timing templates (30 fps) ----------
/** Punch beat: returns keyframes + the contact frame. heavy=true adds a 2-level anticipation. */
export const punchKeys = (start: number, heavy = false): { keys: Key[]; contact: number; stop: Stop } => {
  const k: Key[] = [{ f: start, pose: POSES.guard }];
  let f = start;
  if (heavy) { f += 4; k.push({ f, pose: { ...POSES.load, dx: -8 }, ease: EASE.load }); }
  f += heavy ? 3 : 2; k.push({ f, pose: POSES.load, ease: EASE.load });       // anticipation
  f += 2; k.push({ f, pose: POSES.punch, ease: EASE.snap });                    // smear -> contact
  const contact = f;
  f += 3; k.push({ f, pose: { ...POSES.punch, dx: 36 }, ease: EASE.inOut });   // follow-through
  f += 4; k.push({ f, pose: { ...POSES.guard, dx: -4 }, ease: EASE.inOut });   // recover + overshoot
  f += 3; k.push({ f, pose: POSES.guard, ease: EASE.inOut });                   // settle
  return { keys: k, contact, stop: { at: contact, len: heavy ? 5 : 2 } };
};

/** Jump beat: crouch (anticipation) -> leap (stretch) -> land (squash) -> settle. */
export const jumpKeys = (start: number, height = 260, air = 16): { keys: Key[]; land: number } => {
  const k: Key[] = [{ f: start, pose: POSES.idle }];
  k.push({ f: start + 5, pose: POSES.crouch, ease: EASE.load });
  k.push({ f: start + 7, pose: { ...POSES.leap, dy: -height * 0.6 }, ease: EASE.snap });
  k.push({ f: start + 7 + air / 2, pose: { ...POSES.leap, dy: -height, squash: 1 }, ease: Easing.out(Easing.quad) });
  const land = start + 7 + air;
  k.push({ f: land, pose: { ...POSES.leap, dy: 0 }, ease: Easing.in(Easing.quad) });
  k.push({ f: land + 2, pose: { ...POSES.crouch, dy: 40 }, ease: EASE.snap });
  k.push({ f: land + 8, pose: POSES.idle, ease: EASE.overshoot });
  return { keys: k, land };
};

/** Becker in-between lookup (24fps tradition) mapped to 30 fps frame counts for a move. */
export const TIMING = { violent: 1, hit: 2, twitch: 3, dodge: 4, hurry: 6, notice: 8, look: 9, search: 11, appraise: 12, stretch: 14 } as const;
