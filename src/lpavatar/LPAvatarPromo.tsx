// LeadPilot AI-avatar promo (1080x1920, 30 fps, ~39 s).
// A-roll: HeyGen free-plan avatar (public/avatar/leadpilot-heygen.mp4, 720x1280, watermarked) kept in a small card
// so most of the frame is our own motion graphics. Hindi word-by-word captions from the exact script.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame,
} from "remotion";
import { SFX } from "../editkit/sfx";

export const LPA_FPS = 30;
export const LPA_TOTAL = 1180; // 38.1 s speech + tail

const BG = "#06080E", TXT = "#EEF1F6", ACC = "#10B981", MUTED = "#8A93A6", CARD = "#0E131C", RED = "#F04452", WA = "#25D366";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const io = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], { ...clamp, easing: ease });
const sp = (f: number, d = 13, s = 170) => spring({ frame: f, fps: LPA_FPS, config: { damping: d, stiffness: s } });
const s2f = (s: number) => Math.round(s * LPA_FPS);
const UI = "LPAInter, Inter, 'Noto Color Emoji', sans-serif";
const HI = "LPADeva, 'Noto Sans Devanagari', sans-serif";

// beat starts (s)
const B = { hook: 0, brand: 3.5, chat: 8.85, edit: 18.4, flow: 25.35, cta: 29.5 };

// speech phrases (s) measured with silencedetect on the avatar audio; text = exact script
const PH: [number, number, string][] = [
  [0.31, 1.53, "आपके पास लीड्स आ रही हैं…"],
  [1.92, 3.0, "पर रिप्लाई कोई नहीं कर रहा।"],
  [3.66, 5.33, "नमस्ते, हम हैं लीडपायलट।"],
  [5.69, 8.58, "हम रियल एस्टेट और लोकल बिज़नेस को ज़्यादा क्लाइंट्स दिलाते हैं।"],
  [9.05, 14.04, "हम आपके व्हाट्सऐप पर एक एआई एजेंट लगाते हैं, जो हर लीड को सेकंड्स में रिप्लाई करता है,"],
  [14.42, 15.09, "चौबीस घंटे।"],
  [15.56, 16.53, "वो डिटेल्स लेता है"],
  [16.77, 18.09, "और साइट विज़िट बुक करता है।"],
  [18.56, 21.28, "और आपके रॉ वीडियोज़ से प्रोफेशनल रील्स बनाते हैं,"],
  [21.69, 21.98, "हुक,"],
  [22.25, 23.74, "कैप्शन और म्यूज़िक के साथ,"],
  [23.95, 24.9, "उसी दिन डिलीवरी।"],
  [25.57, 26.91, "रील्स से लीड्स आती हैं,"],
  [27.29, 29.17, "और एआई हर लीड को संभालता है।"],
  [29.66, 33.21, "एक रॉ वीडियो भेजिए, चार से छह घंटे में फ्री सैंपल रील पाइए।"],
  [33.51, 34.4, "व्हाट्सऐप कीजिए:"],
  [34.69, 36.16, "आठ चार तीन शून्य छह,"],
  [36.47, 37.88, "पाँच तीन एक आठ सात।"],
];

type W = { t: string; s: number; e: number };
// words get time in proportion to their length; pages of <=4 words that never cross a phrase
const PAGES: { s: number; e: number; words: W[] }[] = (() => {
  const pages: { s: number; e: number; words: W[] }[] = [];
  PH.forEach(([s, e, text]) => {
    const toks = text.split(" ");
    const wts = toks.map((t) => t.replace(/[,।…:]/g, "").length + 1.5);
    const tot = wts.reduce((a, b) => a + b, 0);
    let c = s;
    const ws: W[] = toks.map((t, i) => {
      const d = ((e - s) * wts[i]) / tot;
      const w = { t, s: c, e: c + d };
      c += d;
      return w;
    });
    for (let i = 0; i < ws.length; i += 4) {
      const g = ws.slice(i, i + 4);
      if (g.length === 1 && pages.length && i > 0) pages[pages.length - 1].words.push(g[0]);
      else pages.push({ s: g[0].s, e: g[g.length - 1].e, words: g });
    }
  });
  pages.forEach((p, i) => {
    p.e = p.words[p.words.length - 1].e;
    const nx = pages[i + 1];
    p.e = nx ? Math.min(nx.s, p.e + 0.35) : p.e + 0.6;
  });
  return pages;
})();

const useFonts = () => {
  const [h] = useState(() => delayRender("lpa fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("LPAInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("LPAInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("LPAInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600" }).load(),
      new FontFace("LPADeva", `url(${staticFile("fonts/NotoSansDevanagari-VF.ttf")})`, { weight: "100 900" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

// ---------- shared ----------
const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 80) * 20, y = 30 + Math.cos(f / 100) * 10;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, ${ACC}26 0%, ${BG} 55%)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: "72px 72px", transform: `translateY(${(f * 0.5) % 72}px)` }} />
    </AbsoluteFill>
  );
};

const Plane: React.FC<{ size: number; color?: string }> = ({ size, color = BG }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M2.5 11.2 21 3.5l-4.6 17-5.1-5.3-3.9 3.3.6-5.2 9.2-8.4-11 7z" fill={color} /></svg>
);

const TopBar: React.FC = () => {
  const f = useCurrentFrame();
  const a = io(f, s2f(B.brand) + 30, s2f(B.brand) + 45, 0, 1);
  return (
    <div style={{ position: "absolute", left: 60, top: 64, display: "flex", alignItems: "center", gap: 14, opacity: a }}>
      <div style={{ width: 54, height: 54, borderRadius: 15, background: ACC, display: "flex", alignItems: "center", justifyContent: "center" }}><Plane size={34} /></div>
      <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 38, color: TXT, letterSpacing: -0.5 }}>LeadPilot<span style={{ color: ACC }}> AI</span></div>
    </div>
  );
};

// beat wrapper: fade/slide in at `from`, out at `to`
const Beat: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const a = s2f(from), b = s2f(to);
  if (f < a - 1 || f > b + 10) return null;
  const inn = io(f, a, a + 12, 0, 1), out = io(f, b, b + 10, 1, 0);
  return (
    <AbsoluteFill style={{ opacity: Math.min(inn, out), transform: `translateY(${(1 - inn) * 40 - (1 - out) * 40}px) scale(${0.97 + 0.03 * inn})` }}>
      <Sequence from={a} layout="none">{children}</Sequence>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ at: number; children: React.ReactNode; x: number; y: number; accent?: string; size?: number }> = ({ at, children, x, y, accent = ACC, size = 34 }) => {
  const f = useCurrentFrame();
  const k = sp(f - at);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: "left center", opacity: Math.min(1, k * 1.5), background: `${accent}1f`, border: `2px solid ${accent}`, color: TXT, fontFamily: UI, fontWeight: 800, fontSize: size, padding: "12px 24px", borderRadius: 999, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};

// ---------- beat 1: hook ----------
const LEADS = ["🏠 3BHK ka price?", "📍 Site kahan hai?", "💬 Brochure bhejo", "📞 Call kab karoge?"];
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const late = s2f(1.9);
  const shake = f > late && f < late + 10 ? Math.sin(f * 3) * 10 : 0;
  const k = sp(f - late, 10, 220);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 140, right: 140, top: 230 }}>
        {LEADS.map((t, i) => {
          const at = 4 + i * 9;
          const a = sp(f - at);
          return (
            <div key={t} style={{ opacity: f < at ? 0 : 1, transform: `translateX(${(1 - a) * 400}px)`, background: CARD, border: "2px solid #1d2533", borderRadius: 26, padding: "22px 28px", marginBottom: 20, display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 62, height: 62, borderRadius: 31, background: WA, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34 }}>💬</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 26, color: MUTED }}>New lead · WhatsApp</div>
                <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 36, color: TXT }}>{t}</div>
              </div>
              <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 24, color: f > late ? RED : MUTED }}>{f > late ? "No reply" : "now"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 870, textAlign: "center", transform: `translateX(${shake}px) scale(${f < late ? 0 : 0.7 + 0.3 * k})`, fontFamily: UI, fontWeight: 900, fontSize: 92, color: TXT, letterSpacing: -2, lineHeight: 1.05 }}>
        Reply late = <span style={{ color: RED }}>client gaya</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- beat 2: brand ----------
const Brand: React.FC = () => {
  const f = useCurrentFrame();
  const k = sp(f, 11, 160);
  const t2 = s2f(5.69 - B.brand);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.5 + 0.5 * k})` }}>
        <div style={{ width: 200, height: 200, borderRadius: 54, background: ACC, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 120px ${ACC}88` }}><Plane size={130} /></div>
        <div style={{ marginTop: 40, fontFamily: UI, fontWeight: 900, fontSize: 120, color: TXT, letterSpacing: -3 }}>LeadPilot</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", fontFamily: UI, fontWeight: 800, fontSize: 58, color: ACC, opacity: io(f, 14, 26, 0, 1) }}>
        Reels + AI Automation
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", gap: 22 }}>
        {["🏢 Real Estate", "🏪 Local Business", "📈 More Clients"].map((t, i) => {
          const a = sp(f - t2 - i * 10);
          return <div key={t} style={{ opacity: f < t2 + i * 10 ? 0 : 1, transform: `scale(${0.6 + 0.4 * a})`, background: i === 2 ? ACC : CARD, color: i === 2 ? BG : TXT, border: `2px solid ${i === 2 ? ACC : "#263042"}`, fontFamily: UI, fontWeight: 800, fontSize: 32, padding: "14px 24px", borderRadius: 999 }}>{t}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- beat 3: WhatsApp AI agent ----------
const Bubble: React.FC<{ at: number; me?: boolean; children: React.ReactNode }> = ({ at, me, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = sp(f - at, 12, 200);
  return (
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "80%", background: me ? "#D9FDD3" : "#FFFFFF", color: "#111B21", borderRadius: 22, padding: "16px 22px", fontFamily: UI, fontWeight: 600, fontSize: 31, lineHeight: 1.3, marginBottom: 14, transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: me ? "right bottom" : "left bottom", boxShadow: "0 2px 4px rgba(0,0,0,.12)" }}>
      {children}
    </div>
  );
};
const Chat: React.FC = () => {
  const f = useCurrentFrame();
  const r = (s: number) => s2f(s - B.chat);
  const typing = f > r(10.1) && f < r(11.1);
  const booked = r(17.0);
  const bk = sp(f - booked, 10, 180);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 180, width: 560, height: 900, borderRadius: 56, background: "#0b141a", border: "10px solid #1c2430", overflow: "hidden", boxShadow: `0 30px 80px rgba(0,0,0,.6), 0 0 60px ${ACC}22` }}>
        <div style={{ height: 120, background: "#075E54", display: "flex", alignItems: "center", gap: 16, padding: "30px 24px 0" }}>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: ACC, display: "flex", alignItems: "center", justifyContent: "center" }}><Plane size={36} /></div>
          <div>
            <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 30, color: "#fff" }}>LeadPilot AI Agent</div>
            <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 22, color: "#cfe9e4" }}>{typing ? "typing…" : "online"}</div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 120, bottom: 0, left: 0, right: 0, background: "#ECE5DD", padding: 22, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <Bubble at={r(9.3)}>Hi, 2BHK ka price kya hai?</Bubble>
          {typing && <div style={{ alignSelf: "flex-end", background: "#D9FDD3", borderRadius: 22, padding: "14px 22px", fontSize: 40, color: "#667781", marginBottom: 14, letterSpacing: 4 }}>{".".repeat(1 + (Math.floor(f / 6) % 3))}</div>}
          <Bubble at={r(11.1)} me>Namaste 🙏 2BHK ₹48 Lakh se start. Aapka budget kya hai?</Bubble>
          <Bubble at={r(15.3)}>50 tak. Visit kar sakte hain?</Bubble>
          <Bubble at={r(15.9)} me>Bilkul! Kaunsa din &amp; time? 📅</Bubble>
          <Bubble at={r(16.5)}>Sunday 11 AM</Bubble>
          {f >= booked && (
            <div style={{ alignSelf: "center", marginTop: 6, background: ACC, color: "#fff", fontFamily: UI, fontWeight: 900, fontSize: 32, padding: "16px 28px", borderRadius: 18, transform: `scale(${0.5 + 0.5 * bk})` }}>
              ✅ Site visit booked · Sun 11 AM
            </div>
          )}
        </div>
      </div>
      <Chip at={r(11.2)} x={690} y={300} size={32}>⚡ Reply in 3 sec</Chip>
      <Chip at={r(14.42)} x={690} y={420} size={32}>🕒 24/7 ON</Chip>
      <Chip at={r(15.56)} x={690} y={540} size={32}>📋 Details lead</Chip>
      <Chip at={r(17.0)} x={690} y={660} size={32}>📅 Visit booked</Chip>
    </AbsoluteFill>
  );
};

// ---------- beat 4: raw vs edited ----------
const RawEdited: React.FC = () => {
  const f = useCurrentFrame();
  const r = (s: number) => s2f(s - B.edit);
  const punch = 1 + 0.06 * Math.max(0, 1 - Math.abs(f - r(21.7)) / 8) + 0.0015 * f;
  const eq = Array.from({ length: 7 }, (_, i) => 18 + Math.abs(Math.sin(f / 4 + i * 1.3)) * 46);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: 330, width: 330, height: 586, borderRadius: 28, overflow: "hidden", border: "3px solid #2a3240" }}>
        <OffthreadVideo src={staticFile("refedit/v1.mp4")} startFrom={s2f(10)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(.6) contrast(.85) brightness(.8)" }} />
        <div style={{ position: "absolute", top: 18, left: 18, background: "#000a", color: MUTED, fontFamily: UI, fontWeight: 900, fontSize: 30, padding: "8px 18px", borderRadius: 12 }}>RAW</div>
      </div>
      <div style={{ position: "absolute", left: 412, top: 560, fontSize: 64, color: ACC, fontFamily: UI, fontWeight: 900, opacity: io(f, 10, 20, 0, 1) }}>→</div>
      <div style={{ position: "absolute", left: 500, top: 190, width: 510, height: 906, borderRadius: 34, overflow: "hidden", border: `4px solid ${ACC}`, boxShadow: `0 0 70px ${ACC}55`, opacity: io(f, 6, 18, 0, 1) }}>
        <OffthreadVideo src={staticFile("refedit/v1.mp4")} startFrom={s2f(10)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${punch})`, filter: "contrast(1.12) saturate(1.3) brightness(1.04) sepia(.08)" }} />
        <div style={{ position: "absolute", top: 18, left: 18, background: ACC, color: BG, fontFamily: UI, fontWeight: 900, fontSize: 30, padding: "8px 18px", borderRadius: 12 }}>EDITED</div>
        {f >= r(21.69) && (
          <div style={{ position: "absolute", top: 110, left: 30, right: 30, textAlign: "center", fontFamily: UI, fontWeight: 900, fontSize: 48, color: "#fff", textShadow: "0 4px 18px #000", transform: `scale(${0.6 + 0.4 * sp(f - r(21.69))})` }}>
            Wait for it… 🔥
          </div>
        )}
        {f >= r(22.25) && (
          <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center" }}>
            <span style={{ background: "#FFE14D", color: "#111", fontFamily: UI, fontWeight: 900, fontSize: 40, padding: "8px 18px", borderRadius: 10 }}>NEW LAUNCH ✨</span>
          </div>
        )}
        {f >= r(23.0) && (
          <div style={{ position: "absolute", bottom: 40, left: 30, display: "flex", alignItems: "flex-end", gap: 6, height: 70 }}>
            <span style={{ fontSize: 40, marginRight: 8 }}>🎵</span>
            {eq.map((h, i) => <div key={i} style={{ width: 10, height: h, background: ACC, borderRadius: 4 }} />)}
          </div>
        )}
      </div>
      <Chip at={r(21.69)} x={70} y={960} size={30}>🎯 Hook</Chip>
      <Chip at={r(22.3)} x={240} y={960} size={30}>💬 Captions</Chip>
      <Chip at={r(23.0)} x={70} y={1040} size={30}>🎵 Music</Chip>
      <Chip at={r(23.95)} x={250} y={1040} size={30} accent="#F5B942">⚡ Same-day delivery</Chip>
    </AbsoluteFill>
  );
};

// ---------- beat 5: flow ----------
const NODES = [
  { e: "🎬", t: "Reels", at: 25.57 },
  { e: "👥", t: "Leads", at: 26.2 },
  { e: "🤖", t: "AI", at: 27.6 },
  { e: "✅", t: "Booking", at: 28.4 },
];
const Flow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: UI, fontWeight: 900, fontSize: 62, color: TXT }}>Ek system. <span style={{ color: ACC }}>Full pipeline.</span></div>
      {NODES.map((n, i) => {
        const at = s2f(n.at - B.flow);
        const k = sp(f - at);
        const on = f >= at;
        const y = 360 + i * 175;
        return (
          <React.Fragment key={n.t}>
            {i > 0 && <div style={{ position: "absolute", left: 538, top: y - 47, width: 6, height: 47 * io(f, at - 6, at + 4, 0, 1), background: ACC, borderRadius: 3 }} />}
            <div style={{ position: "absolute", left: 290, width: 500, top: y, height: 128, borderRadius: 30, display: "flex", alignItems: "center", gap: 26, padding: "0 40px", background: on ? `${ACC}22` : CARD, border: `3px solid ${on ? ACC : "#232b39"}`, transform: `scale(${on ? 0.85 + 0.15 * k : 0.85})`, opacity: on ? 1 : 0.35, boxShadow: on ? `0 0 50px ${ACC}44` : "none" }}>
              <span style={{ fontSize: 64 }}>{n.e}</span>
              <span style={{ fontFamily: UI, fontWeight: 900, fontSize: 60, color: TXT }}>{n.t}</span>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- beat 6: CTA ----------
const DIGITS = "84306 53187";
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const r = (s: number) => s2f(s - B.cta);
  const wa = r(33.4);
  const wk = sp(f - wa, 11, 170);
  // digits appear as they are spoken
  const shown = (() => {
    const t = f / LPA_FPS + B.cta;
    if (t < 34.69) return 0;
    if (t < 36.16) return Math.min(5, 1 + Math.floor(((t - 34.69) / 1.47) * 5));
    if (t < 36.47) return 5;
    return Math.min(10, 6 + Math.floor(((t - 36.47) / 1.41) * 5));
  })();
  let n = 0;
  const num = DIGITS.split("").map((c, i) => {
    if (c === " ") return <span key={i}>&nbsp;</span>;
    n += 1;
    const vis = n <= shown;
    return <span key={i} style={{ opacity: vis ? 1 : 0.18 }}>{c}</span>;
  });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", flexDirection: "column", alignItems: "center", opacity: io(f, wa - 8, wa, 1, 0.0) }}>
        <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 70, color: TXT, textAlign: "center", lineHeight: 1.1 }}>1 raw video bhejo 📲</div>
        <div style={{ marginTop: 50, width: 700, borderRadius: 40, border: `4px solid ${ACC}`, background: `${ACC}14`, padding: "40px 30px", textAlign: "center", transform: `scale(${0.7 + 0.3 * sp(f - r(31.4))})`, opacity: f < r(31.4) ? 0 : 1 }}>
          <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 64, color: ACC }}>FREE sample reel</div>
          <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 52, color: TXT, marginTop: 10 }}>⏱ 4–6 hrs mein</div>
        </div>
      </div>
      {f >= wa - 8 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * wk})`, opacity: Math.min(1, wk * 1.4) }}>
          <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 64, color: TXT }}>WhatsApp karo 👇</div>
          <div style={{ marginTop: 40, background: WA, borderRadius: 40, padding: "34px 44px", display: "flex", alignItems: "center", gap: 22, boxShadow: `0 0 80px ${WA}66` }}>
            <span style={{ fontSize: 66 }}>💬</span>
            <span style={{ fontFamily: UI, fontWeight: 900, fontSize: 70, color: "#04170c", letterSpacing: 1 }}>+91 {num}</span>
          </div>
          <div style={{ marginTop: 44, fontFamily: UI, fontWeight: 800, fontSize: 46, color: ACC }}>leadpilotaiagency.in</div>
          <div style={{ marginTop: 22, fontFamily: UI, fontWeight: 600, fontSize: 34, color: MUTED }}>Free sample · 4–6 hrs</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- avatar card + captions ----------
const AV = { x: 60, y: 1330, w: 400, h: 520 };
const Avatar: React.FC = () => {
  const f = useCurrentFrame();
  const k = sp(f, 14, 150);
  return (
    <div style={{ position: "absolute", left: AV.x, top: AV.y, width: AV.w, height: AV.h, borderRadius: 36, overflow: "hidden", border: `3px solid ${ACC}`, boxShadow: `0 20px 60px rgba(0,0,0,.6), 0 0 40px ${ACC}33`, transform: `scale(${0.8 + 0.2 * k})`, opacity: k }}>
      <OffthreadVideo src={staticFile("avatar/leadpilot-heygen.mp4")} style={{ position: "absolute", left: -27, top: -67, width: 480, height: 853 }} />
      <div style={{ position: "absolute", left: 14, bottom: 14, background: "#000b", color: TXT, fontFamily: UI, fontWeight: 800, fontSize: 22, padding: "6px 14px", borderRadius: 10, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: ACC }} /> AI avatar
      </div>
    </div>
  );
};

// right-of-avatar mini panel: which service is on screen
const SidePanel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / LPA_FPS;
  const items = [
    { s: 0, t: "⚠️ Missed leads" },
    { s: B.brand, t: "👋 LeadPilot" },
    { s: B.chat, t: "🤖 WhatsApp AI agent" },
    { s: B.edit, t: "🎬 Reel editing" },
    { s: B.flow, t: "🔁 Reels → AI → Booking" },
    { s: B.cta, t: "🎁 Free sample" },
  ];
  let cur = 0;
  items.forEach((it, i) => { if (t >= it.s) cur = i; });
  const a = sp(f - s2f(items[cur].s), 12, 180);
  return (
    <div style={{ position: "absolute", left: 490, top: 1360, width: 530 }}>
      <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 24, color: MUTED, letterSpacing: 3 }}>NOW SHOWING</div>
      <div key={cur} style={{ marginTop: 12, fontFamily: UI, fontWeight: 900, fontSize: 40, color: TXT, lineHeight: 1.15, transform: `translateX(${(1 - a) * 40}px)`, opacity: a }}>{items[cur].t}</div>
      <div style={{ marginTop: 26, display: "flex", gap: 10 }}>
        {items.map((_, i) => <div key={i} style={{ width: i === cur ? 54 : 20, height: 10, borderRadius: 5, background: i <= cur ? ACC : "#263042" }} />)}
      </div>
      <div style={{ marginTop: 40, fontFamily: UI, fontWeight: 800, fontSize: 30, color: ACC }}>Reels + AI Automation</div>
      <div style={{ marginTop: 8, fontFamily: UI, fontWeight: 600, fontSize: 26, color: MUTED }}>Real Estate · Local Business</div>
      <div style={{ marginTop: 30, fontFamily: UI, fontWeight: 800, fontSize: 28, color: TXT }}>💬 +91 84306 53187</div>
    </div>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / LPA_FPS;
  const p = PAGES.find((x) => t >= x.s - 0.05 && t < x.e);
  if (!p) return null;
  const pk = sp(f - s2f(p.s), 14, 220);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1150, height: 150, display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "4px 30px", transform: `scale(${0.85 + 0.15 * pk})` }}>
      {p.words.map((w, i) => {
        const on = t >= w.s && t < w.e + 0.02;
        const past = t >= w.e;
        const wk = sp(f - s2f(w.s), 12, 260);
        return (
          <span key={i} style={{ fontFamily: HI, fontWeight: 800, fontSize: 70, lineHeight: 1.25, color: on ? ACC : past ? TXT : "#EEF1F680", transform: `scale(${on ? 1 + 0.06 * wk : 1})`, transformOrigin: "center bottom", display: "inline-block", textShadow: "0 4px 16px rgba(0,0,0,.85)" }}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

export const LPAvatarPromo: React.FC = () => {
  useFonts();
  const pops = [s2f(9.3), s2f(11.1), s2f(15.3), s2f(15.9), s2f(16.5)];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Backdrop />
      <TopBar />
      <Beat from={B.hook} to={B.brand - 0.3}><Hook /></Beat>
      <Beat from={B.brand} to={B.chat - 0.3}><Brand /></Beat>
      <Beat from={B.chat} to={B.edit - 0.3}><Chat /></Beat>
      <Beat from={B.edit} to={B.flow - 0.3}><RawEdited /></Beat>
      <Beat from={B.flow} to={B.cta - 0.3}><Flow /></Beat>
      <Beat from={B.cta} to={60}><Cta /></Beat>
      <Captions />
      <Avatar />
      <SidePanel />
      {/* audio: avatar voice comes from the OffthreadVideo; BGM + SFX here */}
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => interpolate(fr, [0, 20, LPA_TOTAL - 30, LPA_TOTAL], [0, 0.07, 0.07, 0], clamp)} />
      {[B.brand, B.chat, B.edit, B.flow, B.cta].map((s) => (
        <Sequence key={s} from={Math.max(0, s2f(s) - 12)} durationInFrames={40}><Audio src={staticFile(SFX.woosh)} volume={0.35} /></Sequence>
      ))}
      <Sequence from={0} durationInFrames={40}><Audio src={staticFile(SFX.uiPops)} volume={0.3} /></Sequence>
      {pops.map((p) => <Sequence key={p} from={p} durationInFrames={10}><Audio src={staticFile(SFX.uiPop)} volume={0.4} /></Sequence>)}
      <Sequence from={s2f(17.0)} durationInFrames={40}><Audio src={staticFile(SFX.snap)} volume={0.4} /></Sequence>
      <Sequence from={s2f(33.4) - 90} durationInFrames={92}><Audio src={staticFile(SFX.riser)} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
