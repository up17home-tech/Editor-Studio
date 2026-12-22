import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CardShell, ChapterPill, CornerBadge, MicroLabel } from "./Card";
import { Icon } from "./Icons";
import { alpha, C } from "./theme";

const PROOF = [
  "Clients never see a key",
  "Your team only approves",
  "Runs 24×7 in the background",
];

export const OutroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = C.green;

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, mass: 0.7, stiffness: 140 },
  });
  const checkIn = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: { damping: 11, mass: 0.6, stiffness: 160 },
  });
  const ctaPulse = 1 + (Math.sin(frame / 6) + 1) * 0.006;

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 158,
        width: 496,
        height: 558,
        opacity: interpolate(frame, [0, 5], [0.55, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: `0px ${interpolate(enter, [0, 1], [26, 0])}px`,
        scale: interpolate(enter, [0, 1], [0.978, 1]),
      }}
    >
      <CardShell accent={accent}>
        <ChapterPill accent={accent} left="YOUR TURN" right="7 DAY SETUP" />
        <CornerBadge accent={accent} icon="check" />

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
          <MicroLabel accent={accent} text="the next step" />

          <div
            style={{
              marginTop: 12,
              width: 58,
              height: 58,
              borderRadius: 20,
              background: alpha(accent, 0.13),
              border: `1.5px solid ${alpha(accent, 0.3)}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              scale: interpolate(checkIn, [0, 1], [0.4, 1]),
              opacity: interpolate(checkIn, [0, 1], [0, 1]),
            }}
          >
            <Icon name="check" size={28} color={accent} strokeWidth={2.6} />
          </div>

          <div
            style={{
              marginTop: 12,
              textAlign: "center",
              fontSize: 33,
              fontWeight: 900,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
              color: C.ink,
              opacity: interpolate(frame, [5, 11], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: `0px ${interpolate(frame, [5, 15], [14, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px`,
            }}
          >
            Your setup, ready.
          </div>

          <div
            style={{
              marginTop: 8,
              maxWidth: 372,
              textAlign: "center",
              fontSize: 12,
              lineHeight: 1.5,
              color: C.muted,
              opacity: interpolate(frame, [8, 14], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            13 workflows, built around your business, live in 7 days.
          </div>

          <div
            style={{
              width: "100%",
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              gap: 7,
            }}
          >
            {PROOF.map((item, index) => {
              const appear = spring({
                frame: Math.max(0, frame - (13 + index * 4)),
                fps,
                config: { damping: 17, mass: 0.5, stiffness: 170 },
              });
              return (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    height: 44,
                    padding: "0 14px",
                    borderRadius: 13,
                    background: "#F8FAFC",
                    border: "1px solid #F0F3F7",
                    opacity: interpolate(appear, [0, 1], [0, 1]),
                    translate: `${interpolate(appear, [0, 1], [-12, 0])}px 0px`,
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 99,
                      background: alpha(accent, 0.15),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="check" size={11} color="#059669" strokeWidth={3} />
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      letterSpacing: "-0.01em",
                      color: C.ink,
                    }}
                  >
                    {item}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: "auto",
              width: "100%",
              scale: ctaPulse,
              height: 58,
              borderRadius: 16,
              background: C.ink,
              boxShadow: `0 14px 26px ${alpha(C.ink, 0.24)}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 10px 0 20px",
              opacity: interpolate(frame, [26, 33], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: `0px ${interpolate(frame, [26, 36], [12, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px`,
            }}
          >
            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  fontSize: 8,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.55)",
                }}
              >
                dm us
              </div>
              <div
                style={{
                  marginTop: 3,
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: "-0.01em",
                  color: "#FFFFFF",
                }}
              >
                “AUTOMATE”
              </div>
            </div>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: "rgba(255,255,255,0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="arrow" size={19} color="#FFFFFF" strokeWidth={2.2} />
            </div>
          </div>
        </div>
      </CardShell>
    </div>
  );
};
