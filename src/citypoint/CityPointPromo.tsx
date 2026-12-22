import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// CityPoint (Sangrur) promo — sample made by Make Vision.
const FPS = 30;
const NAVY = "#042343";
const NAVY2 = "#0a3a6b";
const ORANGE = "#ff7b1b";
const GRAD = "linear-gradient(90deg,#ffad24 0%,#ff7b1b 52%,#f0441b 100%)";
const GREEN = "#047857";
const FONT = "Inter, sans-serif";
const f = (p: string) => staticFile(`citypoint/${p}`);

// Voice-over line durations (seconds) — public/citypoint/s1..s7.mp3
const VO = [4.368, 3.48, 4.752, 5.712, 6.0, 5.88, 3.312];
const GAP = 0.35;
const OUTRO_HOLD = 2.2;
const LEN = VO.map((d, i) => Math.round((d + GAP + (i === VO.length - 1 ? OUTRO_HOLD : 0)) * FPS));
const START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
export const CITYPOINT_FRAMES = LEN.reduce((a, b) => a + b, 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const useSpring = (delay = 0, damping = 14, mass = 0.8) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass } });
};

// ---------- shared pieces ----------
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = frame * 0.6;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 0%, ${NAVY2} 0%, ${NAVY} 55%, #01142a 100%)` }}>
      {/* moving city grid */}
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.25) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          backgroundPosition: `${drift * 0.4}px ${drift}px`,
          transform: "perspective(900px) rotateX(38deg) scale(1.6)",
          transformOrigin: "50% 100%",
        }}
      />
      {/* glows */}
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", left: -300 + Math.sin(frame / 40) * 60, top: 1150, background: "radial-gradient(circle, rgba(255,123,27,.35), transparent 65%)" }} />
      <div style={{ position: "absolute", width: 800, height: 800, borderRadius: "50%", right: -320, top: -200 + Math.cos(frame / 50) * 50, background: "radial-gradient(circle, rgba(7,94,176,.55), transparent 65%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};

const GradText: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", ...style }}>{children}</span>
);

const Rise: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number }> = ({ delay = 0, children, style, dist = 60 }) => {
  const s = useSpring(delay, 16);
  return (
    <div style={{ opacity: interpolate(s, [0, 1], [0, 1]), transform: `translateY(${(1 - s) * dist}px)`, ...style }}>{children}</div>
  );
};

const Chip: React.FC<{ label: string; icon?: string; delay?: number; color?: string; bg?: string; style?: React.CSSProperties }> = ({ label, icon, delay = 0, color = "#fff", bg = "rgba(255,255,255,.12)", style }) => {
  const s = useSpring(delay, 12);
  return (
    <div
      style={{
        display: "inline-flex", alignItems: "center", gap: 14, padding: "18px 30px", borderRadius: 999,
        background: bg, color, fontFamily: FONT, fontWeight: 700, fontSize: 38,
        border: "2px solid rgba(255,255,255,.18)", backdropFilter: "blur(8px)",
        boxShadow: "0 14px 40px rgba(0,0,0,.35)",
        transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`, opacity: s, ...style,
      }}
    >
      {icon ? <span style={{ fontSize: 38 }}>{icon}</span> : null}
      {label}
    </div>
  );
};

const Phone: React.FC<{ src: string; scrollFrom: number; scrollTo: number; dur: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, scrollFrom, scrollTo, dur, style, children }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [10, dur], [scrollFrom, scrollTo], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const W = 600, H = 1250;
  return (
    <div style={{ position: "absolute", width: W + 36, height: H + 36, borderRadius: 86, background: "#0b0f17", padding: 18, boxShadow: "0 60px 120px rgba(0,0,0,.6), 0 0 0 3px rgba(255,255,255,.12)", ...style }}>
      <div style={{ position: "relative", width: W, height: H, borderRadius: 70, overflow: "hidden", background: "#fff" }}>
        <Img src={src} style={{ position: "absolute", width: W, left: 0, top: -y }} />
        <div style={{ position: "absolute", top: 14, left: W / 2 - 90, width: 180, height: 44, borderRadius: 30, background: "#0b0f17" }} />
        {children}
      </div>
    </div>
  );
};

const Watermark: React.FC = () => (
  <div style={{ position: "absolute", top: 70, right: 50, fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: "rgba(255,255,255,.55)", padding: "10px 18px", borderRadius: 12, border: "1.5px solid rgba(255,255,255,.25)" }}>
    SAMPLE · MAKE VISION
  </div>
);

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 3, 9], [0, 0.55, 0], clamp);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} />;
};

// ---------- scenes ----------
const SceneHook: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const pin = useSpring(4, 9, 0.9);
  const query = "best shops & offers in Sangrur";
  const typed = query.slice(0, Math.floor(interpolate(frame, [8, 60], [0, query.length], clamp)));
  const zoom = interpolate(frame, [0, dur], [1, 1.06]);
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      {/* search bar */}
      <Rise delay={0} style={{ position: "absolute", top: 300, left: 90, right: 90 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, background: "#fff", borderRadius: 999, padding: "30px 40px", boxShadow: "0 30px 80px rgba(0,0,0,.45)" }}>
          <span style={{ fontSize: 44 }}>🔍</span>
          <span style={{ fontFamily: FONT, fontSize: 42, fontWeight: 600, color: "#18181B" }}>
            {typed}
            <span style={{ opacity: frame % 20 < 10 ? 1 : 0, color: ORANGE }}>|</span>
          </span>
        </div>
      </Rise>
      {/* pin drop */}
      <div style={{ position: "absolute", left: 540 - 150, top: interpolate(pin, [0, 1], [-400, 560]), width: 300, height: 383 }}>
        <Img src={f("logo.svg")} style={{ width: 300, filter: "drop-shadow(0 30px 40px rgba(0,0,0,.5))" }} />
      </div>
      <div style={{ position: "absolute", left: 540 - 160, top: 980, width: 320, height: 60, borderRadius: "50%", background: "rgba(255,123,27,.35)", filter: "blur(18px)", transform: `scaleX(${pin})` }} />
      <div style={{ position: "absolute", top: 1120, width: "100%", textAlign: "center", fontFamily: FONT }}>
        <Rise delay={22}><div style={{ fontSize: 84, fontWeight: 900, color: "#fff", lineHeight: 1.05, letterSpacing: -2 }}>Best shops &amp; offers</div></Rise>
        <Rise delay={30}><div style={{ fontSize: 132, fontWeight: 900, lineHeight: 1.05, letterSpacing: -4 }}><GradText>in SANGRUR?</GradText></div></Rise>
      </div>
    </AbsoluteFill>
  );
};

const SceneBrand: React.FC = () => {
  const frame = useCurrentFrame();
  const s = useSpring(0, 11);
  const ring = interpolate(frame, [0, 30], [0, 1], { ...clamp, easing: ease });
  const tag = "DISCOVER YOUR CITY";
  const shown = Math.floor(interpolate(frame, [26, 60], [0, tag.length], clamp));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {/* rays */}
      <AbsoluteFill style={{ opacity: 0.35, background: `conic-gradient(from ${frame * 1.2}deg at 50% 42%, transparent 0deg, rgba(255,173,36,.5) 20deg, transparent 40deg, transparent 90deg, rgba(255,123,27,.4) 110deg, transparent 130deg, transparent 180deg, rgba(255,173,36,.45) 200deg, transparent 220deg, transparent 270deg, rgba(255,123,27,.4) 290deg, transparent 310deg)` }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", top: 806 - 230, left: 540 - 230, width: 460, height: 460, borderRadius: "50%", border: "4px solid rgba(255,123,27,.6)", transform: `scale(${0.6 + ring * (1 + i * 0.45)})`, opacity: (1 - ring) * 0.9 + 0.05 }} />
      ))}
      <div style={{ position: "absolute", top: 520, transform: `scale(${interpolate(s, [0, 1], [0.3, 1])}) rotate(${(1 - s) * -12}deg)` }}>
        <Img src={f("logo.svg")} style={{ width: 330, filter: "drop-shadow(0 40px 60px rgba(0,0,0,.55))" }} />
      </div>
      <div style={{ position: "absolute", top: 1010, width: "100%", textAlign: "center", fontFamily: FONT }}>
        <Rise delay={12}>
          <div style={{ fontSize: 170, fontWeight: 900, letterSpacing: -6, color: "#fff" }}>
            City<GradText>Point</GradText>
          </div>
        </Rise>
        <div style={{ marginTop: 10, fontSize: 46, fontWeight: 700, letterSpacing: 14, color: "rgba(255,255,255,.9)" }}>{tag.slice(0, shown)}</div>
        <div style={{ margin: "30px auto 0", height: 8, width: interpolate(frame, [30, 70], [0, 420], { ...clamp, easing: ease }), borderRadius: 8, background: GRAD }} />
      </div>
    </AbsoluteFill>
  );
};

const SceneFeatures: React.FC<{ dur: number }> = ({ dur }) => {
  const p = useSpring(0, 15);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: FONT }}>
        <Rise><div style={{ fontSize: 72, fontWeight: 900, color: "#fff", letterSpacing: -1.5 }}>Your whole city,</div></Rise>
        <Rise delay={6}><div style={{ fontSize: 72, fontWeight: 900, letterSpacing: -1.5 }}><GradText>in one app</GradText></div></Rise>
      </div>
      <div style={{ position: "absolute", left: 222, top: interpolate(p, [0, 1], [1900, 430]), transform: `rotate(${interpolate(p, [0, 1], [8, -3])}deg)` }}>
        <Phone src={f("site_top.png")} scrollFrom={0} scrollTo={45} dur={dur} />
      </div>
      <Chip label="Verified Shops" icon="✅" delay={18} bg="#ffffff" color={GREEN} style={{ position: "absolute", left: 40, top: 760 }} />
      <Chip label="Live Deals" icon="🔥" delay={40} bg={GRAD} style={{ position: "absolute", right: 40, top: 1080 }} />
      <Chip label="New Openings" icon="✨" delay={62} bg="#ffffff" color={NAVY} style={{ position: "absolute", left: 60, top: 1420 }} />
    </AbsoluteFill>
  );
};

const TILES = [
  { img: "biz1.jpg", name: "Kumar Forex", cat: "Travel & Forex" },
  { img: "biz2.jpg", name: "Pawan Footwear", cat: "Footwear" },
  { img: "biz3.jpg", name: "Kansal Coaching", cat: "Academies" },
  { img: "biz6.jpg", name: "Baba Optical", cat: "Eyewear" },
  { img: "biz5.jpg", name: "Radhika Gifts", cat: "Gift House" },
  { img: "biz10.jpg", name: "The Classy Handbags", cat: "Fashion" },
];
const AREAS = ["Sunami Gate", "Patiala Gate", "Nabha Gate", "Dhuri Gate", "Bus Stand", "Club Road", "Kaula Park", "Sector 17"];

const SceneCategories: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [4, 40], [0, 20], { ...clamp, easing: ease }));
  const marquee = interpolate(frame, [0, dur], [0, -900]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 130, width: "100%", textAlign: "center" }}>
        <Rise><div style={{ fontSize: 190, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}><GradText>{n}+</GradText></div></Rise>
        <Rise delay={6}><div style={{ fontSize: 60, fontWeight: 800, color: "#fff", letterSpacing: 6 }}>CATEGORIES</div></Rise>
      </div>
      <div style={{ position: "absolute", top: 520, left: 60, right: 60, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
        {TILES.map((t, i) => (
          <Tile key={t.img} {...t} delay={10 + i * 7} />
        ))}
      </div>
      {/* areas marquee */}
      <div style={{ position: "absolute", top: 1650, left: 0, width: 1080, overflow: "hidden" }}>
        <Rise delay={70}>
          <div style={{ textAlign: "center", fontSize: 34, fontWeight: 700, color: "rgba(255,255,255,.75)", letterSpacing: 5, marginBottom: 18 }}>📍 EVERY AREA OF SANGRUR</div>
          <div style={{ display: "flex", gap: 18, transform: `translateX(${marquee + 60}px)`, whiteSpace: "nowrap" }}>
            {[...AREAS, ...AREAS].map((a, i) => (
              <div key={i} style={{ padding: "16px 28px", borderRadius: 999, background: i % 2 ? "rgba(255,255,255,.12)" : "rgba(255,123,27,.9)", color: "#fff", fontSize: 34, fontWeight: 700, flexShrink: 0 }}>{a}</div>
            ))}
          </div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const Tile: React.FC<{ img: string; name: string; cat: string; delay: number }> = ({ img, name, cat, delay }) => {
  const frame = useCurrentFrame();
  const s = useSpring(delay, 13);
  const kb = interpolate(frame, [delay, delay + 150], [1.15, 1.0], clamp);
  return (
    <div style={{ position: "relative", height: 330, borderRadius: 34, overflow: "hidden", transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`, opacity: s, boxShadow: "0 20px 50px rgba(0,0,0,.45)", border: "3px solid rgba(255,255,255,.14)" }}>
      <Img src={f(img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 45%, rgba(2,15,35,.92) 100%)" }} />
      <div style={{ position: "absolute", left: 22, bottom: 18, right: 18 }}>
        <div style={{ fontSize: 32, fontWeight: 800, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
        <div style={{ fontSize: 24, fontWeight: 600, color: "#ffad24" }}>{cat}</div>
      </div>
    </div>
  );
};

const SceneOpenNow: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const p = useSpring(0, 15);
  const ringO = interpolate(frame, [40, 52], [0, 1], clamp);
  const tap = interpolate(frame, [95, 105, 112], [1, 0.86, 1], clamp);
  const bubble = useSpring(112, 12);
  const reply = useSpring(140, 12);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 130, width: "100%", textAlign: "center" }}>
        <Rise><div style={{ fontSize: 70, fontWeight: 900, color: "#fff", letterSpacing: -1.5 }}>Open right now?</div></Rise>
        <Rise delay={8}><div style={{ fontSize: 70, fontWeight: 900, letterSpacing: -1.5 }}><GradText>Check instantly.</GradText></div></Rise>
      </div>
      <div style={{ position: "absolute", left: 222, top: interpolate(p, [0, 1], [1900, 420]), transform: `scale(${interpolate(frame, [0, dur], [1, 1.04])})` }}>
        {/* site_mid: Pawan Footwear card sits ~y 600-1000 (2x screenshot -> 600px phone = 0.698 scale) */}
        <Phone src={f("site_mid.png")} scrollFrom={0} scrollTo={0} dur={dur}>
          {/* highlight around "Open now · Closes 9 pm" */}
          <div style={{ position: "absolute", left: 196, top: 478, width: 330, height: 56, borderRadius: 14, border: `5px solid ${ORANGE}`, opacity: ringO, boxShadow: `0 0 30px ${ORANGE}` }} />
          {/* tap on WhatsApp */}
          <div style={{ position: "absolute", left: 200, top: 625, width: 292, height: 62, borderRadius: 16, transform: `scale(${tap})`, boxShadow: frame > 95 ? "0 0 0 8px rgba(4,120,87,.45)" : "none" }} />
          <div style={{ position: "absolute", left: 330, top: interpolate(frame, [70, 95], [900, 640], { ...clamp, easing: ease }), fontSize: 80, opacity: interpolate(frame, [70, 80, 120, 130], [0, 1, 1, 0], clamp) }}>👆</div>
        </Phone>
      </div>
      {/* WhatsApp chat bubbles */}
      <div style={{ position: "absolute", right: 46, top: 1330, transform: `scale(${bubble})`, transformOrigin: "100% 0%" }}>
        <div style={{ background: "#dcf8c6", color: "#111", fontSize: 38, fontWeight: 600, padding: "22px 30px", borderRadius: "30px 30px 6px 30px", boxShadow: "0 16px 40px rgba(0,0,0,.4)" }}>Hi! Do you have size 9? 👟</div>
      </div>
      <div style={{ position: "absolute", left: 46, top: 1470, transform: `scale(${reply})`, transformOrigin: "0% 0%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", color: "#111", fontSize: 38, fontWeight: 600, padding: "22px 30px", borderRadius: "30px 30px 30px 6px", boxShadow: "0 16px 40px rgba(0,0,0,.4)" }}>
          <span style={{ width: 46, height: 46, borderRadius: "50%", background: GREEN, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 26 }}>✓</span>
          Yes! Come by today 🙌
        </div>
      </div>
      <Chip label="Chat on WhatsApp" icon="💬" delay={150} bg={GREEN} style={{ position: "absolute", left: 300, top: 1640 }} />
    </AbsoluteFill>
  );
};

const SceneOwners: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const card = useSpring(30, 14);
  const big = useSpring(95, 10);
  const products = ["biz10.jpg", "biz9.jpg", "biz5.jpg"];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center" }}>
        <Rise><div style={{ fontSize: 64, fontWeight: 800, color: "rgba(255,255,255,.85)" }}>Own a shop?</div></Rise>
        <Rise delay={8}><div style={{ fontSize: 86, fontWeight: 900, letterSpacing: -2, color: "#fff" }}>Get your <GradText>digital store</GradText></div></Rise>
      </div>
      {/* storefront card */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 470, borderRadius: 40, background: "#fff", padding: 34, transform: `translateY(${(1 - card) * 300}px) rotate(${(1 - card) * 6}deg)`, opacity: card, boxShadow: "0 40px 100px rgba(0,0,0,.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Img src={f("biz8.jpg")} style={{ width: 130, height: 130, borderRadius: 26, objectFit: "cover" }} />
          <div>
            <div style={{ fontSize: 42, fontWeight: 900, color: "#18181B" }}>Your Shop Name</div>
            <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
              <span style={{ fontSize: 26, fontWeight: 700, color: GREEN, background: "#e7f6ef", padding: "6px 16px", borderRadius: 999 }}>✓ Verified</span>
              <span style={{ fontSize: 26, fontWeight: 700, color: "#c2410c", background: "#fff1e6", padding: "6px 16px", borderRadius: 999 }}>🔥 Popular</span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 28 }}>
          {products.map((p, i) => {
            const s2 = spring({ frame: frame - 45 - i * 8, fps: FPS, config: { damping: 13 } });
            return <Img key={p} src={f(p)} style={{ flex: 1, height: 190, width: 0, borderRadius: 22, objectFit: "cover", transform: `scale(${s2})` }} />;
          })}
        </div>
        <div style={{ marginTop: 26, padding: "22px 0", borderRadius: 20, background: GRAD, textAlign: "center", color: "#fff", fontSize: 36, fontWeight: 800, transform: `scale(${interpolate(spring({ frame: frame - 70, fps: FPS, config: { damping: 12 } }), [0, 1], [0.8, 1])})` }}>🏷️ Post your deals</div>
      </div>
      {/* 0% commission */}
      <div style={{ position: "absolute", top: 1270, width: "100%", textAlign: "center", transform: `scale(${interpolate(big, [0, 1], [0.4, 1])})`, opacity: big }}>
        <div style={{ fontSize: 260, fontWeight: 900, letterSpacing: -10, lineHeight: 1 }}><GradText>0%</GradText></div>
        <div style={{ fontSize: 64, fontWeight: 900, color: "#fff", letterSpacing: 10 }}>COMMISSION</div>
        <div style={{ fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,.7)", marginTop: 12 }}>No middleman. Customers reach you directly.</div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [dur - 6, dur], [0, 0], clamp) }} />
    </AbsoluteFill>
  );
};

const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const s = useSpring(0, 12);
  const url = "citypoint.in";
  const typed = url.slice(0, Math.floor(interpolate(frame, [14, 40], [0, url.length], clamp)));
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center" }}>
      <div style={{ position: "absolute", top: 300, transform: `scale(${s})` }}>
        <Img src={f("logo.svg")} style={{ width: 230, filter: "drop-shadow(0 30px 50px rgba(0,0,0,.5))" }} />
      </div>
      <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center" }}>
        <Rise delay={4}><div style={{ fontSize: 120, fontWeight: 900, letterSpacing: -4, color: "#fff" }}>City<GradText>Point</GradText></div></Rise>
        <Rise delay={8}><div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 12, color: "rgba(255,255,255,.85)" }}>DISCOVER YOUR CITY</div></Rise>
      </div>
      {/* URL bar */}
      <Rise delay={10} style={{ position: "absolute", top: 1000, left: 110, right: 110 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, background: "#fff", borderRadius: 999, padding: "30px 44px", boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
          <span style={{ fontSize: 40 }}>🔒</span>
          <span style={{ fontSize: 64, fontWeight: 800, color: NAVY, letterSpacing: -1 }}>{typed}<span style={{ color: ORANGE, opacity: frame % 20 < 10 ? 1 : 0 }}>|</span></span>
        </div>
      </Rise>
      <Rise delay={36} style={{ position: "absolute", top: 1240, left: 110, right: 110 }}>
        <div style={{ transform: `scale(${pulse})`, background: GRAD, borderRadius: 28, padding: "34px 0", textAlign: "center", color: "#fff", fontSize: 50, fontWeight: 900, boxShadow: "0 20px 60px rgba(255,123,27,.5)" }}>Explore Businesses →</div>
      </Rise>
      <Rise delay={46} style={{ position: "absolute", top: 1420, left: 110, right: 110 }}>
        <div style={{ border: "4px solid rgba(255,255,255,.8)", borderRadius: 28, padding: "30px 0", textAlign: "center", color: "#fff", fontSize: 46, fontWeight: 800 }}>🏪 List Your Business</div>
      </Rise>
      <Rise delay={60} style={{ position: "absolute", top: 1640, width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,.7)" }}>Sangrur's local business directory</div>
      </Rise>
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const CityPointPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const total = CITYPOINT_FRAMES;
  const bgmVol = (fr: number) => interpolate(fr, [0, 15, total - 45, total], [0, 0.13, 0.13, 0], clamp);
  const scenes = [
    <SceneHook dur={LEN[0]} />,
    <SceneBrand />,
    <SceneFeatures dur={LEN[2]} />,
    <SceneCategories dur={LEN[3]} />,
    <SceneOpenNow dur={LEN[4]} />,
    <SceneOwners dur={LEN[5]} />,
    <SceneCTA />,
  ];
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Background />
      <Audio src={f("bgm.mp3")} volume={bgmVol} />
      {scenes.map((el, i) => (
        <Sequence key={i} from={START[i]} durationInFrames={LEN[i]}>
          <SceneWrap dur={LEN[i]} first={i === 0}>{el}</SceneWrap>
          <Audio src={f(`s${i + 1}.mp3`)} />
        </Sequence>
      ))}
      {/* progress bar */}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10, width: `${(frame / total) * 100}%`, background: GRAD }} />
      <Watermark />
    </AbsoluteFill>
  );
};

const SceneWrap: React.FC<{ dur: number; first: boolean; children: React.ReactNode }> = ({ dur, first, children }) => {
  const frame = useCurrentFrame();
  const inO = first ? 1 : interpolate(frame, [0, 8], [0, 1], clamp);
  const outO = interpolate(frame, [dur - 7, dur], [1, 0], clamp);
  const sc = first ? 1 : interpolate(frame, [0, 10], [1.08, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ opacity: Math.min(inO, outO), transform: `scale(${sc})` }}>
      {children}
      {!first && <Flash />}
    </AbsoluteFill>
  );
};
