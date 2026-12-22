// Sri Alakananda Townships (Vizag) — spec/pitch demo (1080x1920, 30 fps): 3D stickman hook + motion graphics + 3D plotted layout.
// Facts used only from their own reel Da4aIFPSu_U + caption: Vizag investment hotspot, Bhogapuram International Airport,
// IT expansion, rapid infrastructure growth, premium plots, "Bhadradri — 45th project", phone, "book your site visit".
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame,
} from "remotion";
import { Stickman, Toon } from "../synapse/Stickman";
import { Action, Expr, actionPose, lerpPose, smooth } from "../synapse/rig";
import { SetView } from "../synapse/sets";
import { SFX } from "../editkit/sfx";
import { SAT_SCN as SCN, SAT_VO_AT, SAT_B_HITS as BH } from "./satTiming";

export const SAT_FPS = 30;
export const SAT_TOTAL = SCN.END;
const W = 1080, H = 1920;
const NAVY = "#0b2545", NAVY2 = "#164a78", SAFF = "#f39c2e", CREAM = "#f6f1e7", INK = "#07131f";

const VO = [
  { f: SAT_VO_AT[0], src: "srialak/vo0.mp3", en: "Ten years from now… will you wish you'd bought land in Vizag today?" },
  { f: SAT_VO_AT[1], src: "srialak/vo1.mp3", en: "An international airport at Bhogapuram. IT expansion. Rapid infrastructure growth." },
  { f: SAT_VO_AT[2], src: "srialak/vo2.mp3", en: "Vizag is becoming India's next investment hotspot." },
  { f: SAT_VO_AT[3], src: "srialak/vo3.mp3", en: "Sri Alakananda Townships brings you premium plots. Bhadradri, our 45th project." },
  { f: SAT_VO_AT[4], src: "srialak/vo4.mp3", en: "Don't just scroll past. Come and see the land yourself." },
  { f: SAT_VO_AT[5], src: "srialak/vo5.mp3", en: "Sri Alakananda Townships. Call now, and book your site visit." },
];

// plane pass in the hook (scene A frames)
const PLANE_A = 20, PLANE_B = 104;
const SFXQ: { f: number; s: string; v: number }[] = [
  { f: 2, s: SFX.uiPop, v: 0.4 }, { f: 10, s: SFX.uiPop, v: 0.4 },
  { f: PLANE_A + 22, s: SFX.woosh, v: 0.65 }, { f: PLANE_A + 40, s: SFX.woosh, v: 0.45 },
  { f: SCN.B - 90, s: SFX.riser, v: 0.35 },
  { f: SCN.B - 6, s: SFX.woosh, v: 0.6 },
  { f: SCN.B + BH[0], s: SFX.snap, v: 0.5 }, { f: SCN.B + BH[1], s: SFX.snap, v: 0.5 }, { f: SCN.B + BH[2], s: SFX.snap, v: 0.5 }, { f: SCN.B + BH[3], s: SFX.uiRiser, v: 0.3 },
  { f: SCN.C - 90, s: SFX.riser, v: 0.3 },
  { f: SCN.C - 6, s: SFX.woosh, v: 0.5 },
  { f: SCN.C + 26, s: SFX.uiPop, v: 0.45 }, { f: SCN.C + 46, s: SFX.uiPop, v: 0.45 }, { f: SCN.C + 66, s: SFX.uiPop, v: 0.45 },
  { f: SCN.D - 6, s: SFX.woosh, v: 0.55 },
  { f: SCN.D + 60, s: SFX.uiPop, v: 0.45 }, { f: SCN.D + 85, s: SFX.uiPop, v: 0.45 }, { f: SCN.D + 110, s: SFX.uiPop, v: 0.45 },
  { f: SCN.D + 118, s: SFX.uiRiser, v: 0.35 },
  { f: SCN.E - 6, s: SFX.woosh, v: 0.5 },
  { f: SCN.E + 62, s: SFX.snap, v: 0.4 },
  { f: SCN.F - 90, s: SFX.riser, v: 0.4 },
  { f: SCN.F - 4, s: SFX.woosh, v: 0.65 },
  { f: SCN.F + 60, s: SFX.typing, v: 0.35 },
];

// ---------- helpers ----------
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const io = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], { ...clamp, easing: ease });
const FONT = "SATInter, Inter, sans-serif";

const CamRig: React.FC<{ pos: [number, number, number]; look: [number, number, number]; fov: number }> = ({ pos, look, fov }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(...look);
  return null;
};
const Canvas3D: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={W} height={H} linear={false} gl={{ antialias: true, preserveDrawingBuffer: true }}>{children}</ThreeCanvas>
);

/** Kinetic headline: words rise from a mask with stagger (one line, nowrap per word). */
const Kinetic: React.FC<{ words: string[]; at: number; size: number; color?: string; accent?: number[]; top: number; out?: number; gold?: string; shadow?: boolean }> = ({ words, at, size, color = "#fff", accent = [], top, out, gold = SAFF, shadow = true }) => {
  const f = useCurrentFrame();
  const o = out ? io(f, out, out + 8, 1, 0) : 1;
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.28}px`, opacity: o }}>
      {words.map((w, i) => {
        const s = at + i * 5;
        const y = io(f, s, s + 14, 110, 0);
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: size * 0.12 }}>
            <div style={{ transform: `translateY(${y}%)`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -1,
              color: accent.includes(i) ? gold : color, textShadow: shadow ? "0 6px 24px rgba(0,0,0,.5)" : "none", whiteSpace: "nowrap" }}>{w}</div>
          </div>
        );
      })}
    </div>
  );
};

const Subtitle: React.FC = () => {
  const f = useCurrentFrame();
  const cur = [...VO].reverse().find((v) => f >= v.f);
  if (!cur) return null;
  const i = VO.indexOf(cur);
  const next = VO[i + 1]?.f ?? SAT_TOTAL;
  const o = Math.min(io(f, cur.f, cur.f + 6, 0, 1), io(f, next - 8, next - 2, 1, 0));
  return (
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 240, textAlign: "center", opacity: o }}>
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42, lineHeight: 1.4, color: "#fff", background: "rgba(7,19,31,.66)", padding: "8px 22px", borderRadius: 16,
        boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{cur.en}</span>
    </div>
  );
};

const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const leak = Math.max(0, Math.sin((f / SAT_TOTAL) * Math.PI * 5)) * 0.16;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)" }} />
      <AbsoluteFill style={{ background: `linear-gradient(${120 + f * 0.3}deg, rgba(255,180,90,${leak}) 0%, rgba(255,180,90,0) 45%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ opacity: 0.07, backgroundImage: `radial-gradient(#fff 1px, transparent 1px)`, backgroundSize: "3px 3px", backgroundPosition: `${(f * 7) % 3}px ${(f * 5) % 3}px` }} />
    </>
  );
};

const Wipe: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at - 8 || f > at + 8) return null;
  const x = interpolate(f, [at - 8, at, at + 8], [-110, 0, 110], clamp);
  return <AbsoluteFill style={{ background: SAFF, transform: `translateX(${x}%) skewX(-12deg)`, opacity: 0.95 }} />;
};

// ---------- 3D pieces ----------
const Plane3D: React.FC<{ p: [number, number, number]; bank: number }> = ({ p, bank }) => (
  <group position={p} rotation={[bank - 0.35, -0.25, 0.06]} scale={1.15}>
    <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.3, 0.24, 3.2, 20]} /><Toon color="#f4f6fa" /></mesh>
    <mesh position-x={1.75} rotation-z={-Math.PI / 2}><coneGeometry args={[0.3, 0.5, 20]} /><Toon color="#f4f6fa" /></mesh>
    <mesh position={[0.1, -0.05, 0]}><boxGeometry args={[0.8, 0.06, 4.2]} /><Toon color="#dfe5ee" /></mesh>
    <mesh position={[-1.35, 0.45, 0]}><boxGeometry args={[0.55, 0.8, 0.06]} /><Toon color={SAFF} /></mesh>
    <mesh position={[-1.4, 0.05, 0]}><boxGeometry args={[0.4, 0.05, 1.4]} /><Toon color="#dfe5ee" /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[0.25, -0.28, s * 0.95]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.13, 0.13, 0.55, 14]} /><Toon color="#9aa6b8" /></mesh>)}
    {Array.from({ length: 6 }).map((_, i) => <mesh key={i} position={[0.9 - i * 0.38, 0.08, 0.301]}><circleGeometry args={[0.07, 12]} /><meshBasicMaterial color={NAVY2} /></mesh>)}
  </group>
);

const Tower: React.FC<{ x: number; z: number; w: number; d: number; h: number; grow: number; color: string }> = ({ x, z, w, d, h, grow, color }) => {
  const hh = Math.max(0.01, h * grow);
  const floors = Math.floor(h / 0.55);
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={hh / 2}><boxGeometry args={[w, hh, d]} /><Toon color={color} /></mesh>
      {Array.from({ length: floors }).map((_, i) => {
        const y = 0.35 + i * 0.55;
        if (y > hh - 0.2) return null;
        return <mesh key={i} position={[0, y, d / 2 + 0.006]}><planeGeometry args={[w * 0.8, 0.16]} /><meshBasicMaterial color="#ffd27d" transparent opacity={0.6} /></mesh>;
      })}
    </group>
  );
};

const Pin: React.FC<{ p: [number, number, number]; drop: number; f: number }> = ({ p, drop, f }) => {
  const k = spring({ frame: f - drop, fps: SAT_FPS, config: { damping: 9, stiffness: 120 } });
  if (f < drop) return null;
  const y = p[1] + 3 * (1 - k) + 0.12 * Math.sin((f - drop) / 9);
  return (
    <group position={[p[0], y, p[2]]} scale={1.5 + 0.2 * k}>
      <mesh position-y={0.55} rotation-x={Math.PI}><coneGeometry args={[0.28, 0.7, 20]} /><Toon color={SAFF} emissive={SAFF} ei={0.5} /></mesh>
      <mesh position-y={1.0}><sphereGeometry args={[0.34, 24, 18]} /><Toon color={SAFF} emissive={SAFF} ei={0.5} /></mesh>
      <mesh position={[0, 1.0, 0.3]}><sphereGeometry args={[0.13, 16, 12]} /><meshBasicMaterial color="#fff" /></mesh>
      <pointLight position={[0, 1.2, 0.6]} intensity={4} distance={4} color="#ffd98a" />
    </group>
  );
};

const GrowthArrow: React.FC<{ prog: number }> = ({ prog }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7, 1.0, 2.5), new THREE.Vector3(-3.5, 2.0, 1.5), new THREE.Vector3(-0.5, 2.0, 0.5),
    new THREE.Vector3(2.5, 4.0, -0.5), new THREE.Vector3(6.5, 7.0, -1.5),
  ]), []);
  const p = Math.max(0.02, Math.min(1, prog));
  const geo = useMemo(() => {
    const pts = curve.getPoints(80).slice(0, Math.max(2, Math.floor(80 * p)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.11, 10, false);
  }, [curve, p]);
  const tip = curve.getPoint(p), tan = curve.getTangent(p);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan.normalize());
  return (
    <group>
      <mesh geometry={geo}><meshBasicMaterial color={SAFF} /></mesh>
      <mesh position={tip} quaternion={q}><coneGeometry args={[0.32, 0.7, 20]} /><meshBasicMaterial color={SAFF} /></mesh>
    </group>
  );
};

const Tree: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position-y={0.25}><cylinderGeometry args={[0.05, 0.07, 0.5, 8]} /><Toon color="#6b4a2b" /></mesh>
    <mesh position-y={0.8}><coneGeometry args={[0.32, 0.9, 10]} /><Toon color="#2f7d4a" /></mesh>
  </group>
);

const BUYER = { color: "#2b3442", accent: "#e07a3f" };
const AGENT = { color: NAVY2, accent: SAFF, head: "glasses", torso: "tie" };

// ---------- scenes ----------
/** HOOK: man scrolling his phone on an empty plot at sunset — a plane roars overhead, he looks up. */
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / SAT_FPS;
  const look = PLANE_A + 30;
  const act: Action = f < look ? "phone" : f < look + 34 ? "shocked" : "point";
  const prev: Action = f < look ? "phone" : f < look + 34 ? "phone" : "shocked";
  const blend = smooth((f < look ? 10 : f < look + 34 ? f - look : f - look - 34) / 6);
  const pose = lerpPose(actionPose(prev, t, 2), actionPose(act, t, 2), blend);
  const expr: Expr = f < look ? "neutral" : f < look + 34 ? "surprised" : "happy";
  const pk = interpolate(f, [PLANE_A, PLANE_B], [0, 1], clamp);
  const planeP: [number, number, number] = [-5.5 + 11 * pk, 3.6 + 0.5 * pk, -6];
  const shake = f > PLANE_A + 10 && f < PLANE_A + 30 ? Math.sin(f * 2.3) * 0.03 : 0;
  const towers = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: -12 + i * 1.8 + (random(`ax${i}`) - 0.5), z: -14 - random(`az${i}`) * 4, h: 2 + random(`ah${i}`) * 6, at: 70 + i * 4 })), []);
  return (
    <AbsoluteFill>
      <Canvas3D>
        <CamRig pos={[0.3 + shake, 1.35 + shake, io(f, 0, SCN.B, 6.6, 5.6)]} look={[0, 1.55 + io(f, look - 6, look + 12, 0, 0.5), -1]} fov={44} />
        <SetView set="park" tod="sunset" />
        {towers.map((tw, i) => <Tower key={i} x={tw.x} z={tw.z} w={1.3} d={1.3} h={tw.h} grow={f < tw.at ? 0 : spring({ frame: f - tw.at, fps: SAT_FPS, config: { damping: 12 } })} color={["#4a3f6b", "#584a7a", "#3e3560"][i % 3]} />)}
        {f >= PLANE_A && f <= PLANE_B && <Plane3D p={planeP} bank={-0.08} />}
        {f >= PLANE_A && f <= PLANE_B + 30 && (
          <mesh position={[(planeP[0] - 1.8 - 9) / 2, planeP[1] - 0.25, -6]} rotation-z={Math.atan2(0.5, 11)}>
            <boxGeometry args={[Math.max(0.01, planeP[0] - 1.8 + 9), 0.08, 0.08]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.7 * io(f, PLANE_B, PLANE_B + 30, 1, 0)} />
          </mesh>
        )}
        <Stickman pose={pose} color={BUYER.color} accent={BUYER.accent} expr={expr} talk={0} blink={f % 75 < 3 ? 1 : 0} hold="phone" position={[0, 0, 0.6]} facing={f < look ? 0 : 20} />
      </Canvas3D>
      <Kinetic words={["STILL"]} at={0} size={150} top={190} out={look - 4} />
      <Kinetic words={["SCROLLING?"]} at={6} size={150} top={350} out={look - 4} accent={[0]} />
      <Kinetic words={["10", "YEARS", "FROM", "NOW,"]} at={look + 18} size={84} top={180} color={CREAM} />
      <Kinetic words={["WILL", "YOU", "WISH"]} at={look + 34} size={104} top={290} />
      <Kinetic words={["YOU'D", "BOUGHT"]} at={look + 42} size={104} top={410} />
      <Kinetic words={["IN", "VIZAG?"]} at={look + 50} size={128} top={530} accent={[1]} />
    </AbsoluteFill>
  );
};

const PlaneIcon: React.FC<{ c: string; size?: number }> = ({ c, size = 130 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill={c}><path d="M92 46c3 0 5 2 5 4s-2 4-5 4H62L40 88h-9l12-34H22l-8 10H6l6-14-6-14h8l8 10h21L31 12h9l22 34z" /></svg>
);
const Icon: React.FC<{ kind: "plane" | "it" | "road"; c: string }> = ({ kind, c }) => kind === "plane" ? <PlaneIcon c={c} /> : (
  <svg width={130} height={130} viewBox="0 0 100 100" fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
    {kind === "it" && (<><rect x="26" y="26" width="48" height="48" rx="6" /><rect x="40" y="40" width="20" height="20" /><path d="M38 14v12M50 14v12M62 14v12M38 74v12M50 74v12M62 74v12M14 38h12M14 50h12M14 62h12M74 38h12M74 50h12M74 62h12" /></>)}
    {kind === "road" && (<><path d="M30 90L44 10M70 90L56 10" /><path d="M50 82v-10M50 60v-10M50 38v-8M50 20v-6" /></>)}
  </svg>
);

/** Motion-graphics slam: AIRPORT. IT. INFRA. → VIZAG IS TAKING OFF. */
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const z = io(f, 0, 200, 1.0, 1.07);
  const words: { w: string; at: number; top: number; c: string }[] = [
    { w: "AIRPORT.", at: BH[0], top: 520, c: "#fff" },
    { w: "IT.", at: BH[1], top: 720, c: SAFF },
    { w: "INFRA.", at: BH[2], top: 920, c: "#fff" },
  ];
  const fin = spring({ frame: f - BH[3], fps: SAT_FPS, config: { damping: 12, stiffness: 170 } });
  const px = io(f, 0, 120, -200, 1300);
  const py = io(f, 0, 120, 1500, 250);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${NAVY2} 0%, ${NAVY} 60%, ${INK} 100%)` }}>
      <AbsoluteFill style={{ opacity: 0.12, backgroundImage: `repeating-linear-gradient(135deg, ${SAFF} 0 2px, transparent 2px 60px)`, backgroundPosition: `${f * 2}px 0` }} />
      {/* flight path */}
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.55 }}>
        <path d={`M -200 1500 L ${px} ${py}`} stroke={SAFF} strokeWidth={6} strokeDasharray="18 18" fill="none" />
      </svg>
      <div style={{ position: "absolute", left: px - 70, top: py - 70, transform: "rotate(-48deg)", opacity: f < 125 ? 1 : 0 }}><PlaneIcon c="#fff" size={140} /></div>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 12, color: SAFF, opacity: io(f, 4, 16, 0, 1) }}>VIZAG · BHOGAPURAM</div>
        <Kinetic words={["INTERNATIONAL"]} at={14} size={96} top={720} out={BH[0] - 6} color={CREAM} />
        {words.map((w, i) => {
          const k = spring({ frame: f - w.at, fps: SAT_FPS, config: { damping: 11, stiffness: 220 } });
          return f < w.at ? null : (
            <div key={i} style={{ position: "absolute", top: w.top, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 190, letterSpacing: -4,
              color: w.c, transform: `scale(${2.2 - 1.2 * k})`, opacity: Math.min(1, k * 1.5), textShadow: "0 10px 30px rgba(0,0,0,.4)" }}>{w.w}</div>
          );
        })}
        <div style={{ position: "absolute", top: 1200, left: 0, right: 0, textAlign: "center", opacity: fin, transform: `translateY(${(1 - fin) * 60}px)`, fontFamily: FONT, fontWeight: 800, fontSize: 76, color: CREAM, letterSpacing: 3 }}>
          VIZAG IS <span style={{ color: SAFF }}>TAKING OFF.</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const cards: { k: "plane" | "it" | "road"; t: string; s: string }[] = [
    { k: "plane", t: "BHOGAPURAM", s: "International Airport" },
    { k: "it", t: "IT EXPANSION", s: "Tech is moving in" },
    { k: "road", t: "INFRASTRUCTURE", s: "Rapid growth all around" },
  ];
  const sel = Math.floor(Math.max(0, f - 100) / 22) % 3;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${CREAM} 0%, #e9e0cc 100%)` }}>
      <AbsoluteFill style={{ opacity: 0.35, backgroundImage: `radial-gradient(${NAVY}22 2px, transparent 2px)`, backgroundSize: "44px 44px", backgroundPosition: `0 ${f}px` }} />
      <Kinetic words={["INDIA'S", "NEXT"]} at={4} size={112} top={190} color={NAVY} shadow={false} />
      <Kinetic words={["HOTSPOT."]} at={14} size={150} top={325} color={NAVY} accent={[0]} gold="#c86f0a" shadow={false} />
      {cards.map((c, i) => {
        const at = 24 + i * 20;
        const k = spring({ frame: f - at, fps: SAT_FPS, config: { damping: 13, stiffness: 150 } });
        const on = f > 100 && sel === i;
        return (
          <div key={i} style={{ position: "absolute", left: 100, right: 100, top: 590 + i * 290, height: 240, borderRadius: 36,
            background: on ? NAVY : "#fff", boxShadow: on ? `0 0 0 6px ${SAFF}, 0 30px 60px rgba(11,37,69,.35)` : "0 20px 50px rgba(0,0,0,.12)",
            transform: `translateX(${(1 - k) * (i % 2 ? 900 : -900)}px) scale(${on ? 1.04 : 1})`, display: "flex", alignItems: "center", padding: "0 46px", gap: 38 }}>
            <div style={{ width: 160, height: 160, flexShrink: 0, borderRadius: 80, background: on ? "#ffffff18" : `${NAVY}12`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon kind={c.k} c={on ? SAFF : NAVY} />
            </div>
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: on ? "#fff" : NAVY, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{c.t}</div>
              <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 36, color: on ? SAFF : "#5b6675", marginTop: 6 }}>{c.s}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 3D plotted layout: roads, plots, avenue trees, city on the horizon; three plots get pinned + growth arrow. */
const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const plots = useMemo(() => {
    const out: { x: number; z: number; i: number; gx: number; gz: number }[] = [];
    let i = 0;
    for (let gx = -4; gx <= 4; gx++) for (let gz = -6; gz <= 2; gz++) {
      if (gx === 0 || gz === -2) continue; // main avenues
      out.push({ x: gx * 1.9, z: gz * 1.9, i: i++, gx, gz });
    }
    return out;
  }, []);
  const picks = ([[-1, 0], [2, -3], [1, 1]] as const).map(([a, b]) => plots.find((p) => p.gx === a && p.gz === b) ?? plots[0]);
  const sky = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ x: -20 + i * 1.9, z: -24 - random(`sz${i}`) * 5, h: 3 + random(`sh${i}`) * 8 })), []);
  const ang = io(f, 0, 230, -0.6, 0.3);
  const rad = io(f, 0, 230, 17, 14);
  const camY = io(f, 0, 230, 12, 9);
  return (
    <AbsoluteFill>
      <Canvas3D>
        <CamRig pos={[Math.sin(ang) * rad, camY, Math.cos(ang) * rad]} look={[0, 3.6, -2.5]} fov={46} />
        <color attach="background" args={["#1d3a63"]} />
        <fog attach="fog" args={["#1d3a63", 20, 50]} />
        <hemisphereLight args={["#ffe2c0", "#3b5a35", 1.1]} />
        <directionalLight position={[-6, 10, 8]} intensity={1.9} color="#ffe1b0" />
        <mesh rotation-x={-Math.PI / 2} position-y={-0.01}><planeGeometry args={[140, 140]} /><meshToonMaterial color="#4f7a3e" /></mesh>
        {/* avenues */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -2]}><planeGeometry args={[1.2, 22]} /><meshToonMaterial color="#3a3f47" /></mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.011, -3.8]}><planeGeometry args={[20, 1.2]} /><meshToonMaterial color="#3a3f47" /></mesh>
        {plots.map((p) => {
          const pi = picks.indexOf(p);
          const k = spring({ frame: f - 4 - (p.i % 14) * 2, fps: SAT_FPS, config: { damping: 14 } });
          const glow = pi >= 0 ? io(f, 60 + pi * 25, 72 + pi * 25, 0, 1) : 0;
          return (
            <group key={p.i} position={[p.x, 0, p.z]} scale={[k, 1, k]}>
              <mesh position-y={0.03}><boxGeometry args={[1.7, 0.06, 1.7]} /><Toon color="#efe8d6" /></mesh>
              <mesh position-y={0.07}><boxGeometry args={[1.5, 0.04, 1.5]} /><Toon color={glow > 0.1 ? SAFF : ["#8cbf6a", "#7fb35f", "#95c774"][p.i % 3]} emissive={SAFF} ei={glow * 0.6} /></mesh>
            </group>
          );
        })}
        {Array.from({ length: 9 }).map((_, i) => <Tree key={`t${i}`} p={[0.95, 0, 4 - i * 1.9]} s={1.1} />)}
        {Array.from({ length: 9 }).map((_, i) => <Tree key={`u${i}`} p={[-0.95, 0, 4 - i * 1.9]} s={1.1} />)}
        {sky.map((s, i) => <Tower key={i} x={s.x} z={s.z} w={1.5} d={1.5} h={s.h} grow={1} color={["#6a5a7e", "#77668a", "#5d4f72"][i % 3]} />)}
        {picks.map((c, i) => <Pin key={i} p={[c.x, 0.1, c.z]} drop={60 + i * 25} f={f} />)}
        <GrowthArrow prog={io(f, 125, 200, 0, 1)} />
      </Canvas3D>
      <Kinetic words={["PREMIUM", "PLOTS"]} at={10} size={112} top={150} />
      <Kinetic words={["45TH", "PROJECT"]} at={22} size={80} top={300} color={CREAM} />
      <Kinetic words={["BHADRADRI"]} at={34} size={136} top={410} accent={[0]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: 7, color: "#fff", opacity: io(f, 46, 60, 0, 0.95), textShadow: "0 3px 12px rgba(0,0,0,.5)" }}>
        SRI ALAKANANDA TOWNSHIPS · VIZAG
      </div>
    </AbsoluteFill>
  );
};

/** Site visit: buyer puts the phone away, walks over, handshake with the site advisor. */
const SceneE: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / SAT_FPS;
  const walkEnd = 50;
  const ix = io(f, 0, walkEnd, -2.6, -0.4);
  const invAct: Action = f < walkEnd ? "walk" : f < 62 ? "idle" : f < 110 ? "handshake" : "cheer";
  const advAct: Action = f < walkEnd ? "wave" : f < 62 ? "idle" : f < 110 ? "handshake" : "clap";
  const k = smooth(((f < walkEnd ? 0 : f < 62 ? f - walkEnd : f < 110 ? f - 62 : f - 110)) / 8);
  const invPrev: Action = f < walkEnd ? "walk" : f < 62 ? "walk" : f < 110 ? "idle" : "handshake";
  const advPrev: Action = f < walkEnd ? "wave" : f < 62 ? "wave" : f < 110 ? "idle" : "handshake";
  const invPose = lerpPose(actionPose(invPrev, t, 3), actionPose(invAct, t, 3), k);
  const advPose = lerpPose(actionPose(advPrev, t, 5), actionPose(advAct, t, 5), k);
  const punch = f >= 62 && f < 72 ? io(f, 62, 72, 0.45, 0) : 0;
  return (
    <AbsoluteFill>
      <Canvas3D>
        <CamRig pos={[0.2, 1.75, 6.9 - punch - io(f, 0, 165, 0, 0.5)]} look={[0, 1.6, 0]} fov={38} />
        <SetView set="park" tod="day" />
        <Stickman pose={invPose} color={BUYER.color} accent={BUYER.accent} expr="happy" talk={0} blink={f % 70 < 3 ? 1 : 0}
          position={[ix, 0, 0.4]} facing={f < walkEnd ? 90 : 78} />
        <Stickman pose={advPose} color={AGENT.color} accent={AGENT.accent} head={AGENT.head} torso={AGENT.torso} expr="happy" talk={0} blink={f % 83 < 3 ? 1 : 0}
          position={[0.4, 0, 0.4]} facing={-78} />
      </Canvas3D>
      <Kinetic words={["DON'T", "JUST"]} at={6} size={124} top={170} />
      <Kinetic words={["SCROLL", "PAST."]} at={16} size={124} top={305} accent={[0]} />
      <Kinetic words={["COME", "SEE", "THE", "LAND", "YOURSELF."]} at={64} size={60} top={470} color={CREAM} />
    </AbsoluteFill>
  );
};

const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const logo = spring({ frame: f - 4, fps: SAT_FPS, config: { damping: 12, stiffness: 120 } });
  const phone = "+91 98488 11433";
  const typed = phone.slice(0, Math.floor(io(f, 60, 96, 0, phone.length)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, ${NAVY2} 0%, ${NAVY} 55%, ${INK} 100%)`, alignItems: "center" }}>
      <AbsoluteFill style={{ opacity: 0.1, backgroundImage: `repeating-linear-gradient(135deg, ${SAFF} 0 2px, transparent 2px 60px)`, backgroundPosition: `${f * 1.5}px 0` }} />
      <div style={{ marginTop: 430, width: 560, height: 560, borderRadius: 280, background: "#123a63", boxShadow: `0 0 0 8px ${SAFF}66, 0 40px 90px rgba(0,0,0,.5)`,
        transform: `scale(${logo})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, letterSpacing: 14, color: SAFF, marginLeft: 14 }}>SRI</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#f2f5f8", letterSpacing: -1, lineHeight: 1.05 }}>ALAKANANDA</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 32, letterSpacing: 16, color: "#cdd8e4", marginTop: 8, marginLeft: 16 }}>TOWNSHIPS</div>
      </div>
      <div style={{ marginTop: 56, fontFamily: FONT, fontWeight: 700, fontSize: 48, color: SAFF, opacity: io(f, 30, 44, 0, 1) }}>Premium plots in Vizag</div>
      <div style={{ marginTop: 46, padding: "22px 46px", borderRadius: 60, background: SAFF, color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 64,
        opacity: io(f, 52, 60, 0, 1), transform: `scale(${io(f, 52, 62, 0.8, 1)})`, minWidth: 640, textAlign: "center" }}>
        📞 {typed}<span style={{ opacity: f % 20 < 10 && typed.length < phone.length ? 1 : 0 }}>|</span>
      </div>
      <div style={{ marginTop: 40, fontFamily: FONT, fontWeight: 700, fontSize: 42, color: CREAM, opacity: io(f, 96, 110, 0, 1), textAlign: "center" }}>
        Call now · Book your site visit
      </div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: FONT, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: "#ffffff70" }}>CONCEPT DEMO · EDIT BY LEADPILOT AI AGENCY</div>
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const SATDemo: React.FC = () => {
  const [h] = useState(() => delayRender("sat fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("SATInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("SATInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("SATInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600 700" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const f = useCurrentFrame();
  const musicVol = (fr: number) => {
    const duck = VO.some((v, i) => fr >= v.f && fr < (VO[i + 1]?.f ?? SAT_TOTAL) - 20) ? 0.5 : 1;
    return 0.22 * duck * interpolate(fr, [0, 15, SAT_TOTAL - 40, SAT_TOTAL], [0, 1, 1, 0], clamp);
  };
  const cuts = [SCN.B, SCN.C, SCN.D, SCN.E, SCN.F];
  const scenes: [number, number, React.FC][] = [[SCN.A, SCN.B, SceneA], [SCN.B, SCN.C, SceneB], [SCN.C, SCN.D, SceneC], [SCN.D, SCN.E, SceneD], [SCN.E, SCN.F, SceneE], [SCN.F, SCN.END, SceneF]];
  const cut = cuts.find((c) => f >= c && f < c + 8);
  const sh = cut !== undefined ? (1 - (f - cut) / 8) * 14 : 0;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ transform: `translate(${sh * (random(`sx${f}`) - 0.5)}px, ${sh * (random(`sy${f}`) - 0.5)}px)` }}>
        {scenes.map(([a, b, C], i) => <Sequence key={i} from={a} durationInFrames={b - a}><C /></Sequence>)}
      </AbsoluteFill>
      {cuts.map((a) => <Wipe key={a} at={a} />)}
      <Subtitle />
      <Finish />
      <Audio src={staticFile("daily/bgm/output002.mp3")} volume={musicVol} />
      {VO.map((v, i) => <Sequence key={`vo${i}`} from={v.f}><Audio src={staticFile(v.src)} volume={0.9} /></Sequence>)}
      {SFXQ.map((s, i) => <Sequence key={`s${i}`} from={Math.max(0, s.f)}><Audio src={staticFile(s.s)} volume={s.v} /></Sequence>)}
    </AbsoluteFill>
  );
};
