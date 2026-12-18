// Synapse Explorer: YouTube channel banner (2560x1440, 1 frame).
// Everything important sits in YouTube's mobile safe strip (centre 1546x423); extra cast members fill the desktop/TV width.
import React, { useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { Action, Expr, actionPose } from "./rig";
import { Stickman } from "./Stickman";
import { SetView } from "./sets";
import castJson from "./cast.json";

type C = { id: string; color: string; accent: string; head?: string; torso?: string; scale?: number };
const CAST: C[] = [...(castJson.cast as C[]), { id: "pip", color: "#b9c6d2", accent: "#36c2ff", head: "headphones", scale: 0.62 }];
const by = (id: string) => CAST.find((c) => c.id === id)!;

// x: screen left is negative. Inner four stay inside the mobile safe strip.
const LINEUP: { id: string; x: number; z: number; act: Action; expr: Expr; face: number }[] = [
  { id: "ray", x: -3.45, z: -0.7, act: "idle", expr: "happy", face: 28 },
  { id: "gus", x: -2.8, z: -0.4, act: "think", expr: "thinking", face: 24 },
  { id: "lily", x: -2.1, z: -0.15, act: "point", expr: "surprised", face: 20 },
  { id: "max", x: -1.45, z: 0.15, act: "wave", expr: "happy", face: 14 },
  { id: "pip", x: 1.4, z: 0.15, act: "wave", expr: "happy", face: -14 },
  { id: "mia", x: 2.0, z: -0.1, act: "cheer", expr: "happy", face: -18 },
  { id: "rex", x: 2.75, z: -0.4, act: "idle", expr: "smirk", face: -24 },
  { id: "bolt", x: 3.45, z: -0.7, act: "idle", expr: "thinking", face: -28 },
];

const Cam: React.FC = () => {
  const { camera } = useThree(); const c = camera as import("three").PerspectiveCamera;
  c.position.set(0, 1.5, 7.6); c.fov = 30; c.updateProjectionMatrix(); c.lookAt(0, 1.5, 0);
  return null;
};

export const SynapseBanner: React.FC = () => {
  const [h] = useState(() => delayRender("banner fonts"));
  useEffect(() => {
    new FontFace("SynInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load()
      .then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={2560} height={1440} linear={false} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Cam />
        <SetView set="rooftop" tod="sunset" />
        {LINEUP.map((m, i) => {
          const c = by(m.id);
          return <Stickman key={m.id} pose={actionPose(m.act, 0.35, i + 1)} color={c.color} accent={c.accent} head={c.head as never} torso={c.torso as never}
            expr={m.expr} talk={0} blink={0} position={[m.x, 0, m.z]} facing={m.face} scale={c.scale ?? 1} />;
        })}
      </ThreeCanvas>
      {/* readability glow behind the title, centred on the safe strip */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 620px 300px at 50% 50%, rgba(8,10,30,.78) 0%, rgba(8,10,30,.45) 55%, rgba(8,10,30,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, height: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "SynInter", fontWeight: 900, color: "#fff", textAlign: "center" }}>
        <div style={{ fontSize: 34, letterSpacing: 6, color: "#ffe14d", WebkitTextStroke: "3px #000", paintOrder: "stroke fill" }}>A NEW 3D STICKMAN MYSTERY</div>
        <div style={{ fontSize: 120, lineHeight: 1.0, letterSpacing: 2, WebkitTextStroke: "12px #000", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,.5)" }}>SYNAPSE</div>
        <div style={{ fontSize: 120, lineHeight: 1.0, letterSpacing: 2, color: "#5fd0ff", WebkitTextStroke: "12px #000", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,.5)" }}>EXPLORER</div>
        <div style={{ marginTop: 14, fontSize: 40, padding: "6px 28px", background: "#ff2d3d", border: "5px solid #000", borderRadius: 14 }}>EVERY DAY · NEW EPISODE</div>
      </div>
    </AbsoluteFill>
  );
};
