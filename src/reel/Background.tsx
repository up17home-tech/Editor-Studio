import { AbsoluteFill } from "remotion";
import { alpha, C } from "./theme";

export const Background: React.FC<{ readonly accent: string }> = ({ accent }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.34) 1.1px, transparent 1.2px)",
          backgroundSize: "14px 14px",
          opacity: 0.55,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(120% 55% at 50% -6%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0) 62%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: -80,
          top: 10,
          width: 736,
          height: 660,
          background: `radial-gradient(closest-side, ${alpha(
            accent,
            0.26,
          )} 0%, ${alpha(accent, 0)} 72%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: -60,
          top: 760,
          width: 700,
          height: 320,
          background: `radial-gradient(closest-side, ${alpha(
            C.ink,
            0.07,
          )} 0%, ${alpha(C.ink, 0)} 70%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 700,
          height: 210,
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(17,24,39,0.05) 0px, rgba(17,24,39,0.05) 1px, transparent 1px, transparent 46px)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 34%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 34%, transparent 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 18,
          height: 1,
          background: alpha(C.ink, 0.04),
        }}
      />
    </AbsoluteFill>
  );
};
