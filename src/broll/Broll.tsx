import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Original LeadPilot B-roll for MoneyPrinterTurbo. Content stays in the top ~68% (subtitles go at the bottom).
const BG = "#05080D";
const EM = "#10B981";
const EM2 = "#34D399";
const CY = "#38BDF8";
const AM = "#F59E0B";
const FONT = "Inter, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Backdrop: React.FC<{ tint?: string }> = ({ tint = EM }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${f * 0.6}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(900px 700px at 50% 32%, ${tint}26, transparent 70%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 60%, rgba(5,8,13,.85) 100%)" }} />
    </AbsoluteFill>
  );
};

const pop = (f: number, fps: number, at: number) => spring({ frame: f - at, fps, config: { damping: 14, stiffness: 160 } });

// ---------- 1. Workflow flow ----------
type N = { x: number; y: number; label: string; sub: string; color: string; at: number; icon: string };
const NODES: N[] = [
  { x: 270, y: 330, label: "New enquiry", sub: "Website / Ad form", color: CY, at: 6, icon: "✉" },
  { x: 810, y: 330, label: "AI agent", sub: "Replies in seconds", color: EM, at: 30, icon: "✦" },
  { x: 270, y: 760, label: "Lead score", sub: "Budget · area · timing", color: AM, at: 60, icon: "★" },
  { x: 810, y: 760, label: "CRM updated", sub: "Follow-ups scheduled", color: EM2, at: 90, icon: "▤" },
  { x: 540, y: 1140, label: "Site visit booked", sub: "Reminder sent", color: EM, at: 125, icon: "✓" },
];
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4]];

export const BrollWorkflow: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = interpolate(f, [0, 300], [1.0, 1.08]);
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 40%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {EDGES.map(([a, b], i) => {
            const A = NODES[a], B = NODES[b];
            const t0 = NODES[b].at - 14;
            const draw = interpolate(f, [t0, t0 + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const mx = (A.x + B.x) / 2;
            const d = `M${A.x},${A.y} C${mx},${A.y} ${mx},${B.y} ${B.x},${B.y}`;
            const len = 900;
            const pulse = ((f - t0 - 16) % 45) / 45;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={6} />
                <path d={d} fill="none" stroke={B.color} strokeWidth={6} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} style={{ filter: `drop-shadow(0 0 10px ${B.color})` }} />
                {f > t0 + 16 && <circle r={11} fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${B.color})` }}><animateMotion dur="0s" /></circle>}
                {f > t0 + 16 && (() => {
                  // manual point along cubic
                  const t = pulse, u = 1 - t;
                  const x = u * u * u * A.x + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * B.x;
                  const y = u * u * u * A.y + 3 * u * u * t * A.y + 3 * u * t * t * B.y + t * t * t * B.y;
                  return <circle cx={x} cy={y} r={10} fill="#fff" style={{ filter: `drop-shadow(0 0 14px ${B.color})` }} />;
                })()}
              </g>
            );
          })}
        </svg>
        {NODES.map((n, i) => {
          const s = pop(f, fps, n.at);
          const active = f > n.at + 10;
          return (
            <div key={i} style={{ position: "absolute", left: n.x - 210, top: n.y - 95, width: 420, height: 190, opacity: s, transform: `scale(${0.6 + 0.4 * s})`, borderRadius: 28, background: "rgba(15,20,30,.92)", border: `2px solid ${active ? n.color : "rgba(255,255,255,.15)"}`, boxShadow: active ? `0 0 40px ${n.color}55` : "none", display: "flex", alignItems: "center", gap: 26, padding: "0 30px", fontFamily: FONT }}>
              <div style={{ width: 96, height: 96, borderRadius: 24, background: `${n.color}22`, border: `2px solid ${n.color}`, display: "flex", alignItems: "center", justifyContent: "center", color: n.color, fontSize: 50, flex: "none" }}>{n.icon}</div>
              <div>
                <div style={{ color: "#fff", fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>{n.label}</div>
                <div style={{ color: "#9AA4B2", fontSize: 26, marginTop: 6 }}>{n.sub}</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 2. Chat on phone ----------
const MSGS = [
  { me: false, t: "Hi! Is the 3BHK near the metro still available?", at: 10 },
  { me: true, t: "Yes, it is 😊 May I know your budget range?", at: 50 },
  { me: false, t: "Around 1.2 Cr. Can I visit this weekend?", at: 95 },
  { me: true, t: "Sure! Saturday 11 AM or Sunday 4 PM?", at: 140 },
  { me: false, t: "Saturday 11 AM works", at: 185 },
  { me: true, t: "✅ Booked! Reminder will be sent a day before.", at: 225 },
];
export const BrollChat: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneIn = pop(f, fps, 0);
  const typing = MSGS.find((m) => m.me && f > m.at - 22 && f < m.at);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 190, top: 120, width: 700, height: 1220, borderRadius: 70, background: "#0B1118", border: "6px solid #1F2937", boxShadow: `0 40px 120px rgba(0,0,0,.6), 0 0 80px ${EM}33`, overflow: "hidden", transform: `translateY(${(1 - phoneIn) * 300}px) rotate(${interpolate(f, [0, 300], [-2, 2])}deg)`, fontFamily: FONT }}>
        <div style={{ height: 150, background: "#0F1A17", display: "flex", alignItems: "flex-end", padding: "0 34px 24px", gap: 20, borderBottom: "1px solid #1F2937" }}>
          <div style={{ width: 70, height: 70, borderRadius: 99, background: EM, display: "flex", alignItems: "center", justifyContent: "center", color: "#04110C", fontWeight: 900, fontSize: 30 }}>LP</div>
          <div><div style={{ color: "#fff", fontSize: 32, fontWeight: 700 }}>Property Desk</div><div style={{ color: EM2, fontSize: 22 }}>{typing ? "typing…" : "online"}</div></div>
        </div>
        <div style={{ padding: 30, display: "flex", flexDirection: "column", gap: 22 }}>
          {MSGS.filter((m) => f >= m.at).map((m, i) => {
            const s = pop(f, fps, m.at);
            return (
              <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: 500, background: m.me ? "#0E5A43" : "#1B2430", color: "#F1F5F9", fontSize: 30, lineHeight: 1.3, padding: "20px 26px", borderRadius: 28, borderTopRightRadius: m.me ? 6 : 28, borderTopLeftRadius: m.me ? 28 : 6, opacity: s, transform: `translateY(${(1 - s) * 30}px) scale(${0.9 + 0.1 * s})` }}>{m.t}</div>
            );
          })}
          {typing && <div style={{ alignSelf: "flex-end", background: "#0E5A43", padding: "18px 26px", borderRadius: 28, display: "flex", gap: 10 }}>{[0, 1, 2].map((d) => <div key={d} style={{ width: 14, height: 14, borderRadius: 9, background: "#A7F3D0", opacity: 0.4 + 0.6 * Math.abs(Math.sin((f + d * 6) / 6)) }} />)}</div>}
        </div>
      </div>
      <div style={{ position: "absolute", right: 70, top: 220, opacity: pop(f, fps, 60), transform: `scale(${pop(f, fps, 60)})`, background: "rgba(15,20,30,.95)", border: `2px solid ${AM}`, color: "#fff", borderRadius: 22, padding: "18px 24px", fontFamily: FONT, fontSize: 26, boxShadow: `0 0 30px ${AM}44` }}>💰 Budget saved to CRM</div>
      <div style={{ position: "absolute", left: 210, top: 1375, opacity: pop(f, fps, 230), transform: `scale(${pop(f, fps, 230)})`, background: "rgba(15,20,30,.95)", border: `2px solid ${EM}`, color: "#fff", borderRadius: 22, padding: "18px 24px", fontFamily: FONT, fontSize: 26, boxShadow: `0 0 30px ${EM}55` }}>📅 Site visit · Sat 11:00 AM</div>
    </AbsoluteFill>
  );
};

// ---------- 3. Lead dashboard ----------
const ROWS = [
  { n: "Lead · Sector 57", s: "Hot", c: "#FB4F6C" },
  { n: "Lead · Golf Course Rd", s: "Visit booked", c: EM },
  { n: "Lead · Dwarka Exp.", s: "Warm", c: AM },
  { n: "Lead · Sohna Rd", s: "Follow-up D3", c: CY },
  { n: "Lead · MG Road", s: "Hot", c: "#FB4F6C" },
];
export const BrollDashboard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = [["New", 24], ["Replied", 24], ["Visits", 7]] as const;
  return (
    <AbsoluteFill>
      <Backdrop tint={CY} />
      <div style={{ position: "absolute", left: 60, top: 110, width: 960, fontFamily: FONT, transform: `perspective(1600px) rotateX(${interpolate(f, [0, 300], [10, 4])}deg)`, transformOrigin: "50% 0%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30, opacity: pop(f, fps, 0) }}>
          <div style={{ color: "#fff", fontSize: 46, fontWeight: 800, letterSpacing: -1 }}>Lead Dashboard</div>
          <div style={{ color: EM2, fontSize: 24, border: `2px solid ${EM}`, padding: "8px 18px", borderRadius: 99 }}>● LIVE · sample data</div>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {cards.map(([k, v], i) => {
            const s = pop(f, fps, 8 + i * 8);
            const val = Math.round(interpolate(f, [10 + i * 8, 70 + i * 8], [0, v], clamp));
            return (
              <div key={k} style={{ flex: 1, opacity: s, transform: `translateY(${(1 - s) * 40}px)`, background: "rgba(15,20,30,.92)", border: "2px solid rgba(255,255,255,.1)", borderRadius: 26, padding: 28 }}>
                <div style={{ color: "#9AA4B2", fontSize: 26 }}>{k} today</div>
                <div style={{ color: "#fff", fontSize: 80, fontWeight: 900 }}>{val}</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 26, background: "rgba(15,20,30,.92)", border: "2px solid rgba(255,255,255,.1)", borderRadius: 26, padding: 28, height: 260, display: "flex", alignItems: "flex-end", gap: 18 }}>
          {[40, 65, 50, 80, 70, 95, 85, 100, 75, 90, 110, 120].map((h, i) => {
            const g = interpolate(f, [30 + i * 4, 60 + i * 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            return <div key={i} style={{ flex: 1, height: h * 1.7 * g, borderRadius: 10, background: `linear-gradient(180deg, ${EM2}, ${EM}55)`, boxShadow: `0 0 18px ${EM}55` }} />;
          })}
        </div>
        <div style={{ marginTop: 26, background: "rgba(15,20,30,.92)", border: "2px solid rgba(255,255,255,.1)", borderRadius: 26, padding: "10px 28px" }}>
          {ROWS.map((r, i) => {
            const s = pop(f, fps, 90 + i * 18);
            const hl = f > 200 && i === 1;
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 0", borderBottom: i < ROWS.length - 1 ? "1px solid rgba(255,255,255,.08)" : "none", opacity: s, transform: `translateX(${(1 - s) * -60}px)`, background: hl ? `${EM}14` : "transparent" }}>
                <div style={{ color: "#E5E7EB", fontSize: 32 }}>{r.n}</div>
                <div style={{ color: r.c, border: `2px solid ${r.c}`, borderRadius: 99, padding: "6px 18px", fontSize: 24, fontWeight: 700 }}>{r.s}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4. Booking calendar ----------
export const BrollCalendar: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const slots = ["10:00", "11:00", "12:00", "16:00", "17:00"];
  const booked: Record<string, number> = { "1-1": 30, "3-0": 60, "5-1": 120, "2-3": 160, "4-4": 200 };
  const toast = pop(f, fps, 130);
  return (
    <AbsoluteFill>
      <Backdrop tint={EM} />
      <div style={{ position: "absolute", left: 60, top: 140, width: 960, fontFamily: FONT, background: "rgba(15,20,30,.92)", border: "2px solid rgba(255,255,255,.1)", borderRadius: 34, padding: 34, opacity: pop(f, fps, 0), transform: `scale(${interpolate(f, [0, 300], [1, 1.04])})` }}>
        <div style={{ color: "#fff", fontSize: 44, fontWeight: 800, marginBottom: 24 }}>Site visits · this week</div>
        <div style={{ display: "grid", gridTemplateColumns: "110px repeat(6, 1fr)", gap: 12 }}>
          <div />
          {days.map((d) => <div key={d} style={{ color: "#9AA4B2", fontSize: 26, textAlign: "center" }}>{d}</div>)}
          {slots.map((s, si) => (
            <React.Fragment key={s}>
              <div style={{ color: "#9AA4B2", fontSize: 24, alignSelf: "center" }}>{s}</div>
              {days.map((_, di) => {
                const at = booked[`${di}-${si}`];
                const on = at !== undefined && f >= at;
                const sp = at !== undefined ? pop(f, fps, at) : 0;
                return (
                  <div key={di} style={{ height: 120, borderRadius: 16, background: on ? `${EM}` : "rgba(255,255,255,.05)", border: `2px solid ${on ? EM2 : "rgba(255,255,255,.08)"}`, transform: `scale(${on ? 0.85 + 0.15 * sp : 1})`, boxShadow: on ? `0 0 26px ${EM}88` : "none", display: "flex", alignItems: "center", justifyContent: "center", color: "#04110C", fontSize: 44, fontWeight: 900 }}>{on ? "✓" : ""}</div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 1080, width: 840, opacity: toast, transform: `translateY(${(1 - toast) * 60}px)`, background: "#0F1A17", border: `2px solid ${EM}`, borderRadius: 26, padding: "26px 30px", display: "flex", gap: 22, alignItems: "center", fontFamily: FONT, boxShadow: `0 0 40px ${EM}55` }}>
        <div style={{ fontSize: 50 }}>🔔</div>
        <div><div style={{ color: "#fff", fontSize: 32, fontWeight: 700 }}>Reminder sent</div><div style={{ color: "#9AA4B2", fontSize: 26 }}>Visit tomorrow · Sat 11:00 AM</div></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5. Ref-1 style: lead journey (plum + pink/red glow) ----------
const PINK = "#FB4F6C";
const PLUM = "#1A0E16";
export const BrollLeadJourney: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = [
    { t: "Day 1", d: "Welcome + brochure", at: 120 },
    { t: "Day 3", d: "Price & floor plan", at: 150 },
    { t: "Day 7", d: "Site visit offer", at: 180 },
  ];
  const house = pop(f, fps, 0);
  const lead = pop(f, fps, 45);
  const draw = interpolate(f, [30, 60], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: PLUM, fontFamily: FONT }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.07) 2px, transparent 2px)", backgroundSize: "48px 48px", backgroundPosition: `${f * 0.4}px 0` }} />
      <AbsoluteFill style={{ background: `radial-gradient(800px 700px at 50% 35%, ${PINK}22, transparent 70%)` }} />
      {/* house card */}
      <div style={{ position: "absolute", left: 90, top: 150, width: 440, borderRadius: 28, overflow: "hidden", background: "#24151F", border: "2px solid rgba(255,255,255,.12)", opacity: house, transform: `translateY(${(1 - house) * 60}px) rotate(-3deg)`, boxShadow: "0 30px 60px rgba(0,0,0,.5)" }}>
        <svg width={440} height={250} viewBox="0 0 440 250">
          <defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F9A8B8" /><stop offset="1" stopColor="#7C2D44" /></linearGradient></defs>
          <rect width="440" height="250" fill="url(#sky)" />
          <rect x="0" y="200" width="440" height="50" fill="#3F6212" />
          <polygon points="110,120 220,50 330,120" fill="#3B1F2B" />
          <rect x="130" y="120" width="180" height="90" fill="#F5EDE6" />
          <rect x="155" y="140" width="40" height="34" fill="#7DD3FC" /><rect x="245" y="140" width="40" height="34" fill="#7DD3FC" />
          <rect x="205" y="160" width="30" height="50" fill="#7C2D44" />
        </svg>
        <div style={{ padding: "18px 24px" }}>
          <div style={{ color: "#fff", fontSize: 32, fontWeight: 800 }}>3BHK · City View</div>
          <div style={{ color: "#D8B4C0", fontSize: 24, marginTop: 4 }}>Ad enquiry received</div>
        </div>
      </div>
      {/* connector */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M530,330 C640,330 640,520 720,520" fill="none" stroke={PINK} strokeWidth={6} strokeDasharray={400} strokeDashoffset={400 * (1 - draw)} style={{ filter: `drop-shadow(0 0 10px ${PINK})` }} />
        <path d="M760,700 L760,820" fill="none" stroke={PINK} strokeWidth={6} strokeDasharray={120} strokeDashoffset={120 * (1 - interpolate(f, [95, 115], [0, 1], clamp))} />
      </svg>
      {/* lead card */}
      <div style={{ position: "absolute", left: 560, top: 430, width: 440, borderRadius: 26, background: "#F8F5F2", padding: "24px 26px", opacity: lead, transform: `scale(${0.8 + 0.2 * lead})`, boxShadow: `0 0 50px ${PINK}55` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 16, height: 16, borderRadius: 9, background: PINK }} />
          <div style={{ color: "#111", fontSize: 30, fontWeight: 800 }}>New lead · just now</div>
        </div>
        {[["Interest", "3BHK"], ["Budget", "Asked ✓"], ["Visit", "Wants weekend"]].map(([k, v], i) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 26, opacity: interpolate(f, [60 + i * 10, 70 + i * 10], [0, 1], clamp) }}>
            <span style={{ color: "#6B7280" }}>{k}</span><span style={{ color: "#111", fontWeight: 700 }}>{v}</span>
          </div>
        ))}
      </div>
      {/* follow-up chain */}
      <div style={{ position: "absolute", left: 90, top: 830, width: 900, display: "flex", gap: 22 }}>
        {steps.map((s, i) => {
          const sp = pop(f, fps, s.at);
          const done = f > s.at + 25;
          return (
            <div key={i} style={{ flex: 1, borderRadius: 24, background: "#24151F", border: `2px solid ${done ? PINK : "rgba(255,255,255,.12)"}`, padding: "24px 20px", opacity: sp, transform: `translateY(${(1 - sp) * 50}px)`, boxShadow: done ? `0 0 34px ${PINK}66` : "none" }}>
              <div style={{ color: PINK, fontSize: 30, fontWeight: 900 }}>{s.t}</div>
              <div style={{ color: "#F3E8EE", fontSize: 26, marginTop: 8, lineHeight: 1.25 }}>{s.d}</div>
              <div style={{ color: done ? "#34D399" : "#8B7280", fontSize: 22, marginTop: 12 }}>{done ? "✓ sent" : "scheduled"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 240, top: 1120, width: 600, textAlign: "center", opacity: pop(f, fps, 230), transform: `scale(${pop(f, fps, 230)})`, background: PINK, color: "#fff", fontSize: 34, fontWeight: 800, borderRadius: 99, padding: "22px 0", boxShadow: `0 0 50px ${PINK}88` }}>📅 Visit booked</div>
    </AbsoluteFill>
  );
};

// ---------- 6. Ref-2 style: AI sales team (neon purple/orange) ----------
const PUR = "#8B5CF6";
const ORG = "#FB923C";
export const BrollSalesTeam: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const agents = [
    { n: "Lead Finder", c: CY, items: ["Search listings", "Collect enquiries", "Score leads"], at: 20 },
    { n: "Calling Agent", c: ORG, items: ["Calls new leads", "Answers FAQs", "Logs callbacks"], at: 45 },
    { n: "Email Agent", c: PUR, items: ["Drafts replies", "You approve", "Sends follow-ups"], at: 70 },
    { n: "Booking Agent", c: EM, items: ["Offers slots", "Confirms visit", "Sends reminder"], at: 95 },
  ];
  const focus = Math.floor(interpolate(f, [130, 290], [0, 4], clamp)) % 4;
  return (
    <AbsoluteFill style={{ background: "#07060F", fontFamily: FONT }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(139,92,246,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,.08) 1px, transparent 1px)", backgroundSize: "54px 54px" }} />
      <AbsoluteFill style={{ background: `radial-gradient(700px 600px at 50% 30%, ${PUR}33, transparent 70%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", opacity: pop(f, fps, 0) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(20,16,36,.9)", border: `2px solid ${PUR}`, borderRadius: 99, padding: "16px 34px", boxShadow: `0 0 40px ${PUR}66` }}>
          <span style={{ background: ORG, color: "#1A0F05", borderRadius: 99, padding: "4px 16px", fontWeight: 900, fontSize: 26 }}>4 AGENTS</span>
          <span style={{ color: "#fff", fontSize: 38, fontWeight: 800 }}>AI Sales Team</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 260, width: 960, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
        {agents.map((a, i) => {
          const sp = pop(f, fps, a.at);
          const on = f > 130 && focus === i;
          return (
            <div key={i} style={{ borderRadius: 28, background: "rgba(20,16,36,.92)", border: `2px solid ${on ? a.c : "rgba(255,255,255,.1)"}`, padding: 28, opacity: sp, transform: `translateY(${(1 - sp) * 50}px) scale(${on ? 1.03 : 1})`, boxShadow: on ? `0 0 50px ${a.c}66` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ color: a.c, fontSize: 36, fontWeight: 900 }}>{a.n}</div>
                <div style={{ width: 18, height: 18, borderRadius: 9, background: a.c, opacity: 0.4 + 0.6 * Math.abs(Math.sin((f + i * 10) / 10)) }} />
              </div>
              {a.items.map((it, j) => (
                <div key={j} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18, color: "#E5E7EB", fontSize: 27, opacity: interpolate(f, [a.at + 10 + j * 8, a.at + 20 + j * 8], [0, 1], clamp) }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: `${a.c}33`, border: `2px solid ${a.c}`, color: a.c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>✓</div>{it}
                </div>
              ))}
              {i === 1 && f > 60 && (
                <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 10, color: ORG, fontSize: 24, fontWeight: 700 }}>
                  📞 calling{".".repeat(1 + (Math.floor(f / 8) % 3))}
                  <div style={{ display: "flex", gap: 5, alignItems: "flex-end", height: 30 }}>{[0, 1, 2, 3, 4, 5].map((b) => <div key={b} style={{ width: 6, height: 8 + 20 * Math.abs(Math.sin((f + b * 5) / 5)), background: ORG, borderRadius: 3 }} />)}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7. Workflow-builder canvas with an AI Agent node (generic, unbranded) ----------
type CN = { id: string; x: number; y: number; w: number; label: string; sub: string; icon: string; color: string; run: number; trigger?: boolean };
const CNODES: CN[] = [
  { id: "t", x: 30, y: 470, w: 220, label: "New lead", sub: "Form / Ad", icon: "⚡", color: AM, run: 70, trigger: true },
  { id: "a", x: 320, y: 430, w: 300, label: "AI Agent", sub: "Tools Agent", icon: "✦", color: PUR, run: 110 },
  { id: "c", x: 715, y: 300, w: 300, label: "Update CRM", sub: "create: lead", icon: "▤", color: CY, run: 150 },
  { id: "w", x: 715, y: 520, w: 300, label: "Send message", sub: "reply to lead", icon: "✉", color: EM, run: 170 },
  { id: "b", x: 715, y: 740, w: 300, label: "Book visit", sub: "calendar: create", icon: "📅", color: EM2, run: 190 },
];
const SUBS = [
  { x: 270, label: "Chat Model", icon: "◎" },
  { x: 420, label: "Memory", icon: "⧉" },
  { x: 570, label: "Tools", icon: "⚙" },
];
export const BrollAgentCanvas: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const H = 150;
  const byId = (id: string) => CNODES.find((n) => n.id === id)!;
  const edges: [string, string][] = [["t", "a"], ["a", "c"], ["a", "w"], ["a", "b"]];
  const click = f >= 55 && f < 66;
  const cam = interpolate(f, [0, 300], [1.0, 1.03]);
  return (
    <AbsoluteFill style={{ background: "#0E0F13", fontFamily: FONT }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.12) 1.6px, transparent 1.6px)", backgroundSize: "36px 36px" }} />
      {/* top bar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "#16181F", borderBottom: "1px solid #2A2D36", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px" }}>
        <div style={{ color: "#E5E7EB", fontSize: 32, fontWeight: 700 }}>Lead → Site Visit · Workflow</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, color: f > 70 ? EM2 : "#9AA4B2", fontSize: 24 }}>
          <div style={{ width: 54, height: 30, borderRadius: 99, background: f > 70 ? EM : "#374151", position: "relative" }}><div style={{ position: "absolute", top: 3, left: f > 70 ? 27 : 3, width: 24, height: 24, borderRadius: 99, background: "#fff" }} /></div>
          {f > 70 ? "Active" : "Inactive"}
        </div>
      </div>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "50% 30%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {edges.map(([a, b], i) => {
            const A = byId(a), B = byId(b);
            const x1 = A.x + A.w, y1 = A.y + H / 2, x2 = B.x, y2 = B.y + H / 2, mx = (x1 + x2) / 2;
            const lit = f > B.run - 8;
            return (
              <g key={i}>
                <path d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`} fill="none" stroke={lit ? EM : "#4B5563"} strokeWidth={4} style={{ filter: lit ? `drop-shadow(0 0 8px ${EM})` : "none" }} />
                {lit && <text x={mx} y={(y1 + y2) / 2 - 10} fill={EM2} fontSize={20} textAnchor="middle" fontFamily="Inter">1 item</text>}
              </g>
            );
          })}
          {SUBS.map((s, i) => {
            const A = byId("a");
            const lit = f > 95 + i * 5 && f < 140;
            return <path key={i} d={`M${s.x + 60},700 C${s.x + 60},640 ${A.x + 80 + i * 80},640 ${A.x + 80 + i * 80},${A.y + H}`} fill="none" stroke={lit ? PUR : "#4B5563"} strokeWidth={3} strokeDasharray="8 8" strokeDashoffset={-f} />;
          })}
        </svg>
        {CNODES.map((n) => {
          const running = f >= n.run - 18 && f < n.run;
          const done = f >= n.run;
          const sp = pop(f, fps, 5);
          return (
            <div key={n.id} style={{ position: "absolute", left: n.x, top: n.y, width: n.w, height: H, borderRadius: n.trigger ? "70px 18px 18px 70px" : 18, background: "#1C1F27", border: `3px solid ${done ? EM : running ? n.color : "#3A3F4B"}`, boxShadow: done ? `0 0 26px ${EM}66` : running ? `0 0 30px ${n.color}88` : "none", opacity: sp, display: "flex", alignItems: "center", gap: 16, padding: "0 20px" }}>
              <div style={{ width: 70, height: 70, borderRadius: 16, background: `${n.color}26`, color: n.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, flex: "none", transform: running ? `rotate(${f * 12}deg)` : "none" }}>{running ? "◌" : n.icon}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ color: "#F3F4F6", fontSize: 26, fontWeight: 700, whiteSpace: "nowrap" }}>{n.label}</div>
                <div style={{ color: "#9AA4B2", fontSize: 20, marginTop: 4, whiteSpace: "nowrap" }}>{n.sub}</div>
              </div>
              {done && <div style={{ position: "absolute", right: -14, top: -14, width: 40, height: 40, borderRadius: 99, background: EM, color: "#04110C", fontWeight: 900, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, fps, n.run)})` }}>✓</div>}
            </div>
          );
        })}
        {SUBS.map((s, i) => {
          const lit = f > 95 + i * 5 && f < 140;
          return (
            <div key={i} style={{ position: "absolute", left: s.x, top: 700, width: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: pop(f, fps, 10 + i * 5) }}>
              <div style={{ width: 96, height: 96, borderRadius: 99, background: "#1C1F27", border: `3px solid ${lit ? PUR : "#3A3F4B"}`, boxShadow: lit ? `0 0 26px ${PUR}88` : "none", color: lit ? PUR : "#9AA4B2", fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.icon}</div>
              <div style={{ color: "#C7CBD4", fontSize: 22, textAlign: "center" }}>{s.label}</div>
            </div>
          );
        })}
        {/* execute button + cursor */}
        <div style={{ position: "absolute", left: 340, top: 1000, width: 400, height: 92, borderRadius: 18, background: click ? "#D9480F" : ORG, color: "#fff", fontSize: 32, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${click ? 0.95 : 1})`, boxShadow: `0 10px 30px ${ORG}55`, opacity: pop(f, fps, 15) }}>▶ Run workflow</div>
        <div style={{ position: "absolute", left: interpolate(f, [20, 55], [900, 560], { ...clamp, easing: Easing.inOut(Easing.cubic) }), top: interpolate(f, [20, 55], [1300, 1040], { ...clamp, easing: Easing.inOut(Easing.cubic) }), fontSize: 60, opacity: interpolate(f, [15, 20, 80, 95], [0, 1, 1, 0], clamp), filter: "drop-shadow(0 4px 6px rgba(0,0,0,.6))" }}>➤</div>
        {f > 200 && (
          <div style={{ position: "absolute", left: 210, top: 1130, width: 660, borderRadius: 20, background: "#122019", border: `2px solid ${EM}`, color: "#D1FAE5", fontSize: 28, padding: "20px 26px", display: "flex", alignItems: "center", gap: 14, opacity: pop(f, fps, 200), transform: `translateY(${(1 - pop(f, fps, 200)) * 40}px)` }}>
            <span style={{ fontSize: 34 }}>✅</span> Workflow ran successfully · 5 steps
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
