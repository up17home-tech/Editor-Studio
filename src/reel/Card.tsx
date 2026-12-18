import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icons";
import { alpha, C } from "./theme";

type ShellProps = {
  readonly accent: string;
  readonly children: ReactNode;
};

export const CardShell: React.FC<ShellProps> = ({ accent, children }) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 28,
          background: C.card,
          border: `2.5px solid ${accent}`,
          boxShadow: `0 26px 60px ${alpha(C.ink, 0.11)}, 0 0 0 7px ${alpha(
            accent,
            0.09,
          )}`,
        }}
      />
      {children}
    </div>
  );
};

type PillProps = {
  readonly accent: string;
  readonly left: string;
  readonly right: string;
};

export const ChapterPill: React.FC<PillProps> = ({ accent, left, right }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: -19,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 9,
          padding: "9px 18px",
          borderRadius: 999,
          background: accent,
          boxShadow: `0 10px 22px ${alpha(accent, 0.38)}`,
        }}
      >
        <span
          style={{
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: "0.1em",
            color: "#FFFFFF",
            opacity: 0.72,
          }}
        >
          {left}
        </span>
        <span
          style={{
            width: 3.5,
            height: 3.5,
            borderRadius: 9,
            background: "rgba(255,255,255,0.65)",
          }}
        />
        <span
          style={{
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: "0.12em",
            color: "#FFFFFF",
            textTransform: "uppercase",
          }}
        >
          {right}
        </span>
      </div>
    </div>
  );
};

type BadgeProps = {
  readonly accent: string;
  readonly icon: IconName;
};

export const CornerBadge: React.FC<BadgeProps> = ({ accent, icon }) => {
  return (
    <div
      style={{
        position: "absolute",
        right: 20,
        top: -25,
        width: 52,
        height: 52,
        borderRadius: 17,
        background: "#FFFFFF",
        border: `2px solid ${accent}`,
        boxShadow: `0 10px 22px ${alpha(C.ink, 0.12)}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={icon} size={23} color={accent} strokeWidth={2.1} />
    </div>
  );
};

export const MicroLabel: React.FC<{
  readonly accent: string;
  readonly text: string;
}> = ({ accent, text }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        fontSize: 9.5,
        fontWeight: 700,
        letterSpacing: "0.19em",
        textTransform: "uppercase",
        color: C.muted,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: 9,
          background: accent,
          boxShadow: `0 0 0 3px ${alpha(accent, 0.16)}`,
        }}
      />
      {text}
    </div>
  );
};

export const LiveDot: React.FC<{ readonly frame: number; readonly color: string }> = ({
  frame,
  color,
}) => {
  const pulse = (Math.sin(frame / 5) + 1) / 2;
  return (
    <span
      style={{
        position: "relative",
        width: 9,
        height: 9,
        borderRadius: 9,
        background: color,
        display: "inline-block",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: -4 - pulse * 2,
          left: -4 - pulse * 2,
          right: -4 - pulse * 2,
          bottom: -4 - pulse * 2,
          borderRadius: 99,
          border: `1.5px solid ${alpha(color, 0.5 - pulse * 0.3)}`,
        }}
      />
      <span
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 9,
          height: 9,
          borderRadius: 9,
          background: color,
          opacity: 0.35,
          scale: 1 + pulse * 0.8,
        }}
      />
    </span>
  );
};
