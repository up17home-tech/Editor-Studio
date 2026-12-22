import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { DKGStyle, DKG_STYLE_FRAMES } from "../dkgstyle/DKGStyle";
import { GymStyle, GYM_STYLE_FRAMES } from "../gymstyle/GymStyle";
import { DentStyle, DENT_STYLE_FRAMES } from "../dentstyle/DentStyle";
import { SkinStyle, SKIN_STYLE_FRAMES } from "../skinstyle/SkinStyle";
import { ModelStyle, MODEL_STYLE_FRAMES } from "../modelstyle/ModelStyle";
import { SongStyle, SONG_STYLE_FRAMES } from "../songstyle/SongStyle";
import { GroomStyle, GROOM_STYLE_FRAMES } from "../groomstyle/GroomStyle";
import { TasteTour, TT_FRAMES } from "../u477/TasteTour";

// "Raw vs Edited" showcase frame: soft green-cream backdrop, small Raw card (original clip, muted),
// large Edited card (our edit, with its audio) and an editing-timeline tablet whose playhead runs.
// Layout measured from the reference reel (720 base × 1.5).

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#1F4B47";
const RAW = { x: 48, y: 492, w: 360, h: 643 };
const ED = { x: 432, y: 288, w: 560, h: 996 };
const TAB = { x: 196, y: 1300, w: 688, h: 452 };

type RawClip = { src: string; len: number; contain?: boolean; from?: number; filter?: string };

const useFonts = () => {
  const [h] = useState(() => delayRender("re fonts"));
  useEffect(() => {
    Promise.all([
      new FontFace("REPop", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }).load(),
      new FontFace("REPop", `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`, { weight: "600" }).load(),
    ])
      .then((fs) => fs.forEach((x) => document.fonts.add(x)))
      .finally(() => continueRender(h));
  }, [h]);
};

const Label: React.FC<{ text: string; cx: number; y: number; delay: number }> = ({ text, cx, y, delay }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [delay, delay + 10], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: cx - 300, width: 600, top: y, textAlign: "center", fontFamily: "REPop", fontWeight: 800, fontStyle: "italic", fontSize: 84, color: INK, letterSpacing: -1, textShadow: "0 6px 14px rgba(31,75,71,.25)", opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
      {text}
    </div>
  );
};

const Card: React.FC<{ r: typeof RAW; delay: number; children: React.ReactNode; radius: number }> = ({ r, delay, children, radius }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [delay, delay + 12], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: radius, overflow: "hidden", background: "#111", boxShadow: "0 24px 50px rgba(30,60,40,.28), 0 0 0 3px rgba(255,255,255,.85)", opacity: a, transform: `scale(${0.94 + 0.06 * a})` }}>
      {children}
    </div>
  );
};

// generic NLE timeline (original design): ruler, video/title/audio tracks, running playhead
const Timeline: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  const W = TAB.w - 44;
  const H = TAB.h - 44;
  const head = 120;
  const laneW = W - head;
  const p = f / total;
  const tracks = [
    { c: "#C084FC", n: 7, h: 22, y: 64 },
    { c: "#E879F9", n: 12, h: 30, y: 94 },
    { c: "#60A5FA", n: 5, h: 34, y: 136 },
    { c: "#FACC15", n: 6, h: 22, y: 178 },
    { c: "#38BDF8", n: 1, h: 46, y: 210, wave: true },
    { c: "#4ADE80", n: 9, h: 40, y: 266, wave: true },
    { c: "#86EFAC", n: 1, h: 46, y: 320, wave: true },
  ];
  const secs = total / FPS;
  const tc = (s: number) => `00:00:${String(Math.floor(s)).padStart(2, "0")}:${String(Math.floor((s % 1) * FPS)).padStart(2, "0")}`;
  return (
    <div style={{ position: "absolute", left: TAB.x, top: TAB.y, width: TAB.w, height: TAB.h, borderRadius: 34, background: "#0B0B0D", boxShadow: "0 30px 60px rgba(20,40,30,.35), inset 0 0 0 2px #2a2a2e", padding: 22 }}>
      <div style={{ position: "relative", width: W, height: H, borderRadius: 14, overflow: "hidden", background: "#17181B" }}>
        {/* header column */}
        <div style={{ position: "absolute", left: 0, top: 0, width: head, height: H, background: "#1E1F23", borderRight: "1px solid #2c2d31" }}>
          <div style={{ position: "absolute", left: 10, top: 12, fontFamily: "monospace", fontSize: 15, color: "#60A5FA" }}>{tc(p * secs)}</div>
          {tracks.map((t, i) => (
            <div key={i} style={{ position: "absolute", left: 12, top: t.y + t.h / 2 - 8, fontFamily: "monospace", fontSize: 13, color: "#8b8d94" }}>{t.wave ? `A${i - 3}` : `V${4 - i}`}</div>
          ))}
        </div>
        {/* ruler */}
        <div style={{ position: "absolute", left: head, top: 0, width: laneW, height: 40, borderBottom: "1px solid #2c2d31" }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: (i / 7) * laneW, top: 22, fontFamily: "monospace", fontSize: 11, color: "#7b7d84", transform: "translateX(-50%)" }}>{`:${String(Math.round((i / 7) * secs)).padStart(2, "0")}`}</div>
          ))}
        </div>
        {/* clips */}
        {tracks.map((t, ti) => {
          const blocks = [];
          let x = random(`s${ti}`) * 0.06;
          for (let k = 0; k < t.n && x < 1; k++) {
            const w = t.n === 1 ? 0.97 - x : (0.6 / t.n) * (0.6 + random(`w${ti}-${k}`) * 1.2);
            blocks.push({ x, w: Math.min(w, 1 - x) });
            x += w + (1 - 0.6) / t.n * random(`g${ti}-${k}`);
          }
          return blocks.map((b, k) => (
            <div key={`${ti}-${k}`} style={{ position: "absolute", left: head + b.x * laneW, top: t.y, width: b.w * laneW - 2, height: t.h, borderRadius: 4, background: t.c, opacity: 0.85, overflow: "hidden" }}>
              {t.wave
                ? Array.from({ length: Math.max(4, Math.floor((b.w * laneW) / 5)) }).map((_, j) => {
                    const amp = 0.25 + 0.7 * random(`a${ti}-${k}-${j}`);
                    return <div key={j} style={{ position: "absolute", left: j * 5, bottom: (t.h * (1 - amp)) / 2, width: 3, height: t.h * amp, background: "rgba(0,0,0,.35)" }} />;
                  })
                : <div style={{ position: "absolute", left: 4, top: 2, fontFamily: "monospace", fontSize: 10, color: "rgba(0,0,0,.6)" }}>fx</div>}
            </div>
          ));
        })}
        {/* playhead */}
        <div style={{ position: "absolute", left: head + p * laneW, top: 0, width: 2, height: H, background: "#60A5FA", boxShadow: "0 0 8px #60A5FA" }}>
          <div style={{ position: "absolute", left: -8, top: 0, width: 18, height: 16, background: "#60A5FA", clipPath: "polygon(0 0,100% 0,100% 60%,50% 100%,0 60%)" }} />
        </div>
      </div>
    </div>
  );
};

type Seg = { niche: string; raw: RawClip[]; frames: number; el: React.ReactNode };

const Chip: React.FC<{ n: number; total: number; text: string }> = ({ n, total, text }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 10], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: RAW.x, top: 250, opacity: a, transform: `translateX(${(1 - a) * -30}px)`, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ fontFamily: "REPop", fontWeight: 800, fontSize: 26, color: "#fff", background: INK, borderRadius: 30, padding: "6px 16px" }}>{String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</div>
      <div style={{ fontFamily: "REPop", fontWeight: 600, fontSize: 28, color: INK, maxWidth: 260, lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

const BrandBlock: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [8, 22], [0, 1], clamp);
  const glow = 0.55 + 0.25 * Math.sin(f / 18);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TAB.y + 40, display: "flex", flexDirection: "column", alignItems: "center", opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
      <div style={{ width: 210, height: 210, borderRadius: 48, background: "#0B0B0D", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 24px 50px rgba(20,40,30,.35), 0 0 ${40 * glow}px rgba(255,200,120,${glow * 0.6})` }}>
        <Img src={staticFile("u477/logo-agency.png")} style={{ width: 160, height: 160, objectFit: "contain" }} />
      </div>
      <div style={{ marginTop: 26, fontFamily: "REPop", fontWeight: 800, fontSize: 64, color: INK, letterSpacing: 1 }}>LeadPilot Agency</div>
      <div style={{ marginTop: 6, fontFamily: "REPop", fontWeight: 600, fontSize: 30, color: "rgba(31,75,71,.75)" }}>Real estate video editing</div>
    </div>
  );
};

const Segment: React.FC<{ seg: Seg; n: number; total: number; brand?: boolean }> = ({ seg, n, total, brand }) => {
  const sc = ED.w / 1080;
  const rawTotal = seg.raw.reduce((a, c) => a + Math.round(c.len * FPS), 0);
  let at = 0;
  return (
    <AbsoluteFill>
      {!brand && <Chip n={n} total={total} text={seg.niche} />}
      <Card r={RAW} delay={0} radius={18}>
        <Loop durationInFrames={rawTotal}>
          {seg.raw.map((c, i) => {
            const from = at;
            const d = Math.round(c.len * FPS);
            at += d;
            return (
              <Sequence key={i} from={from} durationInFrames={d}>
                <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round((c.from ?? 0) * FPS)} muted style={{ width: "100%", height: "100%", objectFit: c.contain ? "contain" : "cover", background: "#000", filter: c.filter }} />
              </Sequence>
            );
          })}
        </Loop>
      </Card>
      <Card r={ED} delay={4} radius={22}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: "0 0", overflow: "hidden" }}>
          {seg.el}
        </div>
      </Card>
      {brand ? <BrandBlock /> : <Timeline total={seg.frames} />}
    </AbsoluteFill>
  );
};

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 12], [0, 1], clamp);
  const out = interpolate(f, [INTRO - 10, INTRO], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
      <div style={{ fontFamily: "REPop", fontWeight: 800, fontStyle: "italic", fontSize: 130, color: INK, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>Raw → Edited</div>
      <div style={{ marginTop: 10, fontFamily: "REPop", fontWeight: 600, fontSize: 40, color: INK, opacity: interpolate(f, [10, 22], [0, 1], clamp) }}>7 niches · 7 edit styles</div>
      <div style={{ marginTop: 26, fontFamily: "REPop", fontWeight: 600, fontSize: 30, color: "rgba(31,75,71,.7)", opacity: interpolate(f, [18, 30], [0, 1], clamp) }}>Real estate · Gym · Dental · Skincare · Model · Song · Wedding</div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 14], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: a }}>
      <div style={{ fontFamily: "REPop", fontWeight: 800, fontStyle: "italic", fontSize: 92, color: INK, textAlign: "center", lineHeight: 1.1 }}>Your raw clips.<br />Our edit.</div>
      <div style={{ marginTop: 40, fontFamily: "REPop", fontWeight: 800, fontSize: 52, color: "#fff", background: INK, borderRadius: 60, padding: "18px 44px", opacity: interpolate(f, [12, 24], [0, 1], clamp) }}>LeadPilot Agency</div>
      <div style={{ marginTop: 26, fontFamily: "REPop", fontWeight: 600, fontSize: 40, color: INK, opacity: interpolate(f, [20, 32], [0, 1], clamp) }}>💬 WhatsApp +91 84306 53187</div>
    </AbsoluteFill>
  );
};

const INTRO = 66;
const OUTRO = 100;
const GAP = 0;

export const SEGS: Seg[] = [
  { niche: "Real estate", frames: DKG_STYLE_FRAMES, raw: [{ src: "dkgstyle/src.mp4", len: 36.5 }], el: <DKGStyle /> },
  { niche: "Gym ad", frames: GYM_STYLE_FRAMES, raw: [{ src: "gymstyle/a.mp4", len: 11.4 }, { src: "gymstyle/b.mp4", len: 14.7 }], el: <GymStyle hasFg /> },
  { niche: "Dental clinic", frames: DENT_STYLE_FRAMES, raw: [{ src: "dentstyle/src.mp4", len: 15.9 }], el: <DentStyle /> },
  { niche: "Skincare", frames: SKIN_STYLE_FRAMES, raw: [{ src: "skinstyle/src.mp4", len: 11.4 }], el: <SkinStyle /> },
  { niche: "Model shoot", frames: MODEL_STYLE_FRAMES, raw: [{ src: "modelstyle/src.mp4", len: 9.1 }], el: <ModelStyle /> },
  { niche: "Song reel", frames: SONG_STYLE_FRAMES, raw: [{ src: "songstyle/src.mp4", from: 1, len: 22.8 }], el: <SongStyle /> },
  { niche: "Wedding · colour grade", frames: GROOM_STYLE_FRAMES, raw: [{ src: "groomstyle/src.mp4", len: 56.8 }], el: <GroomStyle /> },
];

export const RAW_EDITED_FRAMES = INTRO + SEGS.reduce((a, s) => a + s.frames + GAP, 0) + OUTRO;

export const RawEditedReel: React.FC = () => {
  useFonts();
  let at = INTRO;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 10% 45%, #B7CC94 0%, #D9E3C2 38%, #F3F2E8 75%)" }}>
      <Sequence durationInFrames={INTRO}>
        <Intro />
      </Sequence>
      <Sequence from={INTRO} durationInFrames={RAW_EDITED_FRAMES - INTRO - OUTRO}>
        <Label text="Edited" cx={ED.x + ED.w / 2} y={126} delay={4} />
        <Label text="Raw" cx={RAW.x + RAW.w / 2} y={372} delay={0} />
      </Sequence>
      {SEGS.map((seg, i) => {
        const from = at;
        at += seg.frames + GAP;
        return (
          <Sequence key={i} from={from} durationInFrames={seg.frames}>
            <Segment seg={seg} n={i + 1} total={SEGS.length} />
          </Sequence>
        );
      })}
      <Sequence from={RAW_EDITED_FRAMES - OUTRO}>
        <Outro />
      </Sequence>
      <Sequence durationInFrames={INTRO}>
        <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 8, INTRO - 10, INTRO], [0, 0.6, 0.6, 0], clamp)} />
      </Sequence>
      <Sequence from={INTRO + DKG_STYLE_FRAMES - 110} durationInFrames={110}>
        <Audio src={staticFile("daily/bgm/output003.mp3")} startFrom={300} volume={(f) => interpolate(f, [0, 12, 96, 110], [0, 0.5, 0.5, 0], clamp)} />
      </Sequence>
      <Sequence from={RAW_EDITED_FRAMES - OUTRO} durationInFrames={OUTRO}>
        <Audio src={staticFile("daily/bgm/output003.mp3")} startFrom={600} volume={(f) => interpolate(f, [0, 10, OUTRO - 20, OUTRO], [0, 0.65, 0.65, 0], clamp)} />
      </Sequence>
      <div style={{ position: "absolute", bottom: 50, left: 0, right: 0, textAlign: "center", fontFamily: "REPop", fontWeight: 600, fontSize: 22, color: "rgba(31,75,71,.6)" }}>
        Edit: LeadPilot Agency · Practice edits · footage © original creators
      </div>
    </AbsoluteFill>
  );
};

// ---- single video: Raw (flat log-style grey tone) vs our Edited (TasteTour) ----
// raw look: low contrast, washed-out, slightly grey-green like an ungraded phone/log clip
const RAW_LOOK = "saturate(0.5) contrast(0.78) brightness(1.05) sepia(0.12) hue-rotate(-10deg)";
const TASTE_SEG: Seg = { niche: "Real estate · house tour", frames: TT_FRAMES, raw: [{ src: "u477/base_clean.mp4", len: 41.3, filter: RAW_LOOK }], el: <TasteTour /> };
const T_INTRO = 40;
export const TASTE_RAW_EDIT_FRAMES = T_INTRO + TT_FRAMES + OUTRO;
const TIntro: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 10], [0, 1], clamp);
  const out = interpolate(f, [T_INTRO - 8, T_INTRO], [1, 0], clamp);
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
    <div style={{ fontFamily: "REPop", fontWeight: 800, fontStyle: "italic", fontSize: 130, color: INK, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>Raw → Edited</div>
    <div style={{ marginTop: 10, fontFamily: "REPop", fontWeight: 600, fontSize: 40, color: INK, opacity: interpolate(f, [8, 18], [0, 1], clamp) }}>LeadPilot Agency</div>
  </AbsoluteFill>;
};
export const TasteRawEdit: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 10% 45%, #B7CC94 0%, #D9E3C2 38%, #F3F2E8 75%)" }}>
      <Sequence durationInFrames={T_INTRO}><TIntro /></Sequence>
      <Sequence from={T_INTRO} durationInFrames={TT_FRAMES}>
        <Label text="Edited" cx={ED.x + ED.w / 2} y={126} delay={4} />
        <Label text="Raw" cx={RAW.x + RAW.w / 2} y={372} delay={0} />
        <Segment seg={TASTE_SEG} n={1} total={1} brand />
      </Sequence>
      <Sequence from={T_INTRO + TT_FRAMES}><Outro /></Sequence>
      <Sequence durationInFrames={T_INTRO}><Audio src={staticFile("daily/bgm/output003.mp3")} volume={(f) => interpolate(f, [0, 6, T_INTRO - 8, T_INTRO], [0, 0.55, 0.55, 0], clamp)} /></Sequence>
      <Sequence from={T_INTRO + TT_FRAMES} durationInFrames={OUTRO}><Audio src={staticFile("daily/bgm/output003.mp3")} startFrom={600} volume={(f) => interpolate(f, [0, 10, OUTRO - 20, OUTRO], [0, 0.6, 0.6, 0], clamp)} /></Sequence>
      <div style={{ position: "absolute", bottom: 50, left: 0, right: 0, textAlign: "center", fontFamily: "REPop", fontWeight: 600, fontSize: 22, color: "rgba(31,75,71,.6)" }}>
        Edit: LeadPilot Agency · Practice edit · footage © original creator
      </div>
    </AbsoluteFill>
  );
};
