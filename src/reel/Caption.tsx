import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./theme";

const fontSizeFor = (line: string) => {
  if (line.length > 18) return 42;
  if (line.length > 15) return 46;
  if (line.length > 12) return 52;
  return 56;
};

export const Caption: React.FC<{
  readonly lines: readonly string[];
  readonly instant?: boolean;
}> = ({ lines, instant = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const longest = lines.reduce((max, line) => Math.max(max, line.length), 0);
  const size = fontSizeFor("x".repeat(longest));

  return (
    <div
      style={{
        position: "absolute",
        left: 18,
        right: 18,
        bottom: 228,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
      }}
    >
      {lines.map((line, index) => {
        const start = (instant ? -20 : 3) + index * 3;
        const appear = spring({
          frame: Math.max(0, frame - start),
          fps,
          config: { damping: 14, mass: 0.55, stiffness: 170 },
        });
        return (
          <div
            key={line}
            style={{
              position: "relative",
              textAlign: "center",
              opacity: interpolate(frame, [start, start + 4], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: `0px ${interpolate(appear, [0, 1], [36, 0])}px`,
              scale: interpolate(appear, [0, 1], [0.86, 1]),
            }}
          >
            <div
              aria-hidden
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                fontSize: size,
                lineHeight: 1.06,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                whiteSpace: "nowrap",
                textTransform: "lowercase",
                color: C.ink,
                WebkitTextStroke: `${size * 0.105}px #111827`,
                textShadow: `7px 8px 0 ${C.red}`,
              }}
            >
              {line}
            </div>
            <div
              style={{
                position: "relative",
                zIndex: 1,
                fontSize: size,
                lineHeight: 1.06,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                whiteSpace: "nowrap",
                textTransform: "lowercase",
                color: "#FFFFFF",
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
    </div>
  );
};
