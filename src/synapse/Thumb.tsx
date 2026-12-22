// Synapse Explorer — YouTube thumbnail (1280x720, 1 frame): big expressive 3D close-up + bold 2–4 word hook.
import React, { useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { Action, Expr, actionPose } from "./rig";
import { Stickman } from "./Stickman";
import { SetView, SetId, Tod } from "./sets";
import { Episode } from "./types";

export type ThumbSpec = {
  set: SetId; tod: Tod; text: string;
  hero: { id: string; act: Action; expr: Expr };
  side?: { id: string; act: Action; expr: Expr };
};

const Cam: React.FC = () => {
  const { camera } = useThree(); const c = camera as import("three").PerspectiveCamera;
  c.position.set(-0.55, 1.55, 2.6); c.fov = 40; c.updateProjectionMatrix(); c.lookAt(0.55, 1.28, 0);
  return null;
};

export const SynapseThumb: React.FC<{ ep: Episode; thumb?: ThumbSpec }> = ({ ep, thumb }) => {
  const [h] = useState(() => delayRender("thumb fonts"));
  useEffect(() => {
    new FontFace("SynInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load()
      .then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const sc = ep.scenes[0];
  const t: ThumbSpec = thumb ?? {
    set: sc.set, tod: sc.tod, text: ep.title.toUpperCase(),
    hero: { id: ep.cast[0].id, act: "shocked", expr: "surprised" },
  };
  const cast = Object.fromEntries(ep.cast.map((c) => [c.id, c]));
  const hero = cast[t.hero.id] ?? ep.cast[0]; const side = t.side ? cast[t.side.id] : undefined;
  const words = t.text.split(/\s+/).slice(0, 5);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1280} height={720} linear={false} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Cam />
        <SetView set={t.set} tod={t.tod} />
        <Stickman pose={actionPose(t.hero.act, 0.4, 1)} color={hero.color} accent={hero.accent} head={hero.head} torso={hero.torso}
          expr={t.hero.expr} talk={0} blink={0} position={[0, 0, 0]} facing={18} scale={hero.scale ?? 1} />
        {side && t.side && <Stickman pose={actionPose(t.side.act, 0.4, 2)} color={side.color} accent={side.accent} head={side.head} torso={side.torso}
          expr={t.side.expr} talk={0} blink={0} position={[1.45, 0, -0.9]} facing={-25} scale={side.scale ?? 1} />}
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 35%, rgba(0,0,0,.55) 100%)" }} />
      <div style={{ position: "absolute", right: 40, top: 70, width: 640, display: "flex", flexDirection: "column", alignItems: "flex-end", transform: "rotate(-3deg)" }}>
        {words.map((w, i) => (
          <div key={i} style={{ fontFamily: "SynInter", fontWeight: 900, fontSize: words.length > 3 ? 104 : 128, lineHeight: 1.0,
            color: i === words.length - 1 ? "#ffe14d" : "#ffffff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill",
            textShadow: "0 10px 0 rgba(0,0,0,.55)", textAlign: "right" }}>{w}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 28, bottom: 26, fontFamily: "SynInter", fontWeight: 900, fontSize: 40, color: "#fff",
        background: "#ff2d3d", padding: "6px 22px", borderRadius: 12, border: "4px solid #000" }}>EP {ep.number}</div>
    </AbsoluteFill>
  );
};
