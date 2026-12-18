// Synapse Explorer — HD 3D stickman (cel-shaded capsules + ink outlines, expressive face).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Pose, Expr } from "./rig";

const D = Math.PI / 180;
const OL = 0.014;                 // outline thickness (m)
const INK = "#15131a";
export const HIP_H = 0.9, THIGH = 0.43, SHIN = 0.43, SPINE = 0.5, UARM = 0.29, FARM = 0.27, HEAD_R = 0.2;

let toonTex: THREE.DataTexture | null = null;
export const toonGradient = () => {
  if (!toonTex) {
    toonTex = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    toonTex.minFilter = toonTex.magFilter = THREE.NearestFilter; toonTex.needsUpdate = true;
  }
  return toonTex;
};
export const Toon: React.FC<{ color: string; emissive?: string; ei?: number }> = ({ color, emissive, ei }) =>
  <meshToonMaterial color={color} gradientMap={toonGradient()} emissive={emissive ?? "#000"} emissiveIntensity={ei ?? 0} />;
const InkMat = () => <meshBasicMaterial color={INK} side={THREE.BackSide} />;

/** Capsule hanging down from its group origin, with outline hull. */
const Limb: React.FC<{ len: number; r: number; color: string; up?: boolean }> = ({ len, r, color, up }) => {
  const y = up ? len / 2 : -len / 2;
  return (
    <>
      <mesh position-y={y}><capsuleGeometry args={[r, len, 4, 14]} /><Toon color={color} /></mesh>
      <mesh position-y={y}><capsuleGeometry args={[r + OL, len, 4, 14]} /><InkMat /></mesh>
    </>
  );
};
const Ball: React.FC<{ r: number; color: string; pos?: [number, number, number]; outline?: boolean; scale?: [number, number, number] }> = ({ r, color, pos, outline = true, scale }) => (
  <group position={pos} scale={scale}>
    <mesh><sphereGeometry args={[r, 24, 18]} /><Toon color={color} /></mesh>
    {outline && <mesh><sphereGeometry args={[r + OL, 24, 18]} /><InkMat /></mesh>}
  </group>
);
const Flat: React.FC<{ color: string; pos: [number, number, number]; scale: [number, number, number]; rot?: [number, number, number] }> = ({ color, pos, scale, rot }) => (
  <mesh position={pos} scale={scale} rotation={rot}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color={color} /></mesh>
);

// ---------- face ----------
const surf = (x: number, y: number) => Math.sqrt(Math.max(0, HEAD_R * HEAD_R - x * x - y * y)) - 0.004;
const Face: React.FC<{ expr: Expr; talk: number; blink: number }> = ({ expr, talk, blink }) => {
  const ex = 0.072, ey = 0.035;
  const big = expr === "surprised" || expr === "scared" ? 1.3 : 1;
  let eyeY = (expr === "happy" || expr === "love" ? 0.42 : expr === "sleepy" ? 0.14 : expr === "angry" ? 0.75 : 1) * big;
  eyeY *= 1 - 0.9 * blink;
  const eyeCol = expr === "love" ? "#ff3d7f" : INK;
  // brows: [height offset, inner angle]
  const brow: Record<Expr, [number, number]> = {
    neutral: [0, 0], happy: [0.01, -8], sad: [0.0, 22], angry: [-0.015, -28], surprised: [0.03, 8], scared: [0.025, 20],
    thinking: [0.012, 14], sleepy: [-0.01, 0], smirk: [0.005, -10], love: [0.01, 6],
  };
  const [bh, ba] = brow[expr];
  const mouthY = -0.075;
  const open = Math.max(talk, expr === "surprised" ? 0.8 : expr === "scared" ? 0.5 : 0);
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          <Flat color={eyeCol} pos={[s * ex, ey, surf(s * ex, ey)]} scale={[0.03 * big, 0.046 * eyeY + 0.002, 0.012]} />
          {eyeY > 0.5 && <Flat color="#fff" pos={[s * ex + 0.008, ey + 0.014 * eyeY, surf(s * ex, ey) + 0.009]} scale={[0.007, 0.008, 0.004]} />}
          {(expr !== "neutral" || true) && (
            <mesh position={[s * ex, ey + 0.075 + bh, surf(s * ex, ey + 0.075) + 0.004]} rotation={[0, 0, s * -ba * D]}>
              <capsuleGeometry args={[0.009, 0.05, 2, 8]} /><meshBasicMaterial color={INK} />
            </mesh>
          )}
        </group>
      ))}
      {open > 0.08 ? (
        <Flat color="#5a1a24" pos={[0, mouthY, surf(0, mouthY)]} scale={[0.045, 0.012 + 0.04 * open, 0.012]} />
      ) : expr === "sad" || expr === "scared" || expr === "angry" ? (
        <mesh position={[0, mouthY - 0.035, surf(0, mouthY) - 0.012]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.045, 0.009, 6, 18, Math.PI]} /><meshBasicMaterial color={INK} />
        </mesh>
      ) : expr === "neutral" || expr === "thinking" || expr === "sleepy" ? (
        <mesh position={[expr === "thinking" ? 0.02 : 0, mouthY, surf(0, mouthY) + 0.002]} rotation={[0, 0, Math.PI / 2 + (expr === "thinking" ? 0.25 : 0)]}>
          <capsuleGeometry args={[0.008, 0.05, 2, 8]} /><meshBasicMaterial color={INK} />
        </mesh>
      ) : (
        <mesh position={[expr === "smirk" ? 0.015 : 0, mouthY + 0.03, surf(0, mouthY) - 0.012]} rotation={[0, 0, Math.PI + (expr === "smirk" ? 0.3 : 0)]}>
          <torusGeometry args={[0.05, 0.009, 6, 18, Math.PI]} /><meshBasicMaterial color={INK} />
        </mesh>
      )}
    </group>
  );
};

// ---------- accessories ----------
const Accessory: React.FC<{ kind?: string; color: string; accent: string }> = ({ kind, color, accent }) => {
  if (!kind) return null;
  switch (kind) {
    case "cap": return (<group position-y={HEAD_R * 0.55}>
      <mesh scale={[1, 0.6, 1]}><sphereGeometry args={[HEAD_R * 1.04, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><Toon color={accent} /></mesh>
      <mesh position={[0, 0.0, HEAD_R * 0.95]} rotation-x={0.12}><boxGeometry args={[0.26, 0.02, 0.16]} /><Toon color={accent} /></mesh></group>);
    case "bun": return <Ball r={0.085} color={accent} pos={[0, HEAD_R * 0.85, -HEAD_R * 0.55]} />;
    case "pigtails": return (<>{[1, -1].map((s) => <Ball key={s} r={0.07} color={accent} pos={[s * HEAD_R * 1.05, HEAD_R * 0.3, -0.03]} />)}</>);
    case "spiky": return (<>{[-1, 0, 1].map((s) => (
      <mesh key={s} position={[s * 0.08, HEAD_R * 0.95, -0.02]} rotation={[-0.3, 0, -s * 0.4]}><coneGeometry args={[0.05, 0.16, 10]} /><Toon color={accent} /></mesh>))}</>);
    case "glasses": return (<group position={[0, 0.035, HEAD_R + 0.008]}>
      {[1, -1].map((s) => <mesh key={s} position-x={s * 0.07}><torusGeometry args={[0.045, 0.008, 6, 20]} /><meshBasicMaterial color={INK} /></mesh>)}
      <mesh><boxGeometry args={[0.05, 0.008, 0.008]} /><meshBasicMaterial color={INK} /></mesh></group>);
    case "mustache": return (<group position={[0, -0.035, surf(0, -0.035) + 0.01]}>
      {[1, -1].map((s) => <mesh key={s} position-x={s * 0.035} rotation-z={s * -0.35 + Math.PI / 2}><capsuleGeometry args={[0.016, 0.05, 3, 8]} /><Toon color={accent} /></mesh>)}</group>);
    case "hat": return (<group position-y={HEAD_R * 0.8}>
      <mesh><cylinderGeometry args={[0.3, 0.3, 0.02, 24]} /><Toon color={accent} /></mesh>
      <mesh position-y={0.1}><cylinderGeometry args={[0.15, 0.16, 0.2, 24]} /><Toon color={accent} /></mesh></group>);
    case "bow": return (<group position={[HEAD_R * 0.7, HEAD_R * 0.7, 0]} rotation-z={-0.5}>
      {[1, -1].map((s) => <mesh key={s} position-x={s * 0.045} rotation-z={s * Math.PI / 2}><coneGeometry args={[0.04, 0.08, 10]} /><Toon color={accent} /></mesh>)}</group>);
    case "headband": return <mesh position-y={HEAD_R * 0.45} rotation-x={Math.PI / 2}><torusGeometry args={[HEAD_R * 0.9, 0.02, 8, 28]} /><Toon color={accent} /></mesh>;
    case "headphones": return (<group>
      <mesh rotation-z={0}><torusGeometry args={[HEAD_R * 1.08, 0.018, 8, 28, Math.PI]} /><Toon color={accent} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position-x={s * HEAD_R} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.06, 0.06, 0.05, 16]} /><Toon color={accent} /></mesh>)}</group>);
    default: return null;
  }
};
const TorsoAcc: React.FC<{ kind?: string; accent: string }> = ({ kind, accent }) => {
  if (kind === "tie") return <mesh position={[0, SPINE * 0.68, 0.065]} rotation-z={Math.PI}><coneGeometry args={[0.035, 0.22, 4]} /><Toon color={accent} /></mesh>;
  if (kind === "scarf") return <mesh position-y={SPINE * 0.98} rotation-x={Math.PI / 2}><torusGeometry args={[0.07, 0.03, 8, 20]} /><Toon color={accent} /></mesh>;
  if (kind === "cape") return <mesh position={[0, SPINE * 0.5, -0.08]} rotation-x={0.12}><boxGeometry args={[0.34, SPINE * 1.0, 0.015]} /><Toon color={accent} /></mesh>;
  if (kind === "skirt") return <mesh position-y={0.02}><coneGeometry args={[0.2, 0.26, 18, 1, true]} /><Toon color={accent} /></mesh>;
  return null;
};
const HandProp: React.FC<{ kind?: string }> = ({ kind }) => {
  if (!kind) return null;
  if (kind === "phone") return <mesh position={[0, -0.04, 0.03]}><boxGeometry args={[0.05, 0.1, 0.012]} /><Toon color="#222" emissive="#4cc3ff" ei={0.3} /></mesh>;
  if (kind === "book") return <mesh position={[0, -0.04, 0.06]} rotation-x={-0.6}><boxGeometry args={[0.18, 0.24, 0.03]} /><Toon color="#c0392b" /></mesh>;
  if (kind === "cup") return <mesh position={[0, -0.02, 0.03]}><cylinderGeometry args={[0.035, 0.03, 0.09, 14]} /><Toon color="#f4f1ea" /></mesh>;
  if (kind === "bag") return <mesh position={[0, -0.16, 0]}><boxGeometry args={[0.2, 0.22, 0.08]} /><Toon color="#8e5a2b" /></mesh>;
  if (kind === "letter") return <mesh position={[0, -0.03, 0.04]} rotation-x={-0.3}><boxGeometry args={[0.15, 0.1, 0.005]} /><Toon color="#fffaf0" /></mesh>;
  if (kind === "flower") return (<group position={[0, 0.02, 0.03]}><mesh position-y={0.08}><cylinderGeometry args={[0.006, 0.006, 0.18]} /><Toon color="#2e8b57" /></mesh><Ball r={0.035} color="#ff5c8a" pos={[0, 0.18, 0]} /></group>);
  if (kind === "box") return <mesh position={[0, -0.05, 0.12]}><boxGeometry args={[0.3, 0.22, 0.22]} /><Toon color="#c89f6a" /></mesh>;
  return null;
};

export type StickmanProps = {
  pose: Pose; color: string; accent: string; expr: Expr; talk: number; blink: number;
  head?: string; torso?: string; hold?: string; position: [number, number, number]; facing: number; scale?: number; shadow?: boolean;
};

export const Stickman: React.FC<StickmanProps> = ({ pose: p, color, accent, expr, talk, blink, head, torso, hold, position, facing, scale = 1, shadow = true }) => {
  const skin = "#f6efe4";
  const legs = useMemo(() => [1, -1], []);
  const lift = p.rootY;
  return (
    <group position={position} rotation-y={facing * D} scale={scale}>
      {shadow && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.004} scale={p.rootPitch < -45 ? [1.1, 2.6, 1] : [1, 1, 1]}>
          <circleGeometry args={[0.32 * Math.max(0.5, 1 - lift), 28]} />
          <meshBasicMaterial color="#000" transparent opacity={0.22 * Math.max(0.35, 1 - lift * 2)} depthWrite={false} />
        </mesh>
      )}
      <group position-y={HIP_H + lift} rotation={[p.rootPitch * D, 0, p.rootRoll * D]}>
        <Ball r={0.07} color={color} />
        <TorsoAcc kind={torso === "skirt" ? "skirt" : undefined} accent={accent} />
        {legs.map((s) => {
          const f = s === 1 ? p.lLegF : p.rLegF, o = s === 1 ? p.lLegOut : p.rLegOut, k = s === 1 ? p.lKnee : p.rKnee;
          return (
            <group key={s} position-x={s * 0.085} rotation={[-f * D, 0, s * o * D]}>
              <Limb len={THIGH} r={0.048} color={color} />
              <group position-y={-THIGH} rotation-x={k * D}>
                <Limb len={SHIN} r={0.045} color={color} />
                <group position={[0, -SHIN + 0.005, 0]} rotation-x={(f - k) * D}>
                  <mesh position-z={0.05} rotation-x={Math.PI / 2}><capsuleGeometry args={[0.045, 0.08, 4, 10]} /><Toon color={accent} /></mesh>
                  <mesh position-z={0.05} rotation-x={Math.PI / 2}><capsuleGeometry args={[0.045 + OL, 0.08, 4, 10]} /><InkMat /></mesh>
                </group>
              </group>
            </group>
          );
        })}
        <group rotation={[p.lean * D, p.twist * D, p.side * D]}>
          <Limb len={SPINE} r={0.062} color={color} up />
          <TorsoAcc kind={torso !== "skirt" ? torso : undefined} accent={accent} />
          {[1, -1].map((s) => {
            const f = s === 1 ? p.lArmF : p.rArmF, o = s === 1 ? p.lArmOut : p.rArmOut, e = s === 1 ? p.lElbow : p.rElbow, tw = s === 1 ? p.lArmTwist : p.rArmTwist;
            return (
              <group key={s} position={[s * 0.15, SPINE - 0.03, 0]} rotation={[-f * D, s * tw * D * 0.5, s * o * D]}>
                <Limb len={UARM} r={0.04} color={color} />
                <group position-y={-UARM} rotation-x={-e * D}>
                  <Limb len={FARM} r={0.037} color={color} />
                  <group position-y={-FARM - 0.03}>
                    <Ball r={0.048} color={skin} />
                    {s === -1 && <HandProp kind={hold} />}
                  </group>
                </group>
              </group>
            );
          })}
          <group position-y={SPINE + 0.06} rotation={[p.headNod * D, p.headTurn * D, p.headTilt * D]}>
            <group position-y={HEAD_R + 0.02}>
              <Ball r={HEAD_R} color={skin} />
              <Face expr={expr} talk={talk} blink={blink} />
              <Accessory kind={head} color={color} accent={accent} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
