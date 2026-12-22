// Synapse Explorer — 3D stickman rig: pose model + procedural action library.
// Angles in degrees. Character faces +Z, its LEFT side is +X. Units = metres (body ≈ 1.75 m).

export type Pose = {
  rootY: number;      // extra pelvis height offset (sit/crouch < 0, jump > 0)
  rootPitch: number;  // whole-body pitch (lying down = -90 back / +90 face down)
  rootRoll: number;
  lean: number; twist: number; side: number;          // spine
  headNod: number; headTurn: number; headTilt: number;
  lArmF: number; lArmOut: number; lElbow: number; lArmTwist: number;
  rArmF: number; rArmOut: number; rElbow: number; rArmTwist: number;
  lLegF: number; lLegOut: number; lKnee: number;
  rLegF: number; rLegOut: number; rKnee: number;
};

export const BASE: Pose = {
  rootY: 0, rootPitch: 0, rootRoll: 0, lean: 0, twist: 0, side: 0,
  headNod: 0, headTurn: 0, headTilt: 0,
  lArmF: 0, lArmOut: 9, lElbow: 12, lArmTwist: 0,
  rArmF: 0, rArmOut: 9, rElbow: 12, rArmTwist: 0,
  lLegF: 0, lLegOut: 3, lKnee: 2, rLegF: 0, rLegOut: 3, rKnee: 2,
};

export type Expr = "neutral" | "happy" | "sad" | "angry" | "surprised" | "scared" | "thinking" | "sleepy" | "smirk" | "love";

export const ACTIONS = [
  "idle", "talk", "walk", "run", "wave", "point", "think", "sad", "cry", "happy", "cheer", "dance", "shocked",
  "scared", "angry", "facepalm", "shrug", "sit", "sitTalk", "type", "phone", "hug", "handshake", "lookAround",
  "fall", "lie", "sleep", "kneel", "pray", "clap", "bow", "jump", "sneak", "push", "carry", "read", "eat", "laugh",
] as const;
export type Action = (typeof ACTIONS)[number];

const S = Math.sin, PI = Math.PI;
const n = (t: number, seed: number) => S(t * 1.3 + seed) * 0.6 + S(t * 2.7 + seed * 1.7) * 0.4; // smooth pseudo-noise

/** Pose of an action at local time t (s). seed varies idle motion between characters. */
export function actionPose(a: Action, t: number, seed = 0): Pose {
  const p: Pose = { ...BASE };
  const br = S(t * 2.1 + seed);             // breathing
  p.lean = 1.5 * br; p.headNod = 2 * n(t * 0.5, seed); p.headTurn = 6 * n(t * 0.3, seed + 3);
  p.lArmOut += 2 * br; p.rArmOut += 2 * br;
  switch (a) {
    case "idle": break;
    case "talk": {
      const g = n(t * 1.6, seed + 1), g2 = n(t * 1.2, seed + 5);
      p.rArmF = 32 + 18 * g; p.rElbow = 55 + 25 * g2; p.rArmOut = 18; p.rArmTwist = -20;
      p.lArmF = 18 + 12 * g2; p.lElbow = 40 + 20 * g; p.lArmOut = 14; p.lArmTwist = 20;
      p.headNod = 4 * S(t * 5.5 + seed); p.headTilt = 4 * n(t, seed); p.lean = 3; break;
    }
    case "walk": case "sneak": {
      const w = 2 * PI * (a === "sneak" ? 1.1 : 1.8) * t, amp = a === "sneak" ? 18 : 26;
      p.lLegF = amp * S(w); p.rLegF = -amp * S(w);
      p.lKnee = 8 + 38 * Math.max(0, S(w - 1.4)); p.rKnee = 8 + 38 * Math.max(0, S(w + PI - 1.4));
      p.lArmF = -20 * S(w); p.rArmF = 20 * S(w); p.lElbow = p.rElbow = 20;
      p.rootY = 0.025 * Math.abs(S(w)) - 0.02; p.twist = 5 * S(w); p.headNod = 2;
      if (a === "sneak") { p.rootY -= 0.12; p.lean = 22; p.lElbow = p.rElbow = 90; p.lArmF = p.rArmF = 35; p.headTurn = 20 * n(t * 0.6, seed); }
      break;
    }
    case "run": {
      const w = 2 * PI * 2.7 * t;
      p.lLegF = 45 * S(w); p.rLegF = -45 * S(w);
      p.lKnee = 20 + 70 * Math.max(0, S(w - 1.2)); p.rKnee = 20 + 70 * Math.max(0, S(w + PI - 1.2));
      p.lArmF = -40 * S(w); p.rArmF = 40 * S(w); p.lElbow = p.rElbow = 85;
      p.rootY = 0.06 * Math.abs(S(w)) - 0.03; p.lean = 14; p.twist = 8 * S(w); break;
    }
    case "wave": p.rArmOut = 150; p.rArmF = 10; p.rElbow = 25 + 30 * (0.5 + 0.5 * S(t * 9)); p.rArmTwist = 70; p.headTilt = 6; break;
    case "point": p.rArmF = 82; p.rArmOut = 12; p.rElbow = 2; p.lean = 4; p.headNod = -2; break;
    case "think": p.rArmF = 52; p.rElbow = 135; p.rArmOut = 8; p.lArmF = 25; p.lElbow = 95; p.lArmOut = 20;
      p.headTilt = 10; p.headNod = -6; p.headTurn = 15 + 5 * n(t, seed); break;
    case "sad": p.lean = 16; p.headNod = 26; p.lArmOut = p.rArmOut = 4; p.lElbow = p.rElbow = 6; p.rootY = -0.02; break;
    case "cry": p.lean = 18; p.headNod = 30; p.lArmF = p.rArmF = 70; p.lElbow = p.rElbow = 125; p.lArmOut = p.rArmOut = 14;
      p.rootY = -0.02 + 0.01 * S(t * 14); break;
    case "happy": p.rootY = 0.02 * Math.abs(S(t * 4)); p.headTilt = 8 * S(t * 2); p.lArmOut = p.rArmOut = 25; p.lElbow = p.rElbow = 30; break;
    case "cheer": case "jump": {
      const j = Math.abs(S(t * PI * 1.6));
      p.rootY = 0.28 * j; p.lKnee = p.rKnee = 40 * (1 - j); p.lLegF = p.rLegF = 10 * (1 - j);
      p.lArmOut = p.rArmOut = a === "cheer" ? 155 : 40; p.lElbow = p.rElbow = 15; p.headNod = -10; break;
    }
    case "dance": { const w = t * 2 * PI * 1.1;
      p.rootY = 0.04 * Math.abs(S(w * 2)); p.side = 10 * S(w); p.lArmOut = 90 + 40 * S(w); p.rArmOut = 90 - 40 * S(w);
      p.lElbow = p.rElbow = 70; p.lLegOut = 10 + 8 * S(w); p.rLegOut = 10 - 8 * S(w); p.lKnee = p.rKnee = 15 + 15 * Math.abs(S(w * 2)); p.headTilt = 12 * S(w); break; }
    case "shocked": p.lean = -10; p.headNod = -12; p.lArmOut = p.rArmOut = 55; p.lArmF = p.rArmF = 25; p.lElbow = p.rElbow = 95; p.rootY = 0.01; break;
    case "scared": p.rootY = -0.14; p.lKnee = p.rKnee = 45; p.lLegF = p.rLegF = 22; p.lean = 12; p.headNod = 10;
      p.lArmF = p.rArmF = 75; p.lElbow = p.rElbow = 120; p.lArmOut = p.rArmOut = 10; p.side = 1.5 * S(t * 30); break;
    case "angry": p.lean = 8; p.headNod = 8; p.lArmOut = p.rArmOut = 24; p.lElbow = p.rElbow = 100; p.lArmF = p.rArmF = 15;
      p.lLegOut = p.rLegOut = 9; p.side = 2 * S(t * 9); break;
    case "facepalm": p.rArmF = 70; p.rElbow = 140; p.rArmOut = 2; p.headNod = 22; p.lean = 8; break;
    case "shrug": { const k = 0.5 + 0.5 * S(t * 3);
      p.lArmOut = p.rArmOut = 30; p.lElbow = p.rElbow = 85; p.lArmF = p.rArmF = 10; p.lArmTwist = 60; p.rArmTwist = -60; p.headTilt = 12 * k; break; }
    case "sit": case "sitTalk": case "type": case "read": case "eat":
      p.rootY = -0.4; p.lLegF = p.rLegF = 88; p.lKnee = p.rKnee = 88; p.lLegOut = p.rLegOut = 6; p.lean = 4;
      p.lArmF = p.rArmF = 25; p.lElbow = p.rElbow = 50;
      if (a === "sitTalk") { const g = n(t * 1.6, seed + 1); p.rArmF = 40 + 15 * g; p.rElbow = 65 + 20 * g; p.headNod = 4 * S(t * 5.5); }
      if (a === "type") { p.lArmF = p.rArmF = 50; p.lElbow = 55 + 4 * S(t * 18); p.rElbow = 55 + 4 * S(t * 17 + 1); p.headNod = 14; p.lean = 10; }
      if (a === "read") { p.lArmF = p.rArmF = 55; p.lElbow = p.rElbow = 100; p.lArmOut = p.rArmOut = 18; p.headNod = 22; }
      if (a === "eat") { const k = Math.max(0, S(t * 2.4)); p.rArmF = 40 + 30 * k; p.rElbow = 80 + 60 * k; p.headNod = 8; }
      break;
    case "phone": p.rArmF = 35; p.rArmOut = 35; p.rElbow = 150; p.headTilt = -8; p.lArmOut = 12; p.headTurn = 10 * n(t, seed); break;
    case "hug": p.lArmF = p.rArmF = 78; p.lArmOut = p.rArmOut = 28; p.lElbow = p.rElbow = 70; p.lean = 6; p.headTilt = 10; break;
    case "handshake": p.rArmF = 48; p.rElbow = 25; p.rArmOut = 8; p.rArmF += 4 * S(t * 12); break;
    case "lookAround": p.headTurn = 55 * S(t * 1.4); p.headNod = -4; p.twist = 12 * S(t * 1.4); break;
    case "fall": case "lie": case "sleep": p.rootPitch = -88; p.rootY = -0.72; p.lArmOut = p.rArmOut = 35; p.lElbow = p.rElbow = 20;
      p.lKnee = 10; p.rKnee = 25; p.headNod = 0; p.headTurn = a === "sleep" ? 25 : 10 * S(t * 2); break;
    case "kneel": p.rootY = -0.42; p.lLegF = 90; p.lKnee = 90; p.rLegF = 0; p.rKnee = 95; p.lean = 6; break;
    case "pray": p.lArmF = p.rArmF = 55; p.lElbow = p.rElbow = 115; p.lArmOut = p.rArmOut = -12; p.headNod = 22; break;
    case "clap": { const k = 0.5 + 0.5 * S(t * 16); p.lArmF = p.rArmF = 60; p.lElbow = p.rElbow = 70; p.lArmOut = p.rArmOut = -8 + 22 * k; break; }
    case "bow": p.lean = 45 + 5 * S(t * 2); p.headNod = 15; break;
    case "push": p.lean = 25; p.lArmF = p.rArmF = 85; p.lElbow = p.rElbow = 25 + 10 * S(t * 3); p.lLegF = -25; p.rLegF = 20; p.rKnee = 25; break;
    case "carry": p.lArmF = p.rArmF = 60; p.lElbow = p.rElbow = 60; p.lArmOut = p.rArmOut = 14; p.lean = -6; break;
    case "laugh": p.lean = -8 + 6 * S(t * 12); p.headNod = -14; p.lArmF = p.rArmF = 30; p.lElbow = p.rElbow = 95; p.rootY = 0.01 * S(t * 12); break;
  }
  return p;
}

/** Expression an action implies unless the script overrides it. */
export const ACTION_EXPR: Partial<Record<Action, Expr>> = {
  sad: "sad", cry: "sad", happy: "happy", cheer: "happy", dance: "happy", shocked: "surprised", scared: "scared",
  angry: "angry", facepalm: "sad", think: "thinking", sleep: "sleepy", laugh: "happy", hug: "happy", wave: "happy",
  sneak: "smirk",
};

export const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const o = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => { o[key] = a[key] + (b[key] - a[key]) * k; });
  return o;
};
export const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
export const isLocomotion = (a: Action) => a === "walk" || a === "run" || a === "sneak";
