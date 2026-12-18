import React from "react";
import { AbsoluteFill } from "remotion";

// Static end card for the LeadPilot "AI Automation" shorts (matches their navy/teal style).
export const LPOutro: React.FC = () => (
  <AbsoluteFill style={{
    background: "linear-gradient(180deg, #0b1324 0%, #0c1a33 100%)", justifyContent: "center", alignItems: "center",
    fontFamily: "'Inter Display', Inter, sans-serif", color: "#fff", textAlign: "center",
  }}>
    <div style={{ fontSize: 40, letterSpacing: 8, color: "#35d6b4", fontWeight: 700 }}>AI AUTOMATION</div>
    <div style={{ fontSize: 108, fontWeight: 900, letterSpacing: -3, marginTop: 24, lineHeight: 1 }}>LeadPilot</div>
    <div style={{ fontSize: 56, fontWeight: 600, marginTop: 8, color: "#cfd8e6" }}>AI Agency</div>
    <div style={{ marginTop: 90, padding: "30px 60px", borderRadius: 999, background: "#35d6b4", color: "#06131f", fontWeight: 900, fontSize: 58 }}>
      Get a free demo
    </div>
    <div style={{ marginTop: 40, fontSize: 52, fontWeight: 700 }}>leadpilotaiagency.in</div>
    <div style={{ marginTop: 120, fontSize: 30, color: "#8a97ab" }}>Example demo. Results vary.</div>
  </AbsoluteFill>
);
