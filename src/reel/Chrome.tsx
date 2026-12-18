import { useCurrentFrame } from "remotion";
import { FONT, TOTAL_FRAMES, alpha, C } from "./theme";
import { Icon } from "./Icons";
import { RobotAvatar } from "./Robot";

export const TopChrome: React.FC = () => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 24,
          right: 24,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <Icon name="chevronLeft" size={19} color={C.ink} strokeWidth={2.4} />
          <span
            style={{
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: C.ink,
            }}
          >
            Clips
          </span>
          <span style={{ fontSize: 17, color: "#9CA3AF", margin: "0 1px" }}>›</span>
          <span style={{ fontSize: 19, fontWeight: 500, color: C.muted }}>
            Business
          </span>
        </div>
        <Icon name="camera" size={21} color={C.ink} strokeWidth={1.9} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 76,
          left: 24,
          right: 22,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: "#FFFFFF",
            boxShadow: `0 5px 14px ${alpha(C.ink, 0.1)}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <RobotAvatar size={34} />
        </div>

        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 13.5,
              fontWeight: 700,
              letterSpacing: "-0.01em",
              color: C.ink,
            }}
          >
            business automation
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 99,
                background: C.blue,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="check" size={8} color="#fff" strokeWidth={3.4} />
            </span>
          </div>
          <div
            style={{
              fontSize: 10.5,
              color: C.muted,
              marginTop: 2,
              letterSpacing: "0.01em",
            }}
          >
            13 done-for-you workflows
          </div>
        </div>

        <div
          style={{
            padding: "7px 15px",
            borderRadius: 9,
            background: "#FFFFFF",
            border: "1.2px solid #DDE2E9",
            fontSize: 11.5,
            fontWeight: 700,
            color: C.ink,
            boxShadow: `0 3px 8px ${alpha(C.ink, 0.05)}`,
          }}
        >
          Follow
        </div>
        <Icon name="dots" size={19} color={C.ink} strokeWidth={2.4} />
      </div>
    </>
  );
};

export const BottomChrome: React.FC<{ readonly accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / (TOTAL_FRAMES - 1)));

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 108,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: C.ink,
              letterSpacing: "-0.01em",
            }}
          >
            aapka business, automated.
          </div>
          <div style={{ fontSize: 10.5, color: C.muted, marginTop: 3 }}>
            13 workflows · setup in 7 days · no client keys
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Icon name="heart" size={15} color={C.ink} strokeWidth={1.9} />
            <span style={{ fontSize: 10.5, fontWeight: 600, color: C.ink }}>
              12.4k
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Icon name="comment" size={15} color={C.ink} strokeWidth={1.9} />
            <span style={{ fontSize: 10.5, fontWeight: 600, color: C.ink }}>
              318
            </span>
          </div>
          <Icon name="share" size={15} color={C.ink} strokeWidth={1.9} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 92,
          background: "rgba(255,255,255,0.94)",
          borderTop: `1px solid ${C.line}`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 13,
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
          }}
        >
          <Icon name="home" size={23} color={C.ink} strokeWidth={1.8} />
          <Icon name="search" size={23} color={C.ink} strokeWidth={1.8} />
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              background: "#F3F4F6",
              border: "1.6px solid #DDE2E9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="plus" size={18} color={C.ink} strokeWidth={2.2} />
          </div>
          <div style={{ position: "relative" }}>
            <Icon name="play" size={23} color={accent} filled strokeWidth={2} />
            <span
              style={{
                position: "absolute",
                left: "50%",
                bottom: -9,
                translate: "-50% 0px",
                width: 4,
                height: 4,
                borderRadius: 9,
                background: accent,
              }}
            />
          </div>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 99,
              border: "1.6px solid #D1D5DB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <RobotAvatar size={24} />
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 6,
            left: "50%",
            translate: "-50% 0px",
            width: 108,
            height: 4,
            borderRadius: 9,
            background: "#111827",
            opacity: 0.22,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          background: alpha(C.ink, 0.1),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 3,
          width: `${progress * 100}%`,
          background: C.red,
          borderTopRightRadius: 4,
          borderBottomRightRadius: 4,
        }}
      />
    </>
  );
};

export const Chrome: React.FC<{ readonly accent: string }> = ({ accent }) => {
  return (
    <div style={{ fontFamily: FONT }}>
      <TopChrome />
      <BottomChrome accent={accent} />
    </div>
  );
};
