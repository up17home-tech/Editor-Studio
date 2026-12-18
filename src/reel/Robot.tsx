import type { CSSProperties } from "react";
import { useCurrentFrame } from "remotion";
import { CHAPTERS, TRACK_NODES } from "./data";
import { Icon } from "./Icons";
import { alpha, BEAT_FRAMES, C, INTRO_FRAMES } from "./theme";

export const RobotArt: React.FC<{
  readonly width: number;
  readonly blink?: number;
  readonly style?: CSSProperties;
}> = ({ width, blink = 1, style }) => {
  const eyeH = 4 * blink;
  const eyeY = 14 + (4 - eyeH) / 2;

  return (
    <svg
      width={width}
      height={(44 / 34) * width}
      viewBox="0 0 34 44"
      shapeRendering="crispEdges"
      style={{ display: "block", ...style }}
    >
      {/* antenna */}
      <rect x="15.5" y="2" width="3" height="6" fill="#B91C1C" />
      <rect x="13" y="0" width="8" height="5" fill="#EF4444" />
      <rect x="14" y="1" width="3" height="2" fill="#FCA5A5" />
      {/* ears */}
      <rect x="0" y="13" width="3" height="6" fill="#B91C1C" />
      <rect x="31" y="13" width="3" height="6" fill="#B91C1C" />
      {/* head */}
      <rect x="3" y="8" width="28" height="14" fill="#EF4444" />
      <rect x="5" y="9" width="24" height="3" fill="#F87171" />
      <rect x="5" y="20" width="24" height="2" fill="#DC2626" />
      {/* visor */}
      <rect x="7" y="12" width="20" height="8" fill="#1F2937" />
      <rect x="9" y="13" width="16" height="1" fill="#374151" />
      <rect x="11" y={eyeY} width="4" height={eyeH} fill="#7DD3FC" />
      <rect x="19" y={eyeY} width="4" height={eyeH} fill="#7DD3FC" />
      {/* arms */}
      <rect x="3" y="24" width="5" height="10" fill="#DC2626" />
      <rect x="26" y="24" width="5" height="10" fill="#DC2626" />
      <rect x="3" y="33" width="5" height="4" fill="#B91C1C" />
      <rect x="26" y="33" width="5" height="4" fill="#B91C1C" />
      {/* body */}
      <rect x="9" y="23" width="16" height="13" fill="#EF4444" />
      <rect x="10" y="24" width="14" height="2" fill="#F87171" />
      <rect x="13" y="26" width="8" height="7" fill="#1F2937" />
      <rect x="15" y="28" width="4" height="2" fill="#6EE7B7" />
      <rect x="15" y="31" width="2" height="1" fill="#34D399" />
      {/* legs */}
      <rect x="11" y="36" width="4" height="5" fill="#B91C1C" />
      <rect x="19" y="36" width="4" height="5" fill="#B91C1C" />
      <rect x="8" y="40" width="8" height="3" fill="#7F1D1D" />
      <rect x="18" y="40" width="8" height="3" fill="#7F1D1D" />
    </svg>
  );
};

export const RobotAvatar: React.FC<{ readonly size: number }> = ({ size }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: "#FEF2F2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <RobotArt width={size * 0.64} style={{ marginTop: 2 }} />
    </div>
  );
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const NODE_Y = 792;
const TRACK_TOP = 726;

type RobotState = {
  readonly x: number;
  readonly from: number;
  readonly active: number;
  readonly hop: number;
  readonly tilt: number;
};

const robotStateAt = (frame: number): RobotState => {
  let from = 288;
  let x = 288;
  let active = 1;
  let hop = 0;
  let tilt = 0;

  for (let i = 0; i < CHAPTERS.length; i++) {
    const start = INTRO_FRAMES + i * BEAT_FRAMES;
    if (frame < start) {
      break;
    }
    const targetIndex = i % TRACK_NODES.length;
    const target = TRACK_NODES[targetIndex].x;
    const p = clamp((frame - start) / 14, 0, 1);
    x = from + (target - from) * easeOutCubic(p);
    active = targetIndex;
    hop = Math.sin(Math.PI * p) * 9;
    tilt = Math.sin(Math.PI * p) * (target > from ? 4 : -4);
    if (p >= 1) {
      from = target;
    }
  }

  const outroStart = INTRO_FRAMES + CHAPTERS.length * BEAT_FRAMES;
  if (frame >= outroStart) {
    const p = clamp((frame - outroStart) / 16, 0, 1);
    x = from + (288 - from) * easeOutCubic(p);
    active = 1;
    hop = Math.sin(Math.PI * p) * 9;
    tilt = Math.sin(Math.PI * p) * (288 > from ? 4 : -4);
  }

  return { x, from, active, hop, tilt };
};

const blinkAt = (frame: number) => {
  const t = frame % 86;
  if (t === 78) return 0.15;
  if (t === 79) return 0.15;
  if (t === 80) return 0.55;
  return 1;
};

export const RobotTrack: React.FC<{ readonly accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const state = robotStateAt(frame);
  const blink = blinkAt(frame);

  const trailLeft = Math.min(state.from, state.x);
  const trailWidth = Math.abs(state.x - state.from);

  return (
    <>
      {/* dotted workflow rail */}
      <svg
        width={576}
        height={140}
        viewBox="0 0 576 140"
        style={{ position: "absolute", left: 0, top: TRACK_TOP }}
      >
        <defs>
          <clipPath id="route-trail">
            <rect x={trailLeft} y={58} width={trailWidth} height={20} />
          </clipPath>
        </defs>
        <line
          x1={96}
          y1={NODE_Y - TRACK_TOP}
          x2={480}
          y2={NODE_Y - TRACK_TOP}
          stroke="#CBD5E1"
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeDasharray="0.4 10"
        />
        <line
          x1={96}
          y1={NODE_Y - TRACK_TOP}
          x2={480}
          y2={NODE_Y - TRACK_TOP}
          stroke={accent}
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeDasharray="0.4 10"
          clipPath="url(#route-trail)"
        />
      </svg>

      {/* connector from the card down to the rail */}
      <div
        style={{
          position: "absolute",
          left: 286,
          top: 722,
          width: 4,
          height: 52,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {[0, 1, 2, 3].map((dot) => (
          <span
            key={dot}
            style={{
              width: 3,
              height: 3,
              borderRadius: 9,
              background: alpha(accent, 0.5),
            }}
          />
        ))}
      </div>

      {TRACK_NODES.map((node, index) => {
        const isActive = index === state.active;
        const pulse = (Math.sin(frame / 5) + 1) / 2;
        return (
          <div key={node.label}>
            <div
              style={{
                position: "absolute",
                left: node.x - 24,
                top: NODE_Y - 24,
                width: 48,
                height: 48,
                borderRadius: 15,
                background: "#FFFFFF",
                border: `2px solid ${isActive ? accent : "#E2E8F0"}`,
                boxShadow: isActive
                  ? `0 0 0 ${5 + pulse * 3}px ${alpha(accent, 0.12)}, 0 8px 18px ${alpha(
                      C.ink,
                      0.1,
                    )}`
                  : `0 6px 14px ${alpha(C.ink, 0.07)}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon
                name={node.icon}
                size={20}
                color={isActive ? accent : "#94A3B8"}
                strokeWidth={2.1}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: node.x - 62,
                top: NODE_Y + 33,
                width: 124,
                textAlign: "center",
                fontSize: 9.5,
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: isActive ? C.ink : "#94A3B8",
              }}
            >
              {node.label}
            </div>
          </div>
        );
      })}

      {/* robot ground shadow */}
      <div
        style={{
          position: "absolute",
          left: state.x - 24,
          top: NODE_Y - 7,
          width: 48,
          height: 11,
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${alpha(C.ink, 0.2)}, ${alpha(
            C.ink,
            0,
          )})`,
          opacity: 1 - state.hop / 24,
        }}
      />

      {/* pixel robot */}
      <div
        style={{
          position: "absolute",
          left: state.x - 21,
          top: NODE_Y - 54 - state.hop,
          width: 42,
          rotate: `${state.tilt}deg`,
          transformOrigin: "50% 100%",
          filter: `drop-shadow(0 6px 6px ${alpha(C.ink, 0.16)})`,
        }}
      >
        <RobotArt width={42} blink={blink} />
      </div>
    </>
  );
};
