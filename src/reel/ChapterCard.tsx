import {
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Chapter } from "./data";
import { CardShell, ChapterPill, CornerBadge, LiveDot, MicroLabel } from "./Card";
import { Icon } from "./Icons";
import { alpha, C } from "./theme";

export const ChapterCard: React.FC<{
  readonly chapter: Chapter;
  readonly index: number;
}> = ({ chapter, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { accent } = chapter;

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, mass: 0.7, stiffness: 140 },
  });

  const pillIn = spring({
    frame: Math.max(0, frame - 1),
    fps,
    config: { damping: 13, mass: 0.5, stiffness: 180 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 158,
        width: 496,
        height: 558,
        translate: `0px ${interpolate(enter, [0, 1], [16, 0])}px`,
        scale: interpolate(enter, [0, 1], [0.992, 1]),
      }}
    >
      <CardShell accent={accent}>
        <div style={{ scale: interpolate(pillIn, [0, 1], [0.6, 1]) }}>
          <ChapterPill
            accent={accent}
            left={`${chapter.no} / 10`}
            right={chapter.tag}
          />
        </div>
        <CornerBadge accent={accent} icon={chapter.rows[0]?.icon ?? "sparkle"} />

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            padding: "36px 24px 20px",
          }}
        >
          <MicroLabel accent={accent} text={`Service ${chapter.no}`} />

          <div
            style={{
              marginTop: 8,
              textAlign: "center",
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: "-0.035em",
              lineHeight: 1.12,
              color: C.ink,
            }}
          >
            {chapter.title}
          </div>

          <div
            style={{
              marginTop: 7,
              textAlign: "center",
              fontSize: 12,
              lineHeight: 1.45,
              color: C.muted,
              padding: "0 18px",
            }}
          >
            {chapter.sub}
          </div>

          <div
            style={{
              margin: "15px 0 11px",
              borderTop: "1.5px dashed #E5E9EF",
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {chapter.rows.map((row, rowIndex) => {
              const start = 5 + rowIndex * 3;
              const appear = spring({
                frame: Math.max(0, frame - start),
                fps,
                config: { damping: 18, mass: 0.55, stiffness: 170 },
              });
              const toggle = spring({
                frame: Math.max(0, frame - (10 + rowIndex * 3)),
                fps,
                config: { damping: 13, mass: 0.4, stiffness: 170 },
              });

              return (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 11,
                    height: 61,
                    padding: "0 13px 0 11px",
                    borderRadius: 15,
                    background: rowIndex % 2 === 0 ? "#F8FAFC" : "#FCFDFE",
                    border: "1px solid #F0F3F7",
                    translate: `0px ${interpolate(appear, [0, 1], [8, 0])}px`,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 11,
                      background: alpha(accent, 0.13),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name={row.icon} size={18} color={accent} strokeWidth={2.1} />
                  </div>
                  <div
                    style={{
                      flex: 1,
                      fontSize: 14.5,
                      fontWeight: 600,
                      letterSpacing: "-0.015em",
                      color: C.ink,
                    }}
                  >
                    {row.label}
                  </div>
                  <div
                    style={{
                      position: "relative",
                      width: 38,
                      height: 22,
                      borderRadius: 99,
                      background: interpolateColors(toggle, [0, 1], [
                        "#E2E8F0",
                        accent,
                      ]),
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 3,
                        left: 3,
                        width: 16,
                        height: 16,
                        borderRadius: 99,
                        background: "#FFFFFF",
                        boxShadow: `0 1px 3px ${alpha(C.ink, 0.28)}`,
                        translate: `${toggle * 16}px 0px`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: "auto",
              display: "flex",
              alignItems: "center",
              height: 58,
              padding: "0 16px",
              borderRadius: 16,
              background: "#F8FAFC",
              border: "1px solid #F0F3F7",

            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: "-0.035em",
                  lineHeight: 1.02,
                  color: C.ink,
                }}
              >
                {chapter.metric.value}
              </div>
              <div
                style={{
                  marginTop: 3,
                  fontSize: 8.5,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: C.muted,
                }}
              >
                {chapter.metric.label}
              </div>
            </div>

            <div
              style={{
                width: 1,
                height: 30,
                borderLeft: "1.5px dashed #DCE1E8",
                margin: "0 14px",
              }}
            />

            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <LiveDot frame={frame} color={C.green} />
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: C.ink }}>
                  Running
                </div>
                <div style={{ fontSize: 9.5, color: C.muted, marginTop: 2 }}>
                  {chapter.metric.note}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardShell>
    </div>
  );
};
