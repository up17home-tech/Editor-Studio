import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * LeadPilot AI Agency — "10-Second WhatsApp AI Lead Reply for Real Estate Brokers"
 * 1080x1920 @ 30fps, dark premium SaaS. Hand-built (remocn registry was unreachable).
 *
 * Timeline (30fps):
 *   HOOK     0-72     (0.0-2.4s)
 *   PROBLEM  72-138   (2.4-4.6s)
 *   DEMO     138-438  (4.6-14.6s)
 *   CTA      438-618  (14.6-20.6s)
 */

export const LEADPILOT_TOTAL_FRAMES = 618;

const W = 1080;
const H = 1920;

const C = {
  bg: "#0A0A0B",
  bg2: "#111113",
  panel: "#141518",
  panel2: "#17181C",
  line: "rgba(255,255,255,0.09)",
  white: "#F5F7FA",
  dim: "rgba(245,247,250,0.62)",
  faint: "rgba(245,247,250,0.34)",
  green: "#25D366",
  greenDeep: "#0F9D58",
  indigo: "#6366F1",
  violet: "#8B5CF6",
};

const FONT =
  "'Inter','Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif";

const clamp = (
  frame: number,
  range: [number, number],
  out: [number, number]
) =>
  interpolate(frame, range, out, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/* ------------------------------------------------------------------ */
/* Backdrop - near-black + drifting aurora + subtle grid               */
/* ------------------------------------------------------------------ */
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 60;
  const drift2 = Math.cos(frame / 110) * 70;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${C.bg2} 0%, ${C.bg} 55%, #060607 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 40% at ${20 + drift / 10}% 12%, rgba(37,211,102,0.20) 0%, rgba(37,211,102,0) 60%)`,
          filter: "blur(10px)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(55% 42% at ${82 + drift2 / 12}% 78%, rgba(99,102,241,0.20) 0%, rgba(99,102,241,0) 62%)`,
          filter: "blur(10px)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          opacity: 0.16,
          maskImage:
            "radial-gradient(120% 80% at 50% 40%, black 30%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(120% 80% at 50% 40%, black 30%, transparent 82%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Small brand mark                                                   */
/* ------------------------------------------------------------------ */
const BrandPill: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, opacity }}>
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: 14,
        background: `linear-gradient(150deg, ${C.green}, ${C.greenDeep})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 8px 22px rgba(37,211,102,0.35)",
      }}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2.2 21 7.1v9.8L12 21.8 3 16.9V7.1L12 2.2Z"
          stroke="#06210F"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M8.3 12.4l2.5 2.6 4.9-5.3"
          stroke="#06210F"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
    <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
      <span style={{ fontSize: 26, fontWeight: 900, color: C.white, letterSpacing: "-0.01em" }}>
        LeadPilot
      </span>
      <span
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: C.green,
          letterSpacing: "0.28em",
          marginTop: 6,
        }}
      >
        AI AGENCY
      </span>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Scene 1 - HOOK                                                     */
/* ------------------------------------------------------------------ */
const HookScene: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;

  const l1 = spring({ fps, frame: f, config: { damping: 18, mass: 0.8, stiffness: 120 } });
  const l1Y = clamp(f, [0, 16], [70, 0]);
  const l1Blur = clamp(f, [0, 16], [14, 0]);

  const l2 = spring({ fps, frame: f - 8, config: { damping: 14, mass: 0.7, stiffness: 130 } });
  const underline = clamp(f, [18, 40], [0, 1]);

  const cap = clamp(f, [24, 40], [0, 1]);
  const capY = clamp(f, [24, 40], [22, 0]);

  return (
    <AbsoluteFill style={{ padding: "0 64px" }}>
      <div style={{ position: "absolute", top: 132, left: 64 }}>
        <BrandPill opacity={clamp(f, [0, 12], [0, 1])} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "0.34em",
            color: C.green,
            opacity: clamp(f, [0, 12], [0, 1]),
            marginBottom: 30,
          }}
        >
          REAL ESTATE BROKERS
        </div>

        <div
          style={{
            fontSize: 118,
            fontWeight: 900,
            lineHeight: 0.98,
            color: C.white,
            letterSpacing: "-0.03em",
            opacity: l1,
            transform: `translateY(${l1Y}px)`,
            filter: `blur(${l1Blur}px)`,
          }}
        >
          Late reply?
        </div>

        <div style={{ position: "relative", marginTop: 6, alignSelf: "flex-start" }}>
          <div
            style={{
              fontSize: 118,
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: C.green,
              opacity: l2,
              transform: `translateY(${(1 - l2) * 40}px) scale(${0.92 + l2 * 0.08})`,
              textShadow: "0 12px 44px rgba(37,211,102,0.35)",
            }}
          >
            = lost lead
          </div>
          <div
            style={{
              height: 10,
              borderRadius: 6,
              marginTop: 8,
              width: `${underline * 100}%`,
              background: `linear-gradient(90deg, ${C.green}, ${C.indigo})`,
              boxShadow: "0 0 26px rgba(37,211,102,0.5)",
            }}
          />
        </div>

        <div
          style={{
            marginTop: 68,
            fontSize: 34,
            fontWeight: 600,
            color: C.dim,
            opacity: cap,
            transform: `translateY(${capY}px)`,
            maxWidth: 760,
            lineHeight: 1.3,
          }}
        >
          Har minute ki deri = ek <strong>pakki</strong> deal <strong>haath se gayi</strong>.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 2 - PROBLEM                                                  */
/* ------------------------------------------------------------------ */
const ProblemScene: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const f = frame - start;
  const inA = clamp(f, [0, 14], [0, 1]);
  const yA = clamp(f, [0, 16], [40, 0]);

  const bubble = spring({ fps: 30, frame: f - 6, config: { damping: 16, mass: 0.8, stiffness: 110 } });
  const stamp = clamp(f, [20, 34], [0, 1]);
  const stampScale = spring({ fps: 30, frame: f - 20, config: { damping: 11, mass: 0.6, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ padding: "0 64px" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 44,
        }}
      >
        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "0.34em",
            color: C.faint,
            opacity: inA,
            transform: `translateY(${yA}px)`,
          }}
        >
          THE PROBLEM
        </div>

        <div
          style={{
            fontSize: 100,
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            color: C.white,
            opacity: inA,
            transform: `translateY(${yA}px)`,
          }}
        >
          Aap busy,
          <br />
          <span style={{ color: C.dim }}>enquiry thandi.</span>
        </div>

        <div
          style={{
            alignSelf: "flex-start",
            marginTop: 26,
            display: "flex",
            gap: 18,
            alignItems: "flex-end",
            opacity: bubble,
            transform: `translateY(${(1 - bubble) * 30}px)`,
            position: "relative",
          }}
        >
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: 999,
              background: `linear-gradient(150deg, ${C.indigo}, ${C.violet})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 800,
              color: "#fff",
            }}
          >
            R
          </div>
          <div
            style={{
              background: C.panel2,
              border: `1px solid ${C.line}`,
              borderRadius: "30px 30px 30px 8px",
              padding: "30px 38px",
              maxWidth: 640,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ fontSize: 40, fontWeight: 600, color: C.white, lineHeight: 1.25 }}>
              3BHK chahiye, budget 80 lakh...
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, color: C.faint }}>
              2 hrs ago · no reply
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            alignSelf: "flex-start",
            opacity: stamp,
            transform: `scale(${0.8 + stampScale * 0.2})`,
            padding: "14px 26px",
            borderRadius: 999,
            border: "1px solid rgba(239,68,68,0.5)",
            background: "rgba(239,68,68,0.12)",
            color: "#FCA5A5",
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.02em",
          }}
        >
          Lead cold
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Typewriter                                                         */
/* ------------------------------------------------------------------ */
const Typewriter: React.FC<{
  text: string;
  start: number;
  cps: number;
}> = ({ text, start, cps }) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - start);
  const shown = Math.min(text.length, Math.floor((elapsed / 30) * cps));
  const done = shown >= text.length;
  const caret = !done && Math.floor(frame / 8) % 2 === 0 ? "▍" : "";
  return (
    <span>
      {text.slice(0, shown)}
      <span style={{ opacity: done ? 0 : 0.9, color: C.green }}>{caret}</span>
    </span>
  );
};

const Dot: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const t = (frame - delay) % 24;
  const o =
    t < 0
      ? 0.25
      : interpolate(t, [0, 12, 24], [0.25, 1, 0.25], {
          extrapolateRight: "clamp",
        });
  return (
    <span
      style={{
        width: 12,
        height: 12,
        borderRadius: 999,
        background: C.green,
        opacity: o,
        display: "inline-block",
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/* Scene 3 - DEMO (WhatsApp chat + 10s timer)                         */
/* ------------------------------------------------------------------ */
const DemoTimer: React.FC<{ local: number }> = ({ local }) => {
  const { fps } = useVideoConfig();
  const ring = spring({ fps, frame: local, config: { damping: 14, mass: 0.8, stiffness: 110 } });
  const t = clamp(local, [20, 220], [10, 0]);
  const shown = Math.ceil(t);
  const pct = t / 10;
  const R = 40;
  const circ = 2 * Math.PI * R;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        opacity: ring,
        transform: `scale(${0.7 + ring * 0.3})`,
      }}
    >
      <div style={{ position: "relative", width: 100, height: 100 }}>
        <svg width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={R} stroke="rgba(255,255,255,0.10)" strokeWidth="8" fill="none" />
          <circle
            cx="50"
            cy="50"
            r={R}
            stroke={C.green}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - pct)}
            transform="rotate(-90 50 50)"
            style={{ filter: "drop-shadow(0 0 6px rgba(37,211,102,0.6))" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 40,
            fontWeight: 900,
            color: C.white,
          }}
        >
          {shown}
          <span style={{ fontSize: 20, color: C.dim, marginLeft: 2 }}>s</span>
        </div>
      </div>
    </div>
  );
};

const DemoScene: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;

  const card = spring({ fps, frame: f, config: { damping: 16, mass: 0.9, stiffness: 90 } });
  const cardY = clamp(f, [0, 20], [80, 0]);

  const leadMsg = spring({ fps, frame: f - 16, config: { damping: 15, mass: 0.7, stiffness: 120 } });
  const typing = clamp(f, [30, 40], [0, 1]) * (1 - clamp(f, [58, 66], [0, 1]));
  const ai1 = clamp(f, [58, 128], [0, 1]);
  const ai2 = clamp(f, [128, 190], [0, 1]);

  const chips = ["sector ✓", "budget ✓", "site visit ✓"];
  const chipStart = 176;

  const ready = spring({ fps, frame: f - 236, config: { damping: 10, mass: 0.6, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ padding: "0 64px" }}>
      <div style={{ position: "absolute", top: 120, left: 64, right: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: C.green, boxShadow: "0 0 14px #25D366" }} />
          <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "0.24em", color: C.dim }}>
            WHATSAPP · LIVE
          </span>
        </div>
        <DemoTimer local={f} />
      </div>

      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 64,
          right: 64,
          borderRadius: 44,
          background: `linear-gradient(180deg, ${C.panel2}, ${C.panel})`,
          border: `1px solid ${C.line}`,
          boxShadow: "0 40px 120px rgba(0,0,0,0.55)",
          overflow: "hidden",
          opacity: card,
          transform: "translateY(-50%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "30px 36px",
            background: "rgba(255,255,255,0.03)",
            borderBottom: `1px solid ${C.line}`,
          }}
        >
          <div
            style={{
              width: 74,
              height: 74,
              borderRadius: 999,
              background: `linear-gradient(150deg, ${C.green}, ${C.greenDeep})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 900,
              color: "#06210F",
            }}
          >
            AI
          </div>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: C.white }}>LeadPilot AI</span>
            <span style={{ fontSize: 24, fontWeight: 600, color: C.green, marginTop: 4 }}>online · replies in 10s</span>
          </div>
        </div>

        <div style={{ padding: "34px 32px 44px", display: "flex", flexDirection: "column", gap: 22, minHeight: 620 }}>
          <div
            style={{
              alignSelf: "flex-start",
              maxWidth: 640,
              background: "#202228",
              border: `1px solid ${C.line}`,
              borderRadius: "26px 26px 26px 8px",
              padding: "24px 30px",
              fontSize: 33,
              fontWeight: 500,
              color: C.white,
              lineHeight: 1.35,
              opacity: leadMsg,
              transform: `translateX(${(1 - leadMsg) * -30}px)`,
            }}
          >
            3BHK chahiye, 80 lakh budget. Site visit possible?
            <div style={{ fontSize: 20, color: C.faint, marginTop: 10, textAlign: "right" }}>broker ko</div>
          </div>

          <div
            style={{
              alignSelf: "flex-end",
              height: typing > 0.02 ? 64 : 0,
              overflow: "hidden",
              opacity: typing,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "#0E3B24",
                border: `1px solid rgba(37,211,102,0.35)`,
                borderRadius: "22px 22px 8px 22px",
                padding: "18px 24px",
              }}
            >
              <Dot delay={0} />
              <Dot delay={8} />
              <Dot delay={16} />
            </div>
          </div>

          <div
            style={{
              alignSelf: "flex-end",
              maxWidth: 700,
              background: `linear-gradient(150deg, #0F5132, #0B3D26)`,
              border: `1px solid rgba(37,211,102,0.4)`,
              borderRadius: "26px 26px 8px 26px",
              padding: "24px 30px",
              fontSize: 32,
              fontWeight: 500,
              color: "#EAFBF0",
              lineHeight: 1.35,
              opacity: ai1 > 0 ? 1 : 0,
              boxShadow: "0 10px 30px rgba(37,211,102,0.18)",
            }}
          >
            <Typewriter text="Bilkul! Sector aur visit ka time confirm kar dein?" start={start + 58} cps={42} />
          </div>


          <div
            style={{
              alignSelf: "flex-start",
              maxWidth: 640,
              background: "#CCF0B8",
              border: `1px solid rgba(37,211,102,0.25)`,
              borderRadius: "26px 26px 26px 8px",
              padding: "24px 30px",
              fontSize: 32,
              fontWeight: 500,
              color: "#1A3D1A",
              lineHeight: 1.35,
              opacity: ai2 > 0 ? 1 : 0,
              transform: `translateX(${(1 - (ai2 > 0 ? 1 : 0)) * -30}px)`,
            }}
          >
            Sector 65, kal 4 PM chalega
          </div>

          <div
            style={{
              alignSelf: "flex-end",
              maxWidth: 720,
              background: `linear-gradient(150deg, #0F5132, #0B3D26)`,
              border: `1px solid rgba(37,211,102,0.4)`,
              borderRadius: "26px 26px 8px 26px",
              padding: "24px 30px",
              fontSize: 32,
              fontWeight: 500,
              color: "#EAFBF0",
              lineHeight: 1.35,
              opacity: ai2 > 0 ? 1 : 0,
              boxShadow: "0 10px 30px rgba(37,211,102,0.18)",
            }}
          >
            <Typewriter text="Great - visit kal 4 PM lock. Lead sheet ready." start={start + 128} cps={44} />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 8 }}>
            {chips.map((clabel, i) => {
              const p = spring({
                fps,
                frame: f - (chipStart + i * 10),
                config: { damping: 14, mass: 0.6, stiffness: 150 },
              });
              return (
                <div
                  key={clabel}
                  style={{
                    opacity: p,
                    transform: `translateY(${(1 - p) * 18}px) scale(${0.9 + p * 0.1})`,
                    padding: "12px 22px",
                    borderRadius: 999,
                    border: `1px solid rgba(37,211,102,0.35)`,
                    background: "rgba(37,211,102,0.10)",
                    color: C.green,
                    fontSize: 26,
                    fontWeight: 700,
                  }}
                >
                  {clabel}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 96,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "center",
          opacity: clamp(f, [236, 252], [0, 1]),
          transform: `scale(${0.85 + ready * 0.15})`,
        }}
      >
        <div
          style={{
            padding: "20px 40px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${C.green}, ${C.greenDeep})`,
            color: "#04210F",
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: "0.01em",
            boxShadow: "0 16px 44px rgba(37,211,102,0.4)",
          }}
        >
          Lead ready ✓
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 4 - CTA                                                      */
/* ------------------------------------------------------------------ */
const CtaScene: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;

  const chips = ["instant reply", "qualified leads", "no missed lead"];

  const card = spring({ fps, frame: f - 14, config: { damping: 16, mass: 0.9, stiffness: 90 } });
  const num = spring({ fps, frame: f - 30, config: { damping: 13, mass: 0.7, stiffness: 120 } });
  const glow = 0.5 + Math.sin(f / 12) * 0.18;

  return (
    <AbsoluteFill style={{ padding: "0 64px" }}>
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 64,
          right: 64,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 16,
        }}
      >
        {chips.map((clabel, i) => {
          const p = spring({
            fps,
            frame: f - (i * 8),
            config: { damping: 14, mass: 0.6, stiffness: 150 },
          });
          return (
            <div
              key={clabel}
              style={{
                opacity: p,
                transform: `translateY(${(1 - p) * -16}px) scale(${0.9 + p * 0.1})`,
                padding: "14px 26px",
                borderRadius: 999,
                border: `1px solid ${C.line}`,
                background: "rgba(255,255,255,0.04)",
                color: C.white,
                fontSize: 27,
                fontWeight: 700,
              }}
            >
              {clabel}
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: card,
          transform: `translateY(${(1 - card) * 50}px)`,
        }}
      >
        <div
          style={{
            width: "100%",
            borderRadius: 52,
            padding: "72px 56px",
            background: `linear-gradient(180deg, ${C.panel2}, ${C.panel})`,
    height: "100%",
            border: `1px solid ${C.line}`,
            boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(37,211,102,${0.12 * glow}) inset`,
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(70% 50% at 50% 0%, rgba(37,211,102,${0.16 * glow}) 0%, transparent 70%)`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: "0.28em",
              color: C.green,
              marginBottom: 28,
            }}
          >
            10-SECOND AI REPLY
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 22 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 999,
                background: C.green,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="#04210F">
                <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Zm4.9 12.3c-.2.6-1.2 1.1-1.7 1.1-.5 0-1.2.1-3.4-1s-3.6-3.2-3.7-3.4c-.2-.3-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.4.6c-.2.2-.4.4-.2.7.2.3.8 1.3 1.7 2.1 1.2 1 1.6 1.2 1.9 1.3.2.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.3 0 .2 0 .7-.2 1.1Z" />
              </svg>
            </div>
            <span style={{ fontSize: 40, fontWeight: 800, color: C.dim }}>WhatsApp</span>
          </div>

          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              letterSpacing: "-0.02em",
              color: C.white,
              lineHeight: 1.1,
              opacity: num,
              transform: `scale(${0.9 + num * 0.1})`,
              textShadow: "0 10px 40px rgba(37,211,102,0.25)",
              whiteSpace: "nowrap",
            }}
          >
            +91 84306 53187
          </div>
        </div>

        <div style={{ marginTop: 58, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.white, letterSpacing: "-0.01em" }}>
            LeadPilot AI Agency
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, color: C.dim }}>
            Abhi message karein · reply in 10s
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Root composition                                                   */
/* ------------------------------------------------------------------ */
/* Scene window: hard-gates each beat so beats never overlap on screen.
   Short 5-frame fades keep transitions soft without text collisions. */
const SceneWindow: React.FC<{
  start: number;
  end: number;
  children: React.ReactNode;
}> = ({ start, end, children }) => {
  const frame = useCurrentFrame();
  const fade = 5;
  const inO = start <= 0 ? 1 : clamp(frame, [start, start + fade], [0, 1]);
  const outO = clamp(frame, [end - fade, end], [1, 0]);
  return <AbsoluteFill style={{ opacity: Math.min(inO, outO) }}>{children}</AbsoluteFill>;
};

export const LeadPilotReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ width: W, height: H, backgroundColor: C.bg, fontFamily: FONT }}>
      <Backdrop />
      <SceneWindow start={0} end={76}>
        <HookScene start={0} />
      </SceneWindow>
      <SceneWindow start={72} end={144}>
        <ProblemScene start={72} />
      </SceneWindow>
      <SceneWindow start={138} end={442}>
        <DemoScene start={138} />
      </SceneWindow>
      <SceneWindow start={438} end={618}>
        <CtaScene start={438} />
      </SceneWindow>
      <Audio src={staticFile("voiceover.mp3")} />
    </AbsoluteFill>
  );
};
