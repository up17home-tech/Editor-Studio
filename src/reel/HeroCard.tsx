import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CardShell, ChapterPill, CornerBadge, MicroLabel } from "./Card";
import { Icon, type IconName } from "./Icons";
import { RobotArt } from "./Robot";
import { alpha, C } from "./theme";

const CAPABILITIES: readonly { icon: IconName; label: string }[] = [
  { icon: "pin", label: "Lead gen" },
  { icon: "calendar", label: "Bookings" },
  { icon: "chat", label: "WhatsApp" },
  { icon: "mail", label: "Email" },
  { icon: "headset", label: "Support" },
  { icon: "file", label: "Invoices" },
];

const STATS = [
  { value: "13", label: "workflows" },
  { value: "7", label: "setup days" },
  { value: "0", label: "client keys" },
];

export const HeroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = C.teal;

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, mass: 0.7, stiffness: 140 },
  });
  const robotIn = spring({
    frame: Math.max(0, frame - 0),
    fps,
    config: { damping: 12, mass: 0.6, stiffness: 150 },
  });

  const bob = Math.sin(frame / 9) * 2.4;

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 158,
        width: 496,
        height: 558,
        translate: `0px ${interpolate(enter, [0, 1], [12, 0])}px`,
        scale: interpolate(enter, [0, 1], [0.995, 1]),
      }}
    >
      <CardShell accent={accent}>
        <ChapterPill accent={accent} left="13 SERVICES" right="DONE FOR YOU" />
        <CornerBadge accent={accent} icon="sparkle" />

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "36px 24px 20px",
          }}
        >
          <MicroLabel accent={accent} text="business automation studio" />

          <div
            style={{
              marginTop: 10,
              textAlign: "center",
              fontSize: 41,
              fontWeight: 900,
              letterSpacing: "-0.045em",
              lineHeight: 1.02,
              color: C.ink,
              opacity: 1,
            }}
          >
            Your business,
            <br />
            on autopilot.
          </div>

          <div
            style={{
              marginTop: 8,
              maxWidth: 340,
              textAlign: "center",
              fontSize: 12,
              lineHeight: 1.5,
              color: C.muted,
              opacity: 1,
            }}
          >
            We build the workflows. You keep running the business.
          </div>

          <div
            style={{
              position: "relative",
              width: "100%",
              height: 158,
              marginTop: 6,
              opacity: 1,
              scale: interpolate(robotIn, [0, 1], [0.82, 1]),
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 14,
                translate: "-50% 0px",
                width: 132,
                height: 132,
                borderRadius: 999,
                border: `1.6px dashed ${alpha(accent, 0.45)}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 30,
                translate: `-50% ${bob}px`,
              }}
            >
              <RobotArt width={74} />
            </div>
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 8,
                translate: "-50% 0px",
                width: 150,
                height: 20,
                borderRadius: "50%",
                background: `radial-gradient(closest-side, ${alpha(C.ink, 0.16)}, ${alpha(
                  C.ink,
                  0,
                )})`,
              }}
            />

            <div
              style={{
                position: "absolute",
                left: 16,
                top: 36,
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 10px",
                borderRadius: 999,
                background: "#FFFFFF",
                border: `1px solid ${alpha(accent, 0.3)}`,
                boxShadow: `0 6px 14px ${alpha(C.ink, 0.08)}`,
                fontSize: 10,
                fontWeight: 700,
                color: C.ink,
                translate: `0px ${Math.sin(frame / 11) * 3}px`,
              }}
            >
              <Icon name="bolt" size={11} color={accent} strokeWidth={2.3} />
              leads →
            </div>

            <div
              style={{
                position: "absolute",
                right: 14,
                top: 52,
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 10px",
                borderRadius: 999,
                background: "#FFFFFF",
                border: `1px solid ${alpha(accent, 0.3)}`,
                boxShadow: `0 6px 14px ${alpha(C.ink, 0.08)}`,
                fontSize: 10,
                fontWeight: 700,
                color: C.ink,
                translate: `0px ${Math.sin(frame / 11 + 2) * 3}px`,
              }}
            >
              <Icon name="clock" size={11} color={accent} strokeWidth={2.3} />
              24×7
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 7,
              marginTop: 6,
            }}
          >
            {CAPABILITIES.map((cap, index) => {
              const appear = spring({
                frame: Math.max(0, frame - 1 - index * 2),
                fps,
                config: { damping: 16, mass: 0.45, stiffness: 180 },
              });
              return (
                <div
                  key={cap.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 11px",
                    borderRadius: 999,
                    background: "#FFFFFF",
                    border: "1px solid #E6EBF1",
                    boxShadow: `0 3px 8px ${alpha(C.ink, 0.05)}`,
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: C.ink,
                    opacity: interpolate(appear, [0, 1], [0, 1]),
                    translate: `0px ${interpolate(appear, [0, 1], [10, 0])}px`,
                  }}
                >
                  <Icon name={cap.icon} size={12} color={accent} strokeWidth={2.2} />
                  {cap.label}
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: "auto",
              width: "100%",
              height: 58,
              borderRadius: 16,
              background: "#F8FAFC",
              border: "1px solid #F0F3F7",
              display: "flex",
              alignItems: "center",
              opacity: interpolate(frame, [8, 14], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            {STATS.map((stat, index) => (
              <div
                key={stat.label}
                style={{
                  flex: 1,
                  textAlign: "center",
                  borderLeft: index === 0 ? "none" : "1.5px dashed #DCE1E8",
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    lineHeight: 1,
                    color: C.ink,
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    marginTop: 5,
                    fontSize: 8,
                    fontWeight: 700,
                    letterSpacing: "0.13em",
                    textTransform: "uppercase",
                    color: C.muted,
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardShell>
    </div>
  );
};
