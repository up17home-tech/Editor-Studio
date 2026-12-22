// Synapse Explorer — 3D sets built from primitives (cel-shaded), with day / sunset / night lighting.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Toon } from "./Stickman";

export const SETS = ["home", "bedroom", "office", "street", "park", "cafe", "rooftop", "classroom"] as const;
export type SetId = (typeof SETS)[number];
export type Tod = "day" | "sunset" | "night";

const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export const LIGHT: Record<Tod, { skyTop: string; skyBot: string; hemiSky: string; hemiGround: string; hemi: number; dir: string; dirI: number; dirPos: [number, number, number]; fog: string }> = {
  day: { skyTop: "#6fc3ff", skyBot: "#e6f6ff", hemiSky: "#e3f1ff", hemiGround: "#8c7b66", hemi: 1.25, dir: "#fff3df", dirI: 2.1, dirPos: [5, 9, 7], fog: "#dcefff" },
  sunset: { skyTop: "#5d4b9c", skyBot: "#ff9d6b", hemiSky: "#ffd1a6", hemiGround: "#574060", hemi: 1.0, dir: "#ffad6e", dirI: 2.0, dirPos: [-7, 4, 5], fog: "#e9a07e" },
  night: { skyTop: "#070d24", skyBot: "#1f2d5e", hemiSky: "#7184c4", hemiGround: "#1c1c2c", hemi: 0.7, dir: "#a9bcff", dirI: 0.8, dirPos: [4, 8, 5], fog: "#141c3c" },
};

// ---------- textures (deterministic canvas) ----------
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const windowsTex = (seed: number, night: boolean, base: string) => canvasTex(128, 256, (c) => {
  const r = rng(seed); c.fillStyle = base; c.fillRect(0, 0, 128, 256);
  for (let y = 12; y < 250; y += 22) for (let x = 10; x < 120; x += 22) {
    const lit = r() < (night ? 0.55 : 0.0);
    c.fillStyle = lit ? (r() < 0.5 ? "#ffd98a" : "#fff1c4") : night ? "#1b2240" : "#9fd0f0";
    c.fillRect(x, y, 13, 15);
  }
});
const skyTex = (top: string, bot: string, stars: boolean) => canvasTex(16, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, 16, 512);
  if (stars) { const r = rng(7); c.fillStyle = "#fff"; for (let i = 0; i < 40; i++) c.fillRect(Math.floor(r() * 16), Math.floor(r() * 300), 1, 1); }
});

// ---------- small building blocks ----------
type V3 = [number, number, number];
export const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; e?: string; ei?: number }> = ({ p, s, c, r, e, ei }) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} /><Toon color={c} emissive={e} ei={ei} /></mesh>
);
const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; e?: string; ei?: number; seg?: number }> = ({ p, r, r2, h, c, e, ei, seg = 20 }) => (
  <mesh position={p}><cylinderGeometry args={[r, r2 ?? r, h, seg]} /><Toon color={c} emissive={e} ei={ei} /></mesh>
);
const Sph: React.FC<{ p: V3; r: number; c: string; e?: string; ei?: number; s?: V3 }> = ({ p, r, c, e, ei, s }) => (
  <mesh position={p} scale={s}><sphereGeometry args={[r, 20, 14]} /><Toon color={c} emissive={e} ei={ei} /></mesh>
);
const Ground: React.FC<{ c: string; size?: [number, number]; y?: number; map?: THREE.Texture }> = ({ c, size = [60, 60], y = 0, map }) => (
  <mesh rotation-x={-Math.PI / 2} position-y={y}><planeGeometry args={size} /><meshToonMaterial color={c} map={map ?? null} /></mesh>
);
const Tree: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = "#4fa85a" }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.7, 0]} r={0.12} r2={0.16} h={1.4} c="#7a5236" />
    <Sph p={[0, 1.9, 0]} r={0.85} c={c} /><Sph p={[0.5, 1.5, 0.2]} r={0.55} c={c} /><Sph p={[-0.5, 1.55, -0.1]} r={0.6} c={c} />
  </group>
);
const Plant: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Cyl p={[0, 0.25, 0]} r={0.22} r2={0.17} h={0.5} c="#c56b43" /><Sph p={[0, 0.75, 0]} r={0.38} c="#3f9a52" /></group>);
const Lamp: React.FC<{ p: V3; on: boolean }> = ({ p, on }) => (
  <group position={p}><Cyl p={[0, 1.7, 0]} r={0.05} h={3.4} c="#2d3340" />
    <Sph p={[0, 3.45, 0]} r={0.22} c="#fff2c0" e="#ffd77a" ei={on ? 1.6 : 0.1} />
    {on && <pointLight position={[0, 3.2, 0]} intensity={6} distance={7} color="#ffcf7a" />}</group>
);
export const Chair: React.FC<{ p: V3; ry?: number; c?: string }> = ({ p, ry = 0, c = "#8a5a3c" }) => (
  <group position={p} rotation-y={ry}>
    <Box p={[0, 0.45, 0]} s={[0.48, 0.06, 0.48]} c={c} /><Box p={[0, 0.8, -0.22]} s={[0.48, 0.65, 0.05]} c={c} />
    {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => <Box key={i} p={[x, 0.22, z]} s={[0.05, 0.44, 0.05]} c={c} />)}
  </group>
);
const Window: React.FC<{ p: V3; w: number; h: number; sky: string; frame?: string }> = ({ p, w, h, sky, frame = "#ffffff" }) => (
  <group position={p}>
    <Box p={[0, 0, 0]} s={[w + 0.16, h + 0.16, 0.08]} c={frame} />
    <Box p={[0, 0, 0.05]} s={[w, h, 0.02]} c={sky} e={sky} ei={0.55} />
    <Box p={[0, 0, 0.07]} s={[0.05, h, 0.02]} c={frame} /><Box p={[0, 0, 0.07]} s={[w, 0.05, 0.02]} c={frame} />
  </group>
);
const Skyline: React.FC<{ z: number; night: boolean; seed: number; n?: number; spread?: number; scale?: number }> = ({ z, night, seed, n = 12, spread = 36, scale = 1 }) => {
  const items = useMemo(() => { const r = rng(seed); return Array.from({ length: n }, (_, i) => ({
    x: -spread / 2 + (i + 0.5) * (spread / n) + (r() - 0.5) * 1.2, w: 2 + r() * 1.6, h: (4 + r() * 9) * scale, d: 2 + r(),
    col: ["#8e9bb3", "#a7a0b8", "#b7aa9a", "#7f8fa8", "#9aa7a0"][Math.floor(r() * 5)], t: Math.floor(r() * 1000) })); }, [seed, n, spread, scale]);
  const texs = useMemo(() => items.map((b) => windowsTex(b.t + 3, night, b.col)), [items, night]);
  return (<group position-z={z}>{items.map((b, i) => (
    <mesh key={i} position={[b.x, b.h / 2, -b.d / 2]}><boxGeometry args={[b.w, b.h, b.d]} />
      <meshToonMaterial color="#ffffff" map={texs[i]} emissive={night ? "#ffffff" : "#000000"} emissiveMap={night ? texs[i] : null} emissiveIntensity={night ? 0.9 : 0} />
    </mesh>))}</group>);
};

// ---------- sets ----------
const Room: React.FC<{ wall: string; floor: string; sky: string; children?: React.ReactNode; windowX?: number }> = ({ wall, floor, sky, children, windowX = 2.6 }) => (
  <group>
    <Ground c={floor} size={[16, 12]} />
    <Box p={[0, 2.6, -3.2]} s={[16, 5.2, 0.2]} c={wall} />
    <Box p={[-7, 2.6, 0]} s={[0.2, 5.2, 12]} c={wall} /><Box p={[7, 2.6, 0]} s={[0.2, 5.2, 12]} c={wall} />
    <Box p={[0, 0.06, -3.05]} s={[16, 0.12, 0.08]} c="#ffffff" />
    <mesh rotation-x={Math.PI / 2} position-y={5.2}><planeGeometry args={[16, 12]} /><meshToonMaterial color="#f7f3ec" /></mesh>
    {windowX !== 999 && <Window p={[windowX, 2.4, -3.08]} w={2.2} h={1.6} sky={sky} />}
    {children}
  </group>
);

export const SetView: React.FC<{ set: SetId; tod: Tod }> = ({ set, tod }) => {
  const L = LIGHT[tod]; const night = tod === "night";
  const sky = useMemo(() => skyTex(L.skyTop, L.skyBot, night), [L, night]);
  const outdoor = set === "street" || set === "park" || set === "rooftop";
  return (
    <group>
      <color attach="background" args={[L.skyBot]} />
      {outdoor && <fog attach="fog" args={[L.fog, 22, 70]} />}
      <hemisphereLight args={[L.hemiSky, L.hemiGround, L.hemi]} />
      <directionalLight position={L.dirPos} intensity={L.dirI} color={L.dir} />
      <ambientLight intensity={outdoor ? 0.15 : 0.35} />
      {outdoor && <mesh position={[0, 0, -40]} scale={[160, 70, 1]}><planeGeometry /><meshBasicMaterial map={sky} fog={false} /></mesh>}
      {night && outdoor && <Sph p={[9, 14, -38]} r={1.6} c="#fffbe8" e="#fffbe8" ei={1.2} />}
      {set === "home" && (
        <Room wall="#efe2cf" floor="#c99f73" sky={L.skyTop}>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0.2]}><circleGeometry args={[2.6, 40]} /><meshToonMaterial color="#b5524b" /></mesh>
          <group position={[-3, 0, -2.5]}>
            <Box p={[0, 0.3, 0]} s={[2.6, 0.45, 0.95]} c="#4d6fa3" /><Box p={[0, 0.8, -0.38]} s={[2.6, 0.7, 0.22]} c="#4d6fa3" />
            <Box p={[-1.35, 0.5, 0]} s={[0.22, 0.6, 0.95]} c="#41618f" /><Box p={[1.35, 0.5, 0]} s={[0.22, 0.6, 0.95]} c="#41618f" />
            <Box p={[-0.6, 0.62, 0.05]} s={[1.1, 0.18, 0.8]} c="#5a7fb5" /><Box p={[0.6, 0.62, 0.05]} s={[1.1, 0.18, 0.8]} c="#5a7fb5" />
          </group>
          <Box p={[-3, 0.22, -1.3]} s={[1.4, 0.06, 0.6]} c="#7b5034" />
          <Box p={[-5.2, 1.6, -3.05]} s={[0.9, 0.7, 0.05]} c="#e8c26a" /><Box p={[-1.2, 2.9, -3.05]} s={[1.2, 0.8, 0.05]} c="#6fb3a7" />
          <group position={[5.4, 0, -2.6]}><Cyl p={[0, 0.8, 0]} r={0.04} h={1.6} c="#333" /><Cyl p={[0, 1.75, 0]} r={0.16} r2={0.3} h={0.35} c="#fff1cf" e="#ffd98a" ei={night ? 1.2 : 0.2} /></group>
          {night && <pointLight position={[5.4, 1.9, -2.3]} intensity={5} distance={8} color="#ffcf8a" />}
          <Plant p={[6.2, 0, -2.4]} />
          <Box p={[5.0, 1.15, -3.05]} s={[1.0, 2.3, 0.08]} c="#9a6a45" />
        </Room>
      )}
      {set === "bedroom" && (
        <Room wall="#dfe7f3" floor="#b8906b" sky={L.skyTop} windowX={-2}>
          <group position={[3, 0, -2]}>
            <Box p={[0, 0.3, 0]} s={[1.8, 0.35, 2.3]} c="#7a5236" /><Box p={[0, 0.55, 0.1]} s={[1.7, 0.2, 2.1]} c="#f4f4f8" />
            <Box p={[0, 0.66, 0.5]} s={[1.72, 0.06, 1.3]} c="#e07a5f" /><Box p={[0, 0.72, -0.75]} s={[1.0, 0.18, 0.45]} c="#ffffff" />
            <Box p={[0, 0.85, -1.15]} s={[1.8, 1.1, 0.1]} c="#7a5236" />
          </group>
          <Box p={[4.6, 0.35, -2.7]} s={[0.6, 0.7, 0.5]} c="#9a6a45" />
          <Box p={[-5.5, 1.3, -2.6]} s={[1.6, 2.6, 0.8]} c="#a5764f" />
          <Box p={[-1.5, 0.75, -2.7]} s={[1.6, 0.06, 0.7]} c="#9a6a45" /><Box p={[-1.5, 1.15, -2.9]} s={[0.7, 0.45, 0.05]} c="#222" e="#5bb8ff" ei={0.5} />
        </Room>
      )}
      {set === "office" && (
        <Room wall="#e3e9f1" floor="#a9b0bb" sky={L.skyTop} windowX={999}>
          <group position={[0, 2.3, -3.08]}>
            <Box p={[0, 0, 0]} s={[9, 2.2, 0.06]} c="#ffffff" />
            <mesh position={[0, 0, 0.05]}><planeGeometry args={[8.8, 2.0]} /><meshBasicMaterial color={L.skyBot} /></mesh>
          </group>
          {[-3.2, 0, 3.2].map((x, i) => (
            <group key={i} position={[x, 0, -2.2]}>
              <Box p={[0, 0.75, 0]} s={[1.9, 0.06, 0.85]} c="#f4f4f4" />
              <Box p={[-0.85, 0.37, 0]} s={[0.06, 0.74, 0.8]} c="#cfd4db" /><Box p={[0.85, 0.37, 0]} s={[0.06, 0.74, 0.8]} c="#cfd4db" />
              <Box p={[0, 1.15, -0.2]} s={[0.9, 0.55, 0.05]} c="#1f2430" /><Box p={[0, 1.15, -0.17]} s={[0.82, 0.47, 0.01]} c="#4aa8ff" e="#4aa8ff" ei={0.6} />
              <Chair p={[0, 0, 0.7]} ry={Math.PI} c="#3c4250" />
            </group>
          ))}
          <Box p={[-6.85, 2.2, -0.5]} s={[0.05, 1.4, 2.4]} c="#ffffff" />
          <Plant p={[6, 0, -2.5]} /><Plant p={[-6, 0, -2.5]} />
        </Room>
      )}
      {set === "classroom" && (
        <Room wall="#f1ead8" floor="#b99a74" sky={L.skyTop} windowX={4.6}>
          <Box p={[-1, 2.2, -3.05]} s={[5, 1.8, 0.06]} c="#2f5d48" />
          <Box p={[-1, 1.25, -2.95]} s={[5, 0.06, 0.18]} c="#8a6a4a" />
          {[-3, 0, 3].map((x) => [1.8, 3.4].map((z) => (
            <group key={`${x}${z}`} position={[x, 0, z]}><Box p={[0, 0.72, 0]} s={[1.1, 0.05, 0.6]} c="#c79a64" />
              <Box p={[0, 0.36, 0]} s={[0.9, 0.7, 0.05]} c="#7d8790" /></group>)))}
          <Box p={[3, 0.5, -2.3]} s={[1.6, 1.0, 0.7]} c="#8b5e3c" />
        </Room>
      )}
      {set === "cafe" && (
        <Room wall="#f2e1cb" floor="#9c6b4a" sky={L.skyTop} windowX={4.2}>
          <Box p={[-1.8, 0.55, -2.4]} s={[5, 1.1, 0.8]} c="#6b4430" /><Box p={[-1.8, 1.12, -2.4]} s={[5.1, 0.06, 0.9]} c="#e9e2d6" />
          <Box p={[-3.2, 1.45, -2.5]} s={[0.6, 0.6, 0.45]} c="#bfc3c9" /><Box p={[-2.2, 1.3, -2.5]} s={[0.25, 0.3, 0.25]} c="#d45d3c" />
          <Box p={[-1.8, 2.8, -3.05]} s={[3.2, 1.1, 0.06]} c="#2d2a2a" />
          {[0, 1, 2].map((i) => <Box key={i} p={[-2.6 + i * 0.4, 3.0 - i * 0.22, -3.0]} s={[1.6 - i * 0.3, 0.07, 0.02]} c="#f6f0e0" e="#f6f0e0" ei={0.4} />)}
          {[-4.5, 4.5].map((x) => (<group key={x} position={[x, 0, 0.6]}><Cyl p={[0, 0.38, 0]} r={0.06} h={0.76} c="#333" />
            <Cyl p={[0, 0.77, 0]} r={0.55} h={0.05} c="#f0e6d6" /><Chair p={[-0.8, 0, 0]} ry={Math.PI / 2} /><Chair p={[0.8, 0, 0]} ry={-Math.PI / 2} /></group>))}
          {[-3, -0.6].map((x) => (<group key={x} position={[x, 3.6, -1.6]}><Cyl p={[0, 0.6, 0]} r={0.01} h={1.2} c="#333" />
            <Cyl p={[0, 0, 0]} r={0.08} r2={0.3} h={0.25} c="#2c3e50" /><Sph p={[0, -0.12, 0]} r={0.08} c="#fff2c0" e="#ffd77a" ei={1.5} /></group>))}
          <Plant p={[6.2, 0, -2.4]} />
        </Room>
      )}
      {set === "street" && (
        <group>
          <Ground c="#4a4f58" size={[80, 80]} />
          <Box p={[0, 0.06, 1.4]} s={[80, 0.12, 4.2]} c="#c4bdb1" /><Box p={[0, 0.07, -0.7]} s={[80, 0.14, 0.15]} c="#e8e3da" />
          {Array.from({ length: 16 }, (_, i) => <Box key={i} p={[-30 + i * 4, 0.011, -2.4]} s={[1.6, 0.01, 0.12]} c="#f5f1e6" />)}
          <Box p={[0, 0.06, -5.2]} s={[80, 0.12, 2]} c="#c4bdb1" />
          <Skyline z={-6.3} night={night} seed={11} n={10} spread={44} />
          <Skyline z={-16} night={night} seed={29} n={12} spread={70} scale={1.6} />
          {[-6, 0, 6].map((x) => <Lamp key={x} p={[x, 0, 2.9]} on={tod !== "day"} />)}
          <Tree p={[-9, 0, 3.0]} s={0.8} /><Tree p={[9, 0, 3.0]} s={0.8} />
          <group position={[4.5, 0, -2.6]}>
            <Box p={[0, 0.55, 0]} s={[3.6, 0.7, 1.6]} c="#d9483b" /><Box p={[-0.2, 1.15, 0]} s={[2.0, 0.6, 1.5]} c="#d9483b" />
            <Box p={[-0.2, 1.15, 0.0]} s={[1.9, 0.5, 1.52]} c="#9fd3ff" e="#9fd3ff" ei={0.2} />
            {[[-1.2, 0.8], [1.2, 0.8], [-1.2, -0.8], [1.2, -0.8]].map(([x, z], i) => (
              <mesh key={i} position={[x, 0.32, z]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.32, 0.32, 0.22, 20]} /><Toon color="#1d1d22" /></mesh>))}
          </group>
        </group>
      )}
      {set === "park" && (
        <group>
          <Ground c="#83c96d" size={[90, 90]} />
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 1]}><planeGeometry args={[60, 2.6]} /><meshToonMaterial color="#e6d3a6" /></mesh>
          <Tree p={[-5, 0, -3.5]} /><Tree p={[-1, 0, -5.5]} s={1.2} c="#5bb46a" /><Tree p={[4.5, 0, -4.5]} s={1.1} c="#3f9e55" />
          <Tree p={[-9, 0, -1.5]} s={0.9} /><Tree p={[9, 0, -1]} s={0.9} c="#5bb46a" />
          <Sph p={[-20, -6, -30]} r={14} c="#6cb35c" /><Sph p={[10, -8, -34]} r={16} c="#5fa852" />
          <mesh rotation-x={-Math.PI / 2} position={[5, 0.02, -1.8]}><circleGeometry args={[1.6, 36]} /><meshToonMaterial color="#5cb8e6" /></mesh>
          <group position={[-2.5, 0, -1.2]}>
            <Box p={[0, 0.45, 0]} s={[2, 0.08, 0.5]} c="#9a6a45" /><Box p={[0, 0.8, -0.24]} s={[2, 0.5, 0.06]} c="#9a6a45" />
            <Box p={[-0.85, 0.22, 0]} s={[0.08, 0.44, 0.45]} c="#333" /><Box p={[0.85, 0.22, 0]} s={[0.08, 0.44, 0.45]} c="#333" />
          </group>
          <Lamp p={[2, 0, -0.9]} on={tod !== "day"} />
          {Array.from({ length: 14 }, (_, i) => <Sph key={i} p={[-7 + i * 1.1, 0.12, 2.9 + (i % 3) * 0.3]} r={0.1} c={["#ff6b8a", "#ffd166", "#ffffff"][i % 3]} />)}
        </group>
      )}
      {set === "rooftop" && (
        <group>
          <Ground c="#6f7280" size={[24, 14]} y={0} />
          <Box p={[0, 0.5, -3]} s={[24, 1.0, 0.2]} c="#8a8d99" />
          <Cyl p={[-5, 1.6, -1.8]} r={0.9} h={2.2} c="#a7aab6" /><Cyl p={[-5, 2.9, -1.8]} r={1.0} r2={0.2} h={0.5} c="#8a8d99" />
          <Box p={[5, 0.6, -2]} s={[1.6, 1.2, 1.2]} c="#9ea1ad" />
          <Skyline z={-10} night={night} seed={41} n={14} spread={60} scale={1.3} />
          <Skyline z={-24} night={night} seed={57} n={16} spread={90} scale={2} />
          {Array.from({ length: 8 }, (_, i) => <Sph key={i} p={[-7 + i * 2, 1.05, -2.95]} r={0.06} c="#ffe28a" e="#ffe28a" ei={night ? 2 : 0.2} />)}
        </group>
      )}
    </group>
  );
};
