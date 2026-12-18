// GrowthX Estates — spec/pitch demo (1080x1920, 30 fps): 3D stickman story + motion graphics + 3D skyline + edit craft.
// Facts used only from their public IG bio: "Real Estate Investment Firm", "Your goal first. Property second",
// "Handpicked projects we trust", "Tell us your goal", phone, DLF Corporate Greens Sector 74A Gurugram, website.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { Stickman, Toon } from "../synapse/Stickman";
import { Action, Expr, actionPose, lerpPose, smooth } from "../synapse/rig";
import { SetView } from "../synapse/sets";
import { SFX } from "../editkit/sfx";

export const GX_FPS = 30;
const W = 1080, H = 1920;
const GREEN = "#0f3d2e", GREEN2 = "#1d5c45", GOLD = "#d8b45a", CREAM = "#f4efe3", INK = "#0b1712";

// ---------- timeline (frames) ----------
export const SCN = { A: 0, B: 165, C: 345, D: 555, E: 765, F: 945, END: 1110 };
export const GX_TOTAL = SCN.END;
const VO = [
  { f: 12, src: "growthx/vo0.mp3", hi: "प्रॉपर्टी तो बहुत हैं... पर आपके लिए सही कौन सी?" },
  { f: SCN.B + 14, src: "growthx/vo1.mp3", hi: "ग्रोथ एक्स एस्टेट्स में... पहले आपका गोल। फिर प्रॉपर्टी।" },
  { f: SCN.C + 14, src: "growthx/vo2.mp3", hi: "रेंटल इनकम हो, लंबे समय की ग्रोथ हो, या अपना ड्रीम होम..." },
  { f: SCN.D + 14, src: "growthx/vo3.mp3", hi: "हम सिर्फ़ वही प्रोजेक्ट्स चुनते हैं, जिन पर हमें ख़ुद भरोसा है।" },
  { f: SCN.E + 14, src: "growthx/vo4.mp3", hi: "आप अपना गोल बताइए... सही प्रोजेक्ट हम साथ मिलकर ढूंढेंगे।" },
  { f: SCN.F + 16, src: "growthx/vo5.mp3", hi: "ग्रोथ एक्स एस्टेट्स। आज ही कॉल कीजिए।" },
];
const SFXQ: { f: number; s: string; v: number }[] = [
  { f: 0, s: SFX.snap, v: 0.55 },
  ...[20, 38, 56, 74, 92, 110].map((f) => ({ f, s: SFX.uiPop, v: 0.35 })),
  { f: SCN.B - 90, s: SFX.riser, v: 0.4 },
  { f: SCN.B - 6, s: SFX.woosh, v: 0.6 },
  { f: SCN.B + 112, s: SFX.snap, v: 0.45 },
  { f: SCN.C - 6, s: SFX.woosh, v: 0.5 },
  { f: SCN.C + 26, s: SFX.uiPop, v: 0.45 }, { f: SCN.C + 56, s: SFX.uiPop, v: 0.45 }, { f: SCN.C + 86, s: SFX.uiPop, v: 0.45 },
  { f: SCN.C + 130, s: SFX.uiRiser, v: 0.35 },
  { f: SCN.D - 6, s: SFX.woosh, v: 0.55 },
  { f: SCN.D + 50, s: SFX.uiPop, v: 0.45 }, { f: SCN.D + 80, s: SFX.uiPop, v: 0.45 }, { f: SCN.D + 110, s: SFX.uiPop, v: 0.45 },
  { f: SCN.D + 120, s: SFX.uiRiser, v: 0.35 },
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
const FONT = "GXInter, Inter, sans-serif";
const HI = "'Noto Sans Devanagari', 'Noto Sans', sans-serif";

const CamRig: React.FC<{ pos: [number, number, number]; look: [number, number, number]; fov: number }> = ({ pos, look, fov }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(...look);
  return null;
};

const Canvas3D: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={W} height={H} linear={false} gl={{ antialias: true, preserveDrawingBuffer: true }}>{children}</ThreeCanvas>
);

/** Kinetic headline: words rise from a mask with stagger. */
const Kinetic: React.FC<{ words: string[]; at: number; size: number; color?: string; accent?: number[]; top: number; out?: number; gold?: string; shadow?: boolean }> = ({ words, at, size, color = "#fff", accent = [], top, out, gold = GOLD, shadow = true }) => {
  const f = useCurrentFrame();
  const o = out ? io(f, out, out + 8, 1, 0) : 1;
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.28}px`, opacity: o }}>
      {words.map((w, i) => {
        const s = at + i * 5;
        const y = io(f, s, s + 14, 110, 0);
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: size * 0.12 }}>
            <div style={{ transform: `translateY(${y}%)`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -1,
              color: accent.includes(i) ? gold : color, textShadow: shadow ? "0 6px 24px rgba(0,0,0,.45)" : "none", whiteSpace: "nowrap" }}>{w}</div>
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
  const next = VO[i + 1]?.f ?? GX_TOTAL;
  const o = Math.min(io(f, cur.f, cur.f + 6, 0, 1), io(f, next - 8, next - 2, 1, 0));
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 250, textAlign: "center", opacity: o }}>
      <span style={{ fontFamily: HI, fontWeight: 700, fontSize: 44, lineHeight: 1.35, color: "#fff", background: "rgba(8,20,15,.62)", padding: "8px 22px", borderRadius: 16,
        boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{cur.hi}</span>
    </div>
  );
};

/** Film grain + vignette + light leak = finishing pass. */
const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const leak = Math.max(0, Math.sin((f / GX_TOTAL) * Math.PI * 5)) * 0.18;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: `linear-gradient(${120 + f * 0.3}deg, rgba(255,190,110,${leak}) 0%, rgba(255,190,110,0) 45%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ opacity: 0.07, backgroundImage: `radial-gradient(#fff 1px, transparent 1px)`, backgroundSize: "3px 3px", backgroundPosition: `${(f * 7) % 3}px ${(f * 5) % 3}px` }} />
    </>
  );
};

/** Hard-cut flash + slide wipe at scene starts. */
const Wipe: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at - 8 || f > at + 8) return null;
  const x = interpolate(f, [at - 8, at, at + 8], [-110, 0, 110], clamp);
  return <AbsoluteFill style={{ background: GOLD, transform: `translateX(${x}%) skewX(-12deg)`, opacity: 0.95 }} />;
};

// ---------- 3D pieces ----------
const rngArr = (n: number, seed: string) => Array.from({ length: n }, (_, i) => random(`${seed}-${i}`));
const Tower: React.FC<{ x: number; z: number; w: number; d: number; h: number; grow: number; color: string; glow?: number }> = ({ x, z, w, d, h, grow, color, glow = 0 }) => {
  const hh = Math.max(0.01, h * grow);
  const floors = Math.floor(h / 0.55);
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={hh / 2}><boxGeometry args={[w, hh, d]} /><Toon color={color} emissive={GOLD} ei={glow * 0.55} /></mesh>
      {Array.from({ length: floors }).map((_, i) => {
        const y = 0.35 + i * 0.55;
        if (y > hh - 0.2) return null;
        return <mesh key={i} position={[0, y, d / 2 + 0.006]}><planeGeometry args={[w * 0.8, 0.16]} /><meshBasicMaterial color={glow > 0.2 ? "#ffe6a6" : "#ffd27d"} transparent opacity={0.55 + glow * 0.4} /></mesh>;
      })}
      <mesh position-y={hh + 0.04}><boxGeometry args={[w * 1.04, 0.08, d * 1.04]} /><Toon color="#1c2b25" /></mesh>
    </group>
  );
};

const Pin: React.FC<{ p: [number, number, number]; drop: number; f: number }> = ({ p, drop, f }) => {
  const k = spring({ frame: f - drop, fps: GX_FPS, config: { damping: 9, stiffness: 120 } });
  if (f < drop) return null;
  const y = p[1] + 3 * (1 - k) + 0.12 * Math.sin((f - drop) / 9);
  return (
    <group position={[p[0], y, p[2]]} scale={1.7 + 0.2 * k}>
      <mesh position-y={0.55} rotation-x={Math.PI}><coneGeometry args={[0.28, 0.7, 20]} /><Toon color={GOLD} emissive={GOLD} ei={0.5} /></mesh>
      <mesh position-y={1.0}><sphereGeometry args={[0.34, 24, 18]} /><Toon color={GOLD} emissive={GOLD} ei={0.5} /></mesh>
      <mesh position={[0, 1.0, 0.3]}><sphereGeometry args={[0.13, 16, 12]} /><meshBasicMaterial color="#fff" /></mesh>
      <pointLight position={[0, 1.2, 0.6]} intensity={4} distance={4} color="#ffd98a" />
    </group>
  );
};

const GrowthArrow: React.FC<{ prog: number }> = ({ prog }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7, 1.0, 2.5), new THREE.Vector3(-3.5, 2.2, 2.0), new THREE.Vector3(-0.5, 2.0, 1.6),
    new THREE.Vector3(2.5, 4.2, 1.2), new THREE.Vector3(6.5, 7.2, 0.8),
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
      <mesh geometry={geo}><meshBasicMaterial color={GOLD} /></mesh>
      <mesh position={tip} quaternion={q}><coneGeometry args={[0.32, 0.7, 20]} /><meshBasicMaterial color={GOLD} /></mesh>
    </group>
  );
};

const NightEnv: React.FC<{ bg?: string }> = ({ bg = "#0d2a22" }) => (
  <>
    <color attach="background" args={[bg]} />
    <fog attach="fog" args={[bg, 14, 46]} />
    <hemisphereLight args={["#bfe8d6", "#0b1a14", 0.9]} />
    <directionalLight position={[-6, 10, 8]} intensity={1.8} color="#ffe1b0" />
    <ambientLight intensity={0.25} />
    <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[120, 120]} /><meshToonMaterial color="#173a2f" /></mesh>
  </>
);

const INVESTOR = { color: "#2b3442", accent: "#e07a3f", head: undefined as string | undefined };
const ADVISOR = { color: GREEN2, accent: GOLD, head: "glasses", torso: "tie" };

// ---------- scenes ----------
const BACK = Array.from({ length: 18 }, (_, i) => ({ x: -9 + i * 1.05 + (random(`bx${i}`) - 0.5) * 0.4, z: -8 - random(`bz${i}`) * 4, h: 3 + random(`bh${i}`) * 7 }));
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / GX_FPS;
  const towers = useMemo(() => {
    const r = rngArr(24, "a");
    return [[-2.4, -1.0], [2.4, -1.2], [-3.4, -3.0], [3.3, -3.4], [-1.1, -4.0], [1.3, -4.4]].map(([x, z], i) => ({ x, z, h: 2.4 + r[i] * 3.6, at: 18 + i * 18 }));
  }, []);
  const act: Action = f < 70 ? "lookAround" : f < 120 ? "think" : "shrug";
  const prev: Action = f < 70 ? "idle" : f < 120 ? "lookAround" : "think";
  const blend = smooth(((f < 70 ? f : f < 120 ? f - 70 : f - 120)) / 10);
  const pose = lerpPose(actionPose(prev, t, 2), actionPose(act, t, 2), blend);
  const expr: Expr = f < 70 ? "surprised" : f < 120 ? "thinking" : "sad";
  const z = io(f, 0, 165, 7.2, 5.6);
  const shake = f > 150 ? 0 : 0;
  return (
    <AbsoluteFill>
      <Canvas3D>
        <CamRig pos={[0.4 * Math.sin(t * 0.6) + shake, 1.7, z]} look={[0, 1.6, -1.2]} fov={40} />
        <NightEnv bg="#132c3d" />
        {BACK.map((b, i) => <Tower key={`b${i}`} x={b.x} z={b.z} w={1.4} d={1.4} h={b.h} grow={1} color="#22384a" />)}
        {towers.map((tw, i) => {
          const g = spring({ frame: f - tw.at, fps: GX_FPS, config: { damping: 11, stiffness: 140 } });
          return <Tower key={i} x={tw.x} z={tw.z} w={1.2} d={1.2} h={tw.h} grow={f < tw.at ? 0 : g} color={["#41546b", "#4e6680", "#384a5e"][i % 3]} />;
        })}
        <Stickman pose={pose} color={INVESTOR.color} accent={INVESTOR.accent} expr={expr} talk={0} blink={f % 75 < 3 ? 1 : 0} position={[0, 0, 0.6]} facing={0} />
      </Canvas3D>
      {/* floating question marks over each new tower */}
      {towers.map((tw, i) => {
        const k = spring({ frame: f - tw.at - 6, fps: GX_FPS, config: { damping: 10 } });
        const left = 540 + tw.x * 150 * (6.6 / (6.6 - tw.z)) - 30;
        const top = 820 - tw.h * 60 - (tw.z < -2 ? 0 : 80) + 6 * Math.sin((f + i * 9) / 8);
        return f > tw.at + 6 ? <div key={i} style={{ position: "absolute", left, top, fontFamily: FONT, fontWeight: 900, fontSize: 84, color: GOLD, transform: `scale(${k})`, textShadow: "0 4px 0 #000" }}>?</div> : null;
      })}
      <Kinetic words={["SO", "MANY"]} at={8} size={110} top={190} out={66} />
      <Kinetic words={["PROPERTIES."]} at={16} size={110} top={315} out={66} />
      <Kinetic words={["WHICH", "ONE", "IS"]} at={74} size={104} top={190} />
      <Kinetic words={["RIGHT", "FOR", "YOU?"]} at={84} size={104} top={315} accent={[0]} />
    </AbsoluteFill>
  );
};

const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const z = io(f, 0, 180, 1.0, 1.08);
  const line = io(f, 6, 30, 0, 1);
  const slam = spring({ frame: f - 112, fps: GX_FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${GREEN2} 0%, ${GREEN} 60%, ${INK} 100%)` }}>
      {/* moving diagonal stripes */}
      <AbsoluteFill style={{ opacity: 0.12, backgroundImage: `repeating-linear-gradient(135deg, ${GOLD} 0 2px, transparent 2px 60px)`, backgroundPosition: `${f * 2}px 0` }} />
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 12, color: GOLD, opacity: io(f, 4, 16, 0, 1) }}>GROWTHX ESTATES</div>
        <div style={{ position: "absolute", top: 535, left: 540 - 260 * line, width: 520 * line, height: 4, background: GOLD }} />
        <Kinetic words={["YOUR"]} at={30} size={170} top={580} />
        <Kinetic words={["GOAL"]} at={36} size={170} top={760} />
        <div style={{ position: "absolute", top: 950, left: 0, right: 0, textAlign: "center", transform: `scale(${io(f, 52, 64, 2.2, 1)})`, opacity: io(f, 52, 58, 0, 1), fontFamily: FONT, fontWeight: 900, fontSize: 210, color: GOLD, letterSpacing: -4 }}>FIRST.</div>
        <div style={{ position: "absolute", top: 1215, left: 0, right: 0, textAlign: "center", opacity: slam, transform: `translateY(${(1 - slam) * 60}px)`, fontFamily: FONT, fontWeight: 800, fontSize: 82, color: CREAM, letterSpacing: 6 }}>PROPERTY SECOND.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Icon: React.FC<{ kind: "income" | "growth" | "home"; c: string }> = ({ kind, c }) => (
  <svg width={130} height={130} viewBox="0 0 100 100" fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
    {kind === "income" && (<><ellipse cx="50" cy="72" rx="30" ry="10" /><path d="M20 72v-12M80 72v-12" /><ellipse cx="50" cy="58" rx="30" ry="10" /><path d="M20 58v-12M80 58v-12" /><ellipse cx="50" cy="44" rx="30" ry="10" /><path d="M44 26h14M44 33h14M50 26c8 0 8 7 0 7l8 9" /></>)}
    {kind === "growth" && (<><path d="M12 86h78" /><path d="M16 74l22-20 16 12 30-34" /><path d="M66 30h18v18" /></>)}
    {kind === "home" && (<><path d="M14 48L50 18l36 30" /><path d="M24 42v42h52V42" /><path d="M42 84V62h16v22" /></>)}
  </svg>
);

const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const cards: { k: "income" | "growth" | "home"; t: string; s: string }[] = [
    { k: "income", t: "RENTAL INCOME", s: "Steady monthly returns" },
    { k: "growth", t: "LONG-TERM GROWTH", s: "Build wealth over years" },
    { k: "home", t: "DREAM HOME", s: "A place to call your own" },
  ];
  const sel = Math.floor(Math.max(0, f - 120) / 26) % 3;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${CREAM} 0%, #e7dfcc 100%)` }}>
      <AbsoluteFill style={{ opacity: 0.35, backgroundImage: `radial-gradient(${GREEN}22 2px, transparent 2px)`, backgroundSize: "44px 44px", backgroundPosition: `0 ${f}px` }} />
      <Kinetic words={["WHAT'S", "YOUR"]} at={4} size={124} top={200} color={GREEN} shadow={false} />
      <Kinetic words={["GOAL?"]} at={14} size={150} top={340} color={GREEN} accent={[0]} gold="#a8842f" shadow={false} />
      {cards.map((c, i) => {
        const at = 24 + i * 30;
        const k = spring({ frame: f - at, fps: GX_FPS, config: { damping: 13, stiffness: 150 } });
        const on = f > 120 && sel === i;
        return (
          <div key={i} style={{ position: "absolute", left: 110, right: 110, top: 600 + i * 300, height: 250, borderRadius: 36,
            background: on ? GREEN : "#fff", boxShadow: on ? `0 0 0 6px ${GOLD}, 0 30px 60px rgba(15,61,46,.35)` : "0 20px 50px rgba(0,0,0,.12)",
            transform: `translateX(${(1 - k) * (i % 2 ? 900 : -900)}px) scale(${on ? 1.04 : 1})`, display: "flex", alignItems: "center", padding: "0 50px", gap: 40 }}>
            <div style={{ width: 160, height: 160, borderRadius: 80, background: on ? "#ffffff18" : `${GREEN}12`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon kind={c.k} c={on ? GOLD : GREEN} />
            </div>
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: on ? "#fff" : GREEN, letterSpacing: -0.5 }}>{c.t}</div>
              <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 36, color: on ? GOLD : "#5b6b63", marginTop: 6 }}>{c.s}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const city = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number; h: number; c: string }[] = [];
    let i = 0;
    for (let gx = -4; gx <= 4; gx++) for (let gz = -6; gz <= 1; gz++) {
      const r = random(`city-${gx}-${gz}`); i++;
      if (r < 0.12) continue;
      out.push({ x: gx * 1.8 + (random(`jx${i}`) - 0.5) * 0.4, z: gz * 1.8, w: 1.0 + random(`w${i}`) * 0.5, d: 1.0 + random(`d${i}`) * 0.5,
        h: 1.2 + Math.pow(random(`h${i}`), 1.6) * 6.5, c: ["#2f4b44", "#36574e", "#294038", "#3c6156"][i % 4] });
    }
    return out;
  }, []);
  const picks = [[-1.8, -1.8], [1.8, -3.6], [3.6, 0]].map(([x, z]) => city.reduce((b, c) => (Math.hypot(c.x - x, c.z - z) < Math.hypot(b.x - x, b.z - z) ? c : b), city[0]));
  const ang = io(f, 0, 210, -0.55, 0.35);
  const rad = io(f, 0, 210, 19, 15.5);
  const camY = io(f, 0, 210, 13, 10);
  return (
    <AbsoluteFill>
      <Canvas3D>
        <CamRig pos={[Math.sin(ang) * rad, camY, Math.cos(ang) * rad]} look={[0, 5.0, -2.2]} fov={44} />
        <NightEnv />
        {city.map((c, i) => {
          const pi = picks.indexOf(c);
          const glow = pi >= 0 ? io(f, 50 + pi * 30, 64 + pi * 30, 0, 1) : 0;
          const grow = spring({ frame: f - (i % 12), fps: GX_FPS, config: { damping: 14 } });
          return <Tower key={i} x={c.x} z={c.z} w={c.w} d={c.d} h={c.h} grow={grow} color={c.c} glow={glow} />;
        })}
        {picks.map((c, i) => <Pin key={i} p={[c.x, c.h + 0.1, c.z]} drop={50 + i * 30} f={f} />)}
        <GrowthArrow prog={io(f, 115, 190, 0, 1)} />
      </Canvas3D>
      <Kinetic words={["HANDPICKED"]} at={10} size={118} top={170} />
      <Kinetic words={["PROJECTS"]} at={18} size={118} top={300} />
      <Kinetic words={["WE", "TRUST."]} at={26} size={118} top={430} accent={[0, 1]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 38, letterSpacing: 8, color: CREAM, opacity: io(f, 40, 55, 0, 0.9) }}>
        GURUGRAM · SELECTED FOR YOU
      </div>
    </AbsoluteFill>
  );
};

const SceneE: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / GX_FPS;
  const walkEnd = 50;
  const ix = io(f, 0, walkEnd, -2.6, -0.4);
  const invAct: Action = f < walkEnd ? "walk" : f < 62 ? "idle" : f < 110 ? "handshake" : "cheer";
  const advAct: Action = f < walkEnd ? "wave" : f < 62 ? "idle" : f < 110 ? "handshake" : "clap";
  const k = smooth(((f < walkEnd ? 0 : f < 62 ? f - walkEnd : f < 110 ? f - 62 : f - 110)) / 8);
  const invPrev: Action = f < walkEnd ? "walk" : f < 62 ? "walk" : f < 110 ? "idle" : "handshake";
  const advPrev: Action = f < walkEnd ? "wave" : f < 62 ? "wave" : f < 110 ? "idle" : "handshake";
  const invPose = lerpPose(actionPose(invPrev, t, 3), actionPose(invAct, t, 3), k);
  const advPose = lerpPose(actionPose(advPrev, t, 5), actionPose(advAct, t, 5), k);
  const punch = f >= 62 && f < 72 ? io(f, 62, 72, 0.45, 0) : 0; // punch-in on the handshake
  return (
    <AbsoluteFill>
      <Canvas3D>
        <CamRig pos={[0.2, 1.75, 6.9 - punch - io(f, 0, 180, 0, 0.5)]} look={[0, 1.6, 0]} fov={38} />
        <SetView set="office" tod="sunset" />
        <Stickman pose={invPose} color={INVESTOR.color} accent={INVESTOR.accent} expr={f < 110 ? "happy" : "happy"} talk={0} blink={f % 70 < 3 ? 1 : 0}
          position={[ix, 0, 0.4]} facing={f < walkEnd ? 90 : 78} />
        <Stickman pose={advPose} color={ADVISOR.color} accent={ADVISOR.accent} head={ADVISOR.head} torso={ADVISOR.torso} expr="happy" talk={0} blink={f % 83 < 3 ? 1 : 0}
          position={[0.4, 0, 0.4]} facing={-78} />
      </Canvas3D>
      <Kinetic words={["TELL", "US", "YOUR"]} at={6} size={118} top={170} />
      <Kinetic words={["GOAL."]} at={16} size={150} top={300} accent={[0]} />
      <Kinetic words={["WE'LL", "FIND", "THE", "RIGHT", "FIT,"]} at={70} size={62} top={480} color={CREAM} />
      <Kinetic words={["TOGETHER."]} at={80} size={62} top={555} color={GOLD} />
    </AbsoluteFill>
  );
};

const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const logo = spring({ frame: f - 4, fps: GX_FPS, config: { damping: 12, stiffness: 120 } });
  const xr = io(f, 4, 30, -180, 0);
  const phone = "+91 98732 91111";
  const typed = phone.slice(0, Math.floor(io(f, 60, 96, 0, phone.length)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, ${GREEN2} 0%, ${GREEN} 55%, ${INK} 100%)`, alignItems: "center" }}>
      <AbsoluteFill style={{ opacity: 0.1, backgroundImage: `repeating-linear-gradient(135deg, ${GOLD} 0 2px, transparent 2px 60px)`, backgroundPosition: `${f * 1.5}px 0` }} />
      <div style={{ marginTop: 470, width: 520, height: 520, borderRadius: 260, background: "#1e5a44", boxShadow: `0 0 0 8px ${GOLD}55, 0 40px 90px rgba(0,0,0,.5)`,
        transform: `scale(${logo})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#e9eee9", letterSpacing: 1 }}>
          GROWTH<span style={{ display: "inline-block", transform: `rotate(${xr}deg)`, marginLeft: 6, color: "#e9eee9" }}>✕</span>
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, letterSpacing: 26, color: "#cfd8d2", marginTop: 4, marginLeft: 26 }}>ESTATES</div>
      </div>
      <div style={{ marginTop: 60, fontFamily: FONT, fontWeight: 700, fontSize: 46, color: GOLD, opacity: io(f, 30, 44, 0, 1) }}>Your goal first. Property second.</div>
      <div style={{ marginTop: 50, padding: "22px 46px", borderRadius: 60, background: GOLD, color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 64,
        opacity: io(f, 52, 60, 0, 1), transform: `scale(${io(f, 52, 62, 0.8, 1)})`, minWidth: 620, textAlign: "center" }}>
        📞 {typed}<span style={{ opacity: f % 20 < 10 && typed.length < phone.length ? 1 : 0 }}>|</span>
      </div>
      <div style={{ marginTop: 40, fontFamily: FONT, fontWeight: 600, fontSize: 38, color: CREAM, opacity: io(f, 96, 110, 0, 1), textAlign: "center", lineHeight: 1.45 }}>
        DLF Corporate Greens, Sector 74A, Gurugram<br />www.growthxestates.com
      </div>
      <div style={{ position: "absolute", bottom: 60, fontFamily: FONT, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: "#ffffff70" }}>CONCEPT DEMO · EDIT BY LEADPILOT AI AGENCY</div>
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const GrowthXDemo: React.FC = () => {
  const { fps } = useVideoConfig();
  const [h] = useState(() => delayRender("gx fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("GXInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("GXInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("GXInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600 700" }).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const f = useCurrentFrame();
  const musicVol = (fr: number) => {
    const base = 0.22;
    const duck = VO.some((v, i) => fr >= v.f && fr < (VO[i + 1]?.f ?? GX_TOTAL) - 20) ? 0.55 : 1;
    return base * duck * interpolate(fr, [0, 15, GX_TOTAL - 40, GX_TOTAL], [0, 1, 1, 0], clamp);
  };
  const scenes: [number, number, React.FC][] = [[SCN.A, SCN.B, SceneA], [SCN.B, SCN.C, SceneB], [SCN.C, SCN.D, SceneC], [SCN.D, SCN.E, SceneD], [SCN.E, SCN.F, SceneE], [SCN.F, SCN.END, SceneF]];
  // micro camera shake on scene cuts (edit punch)
  const cut = [SCN.B, SCN.C, SCN.D, SCN.E, SCN.F].find((c) => f >= c && f < c + 8);
  const sh = cut !== undefined ? (1 - (f - cut) / 8) * 14 : 0;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ transform: `translate(${sh * (random(`sx${f}`) - 0.5)}px, ${sh * (random(`sy${f}`) - 0.5)}px)` }}>
        {scenes.map(([a, b, C], i) => <Sequence key={i} from={a} durationInFrames={b - a}><C /></Sequence>)}
      </AbsoluteFill>
      {[SCN.B, SCN.C, SCN.D, SCN.E, SCN.F].map((a) => <Wipe key={a} at={a} />)}
      <Subtitle />
      <Finish />
      <Audio src={staticFile("daily/bgm/output005.mp3")} volume={musicVol} />
      {VO.map((v, i) => <Sequence key={`vo${i}`} from={v.f}><Audio src={staticFile(v.src)} volume={1} /></Sequence>)}
      {SFXQ.map((s, i) => <Sequence key={`s${i}`} from={Math.max(0, s.f)}><Audio src={staticFile(s.s)} volume={s.v} /></Sequence>)}
      {fps !== GX_FPS ? null : null}
    </AbsoluteFill>
  );
};
