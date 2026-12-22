import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CardShell, ChapterPill, MicroLabel } from "../reel/Card";
import { Icon, type IconName } from "../reel/Icons";
import { RobotArt, RobotAvatar } from "../reel/Robot";
import { alpha, C, FONT } from "../reel/theme";
import content from "./content.json";

/**
 * Data-driven reel template.
 *
 * Everything on screen comes from `content.json` — so a new reel needs only
 * new JSON, never new components. This keeps builds deterministic and fast.
 */

export const INTRO_FRAMES = 96;
export const BEAT_FRAMES = 84;
export const OUTRO_FRAMES = 96;

export const totalFrames = (chapters: number): number =>
  INTRO_FRAMES + Math.max(1, chapters) * BEAT_FRAMES + OUTRO_FRAMES;

export const FRAME_WIDTH = 576;
export const FRAME_HEIGHT = 1280;

/* ------------------------------------------------------------------ */
/* Backdrop                                                           */
/* ------------------------------------------------------------------ */
const Backdrop: React.FC<{ readonly accent: string }> = ({ accent }) => {
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: C.bg }} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${alpha("#111827", 0.16)} 1px, transparent 1.3px)`,
          backgroundSize: "14px 14px",
          opacity: 0.5,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 62% at 50% -12%, ${alpha(
            accent,
            0.18
          )} 0%, ${alpha(accent, 0)} 62%)`,
        }}
      />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Chrome                                                             */
/* ------------------------------------------------------------------ */
const TopBar: React.FC<{ readonly accent: string }> = ({ accent }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 24,
        left: 40,
        right: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 9,
            background: "#FFFFFF",
            border: `1px solid ${C.line}`,
            boxShadow: "0 3px 8px rgba(17,24,39,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <RobotAvatar size={22} />
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: "-0.01em",
            color: C.ink,
          }}
        >
          {content.brand}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 11px",
          borderRadius: 999,
          background: "#FFFFFF",
          border: `1px solid ${C.line}`,
          boxShadow: "0 3px 8px rgba(17,24,39,0.06)",
        }}
      >
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            background: alpha(accent, 0.95),
          }}
        />
        <div
          style={{
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: "0.10em",
            color: C.muted,
          }}
        >
          LIVE
        </div>
      </div>
    </div>
  );
};

const ProgressTicks: React.FC<{
  readonly count: number;
  readonly active: number;
  readonly accent: string;
}> = ({ count, active, accent }) => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 42,
        left: 40,
        right: 40,
        display: "flex",
        gap: 5,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: 3,
            borderRadius: 999,
            background: i <= active ? alpha(accent, 0.9) : alpha(C.ink, 0.12),
          }}
        />
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Caption overlay                                                    */
/* ------------------------------------------------------------------ */
const Caption: React.FC<{
  readonly lines: readonly string[];
  readonly accent: string;
}> = ({ lines, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        bottom: 92,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0,
      }}
    >
      {lines.map((line, i) => {
        const t = spring({
          frame: Math.max(0, frame - i * 5),
          fps,
          config: { damping: 15, mass: 0.55, stiffness: 170 },
        });
        return (
          <div
            key={i}
            style={{
              fontSize: 38,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.035em",
              color: "#FFFFFF",
              WebkitTextStroke: "7px #0B1220",
              paintOrder: "stroke fill",
              textShadow: `0 5px 0 ${alpha(accent, 0.85)}`,
              transform: `translateY(${interpolate(t, [0, 1], [16, 0])}px)`,
              opacity: t,
              textAlign: "center",
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */
const Hero: React.FC<{ readonly accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hero = content.hero;

  const enter = spring({ frame, fps, config: { damping: 18, mass: 0.7, stiffness: 140 } });
  const robotIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 12, mass: 0.6, stiffness: 150 },
  });
  const bob = Math.sin(frame / 9) * 2.4;

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 168,
        width: 496,
        height: 578,
        transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px) scale(${interpolate(
          enter,
          [0, 1],
          [0.994, 1]
        )})`,
      }}
    >
      <CardShell accent={accent}>
        <ChapterPill accent={accent} left={hero.tag} right={hero.tagRight} />

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "34px 24px 18px",
          }}
        >
          <MicroLabel accent={accent} text={hero.kicker} />

          <div
            style={{
              marginTop: 6,
              transform: `translateY(${interpolate(robotIn, [0, 1], [10, 0]) + bob}px)`,
              opacity: robotIn,
            }}
          >
            <RobotArt width={96} blink={frame % 74 < 5 ? 0.15 : 1} />
          </div>

          <div
            style={{
              marginTop: 14,
              textAlign: "center",
              fontSize: 38,
              fontWeight: 900,
              letterSpacing: "-0.045em",
              lineHeight: 1.02,
              color: C.ink,
              whiteSpace: "pre-line",
            }}
          >
            {hero.title}
          </div>

          <div
            style={{
              marginTop: 10,
              textAlign: "center",
              fontSize: 13,
              lineHeight: 1.35,
              fontWeight: 500,
              color: C.muted,
              maxWidth: 372,
            }}
          >
            {hero.sub}
          </div>

          <div
            style={{
              marginTop: 16,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 6,
              maxWidth: 392,
            }}
          >
            {hero.pills.map((label, i) => {
              const t = spring({
                frame: Math.max(0, frame - 12 - i * 3),
                fps,
                config: { damping: 16, mass: 0.5, stiffness: 180 },
              });
              return (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "5px 9px",
                    borderRadius: 999,
                    background: alpha(accent, 0.09),
                    border: `1px solid ${alpha(accent, 0.22)}`,
                    transform: `translateY(${interpolate(t, [0, 1], [8, 0])}px)`,
                    opacity: t,
                  }}
                >
                  <div
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 999,
                      background: accent,
                    }}
                  />
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.ink }}>{label}</div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: "auto",
              width: "100%",
              display: "flex",
              alignItems: "stretch",
              borderTop: `1.5px dashed ${C.line}`,
              paddingTop: 12,
            }}
          >
            {hero.stats.map((stat, i) => (
              <div
                key={stat.label}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  borderLeft: i === 0 ? "none" : `1.5px dashed ${C.line}`,
                }}
              >
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    letterSpacing: "-0.04em",
                    color: accent,
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: C.muted,
                    textAlign: "center",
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

/* ------------------------------------------------------------------ */
/* Chapter card                                                       */
/* ------------------------------------------------------------------ */
type Row = { readonly icon: string; readonly label: string };

const ChapterCard: React.FC<{
  readonly chapter: (typeof content.chapters)[number];
  readonly index: number;
  readonly count: number;
}> = ({ chapter, index, count }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = chapter.accent;

  const enter = spring({ frame, fps, config: { damping: 18, mass: 0.7, stiffness: 145 } });
  const rows = chapter.rows as readonly Row[];

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 176,
        width: 496,
        height: 616,
        transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px) scale(${interpolate(
          enter,
          [0, 1],
          [0.99, 1]
        )})`,
      }}
    >
      <CardShell accent={accent}>
        <ChapterPill
          accent={accent}
          left={`${chapter.no} / ${String(count).padStart(2, "0")} · ${chapter.tag}`}
          right="RUNNING"
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            padding: "40px 26px 22px",
          }}
        >
          <MicroLabel accent={accent} text={`service ${chapter.no}`} />

          <div
            style={{
              marginTop: 8,
              fontSize: 33,
              fontWeight: 900,
              letterSpacing: "-0.045em",
              lineHeight: 1.02,
              color: C.ink,
              whiteSpace: "pre-line",
            }}
          >
            {chapter.title}
          </div>

          <div
            style={{
              marginTop: 9,
              fontSize: 13,
              lineHeight: 1.35,
              fontWeight: 500,
              color: C.muted,
            }}
          >
            {chapter.sub}
          </div>

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {rows.map((row, i) => {
              const t = spring({
                frame: Math.max(0, frame - 6 - i * 4),
                fps,
                config: { damping: 16, mass: 0.5, stiffness: 180 },
              });
              const on = i < Math.max(2, Math.ceil(rows.length * 0.75));
              return (
                <div
                  key={`${row.label}-${i}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    padding: "8px 10px",
                    borderRadius: 13,
                    background: "#FFFFFF",
                    border: `1px solid ${alpha(C.ink, 0.07)}`,
                    boxShadow: "0 2px 5px rgba(17,24,39,0.04)",
                    transform: `translateX(${interpolate(t, [0, 1], [14, 0])}px)`,
                    opacity: t,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: alpha(accent, 0.11),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={row.icon as IconName} size={14} color={accent} strokeWidth={2.1} />
                  </div>

                  <div
                    style={{
                      flex: 1,
                      fontSize: 13,
                      fontWeight: 600,
                      color: C.ink,
                      letterSpacing: "-0.005em",
                    }}
                  >
                    {row.label}
                  </div>

                  <div
                    style={{
                      width: 26,
                      height: 15,
                      borderRadius: 999,
                      background: on ? accent : alpha(C.ink, 0.16),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: on ? "flex-end" : "flex-start",
                      padding: 2,
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: 999,
                        background: "#FFFFFF",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.25)",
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
              gap: 10,
              padding: "12px 14px",
              borderRadius: 16,
              background: alpha(accent, 0.09),
              border: `1px solid ${alpha(accent, 0.24)}`,
            }}
          >
            <div
              style={{
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: "-0.04em",
                color: accent,
              }}
            >
              {chapter.metric.value}
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.ink }}>
                {chapter.metric.label}
              </div>
              <div style={{ fontSize: 10, fontWeight: 500, color: C.muted }}>
                {chapter.metric.note}
              </div>
            </div>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 999,
                background: accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="check" size={13} color="#FFFFFF" strokeWidth={3} />
            </div>
          </div>
        </div>
      </CardShell>

      <div
        style={{
          position: "absolute",
          right: -16,
          top: -30,
          transform: `translateY(${Math.sin((frame + index * 10) / 8) * 2.2}px)`,
        }}
      >
        <RobotArt width={66} blink={1} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Outro                                                              */
/* ------------------------------------------------------------------ */
const Outro: React.FC<{ readonly accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outro = content.outro;
  const enter = spring({ frame, fps, config: { damping: 18, mass: 0.7, stiffness: 145 } });

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 196,
        width: 496,
        height: 550,
        transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
      }}
    >
      <CardShell accent={accent}>
        <ChapterPill accent={accent} left={outro.tagLeft} right={outro.tagRight} />

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "36px 24px 22px",
          }}
        >
          <MicroLabel accent={accent} text="the next step" />

          <div
            style={{
              marginTop: 8,
              textAlign: "center",
              fontSize: 36,
              fontWeight: 900,
              letterSpacing: "-0.045em",
              lineHeight: 1.03,
              color: C.ink,
              whiteSpace: "pre-line",
            }}
          >
            {outro.title}
          </div>

          <div
            style={{
              marginTop: 10,
              textAlign: "center",
              fontSize: 13,
              fontWeight: 500,
              color: C.muted,
              maxWidth: 360,
              lineHeight: 1.35,
            }}
          >
            {outro.sub}
          </div>

          <div
            style={{
              marginTop: 20,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {outro.bullets.map((text, i) => {
              const t = spring({
                frame: Math.max(0, frame - 8 - i * 5),
                fps,
                config: { damping: 16, mass: 0.5, stiffness: 180 },
              });
              return (
                <div
                  key={text}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    padding: "9px 11px",
                    borderRadius: 12,
                    border: `1px solid ${alpha(C.ink, 0.07)}`,
                    background: "#FFFFFF",
                    transform: `translateY(${interpolate(t, [0, 1], [10, 0])}px)`,
                    opacity: t,
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 999,
                      background: alpha(C.green, 0.14),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon name="check" size={11} color="#059669" strokeWidth={3} />
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: C.ink }}>{text}</div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: "auto",
              width: "100%",
              height: 52,
              borderRadius: 15,
              background: accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 8px 0 18px",
              boxShadow: `0 10px 24px ${alpha(accent, 0.35)}`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.10em", color: "rgba(255,255,255,0.65)" }}>
                NEXT STEP
              </div>
              <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: "-0.02em", color: "#FFFFFF" }}>
                {outro.cta}
              </div>
            </div>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 11,
                background: "rgba(255,255,255,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="arrow" size={17} color="#FFFFFF" strokeWidth={2.2} />
            </div>
          </div>
        </div>
      </CardShell>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Composition                                                        */
/* ------------------------------------------------------------------ */
export const RefTemplate: React.FC = () => {
  const frame = useCurrentFrame();
  const chapters = content.chapters;
  const outroStart = INTRO_FRAMES + chapters.length * BEAT_FRAMES;

  let accent = content.hero.pills.length ? chapters[0]?.accent ?? C.teal : C.teal;
  let activeTick = 0;

  if (frame >= outroStart) {
    accent = "#10B981";
    activeTick = chapters.length;
  } else if (frame >= INTRO_FRAMES) {
    const index = Math.min(chapters.length - 1, Math.floor((frame - INTRO_FRAMES) / BEAT_FRAMES));
    accent = chapters[index]?.accent ?? C.teal;
    activeTick = index + 1;
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        fontFamily: FONT,
        overflow: "hidden",
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <Backdrop accent={accent} />
      <TopBar accent={accent} />

      {frame < INTRO_FRAMES ? (
        <>
          <Hero accent={accent} />
          <Caption lines={content.hero.caption} accent={accent} />
        </>
      ) : null}

      {chapters.map((chapter, index) => {
        const from = INTRO_FRAMES + index * BEAT_FRAMES;
        const local = frame - from;
        if (local < 0 || local >= BEAT_FRAMES) return null;
        return (
          <div key={chapter.no}>
            <ChapterCard chapter={chapter} index={index} count={chapters.length} />
            <Caption lines={chapter.caption} accent={chapter.accent} />
          </div>
        );
      })}

      {frame >= outroStart ? (
        <>
          <Outro accent="#10B981" />
          <Caption lines={content.outro.caption} accent="#10B981" />
        </>
      ) : null}

      <ProgressTicks count={chapters.length + 2} active={activeTick} accent={accent} />
    </AbsoluteFill>
  );
};
