import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FONT = '"Inter", "Inter Display", system-ui, Arial, sans-serif';
const NAVY = "#0B1220";
const GREEN = "#25D366";
const ORANGE = "#FF8A1F";
const WA_DARK = "#075E54";

// scene lengths (frames) = voiceover clip length, measured with ffprobe
const SCENES = [170, 131, 140, 133, 109, 244];
const STARTS = SCENES.reduce<number[]>((a, _, i) => [...a, i === 0 ? 0 : a[i - 1] + SCENES[i - 1]], []);
export const OFFER_TOTAL_FRAMES = SCENES.reduce((a, b) => a + b, 0);

const CAPTIONS: string[][] = [
  ["Property ki lead aayi,", "jawab der se gaya?", "Lead thandi pad gayi!"],
  ["Ab har lead ko", "sirf 60 second mein", "WhatsApp par jawab"],
  ["Budget, location,", "site visit booking", "sab apne aap"],
  ["Har lead seedha Google Sheet mein", "aur turant alert"],
  ["Koi lead miss nahi,", "zyada site visits"],
  ["LeadPilot AI Agency", "WhatsApp karein", "84306 53187"],
];

const useIn = (delay: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 180 } });
};

const Pop: React.FC<{
  delay: number;
  size: number;
  color?: string;
  outline?: boolean;
  rotate?: number;
  children: React.ReactNode;
}> = ({ delay, size, color = "#fff", outline, rotate = 0, children }) => {
  const s = useIn(delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: -2,
        textTransform: "uppercase",
        color: outline ? "transparent" : color,
        WebkitTextStroke: outline ? `5px ${color}` : undefined,
        textShadow: outline ? undefined : "0 8px 30px rgba(0,0,0,.55)",
        transform: `scale(${interpolate(s, [0, 1], [0.4, 1])}) rotate(${rotate}deg)`,
        opacity: Math.min(1, s * 1.5),
        textAlign: "center",
      }}
    >
      {children}
    </div>
  );
};

const Model: React.FC<{ dim: number; blur?: number; zoomFrom?: number }> = ({ dim, blur = 0, zoomFrom = 1.05 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 250], [zoomFrom, zoomFrom + 0.1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Img
        src={staticFile("offer/model.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 20%",
          transform: `scale(${scale})`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(11,18,32,${dim}) 0%, rgba(11,18,32,${dim * 0.4}) 45%, rgba(11,18,32,${Math.min(1, dim + 0.25)}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const CaptionBar: React.FC<{ scene: number }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const chunks = CAPTIONS[scene];
  const total = SCENES[scene] - 6;
  const idx = Math.min(chunks.length - 1, Math.floor((frame / total) * chunks.length));
  const local = frame - (idx * total) / chunks.length;
  const s = interpolate(local, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1470, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 64,
          color: "#fff",
          background: "rgba(11,18,32,.82)",
          border: `3px solid ${GREEN}`,
          padding: "22px 40px",
          borderRadius: 30,
          textAlign: "center",
          transform: `translateY(${(1 - s) * 30}px) scale(${0.95 + s * 0.05})`,
          opacity: s,
          maxWidth: 980,
        }}
      >
        {chunks[idx]}
      </div>
    </div>
  );
};

/* ---------- Phone chat ---------- */
type Msg = { from: "lead" | "bot"; text: string; at: number };

const Bubble: React.FC<Msg> = ({ from, text, at }) => {
  const s = useIn(at, 14);
  const me = from === "lead";
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 18, opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 24}px)` }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 34,
          fontWeight: 600,
          color: "#111",
          background: me ? "#DCF8C6" : "#fff",
          padding: "18px 24px",
          borderRadius: 22,
          maxWidth: 520,
          boxShadow: "0 3px 10px rgba(0,0,0,.12)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Phone: React.FC<{ msgs: Msg[]; badge?: string }> = ({ msgs, badge }) => {
  const s = useIn(0, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        top: 560,
        width: 800,
        height: 820,
        borderRadius: 56,
        background: "#ECE5DD",
        border: "10px solid #111",
        overflow: "hidden",
        transform: `translateY(${(1 - s) * 120}px)`,
        opacity: s,
        boxShadow: "0 30px 80px rgba(0,0,0,.6)",
      }}
    >
      <div style={{ background: WA_DARK, height: 110, display: "flex", alignItems: "center", padding: "0 28px", gap: 18 }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: GREEN }} />
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#fff" }}>LeadPilot Assistant</div>
          <div style={{ fontFamily: FONT, fontSize: 24, color: "#B7E4D8" }}>online</div>
        </div>
        {badge && (
          <div style={{ marginLeft: "auto", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: NAVY, background: GREEN, padding: "8px 16px", borderRadius: 14 }}>{badge}</div>
        )}
      </div>
      <div style={{ padding: 28 }}>
        {msgs.map((m, i) => (
          <Bubble key={i} {...m} />
        ))}
      </div>
    </div>
  );
};

/* ---------- Sheet ---------- */
const Sheet: React.FC = () => {
  const s = useIn(0, 14);
  const rows = [
    ["Amit S.", "1.5 Cr", "Sat 11 AM"],
    ["Neha K.", "90 L", "Sun 4 PM"],
    ["Rahul V.", "2.2 Cr", "Mon 6 PM"],
    ["Pooja M.", "1.1 Cr", "Sat 2 PM"],
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: 100,
        top: 600,
        width: 880,
        borderRadius: 30,
        background: "#fff",
        overflow: "hidden",
        transform: `translateY(${(1 - s) * 120}px)`,
        opacity: s,
        boxShadow: "0 30px 80px rgba(0,0,0,.6)",
        fontFamily: FONT,
      }}
    >
      <div style={{ background: "#0F9D58", color: "#fff", fontWeight: 900, fontSize: 36, padding: "26px 34px" }}>Leads Sheet</div>
      <div style={{ display: "flex", background: "#E8F5E9", fontWeight: 800, fontSize: 28, color: "#1B5E20" }}>
        {["Name", "Budget", "Site Visit"].map((h) => (
          <div key={h} style={{ flex: 1, padding: "18px 34px" }}>{h}</div>
        ))}
      </div>
      {rows.map((r, i) => {
        const a = useIn(14 + i * 16, 14);
        return (
          <div key={i} style={{ display: "flex", fontSize: 32, fontWeight: 600, color: "#111", borderTop: "2px solid #eee", opacity: Math.min(1, a * 2), transform: `translateX(${(1 - a) * 80}px)`, background: i === 0 ? "#FFF8E1" : "#fff" }}>
            {r.map((c, j) => (
              <div key={j} style={{ flex: 1, padding: "24px 34px" }}>{c}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

const Alert: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const s = useIn(at, 12);
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top: 1230, transform: `scale(${s})`, opacity: s, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: NAVY, background: ORANGE, padding: "24px 30px", borderRadius: 26, textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,.5)" }}>
      {text}
    </div>
  );
};

/* ---------- Scenes ---------- */
const S1: React.FC = () => {
  const n = useIn(4, 13);
  return (
    <AbsoluteFill>
      <Model dim={0.45} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 110, transform: `translateY(${(1 - n) * -200}px)`, opacity: n, fontFamily: FONT, background: "#fff", borderRadius: 28, padding: "26px 32px", display: "flex", gap: 22, alignItems: "center", boxShadow: "0 20px 50px rgba(0,0,0,.5)" }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: "#EF4444" }} />
        <div>
          <div style={{ fontWeight: 900, fontSize: 36, color: "#111" }}>New Lead: 3BHK Gurgaon</div>
          <div style={{ fontWeight: 600, fontSize: 28, color: "#EF4444" }}>2 ghante se reply pending</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Pop delay={18} size={170} color={ORANGE} rotate={-3}>Lead aayi</Pop>
        <Pop delay={44} size={150} color="#fff" outline>Jawab</Pop>
        <Pop delay={70} size={150} color="#fff" rotate={2}>Der se?</Pop>
        <Pop delay={110} size={130} color="#7DD3FC" rotate={-2}>Thandi!</Pop>
      </div>
      <CaptionBar scene={0} />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => (
  <AbsoluteFill>
    <Model dim={0.8} blur={14} />
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <Pop delay={4} size={130} color="#fff">Sirf</Pop>
      <Pop delay={14} size={230} color={GREEN} rotate={-2}>60 sec</Pop>
    </div>
    <Phone
      badge="Reply: 0:42"
      msgs={[
        { from: "lead", text: "Hi, 3BHK Gurgaon mein available hai?", at: 20 },
        { from: "bot", text: "Namaste! Haan ji. Aapka budget kitna hai?", at: 55 },
      ]}
    />
    <CaptionBar scene={1} />
  </AbsoluteFill>
);

const S3: React.FC = () => (
  <AbsoluteFill>
    <Model dim={0.8} blur={14} />
    <div style={{ position: "absolute", top: 160, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <Pop delay={4} size={200} color={ORANGE} rotate={-2}>Sab auto</Pop>
      <Pop delay={16} size={72} color="#fff">budget · location · visit</Pop>
    </div>
    <Phone
      msgs={[
        { from: "lead", text: "Budget 1.5 Cr", at: 8 },
        { from: "bot", text: "Kaunsi location pasand hai?", at: 28 },
        { from: "lead", text: "Golf Course Road", at: 54 },
        { from: "bot", text: "Site visit: Sat 11 AM. Booked!", at: 80 },
      ]}
    />
    <CaptionBar scene={2} />
  </AbsoluteFill>
);

const S4: React.FC = () => (
  <AbsoluteFill>
    <Model dim={0.8} blur={14} />
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <Pop delay={4} size={150} color="#fff">Google</Pop>
      <Pop delay={14} size={200} color="#34D399" rotate={-2}>Sheet</Pop>
    </div>
    <Sheet />
    <Alert at={70} text="Alert: New lead added" />
    <CaptionBar scene={3} />
  </AbsoluteFill>
);

const S5: React.FC = () => (
  <AbsoluteFill>
    <Model dim={0.4} zoomFrom={1.1} />
    <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <Pop delay={4} size={190} color={ORANGE} rotate={-3}>Zero lead</Pop>
      <Pop delay={14} size={190} color="#fff" outline>Miss</Pop>
      <Pop delay={46} size={150} color="#fff" rotate={2}>Zyada</Pop>
      <Pop delay={56} size={150} color={GREEN} rotate={-2}>Site visits</Pop>
    </div>
    <CaptionBar scene={4} />
  </AbsoluteFill>
);

const S6: React.FC = () => {
  const b = useIn(30, 11);
  const pulse = 1 + 0.03 * Math.sin(useCurrentFrame() / 5);
  return (
    <AbsoluteFill>
      <Model dim={0.7} zoomFrom={1.0} />
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Pop delay={2} size={74} color="#CBD5E1">Real Estate AI Automation</Pop>
        <Pop delay={10} size={150} color="#fff">LeadPilot</Pop>
        <Pop delay={22} size={96} color={GREEN}>AI Agency</Pop>
      </div>
      <div style={{ position: "absolute", top: 820, left: 80, right: 80, transform: `scale(${b * pulse})`, opacity: b, fontFamily: FONT, background: GREEN, color: NAVY, borderRadius: 40, padding: "40px 30px", textAlign: "center", boxShadow: "0 30px 80px rgba(37,211,102,.45)" }}>
        <div style={{ fontWeight: 800, fontSize: 48 }}>WhatsApp karein</div>
        <div style={{ fontWeight: 900, fontSize: 98, letterSpacing: -2 }}>84306 53187</div>
      </div>
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 42, color: "#fff", opacity: useIn(70) }}>
        Free demo ke liye abhi message karein
      </div>
      <CaptionBar scene={5} />
    </AbsoluteFill>
  );
};

const COMPS = [S1, S2, S3, S4, S5, S6];

export const OfferReel: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    {COMPS.map((C, i) => (
      <Sequence key={i} from={STARTS[i]} durationInFrames={SCENES[i]}>
        <C />
        <Audio src={staticFile(`offer/s${i + 1}.mp3`)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
