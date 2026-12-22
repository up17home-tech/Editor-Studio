import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";

// "How I edited this" wedding reel (behind-the-edit format):
// hook with graded result → editing-process screens on a black warp background (own app UI design)
// → export screen → final 9:16 cinematic reel → profile / WhatsApp card. Hindi VO per step.

const FPS = 30;
const SRC = "wedproc/src.mp4";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const GOLD = "#F4C77B";
const GRADE = "contrast(1.18) saturate(1.24) brightness(0.98) sepia(0.12)";
const F = "WPPop, system-ui, sans-serif";

// timeline (frames)
const HOOK = 138;
const STEPS = [
  { n: 1, title: "Cut the best moments", len: 108, vo: 2 },
  { n: 2, title: "Colour grade", len: 162, vo: 3 },
  { n: 3, title: "Slow motion", len: 108, vo: 4 },
  { n: 4, title: "Bokeh & glow", len: 108, vo: 5 },
  { n: 5, title: "Cut on the beat", len: 93, vo: 6 },
  { n: 6, title: "Export 9:16", len: 93, vo: 7 },
];
const PROC = STEPS.reduce((a, s) => a + s.len, 0);
const FINAL_AT = HOOK + PROC;
type Shot = { s: number; d: number; rate?: number; x?: number; z?: [number, number] };
const FINAL_SHOTS: Shot[] = [
  { s: 2.2, d: 2.1, x: 48, z: [1.0, 1.06] },
  { s: 7.7, d: 1.5, x: 30 },
  { s: 11.0, d: 2.4, rate: 0.6, x: 55, z: [1.08, 1.0] },
  { s: 25.3, d: 2.4, x: 50, z: [1.0, 1.07] },
  { s: 19.2, d: 2.0, rate: 0.7, x: 45 },
  { s: 4.6, d: 1.4, x: 50 },
  { s: 31.0, d: 2.2, rate: 0.6, x: 52, z: [1.06, 1.0] },
];
const finLens = FINAL_SHOTS.map((s) => Math.round(s.d * FPS));
const FINAL = finLens.reduce((a, b) => a + b, 0);
const END = 156;
export const WED_PROC_FRAMES = FINAL_AT + FINAL + END;

const useFonts = () => {
  const [h] = useState(() => delayRender("wp fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("WPPop", `url(${staticFile("fonts/Poppins-Regular.ttf")})`, { weight: "400" }).load(),
      new FontFace("WPPop", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }).load(),
      new FontFace("WPPop", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("WPPlay", `url(${staticFile("fonts/PlayfairDisplay-Italic.ttf")})`, { style: "italic" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

// 16:9 window of the source
const Clip: React.FC<{ s: number; w: number; h: number; filter?: string; rate?: number; z?: number }> = ({ s, w, h, filter, rate, z = 1 }) => (
  <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#000" }}>
    <OffthreadVideo src={staticFile(SRC)} startFrom={Math.round(s * FPS)} playbackRate={rate ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter, transform: `scale(${z})` }} />
  </div>
);

// 9:16 crop of the source
const Vert: React.FC<{ s: number; x?: number; rate?: number; z?: [number, number]; len: number; grade?: boolean }> = ({ s, x = 50, rate, z = [1, 1.05], len, grade = true }) => {
  const f = useCurrentFrame();
  const zz = interpolate(f, [0, len], z, clamp);
  const blur = interpolate(f, [0, 5], [12, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(SRC)} startFrom={Math.round(s * FPS)} playbackRate={rate ?? 1} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${x}% 50%`, filter: `${grade ? GRADE : ""} ${blur > 0.2 ? `blur(${blur}px)` : ""}`, transform: `scale(${zz})` }} />
      {grade ? <Warm /> : null}
    </AbsoluteFill>
  );
};

const Warm: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,.32), rgba(255,120,70,.12) 55%, rgba(10,60,70,.35))", mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.55))" }} />
  </>
);

// black warp background with white streaks (process section)
const Warp: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#020203", overflow: "hidden" }}>
      {Array.from({ length: 46 }).map((_, i) => {
        const ang = random(`a${i}`) * Math.PI * 2;
        const sp = 0.012 + random(`s${i}`) * 0.02;
        const p = (random(`o${i}`) + f * sp) % 1;
        const r0 = 260 + p * 1300;
        const len = 40 + p * 260;
        const x = 540 + Math.cos(ang) * r0;
        const y = 960 + Math.sin(ang) * r0;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: len, height: 2 + p * 4, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.9))", transform: `rotate(${ang}rad)`, transformOrigin: "0 50%", opacity: 0.25 + p * 0.6 }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- hook ----------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const cards = [
    { s: 25.3, x: 60, y: 300, r: -8, d: 0 },
    { s: 2.6, x: 330, y: 560, r: 6, d: 8 },
    { s: 11.2, x: 120, y: 900, r: -4, d: 16 },
  ];
  const t = interpolate(f, [26, 40], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #3a1410, #0a0303 70%)" }}>
      {cards.map((c, i) => {
        const a = interpolate(f, [c.d, c.d + 12], [0, 1], { ...clamp, easing: ease });
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: c.y, width: 640, height: 360, transform: `rotate(${c.r * a}deg) scale(${0.7 + 0.3 * a})`, opacity: a, borderRadius: 16, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,.6), 0 0 0 6px #fff" }}>
            <Clip s={c.s} w={640} h={360} filter={GRADE} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, textAlign: "center", opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 40, color: "rgba(255,255,255,.8)", letterSpacing: 6 }}>HOW I EDITED THIS</div>
        <div style={{ fontFamily: "WPPlay", fontStyle: "italic", fontSize: 108, color: GOLD, lineHeight: 1.05, textShadow: "0 8px 40px rgba(244,199,123,.35)" }}>Wedding Reel</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- editor app (own design) ----------
const APP = { x: 70, y: 330, w: 940, h: 1300 };
const PV = { w: 880, h: 495 };

const StepTitle: React.FC<{ n: number; title: string }> = ({ n, title }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
      <div style={{ display: "inline-block", fontFamily: F, fontWeight: 800, fontSize: 30, color: "#111", background: GOLD, borderRadius: 40, padding: "6px 22px", letterSpacing: 2 }}>STEP {n}</div>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 66, color: "#fff", marginTop: 12 }}>{title}</div>
    </div>
  );
};

const TimelineBar: React.FC<{ step: number; len: number }> = ({ step, len }) => {
  const f = useCurrentFrame();
  const p = f / len;
  const W = APP.w - 60;
  const blocks = [0.0, 0.14, 0.27, 0.43, 0.58, 0.7, 0.84];
  return (
    <div style={{ position: "absolute", left: 30, top: 30 + PV.h + 300, width: W, height: 380, background: "#121316", borderRadius: 16, overflow: "hidden" }}>
      {/* ruler */}
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 20 + (i / 8) * (W - 40), top: 10, fontFamily: "monospace", fontSize: 14, color: "#666" }}>{`00:${String(i * 5).padStart(2, "0")}`}</div>
      ))}
      {/* video track: blocks appear one by one in step 1 */}
      {blocks.map((b, i) => {
        const show = step === 1 ? interpolate(f, [8 + i * 9, 14 + i * 9], [0, 1], clamp) : 1;
        const wB = (blocks[i + 1] ?? 1) - b - 0.008;
        return (
          <div key={i} style={{ position: "absolute", left: 20 + b * (W - 40), top: 50, width: wB * (W - 40), height: 90, borderRadius: 8, overflow: "hidden", opacity: show, transform: `scaleY(${0.6 + 0.4 * show})`, border: step === 2 ? `2px solid ${GOLD}` : "2px solid #3b82f6" }}>
            <Clip s={[2.2, 7.7, 11, 25.3, 19.2, 4.6, 31][i]} w={wB * (W - 40)} h={90} filter={step >= 2 ? GRADE : undefined} />
          </div>
        );
      })}
      {/* effects track */}
      <div style={{ position: "absolute", left: 20, top: 152, width: W - 40, height: 34, borderRadius: 8, background: step >= 2 ? "rgba(244,199,123,.85)" : "#2a2b30", fontFamily: F, fontWeight: 600, fontSize: 18, color: "#2a1a05", padding: "4px 12px" }}>{step >= 2 ? "Colour grade · Warm cinematic" : ""}</div>
      {step === 3 ? (
        <svg style={{ position: "absolute", left: 20, top: 196 }} width={W - 40} height={60}>
          <path d={`M0 10 L${(W - 40) * 0.25} 10 C${(W - 40) * 0.33} 10 ${(W - 40) * 0.33} 50 ${(W - 40) * 0.42} 50 L${(W - 40) * 0.62} 50 C${(W - 40) * 0.7} 50 ${(W - 40) * 0.7} 10 ${(W - 40) * 0.78} 10 L${W - 40} 10`} stroke="#4ade80" strokeWidth={4} fill="none" strokeDasharray={2000} strokeDashoffset={2000 * (1 - Math.min(1, f / 40))} />
          <text x={(W - 40) * 0.45} y={44} fill="#4ade80" fontFamily="monospace" fontSize={18}>0.5x</text>
        </svg>
      ) : null}
      {/* audio track */}
      <div style={{ position: "absolute", left: 20, top: 270, width: W - 40, height: 80, borderRadius: 8, background: "#0f2a1c", overflow: "hidden" }}>
        {Array.from({ length: 140 }).map((_, j) => {
          const amp = 0.2 + 0.75 * random(`w${j}`);
          return <div key={j} style={{ position: "absolute", left: j * ((W - 40) / 140), bottom: (80 * (1 - amp)) / 2, width: 3, height: 80 * amp, background: "#34d399", opacity: 0.8 }} />;
        })}
        {step === 5
          ? blocks.map((b, i) => {
              const hit = Math.abs(p - b) < 0.04 ? 1 : 0.35;
              return <div key={i} style={{ position: "absolute", left: b * (W - 40), top: 0, width: 4, height: 80, background: GOLD, opacity: hit, boxShadow: hit > 0.5 ? `0 0 18px ${GOLD}` : undefined }} />;
            })
          : null}
      </div>
      {/* playhead */}
      <div style={{ position: "absolute", left: 20 + p * (W - 40), top: 36, width: 3, height: 330, background: "#ef4444", boxShadow: "0 0 10px #ef4444" }} />
    </div>
  );
};

const Wheels: React.FC = () => {
  const f = useCurrentFrame();
  const ws = [
    { l: "Shadows", dx: -18, dy: 10 },
    { l: "Midtones", dx: 14, dy: -8 },
    { l: "Highlights", dx: 20, dy: -14 },
  ];
  return (
    <div style={{ position: "absolute", left: 30, top: 30 + PV.h + 24, width: APP.w - 60, height: 250, display: "flex", justifyContent: "space-around", alignItems: "center", background: "#121316", borderRadius: 16 }}>
      {ws.map((w, i) => {
        const t = interpolate(f, [20 + i * 8, 70 + i * 8], [0, 1], { ...clamp, easing: ease });
        return (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ position: "relative", width: 160, height: 160, borderRadius: "50%", background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)", boxShadow: "inset 0 0 0 10px #121316, 0 0 0 2px #333" }}>
              <div style={{ position: "absolute", inset: 22, borderRadius: "50%", background: "radial-gradient(circle, rgba(40,40,44,.2), rgba(18,19,22,.85))" }} />
              <div style={{ position: "absolute", left: 80 + w.dx * 2.2 * t - 9, top: 80 + w.dy * 2.2 * t - 9, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 0 10px #fff" }} />
            </div>
            <div style={{ fontFamily: F, fontSize: 20, color: "#aaa", marginTop: 10 }}>{w.l}</div>
          </div>
        );
      })}
    </div>
  );
};

const Toggles: React.FC<{ items: string[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 30, top: 30 + PV.h + 24, width: APP.w - 60, height: 250, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, background: "#121316", borderRadius: 16, padding: "0 40px" }}>
      {items.map((it, i) => {
        const on = f > 18 + i * 14;
        return (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F, fontWeight: 600, fontSize: 30, color: "#ddd" }}>
            {it}
            <div style={{ width: 84, height: 44, borderRadius: 22, background: on ? GOLD : "#333", position: "relative" }}>
              <div style={{ position: "absolute", top: 4, left: on ? 44 : 4, width: 36, height: 36, borderRadius: "50%", background: "#fff" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Bokeh: React.FC<{ amt: number }> = ({ amt }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: amt }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const x = random(`bx${i}`) * 100;
        const y = (random(`by${i}`) * 100 - f * 0.15 * (0.5 + random(`bs${i}`))) % 100;
        const r = 18 + random(`br${i}`) * 50;
        return <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${(y + 100) % 100}%`, width: r, height: r, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,120,.75), rgba(255,160,80,.15) 60%, transparent 70%)" }} />;
      })}
      <AbsoluteFill style={{ background: "linear-gradient(115deg, rgba(255,120,40,.0) 30%, rgba(255,150,60,.35) 55%, rgba(255,120,40,0) 75%)" }} />
    </AbsoluteFill>
  );
};

const Preview: React.FC<{ step: number; len: number }> = ({ step, len }) => {
  const f = useCurrentFrame();
  let body: React.ReactNode;
  if (step === 1) {
    const shots = [2.2, 7.7, 11, 25.3];
    const k = Math.min(shots.length - 1, Math.floor(f / (len / shots.length)));
    body = <Clip key={k} s={shots[k] + 0.3} w={PV.w} h={PV.h} />;
  } else if (step === 2) {
    // B&W → original → split wipe original | graded
    const bw = interpolate(f, [0, 24], [1, 0], clamp);
    const split = interpolate(f, [40, 140], [0.08, 0.92], { ...clamp, easing: (t) => 0.5 - Math.cos(Math.PI * t) / 2 });
    body = (
      <div style={{ position: "relative", width: PV.w, height: PV.h }}>
        <Clip s={25.3} w={PV.w} h={PV.h} filter={`grayscale(${bw})`} />
        {f > 40 ? (
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - split) * 100}% 0 0)` }}>
            <Clip s={25.3} w={PV.w} h={PV.h} filter={GRADE} />
            <Warm />
          </div>
        ) : null}
        {f > 40 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${split * 100}%`, width: 4, background: "#fff" }} /> : null}
        {f > 40 ? <div style={{ position: "absolute", top: 16, left: 18, fontFamily: F, fontWeight: 600, fontSize: 22, color: GOLD }}>GRADED</div> : null}
        {f > 40 ? <div style={{ position: "absolute", top: 16, right: 18, fontFamily: F, fontWeight: 600, fontSize: 22, color: "#fff" }}>ORIGINAL</div> : null}
      </div>
    );
  } else if (step === 3) {
    body = (
      <div style={{ position: "relative" }}>
        <Clip s={11} w={PV.w} h={PV.h} rate={0.5} filter={GRADE} />
        <div style={{ position: "absolute", right: 18, bottom: 14, fontFamily: "monospace", fontSize: 26, color: "#4ade80" }}>0.5x</div>
      </div>
    );
  } else if (step === 4) {
    const amt = interpolate(f, [18, 50], [0, 1], clamp);
    body = (
      <div style={{ position: "relative", width: PV.w, height: PV.h, overflow: "hidden" }}>
        <Clip s={31} w={PV.w} h={PV.h} filter={GRADE} />
        <Bokeh amt={amt} />
      </div>
    );
  } else {
    const shots = [19.2, 2.6, 25.6, 31.4];
    const k = Math.min(shots.length - 1, Math.floor(f / (len / shots.length)));
    body = <Clip key={k} s={shots[k]} w={PV.w} h={PV.h} filter={GRADE} />;
  }
  return <div style={{ position: "absolute", left: 30, top: 30, width: PV.w, height: PV.h, borderRadius: 12, overflow: "hidden" }}>{body}</div>;
};

const AppStep: React.FC<{ step: number; title: string; len: number }> = ({ step, title, len }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 8], [0.96, 1], clamp);
  return (
    <AbsoluteFill>
      <Warp />
      <StepTitle n={step} title={title} />
      <div style={{ position: "absolute", left: APP.x, top: APP.y, width: APP.w, height: APP.h, background: "#1b1c20", borderRadius: 36, boxShadow: "0 0 0 3px #2c2d33, 0 40px 120px rgba(0,0,0,.8)", transform: `scale(${a})` }}>
        <Preview step={step} len={len} />
        {step === 2 ? <Wheels /> : step === 4 ? <Toggles items={["Bokeh lights", "Light leak", "Soft glow"]} /> : step === 3 ? <Toggles items={["Slow motion 0.5x", "Smooth frames", "Speed ramp"]} /> : step === 1 ? <Toggles items={["Varmala moment", "Ring close-up", "Couple portrait"]} /> : <Toggles items={["Beat markers", "Cut on beat", "Music fade"]} />}
        <TimelineBar step={step} len={len} />
      </div>
    </AbsoluteFill>
  );
};

const Export: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const p = Math.min(100, Math.round(interpolate(f, [6, len - 12], [0, 100], clamp)));
  return (
    <AbsoluteFill>
      <Warp />
      <StepTitle n={6} title="Export 9:16" />
      <div style={{ position: "absolute", left: 190, top: 420, width: 700, height: 1200, borderRadius: 40, overflow: "hidden", background: "linear-gradient(180deg, #7a0d0d, #3a0505)", boxShadow: "0 0 0 3px #2c2d33, 0 40px 120px rgba(0,0,0,.8)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 34, color: "#fff" }}>Exporting your reel…</div>
        <div style={{ fontFamily: F, fontSize: 24, color: "rgba(255,255,255,.7)", marginTop: 8 }}>1080 × 1920 · 30 fps</div>
        <div style={{ marginTop: 50, width: 260, height: 260, borderRadius: "50%", background: `conic-gradient(${GOLD} ${p * 3.6}deg, rgba(255,255,255,.12) 0)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 220, height: 220, borderRadius: "50%", background: "#4a0808", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontWeight: 800, fontSize: 64, color: "#fff" }}>{p}%</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {FINAL_SHOTS.map((s, i) => {
        const from = at;
        at += finLens[i];
        return (
          <Sequence key={i} from={from} durationInFrames={finLens[i]}>
            <Vert s={s.s} x={s.x} rate={s.rate} z={s.z} len={finLens[i]} />
          </Sequence>
        );
      })}
      {/* soft white flash between cuts */}
      {finLens.slice(0, -1).map((_, i) => {
        const c = finLens.slice(0, i + 1).reduce((a, b) => a + b, 0);
        const o = interpolate(f, [c - 3, c, c + 5], [0, 0.55, 0], clamp);
        return o > 0 ? <AbsoluteFill key={i} style={{ background: "#fff3df", opacity: o }} /> : null;
      })}
      <Bokeh amt={0.35} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, textAlign: "center", opacity: interpolate(f, [10, 24, 90, 104], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 30, letterSpacing: 8, color: "rgba(255,255,255,.85)" }}>FINAL RESULT</div>
        <div style={{ fontFamily: "WPPlay", fontStyle: "italic", fontSize: 96, color: GOLD, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>Forever Begins</div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: ease });
  const b = interpolate(f, [12, 26], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(26px) brightness(0.45)" }}>
        <Vert s={25.3} len={END} grade />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 120, top: 640, width: 840, borderRadius: 40, background: "rgba(20,20,24,.88)", boxShadow: "0 40px 100px rgba(0,0,0,.6)", padding: "44px 40px", textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
        <div style={{ width: 150, height: 150, borderRadius: "50%", margin: "0 auto", background: `linear-gradient(135deg, ${GOLD}, #c2410c)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontWeight: 800, fontSize: 60, color: "#1a0d02" }}>MV</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 50, color: "#fff", marginTop: 20 }}>Make Vision</div>
        <div style={{ fontFamily: F, fontSize: 30, color: "#aaa" }}>@make_vision_video</div>
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 32, color: GOLD, marginTop: 22 }}>Wedding reels · Colour grading · 48h delivery</div>
        <div style={{ marginTop: 30, display: "inline-block", fontFamily: F, fontWeight: 800, fontSize: 38, color: "#06240f", background: "#25D366", borderRadius: 60, padding: "16px 40px", opacity: b, transform: `scale(${0.9 + 0.1 * b})` }}>WhatsApp +91 84306 53187</div>
      </div>
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 22, color: "rgba(255,255,255,.55)" }}>Practice edit · footage © @filmcaration_</div>
    </AbsoluteFill>
  );
};

export const WedProcess: React.FC = () => {
  useFonts();
  const total = WED_PROC_FRAMES;
  let at = HOOK;
  const voAt: Record<number, number> = { 1: 6 };
  STEPS.forEach((s) => {
    voAt[s.vo] = at + 4;
    at += s.len;
  });
  voAt[8] = FINAL_AT + 4;
  voAt[9] = FINAL_AT + FINAL + 10;
  at = HOOK;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={HOOK}>
        <Hook />
      </Sequence>
      {STEPS.map((s) => {
        const from = at;
        at += s.len;
        return (
          <Sequence key={s.n} from={from} durationInFrames={s.len}>
            {s.n === 6 ? <Export len={s.len} /> : <AppStep step={s.n} title={s.title} len={s.len} />}
          </Sequence>
        );
      })}
      <Sequence from={FINAL_AT} durationInFrames={FINAL}>
        <Final />
      </Sequence>
      <Sequence from={FINAL_AT + FINAL} durationInFrames={END}>
        <EndCard />
      </Sequence>
      {/* music: original wedding track as bed under the VO, full level on the final reel */}
      <Sequence durationInFrames={FINAL_AT}>
        <Audio src={staticFile(SRC)} volume={(f) => interpolate(f, [0, 10, FINAL_AT - 10, FINAL_AT], [0, 0.22, 0.22, 0], clamp)} />
      </Sequence>
      <Sequence from={FINAL_AT} durationInFrames={FINAL + END}>
        <Audio src={staticFile(SRC)} startFrom={Math.round(9 * FPS)} volume={(f) => interpolate(f, [0, 8, FINAL - 10, FINAL + 10, FINAL + END - 20, FINAL + END], [0, 0.9, 0.9, 0.3, 0.3, 0], clamp)} />
      </Sequence>
      {Object.entries(voAt).map(([k, v]) => (
        <Sequence key={`vo${k}`} from={v} durationInFrames={Math.min(200, total - v)}>
          <Audio src={staticFile(`wedproc/vo${k}.mp3`)} volume={1} />
        </Sequence>
      ))}
      {STEPS.map((s, i) => {
        const from = HOOK + STEPS.slice(0, i).reduce((a, b) => a + b.len, 0);
        return (
          <Sequence key={`w${i}`} from={Math.max(0, from - 4)} durationInFrames={24}>
            <Audio src={staticFile("sfx/re/woosh.wav")} volume={0.35} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
