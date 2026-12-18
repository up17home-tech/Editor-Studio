// Rudra Realty — Instagram automation pitch demo (1080x1920, 30 fps). Pure motion graphics, no characters.
// Shows THEIR own profile (screenshots/cropped images in public/rudra/, configured in RUDRA below) going from
// "asleep since 3 Oct" to an automated lead machine: comment → instant DM → qualify → details in DM → site visit.
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame,
} from "remotion";
import { SFX } from "../editkit/sfx";

export const RUDRA = {
  handle: "rudra.realty",
  name: "Rudra Realty",
  bio: ["Real Estate", "Buy · Sell · Invest"],
  avatar: "" as string,          // e.g. "rudra/avatar.jpg" (from their profile)
  grid: [] as string[],          // 9 crops of their real posts, e.g. "rudra/g1.jpg"
  post: "" as string,            // one of their real post images for the comments scene
  stats: { posts: "", followers: "", following: "" },
  lastPost: "3 OCT",
  silentDays: 74,                // 3 Oct -> 16 Dec 2026
};

export const RD_FPS = 30;
const S = { A: 0, B: 135, C: 315, D: 570, E: 840, F: 990, END: 1140 };
export const RD_TOTAL = S.END;
const NAVY = "#0d1b2a", INK = "#060d16", GOLD = "#f2b544", PINK = "#e1306c", PURPLE = "#833ab4", ORANGE = "#fd7c2f", MINT = "#2fd39a", CREAM = "#f7f3ea";
const IGG = `linear-gradient(45deg, #feda75 0%, ${ORANGE} 25%, ${PINK} 55%, ${PURPLE} 85%)`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const io = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], { ...clamp, easing: ease });
const FONT = "RDInter, Inter, 'Noto Color Emoji', sans-serif";
const sp = (f: number, d = 14, s = 170) => spring({ frame: f, fps: RD_FPS, config: { damping: d, stiffness: s } });

// ---------- shared UI ----------
const Title: React.FC<{ lines: { t: string; c?: string }[]; at: number; top?: number; size?: number; out?: number }> = ({ lines, at, top = 120, size = 84, out }) => {
  const f = useCurrentFrame();
  const o = out ? io(f, out, out + 8, 1, 0) : 1;
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", opacity: o }}>
      {lines.map((l, i) => {
        const k = io(f, at + i * 6, at + i * 6 + 14, 0, 1);
        return (
          <div key={i} style={{ overflow: "hidden" }}>
            <div style={{ transform: `translateY(${(1 - k) * 105}%)`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: -1.5, color: l.c ?? "#fff", whiteSpace: "nowrap" }}>{l.t}</div>
          </div>
        );
      })}
    </div>
  );
};

const Phone: React.FC<{ children: React.ReactNode; top?: number; scale?: number; tilt?: number }> = ({ children, top = 420, scale = 1, tilt = 0 }) => (
  <div style={{ position: "absolute", left: 540 - 330, top, width: 660, height: 1340, borderRadius: 80, background: "#111", padding: 18,
    boxShadow: "0 60px 120px rgba(0,0,0,.55), inset 0 0 0 3px #333", transform: `scale(${scale}) rotate(${tilt}deg)`, transformOrigin: "50% 0%" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 64, overflow: "hidden", background: "#fff" }}>
      {children}
      <div style={{ position: "absolute", top: 14, left: "50%", marginLeft: -70, width: 140, height: 34, borderRadius: 20, background: "#111" }} />
    </div>
  </div>
);

const Tile: React.FC<{ i: number; src?: string; fresh?: boolean }> = ({ i, src, fresh }) => (
  src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (
    <div style={{ width: "100%", height: "100%", background: `linear-gradient(${120 + i * 37}deg, ${["#c9b79c", "#8fa7b8", "#b8a58a", "#9fb59b", "#a99cb8"][i % 5]}, ${["#6d5d48", "#4d6577", "#6f5f49", "#5b7358", "#655a77"][i % 5]})`,
      display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={70} height={70} viewBox="0 0 100 100" fill="none" stroke={fresh ? "#fff" : "#ffffffaa"} strokeWidth={7} strokeLinejoin="round"><path d="M14 50L50 20l36 30M24 44v40h52V44" /></svg>
    </div>
  )
);

const Avatar: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size, padding: 5, background: IGG }}>
    <div style={{ width: "100%", height: "100%", borderRadius: size, border: "4px solid #fff", overflow: "hidden", background: NAVY, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {RUDRA.avatar ? <Img src={staticFile(RUDRA.avatar)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size * 0.42, color: GOLD }}>R</span>}
    </div>
  </div>
);

/** Their profile screen (header, bio, stats, grid). `fresh` = count of new automated posts slid in at the top. */
const Profile: React.FC<{ fresh?: number; f?: number }> = ({ fresh = 0, f = 0 }) => {
  const tiles = Array.from({ length: 12 }, (_, i) => i);
  const st = RUDRA.stats;
  return (
    <div style={{ position: "absolute", inset: 0, paddingTop: 70, fontFamily: FONT, color: "#111" }}>
      <div style={{ display: "flex", alignItems: "center", padding: "0 30px", height: 70 }}>
        <div style={{ fontWeight: 800, fontSize: 34 }}>{RUDRA.handle}</div>
        <svg width={26} height={26} viewBox="0 0 24 24" style={{ marginLeft: 8 }}><path d="M6 9l6 6 6-6" stroke="#111" strokeWidth={2.6} fill="none" /></svg>
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "14px 30px", gap: 34 }}>
        <Avatar size={170} />
        {([["posts", st.posts], ["followers", st.followers], ["following", st.following]] as const).map(([k, v]) => (
          <div key={k} style={{ textAlign: "center", flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 34 }}>{v || "—"}</div><div style={{ fontSize: 24, color: "#333" }}>{k}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: "6px 30px 0", fontSize: 26, lineHeight: 1.35 }}>
        <div style={{ fontWeight: 800 }}>{RUDRA.name}</div>
        {RUDRA.bio.map((b, i) => <div key={i}>{b}</div>)}
      </div>
      <div style={{ display: "flex", gap: 12, padding: "20px 30px" }}>
        {["Follow", "Message"].map((b, i) => <div key={b} style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 14, fontWeight: 800, fontSize: 26, background: i ? "#efefef" : "#0095f6", color: i ? "#111" : "#fff" }}>{b}</div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, marginTop: 6 }}>
        {tiles.map((i) => {
          const isNew = i < fresh;
          const k = isNew ? sp(f - i * 6, 12, 160) : 1;
          const src = isNew ? (RUDRA.grid[(i + 3) % Math.max(1, RUDRA.grid.length)] ?? undefined) : RUDRA.grid[i - fresh];
          return (
            <div key={i} style={{ aspectRatio: "1 / 1.25", position: "relative", overflow: "hidden", transform: `scale(${0.6 + 0.4 * k})`, opacity: k }}>
              <Tile i={i + 3} src={src} fresh={isNew} />
              {isNew && <div style={{ position: "absolute", top: 10, right: 10, background: MINT, color: INK, fontWeight: 900, fontSize: 18, padding: "4px 10px", borderRadius: 10 }}>NEW</div>}
              {isNew && <svg width={34} height={34} viewBox="0 0 24 24" style={{ position: "absolute", top: 12, left: 12 }}><rect x="3" y="3" width="18" height="18" rx="5" stroke="#fff" strokeWidth="2" fill="none" /><path d="M10 9l5 3-5 3z" fill="#fff" /></svg>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Bg: React.FC<{ hue?: string }> = ({ hue = NAVY }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${hue} 0%, ${INK} 75%)` }}>
      <AbsoluteFill style={{ opacity: 0.08, backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${f * 0.6}px` }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", width: 700, height: 700, borderRadius: 700, left: -200 + i * 420, top: 200 + i * 520 + 40 * Math.sin((f + i * 40) / 50),
          background: [PINK, PURPLE, ORANGE][i], opacity: 0.12, filter: "blur(120px)" }} />
      ))}
    </AbsoluteFill>
  );
};

// ---------- scenes ----------
/** A — HOOK: their profile, frozen since 3 Oct. */
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = sp(f - 34, 9, 260);
  const days = Math.round(io(f, 40, 90, 0, RUDRA.silentDays));
  const gray = io(f, 30, 50, 0, 1);
  return (
    <AbsoluteFill>
      <Bg />
      <Title lines={[{ t: "YOUR INSTAGRAM" }, { t: "IS ASLEEP.", c: GOLD }]} at={2} top={110} size={96} />
      <Phone top={420} scale={0.92}>
        <div style={{ position: "absolute", inset: 0, filter: `grayscale(${gray * 0.85}) brightness(${1 - gray * 0.12})` }}><Profile /></div>
        <AbsoluteFill style={{ background: `rgba(0,0,0,${gray * 0.25})` }} />
      </Phone>
      <div style={{ position: "absolute", top: 1020, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${2.4 - 1.4 * stamp}) rotate(-8deg)`, opacity: Math.min(1, stamp * 1.4) }}>
        <div style={{ border: "8px solid #ff3b3b", color: "#ff3b3b", fontFamily: FONT, fontWeight: 900, fontSize: 74, padding: "10px 30px", borderRadius: 18, background: "rgba(255,255,255,.92)", letterSpacing: 2 }}>
          LAST POST: {RUDRA.lastPost}
        </div>
      </div>
      <div style={{ position: "absolute", top: 1200, left: 0, right: 0, textAlign: "center", opacity: io(f, 40, 50, 0, 1) }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", background: "rgba(0,0,0,.65)", padding: "10px 26px", borderRadius: 18 }}>
          <span style={{ color: GOLD }}>{days}</span> DAYS SILENT
        </span>
      </div>
    </AbsoluteFill>
  );
};

/** B — PROBLEM: buyers comment, nobody replies. */
const COMMENTS = [
  { u: "amit_k", t: "Price kya hai? 🏠", ago: "2d" },
  { u: "neha.homes", t: "Location share karo pls", ago: "4d" },
  { u: "rahul_inv", t: "2BHK available hai?", ago: "1w" },
  { u: "pooja.s", t: "DM details please 🙏", ago: "1w" },
  { u: "vikas_88", t: "Site visit possible?", ago: "2w" },
];
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg hue="#2a0f1f" />
      <Title lines={[{ t: "BUYERS ARE ASKING…" }, { t: "NOBODY REPLIES.", c: "#ff5a5a" }]} at={2} top={100} size={82} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 340, height: 560, borderRadius: 30, overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,.5)" }}>
        <Tile i={1} src={RUDRA.post || RUDRA.grid[0]} />
        <div style={{ position: "absolute", left: 20, top: 20, display: "flex", alignItems: "center", gap: 12, background: "rgba(0,0,0,.45)", borderRadius: 40, padding: "6px 16px 6px 6px" }}>
          <Avatar size={54} /><span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#fff" }}>{RUDRA.handle}</span>
        </div>
      </div>
      {COMMENTS.map((c, i) => {
        const at = 18 + i * 22;
        const k = sp(f - at, 13, 190);
        const tag = sp(f - at - 12, 10, 220);
        return f < at ? null : (
          <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 940 + i * 150, transform: `translateX(${(1 - k) * (i % 2 ? 600 : -600)}px)`, opacity: k,
            background: "#fff", borderRadius: 26, padding: "18px 24px", display: "flex", alignItems: "center", gap: 18, boxShadow: "0 16px 40px rgba(0,0,0,.35)" }}>
            <div style={{ width: 70, height: 70, borderRadius: 70, background: `hsl(${i * 70 + 20},60%,60%)`, flexShrink: 0 }} />
            <div style={{ flex: 1, fontFamily: FONT }}>
              <div style={{ fontSize: 24, color: "#555" }}><b style={{ color: "#111" }}>{c.u}</b> · {c.ago}</div>
              <div style={{ fontSize: 36, fontWeight: 700, color: "#111" }}>{c.t}</div>
            </div>
            <div style={{ transform: `scale(${tag})`, background: "#ffe1e1", color: "#d62828", fontFamily: FONT, fontWeight: 900, fontSize: 22, padding: "8px 14px", borderRadius: 12, whiteSpace: "nowrap" }}>NO REPLY</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** C — THE FIX: automation flow (motion-graphics nodes + travelling pulse). */
const NODES = [
  { t: "Comment “PRICE”", s: "on any post or reel", ic: "💬", c: PINK },
  { t: "Instant DM", s: "auto-reply in 5 seconds · 24×7", ic: "⚡", c: ORANGE },
  { t: "Qualify the buyer", s: "budget · location · BHK", ic: "🎯", c: GOLD },
  { t: "Send the details", s: "photos · price · location in DM", ic: "🏠", c: MINT },
  { t: "Site visit booked", s: "reminder sent automatically", ic: "✅", c: "#5ab0ff" },
];
const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const top0 = 420, gap = 268;
  const pulse = interpolate(f, [70, 230], [0, NODES.length - 1], clamp);
  return (
    <AbsoluteFill>
      <Bg hue="#1b1040" />
      <Title lines={[{ t: "NOW, ON AUTOPILOT:" }, { t: "INSTAGRAM → LEADS", c: GOLD }]} at={2} top={100} size={78} />
      {/* connector */}
      <div style={{ position: "absolute", left: 200, top: top0 + 90, width: 8, height: gap * (NODES.length - 1) * io(f, 20, 200, 0, 1), background: `linear-gradient(${PINK}, ${GOLD}, ${MINT})`, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 186, top: top0 + 76 + gap * pulse, width: 36, height: 36, borderRadius: 36, background: "#fff", boxShadow: `0 0 30px 10px ${GOLD}`, opacity: f > 70 && f < 240 ? 1 : 0 }} />
      {NODES.map((n, i) => {
        const at = 18 + i * 34;
        const k = sp(f - at, 12, 170);
        const lit = pulse >= i - 0.05 && f > 70;
        return (
          <div key={i} style={{ position: "absolute", left: 110, right: 70, top: top0 + i * gap, height: 190, display: "flex", alignItems: "center", gap: 34, opacity: k, transform: `translateX(${(1 - k) * 300}px)` }}>
            <div style={{ width: 190, height: 190, borderRadius: 48, background: lit ? n.c : "#1d2433", border: `4px solid ${n.c}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90,
              boxShadow: lit ? `0 0 50px ${n.c}88` : "none", flexShrink: 0, transform: `scale(${lit && pulse < i + 0.6 ? 1.08 : 1})` }}>{n.ic}</div>
            <div style={{ fontFamily: FONT }}>
              <div style={{ fontWeight: 900, fontSize: 58, color: "#fff", letterSpacing: -1 }}>{n.t}</div>
              <div style={{ fontWeight: 600, fontSize: 32, color: "#b9c2d3", marginTop: 4 }}>{n.s}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** D — LIVE DM: comment triggers an automated, qualifying chat that books a site visit. */
const MSGS: { me: boolean; t: string; at: number; chips?: string[]; pick?: number }[] = [
  { me: false, t: "PRICE", at: 20 },
  { me: true, t: "Hi! 👋 Thanks for asking. Aapka budget kitna hai?", at: 50, chips: ["Under ₹50L", "₹50L–1Cr", "₹1Cr+"], pick: 1 },
  { me: false, t: "₹50L–1Cr", at: 105 },
  { me: true, t: "Great! Kaunsa area aur kitne BHK chahiye?", at: 130 },
  { me: false, t: "3BHK, near metro", at: 168 },
  { me: true, t: "Perfect 👍 Site visit ke liye slot chuniye:", at: 195, chips: ["Sat 11 AM", "Sun 4 PM"], pick: 0 },
  { me: true, t: "✅ Booked: Sat 11 AM. Location aur reminder isi DM mein bhej diya!", at: 240 },
];
const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const shown = MSGS.filter((m) => f >= m.at);
  const typing = MSGS.find((m) => m.me && f >= m.at - 18 && f < m.at);
  const scroll = Math.max(0, shown.length - 5) * 150;
  return (
    <AbsoluteFill>
      <Bg hue="#0f2c33" />
      <Title lines={[{ t: "AUTO-REPLY IN" }, { t: "5 SECONDS. 24×7.", c: MINT }]} at={2} top={90} size={80} />
      <Phone top={360} scale={0.98}>
        <div style={{ position: "absolute", inset: 0, background: "#fff", fontFamily: FONT }}>
          <div style={{ position: "relative", zIndex: 2, background: "#fff", boxSizing: "border-box", height: 170, display: "flex", alignItems: "center", gap: 16, padding: "70px 26px 0", borderBottom: "1px solid #eee" }}>
            <Avatar size={70} />
            <div><div style={{ fontWeight: 800, fontSize: 30 }}>{RUDRA.handle}</div><div style={{ fontSize: 22, color: MINT, fontWeight: 700 }}>● replies instantly</div></div>
          </div>
          <div style={{ position: "absolute", top: 185, left: 0, right: 0, bottom: 0, padding: "0 24px", transform: `translateY(${-io(f, 0, 300, 0, scroll)}px)` }}>
            {shown.map((m, i) => {
              const k = sp(f - m.at, 14, 220);
              const picked = m.chips && f > m.at + 30 ? m.pick : -1;
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.me ? "flex-start" : "flex-end", marginTop: 18, transform: `scale(${0.8 + 0.2 * k})`, transformOrigin: m.me ? "0 50%" : "100% 50%", opacity: k }}>
                  <div style={{ maxWidth: 470, padding: "16px 22px", borderRadius: 30, fontSize: 29, lineHeight: 1.3, background: m.me ? "#efefef" : "linear-gradient(135deg,#7b2ff7,#f107a3)", color: m.me ? "#111" : "#fff", fontWeight: m.me ? 500 : 800 }}>{m.t}</div>
                  {m.chips && (
                    <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
                      {m.chips.map((c, j) => (
                        <div key={c} style={{ padding: "10px 18px", borderRadius: 22, border: "2px solid #0095f6", fontSize: 24, fontWeight: 800, color: j === picked ? "#fff" : "#0095f6", background: j === picked ? "#0095f6" : "#fff" }}>{c}</div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {typing && (
              <div style={{ marginTop: 18, width: 110, padding: "18px 22px", borderRadius: 30, background: "#efefef", display: "flex", gap: 10 }}>
                {[0, 1, 2].map((d) => <div key={d} style={{ width: 14, height: 14, borderRadius: 14, background: "#888", transform: `translateY(${-6 * Math.max(0, Math.sin((f + d * 5) / 3))}px)` }} />)}
              </div>
            )}
          </div>
        </div>
      </Phone>
      <div style={{ position: "absolute", top: 1720, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 34, color: "#cfe9e3", opacity: io(f, 250, 262, 0, 1) }}>
        Every comment answered · even at 2 AM
      </div>
    </AbsoluteFill>
  );
};

/** E — CONTENT AUTOPILOT: posting calendar + their grid wakes up. */
const SceneE: React.FC = () => {
  const f = useCurrentFrame();
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const post = [0, 2, 4];
  return (
    <AbsoluteFill>
      <Bg hue="#10283f" />
      <Title lines={[{ t: "AND YOUR PAGE" }, { t: "WAKES UP.", c: GOLD }]} at={2} top={90} size={86} />
      <div style={{ position: "absolute", top: 330, left: 60, right: 60, display: "flex", gap: 10 }}>
        {days.map((d, i) => {
          const on = post.includes(i);
          const k = sp(f - 10 - i * 4, 14, 200);
          const tick = on ? sp(f - 40 - post.indexOf(i) * 14, 10, 230) : 0;
          return (
            <div key={d} style={{ flex: 1, height: 150, borderRadius: 20, background: on ? "#1f3b5c" : "#172334", border: on ? `3px solid ${GOLD}` : "3px solid #22324a", transform: `translateY(${(1 - k) * 60}px)`, opacity: k,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
              <div style={{ fontWeight: 800, fontSize: 22, color: "#9fb0c8" }}>{d}</div>
              {on && <div style={{ marginTop: 8, fontSize: 22, fontWeight: 900, color: INK, background: GOLD, borderRadius: 10, padding: "4px 8px", transform: `scale(${tick})` }}>REEL</div>}
            </div>
          );
        })}
      </div>
      <Phone top={540} scale={0.86}><Profile fresh={3} f={f - 50} /></Phone>
    </AbsoluteFill>
  );
};

/** F — CTA */
const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const k = sp(f - 4, 12, 140);
  const items = ["0 missed comments", "24×7 instant DMs", "Every buyer qualified in DM", "3 reels a week on autopilot"];
  return (
    <AbsoluteFill>
      <Bg hue="#2a1446" />
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${k})` }}>
        <Avatar size={220} />
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", marginTop: 20 }}>@{RUDRA.handle}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: GOLD, marginTop: 6 }}>Instagram Automation · built for you</div>
      </div>
      {items.map((t, i) => {
        const a = sp(f - 24 - i * 9, 13, 200);
        return (
          <div key={t} style={{ position: "absolute", left: 150, right: 150, top: 720 + i * 120, display: "flex", alignItems: "center", gap: 22, opacity: a, transform: `translateX(${(1 - a) * -200}px)` }}>
            <div style={{ width: 58, height: 58, borderRadius: 58, background: MINT, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, color: INK, fontWeight: 900 }}>✓</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff" }}>{t}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1290, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: io(f, 70, 80, 0, 1), transform: `scale(${io(f, 70, 82, 0.8, 1)})` }}>
        <div style={{ background: IGG, borderRadius: 40, padding: "28px 50px", textAlign: "center", boxShadow: "0 30px 70px rgba(225,48,108,.4)" }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff" }}>Want this live in 48 hours?</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff", marginTop: 8 }}>WhatsApp +91 84306 53187</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1560, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 38, color: CREAM, opacity: io(f, 85, 95, 0, 1) }}>LeadPilot AI Agency</div>
      <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: "#ffffff70" }}>CONCEPT DEMO · EDIT BY LEADPILOT AI AGENCY</div>
    </AbsoluteFill>
  );
};

const Wipe: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at - 8 || f > at + 8) return null;
  const x = interpolate(f, [at - 8, at, at + 8], [-110, 0, 110], clamp);
  return <AbsoluteFill style={{ background: IGG, transform: `translateX(${x}%) skewX(-12deg)` }} />;
};

const SFXQ: { f: number; s: string; v: number }[] = [
  { f: 0, s: SFX.snap, v: 0.5 }, { f: 34, s: SFX.woosh, v: 0.7 },
  { f: S.B - 4, s: SFX.woosh, v: 0.5 }, ...COMMENTS.map((_, i) => ({ f: S.B + 18 + i * 22, s: SFX.uiPop, v: 0.45 })),
  { f: S.C - 90, s: SFX.riser, v: 0.35 }, { f: S.C - 4, s: SFX.woosh, v: 0.6 }, ...NODES.map((_, i) => ({ f: S.C + 18 + i * 34, s: SFX.uiPop, v: 0.45 })), { f: S.C + 70, s: SFX.uiRiser, v: 0.3 },
  { f: S.D - 4, s: SFX.woosh, v: 0.5 }, ...MSGS.map((m) => ({ f: S.D + m.at, s: SFX.uiPop, v: 0.4 })), ...MSGS.filter((m) => m.me).map((m) => ({ f: S.D + m.at - 18, s: SFX.typing, v: 0.18 })),
  { f: S.E - 4, s: SFX.woosh, v: 0.5 }, { f: S.E + 10, s: SFX.uiPops, v: 0.4 }, { f: S.E + 50, s: SFX.uiRiser, v: 0.3 },
  { f: S.F - 90, s: SFX.riser, v: 0.4 }, { f: S.F - 4, s: SFX.woosh, v: 0.65 }, { f: S.F + 70, s: SFX.snap, v: 0.45 },
];

export const RudraIGDemo: React.FC = () => {
  const [h] = useState(() => delayRender("rd fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("RDInter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }).load(),
      new FontFace("RDInter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }).load(),
      new FontFace("RDInter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "500 700" }).load(),
      new FontFace("Noto Color Emoji", `url(${staticFile("fonts/NotoColorEmoji.ttf")})`).load(),
    ]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const f = useCurrentFrame();
  const cuts = [S.B, S.C, S.D, S.E, S.F];
  const cut = cuts.find((c) => f >= c && f < c + 8);
  const sh = cut !== undefined ? (1 - (f - cut) / 8) * 12 : 0;
  const scenes: [number, number, React.FC][] = [[S.A, S.B, SceneA], [S.B, S.C, SceneB], [S.C, S.D, SceneC], [S.D, S.E, SceneD], [S.E, S.F, SceneE], [S.F, S.END, SceneF]];
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ transform: `translate(${sh * (random(`x${f}`) - 0.5)}px, ${sh * (random(`y${f}`) - 0.5)}px)` }}>
        {scenes.map(([a, b, C], i) => <Sequence key={i} from={a} durationInFrames={b - a}><C /></Sequence>)}
      </AbsoluteFill>
      {cuts.map((c) => <Wipe key={c} at={c} />)}
      <AbsoluteFill style={{ opacity: 0.06, backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "3px 3px", backgroundPosition: `${(f * 7) % 3}px ${(f * 5) % 3}px`, pointerEvents: "none" }} />
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => 0.24 * interpolate(fr, [0, 15, RD_TOTAL - 40, RD_TOTAL], [0, 1, 1, 0], clamp)} />
      {SFXQ.map((s, i) => <Sequence key={i} from={Math.max(0, s.f)}><Audio src={staticFile(s.s)} volume={s.v} /></Sequence>)}
    </AbsoluteFill>
  );
};
