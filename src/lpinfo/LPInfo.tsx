import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame,
} from "remotion";
import spec from "./spec.json";
import dur from "./durations.json";

const FPS = 30;
const GAP = 0.35;
const D = dur as Record<string, number>;
const SIZES: Record<number, [number, number]> = { 9: [1536, 1024], 10: [1536, 1024], 11: [1536, 1024] };
const size = (img: number): [number, number] => SIZES[img] ?? [1672, 941];
const f = (s: number) => Math.round(s * FPS);
const OUTRO = 75;

type Region = number[];
type Seg = { region: Region; text: string; key: string; img: number; from: number; len: number; chapter?: string };

// Builds the segment timeline for one short (with its CTA) or for the long video.
const buildShort = (vi: number) => {
  const v = spec.videos[vi];
  let t = 0;
  const segs: Seg[] = v.segs.map((s, j) => {
    const key = `v${vi}s${j}`;
    const len = f(D[key] + GAP);
    const seg = { region: s[0] as Region, text: s[1] as string, key, img: v.img, from: t, len };
    t += len;
    return seg;
  });
  const ctaLen = f(D.cta + GAP + 0.3);
  segs.push({ region: [0, 0, 1, 1], text: spec.cta, key: "cta", img: v.img, from: t, len: ctaLen });
  t += ctaLen;
  return { segs, total: t + OUTRO };
};

const buildLong = () => {
  const segs: Seg[] = [];
  let t = 0;
  const push = (s: Omit<Seg, "from">) => { segs.push({ ...s, from: t }); t += s.len; };
  push({ region: [0, 0, 1, 1], text: spec.intro, key: "intro", img: 8, len: f(D.intro + 0.6), chapter: "" });
  spec.videos.forEach((v, vi) => {
    v.segs.forEach((s, j) => {
      const key = `v${vi}s${j}`;
      push({ region: s[0] as Region, text: s[1] as string, key, img: v.img, len: f(D[key] + GAP + (j === 0 ? 0.4 : 0)), chapter: `${vi + 1}. ${v.title}` });
    });
  });
  push({ region: [0, 0, 1, 1], text: spec.outro, key: "outro", img: 4, len: f(D.outro + 0.6), chapter: "" });
  return { segs, total: t + 150 };
};

export const shortTotal = (vi: number) => buildShort(vi).total;
export const longTotal = () => buildLong().total;

const camera = (r: Region, img: number, vw: number, vh: number) => {
  const [W, H] = size(img);
  const rw = r[2] * W, rh = r[3] * H;
  const s = Math.min(vw / rw, vh / rh) * (r[2] >= 1 ? 1 : 0.94);
  return { cx: (r[0] + r[2] / 2) * W, cy: (r[1] + r[3] / 2) * H, ls: Math.log(s) };
};

const Viewport: React.FC<{ segs: Seg[]; vw: number; vh: number }> = ({ segs, vw, vh }) => {
  const frame = useCurrentFrame();
  let i = segs.findIndex((s) => frame < s.from + s.len);
  if (i < 0) i = segs.length - 1;
  const cur = segs[i];
  const prev = i > 0 ? segs[i - 1] : cur;
  const sameImg = prev.img === cur.img;
  const local = frame - cur.from;
  const a = camera(prev.region, prev.img, vw, vh);
  const b = camera(cur.region, cur.img, vw, vh);
  const p = sameImg ? interpolate(local, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 1;
  const drift = interpolate(local, [0, cur.len], [0, 0.035]);
  const cx = a.cx + (b.cx - a.cx) * p;
  const cy = a.cy + (b.cy - a.cy) * p;
  const s = Math.exp(a.ls + (b.ls - a.ls) * p + drift);
  const [W, H] = size(cur.img);
  const fade = sameImg ? 1 : interpolate(local, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: fade }}>
      <Img
        src={staticFile(`lpi/img${cur.img}.png`)}
        style={{
          position: "absolute", width: W, height: H, left: 0, top: 0, transformOrigin: "0 0",
          transform: `translate(${vw / 2 - cx * s}px, ${vh / 2 - cy * s}px) scale(${s})`,
        }}
      />
    </div>
  );
};

const Caption: React.FC<{ segs: Seg[]; size: number; width: number }> = ({ segs, size: fs, width }) => {
  const frame = useCurrentFrame();
  const cur = segs.find((s) => frame >= s.from && frame < s.from + s.len);
  if (!cur) return null;
  const local = frame - cur.from;
  const words = cur.text.replace(/\bA I\b/g, "AI").replace(/\bA P I\b/g, "API").replace(/\bN 8 N\b/g, "n8n").replace(/\bC R M\b/g, "CRM").replace("LeadPilot AI Agency dot in", "leadpilotaiagency.in").split(" ");
  const speak = f(D[cur.key]);
  const chars = words.map((w) => w.length + 1);
  const total = chars.reduce((x, y) => x + y, 0);
  let acc = 0;
  const y = interpolate(local, [0, 8], [24, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const op = interpolate(local, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ width, textAlign: "center", transform: `translateY(${y}px)`, opacity: op, fontFamily: "Inter", fontWeight: 800, fontSize: fs, lineHeight: 1.22, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>
      {words.map((w, k) => {
        const start = (acc / total) * speak;
        acc += chars[k];
        const on = local >= start;
        return <span key={k} style={{ color: on ? (/[0-9]/.test(w) || k % 5 === 2 ? "#35d6b4" : "#ffffff") : "rgba(255,255,255,.38)" }}>{w} </span>;
      })}
    </div>
  );
};

const Voice: React.FC<{ segs: Seg[] }> = ({ segs }) => (
  <>
    {segs.map((s) => (
      <Sequence key={s.key + s.from} from={s.from + 6} durationInFrames={s.len}>
        <Audio src={staticFile(`lpi/vo/${s.key}.mp3`)} volume={1.5} />
      </Sequence>
    ))}
  </>
);

export const LPInfoShort: React.FC<{ vi: number }> = ({ vi }) => {
  const frame = useCurrentFrame();
  const { segs, total } = buildShort(vi);
  const v = spec.videos[vi];
  const end = total - OUTRO;
  const hookIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#061329 0%,#0a2350 55%,#061329 100%)" }}>
      <Img src={staticFile(`lpi/img${v.img}.png`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(.35)" }} />
      <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center", transform: `scale(${hookIn})` }}>
        <div style={{ display: "inline-block", fontFamily: "Inter", fontWeight: 700, fontSize: 30, letterSpacing: 4, color: "#35d6b4", border: "2px solid #35d6b4", borderRadius: 40, padding: "8px 26px", marginBottom: 26 }}>AI LEAD GENERATION</div>
        <div style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 74, lineHeight: 1.08, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,.5)" }}>{v.hook}</div>
      </div>
      <div style={{ position: "absolute", top: 520, left: 30, width: 1020, height: 920, borderRadius: 30, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.55), 0 0 0 3px rgba(53,214,180,.55)", background: "#0b1a33" }}>
        <Viewport segs={segs} vw={1020} vh={920} />
      </div>
      <div style={{ position: "absolute", top: 1490, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
        <Caption segs={segs} size={56} width={960} />
      </div>
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", fontFamily: "Inter", fontSize: 26, color: "rgba(255,255,255,.6)" }}>
        leadpilotaiagency.in · Illustrative demo · AI voiceover
      </div>
      <Voice segs={segs} />
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => interpolate(fr, [0, 20, total - 30, total], [0, 0.09, 0.09, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Sequence from={end}>
        <AbsoluteFill style={{ opacity: interpolate(frame - end, [0, 10], [0, 1], { extrapolateRight: "clamp" }) }}>
          <Img src={staticFile("lp8/outro.png")} style={{ width: "100%", height: "100%" }} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

export const LPInfoLong: React.FC = () => {
  const frame = useCurrentFrame();
  const { segs, total } = buildLong();
  const end = total - 150;
  const cur = segs.find((s) => frame >= s.from && frame < s.from + s.len);
  const chapter = cur?.chapter ?? "";
  return (
    <AbsoluteFill style={{ background: "#061329" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 880 }}>
        <Viewport segs={segs} vw={1920} vh={880} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, bottom: 0, background: "linear-gradient(180deg,rgba(6,19,41,0) 0%,#061329 18%)" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 900, display: "flex", justifyContent: "center" }}>
        <Caption segs={segs} size={46} width={1680} />
      </div>
      {chapter ? (
        <div style={{ position: "absolute", top: 28, left: 28, fontFamily: "Inter", fontWeight: 800, fontSize: 30, color: "#fff", background: "rgba(6,19,41,.85)", border: "2px solid #35d6b4", borderRadius: 14, padding: "10px 22px" }}>{chapter}</div>
      ) : null}
      {frame < f(D.intro) ? (
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: interpolate(frame, [0, 12, f(D.intro) - 10, f(D.intro)], [0, 1, 1, 0]) }}>
          <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 96, color: "#fff", background: "rgba(6,19,41,.88)", padding: "18px 44px", borderRadius: 24 }}>AI Lead Generation, Explained</span>
        </div>
      ) : null}
      <Voice segs={segs} />
      <Audio src={staticFile("daily/bgm/output005.mp3")} loop volume={(fr) => interpolate(fr, [0, 20, total - 40, total], [0, 0.07, 0.07, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Sequence from={end}>
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#061329,#0d2f63)", justifyContent: "center", alignItems: "center", fontFamily: "Inter", color: "#fff", opacity: interpolate(frame - end, [0, 12], [0, 1], { extrapolateRight: "clamp" }) }}>
          <div style={{ fontSize: 34, letterSpacing: 6, color: "#35d6b4", fontWeight: 700 }}>AI AUTOMATION</div>
          <div style={{ fontSize: 120, fontWeight: 900, marginTop: 10 }}>LeadPilot AI Agency</div>
          <div style={{ marginTop: 40, fontSize: 44, fontWeight: 800, background: "#35d6b4", color: "#061329", padding: "16px 48px", borderRadius: 60 }}>Get a free demo</div>
          <div style={{ marginTop: 30, fontSize: 40 }}>leadpilotaiagency.in</div>
          <div style={{ marginTop: 40, fontSize: 24, opacity: 0.6 }}>Illustrative demo. Results vary. AI voiceover.</div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
