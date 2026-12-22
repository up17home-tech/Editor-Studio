// FxShowcase — "10 effects in one real estate reel" showcase (our own branded version of the
// IG reel DhL1C1KhHIR layout) built on the Marelis house-tour footage (public/u477).
// Cream dotted page, title + italic brand word, numbered effect list with orange active badge,
// rounded video card playing the edit, CTA pill; then 2x3 montage and a dark CTA card.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import {
  BWCards, Carousel3D, FX_FONT, FPS, InsetCard, LightFlash, MapCard, PalmCard, PhoneGrid, PhotoText, SmallWord, StackedWords,
  TextBehind, WordPop, fxFontFaces, lightFlashStage, lin, P, zoomBlur,
} from "./effects";
import WORDS from "../u477/words.json";

const f2 = (s: number) => Math.round(s * FPS);
const ORANGE = "#d9774f";
// head position (source coords, 1080x1920) measured for the u477 clip
const HEAD: [number, number, number][] = [[0, 520, 900], [4.87, 256, 880], [7.33, 573, 900], [9.7, 457, 860], [14.13, 772, 860], [18.57, 533, 920],
  [20.5, 386, 860], [21.9, 393, 880], [24.0, 804, 940], [25.5, 564, 900], [27.6, 570, 900], [31.37, 442, 940], [33.3, 544, 820], [34.7, 345, 860], [37.4, 444, 900], [38.67, 680, 880]];
const head = (t: number): P => { const h = [...HEAD].reverse().find((x) => t >= x[0]) ?? HEAD[0]; return { x: h[1], y: h[2] }; };
const FG: [number, number][] = [[0.0, 4.9], [4.9, 7.7], [7.7, 9.5], [9.5, 14.5], [14.5, 16.6], [16.6, 24.0], [24.0, 31.5], [31.5, 38.9], [38.9, 41.3]];
const W = (WORDS as { w: string; s: number; e: number }[]);

type Clip = { a: number; b: number; name: string; hideWordsFrom?: number };
const CLIPS: Clip[] = [
  { a: 0.0, b: 3.05, name: "Word Pop", hideWordsFrom: 1.66 },
  { a: 3.05, b: 4.85, name: "Map Card" },
  { a: 5.3, b: 7.3, name: "Text Behind" },
  { a: 7.7, b: 9.6, name: "3D Carousel" },
  { a: 10.35, b: 12.1, name: "Stacked Words", hideWordsFrom: 10.35 },
  { a: 14.5, b: 16.6, name: "Photo Text", hideWordsFrom: 14.5 },
  { a: 18.65, b: 20.1, name: "Zoom Blur" },
  { a: 20.45, b: 22.0, name: "B&W Cards" },
  { a: 24.0, b: 27.3, name: "Phone Grid" },
  { a: 38.9, b: 41.3, name: "Light Flash", hideWordsFrom: 38.9 },
];
const STARTS = CLIPS.reduce<number[]>((acc, c, i) => [...acc, i === 0 ? 0 : acc[i - 1] + (CLIPS[i - 1].b - CLIPS[i - 1].a)], []);
const EDIT = STARTS[STARTS.length - 1] + (CLIPS[CLIPS.length - 1].b - CLIPS[CLIPS.length - 1].a);
const MONTAGE = 3.2, CTA = 3.3;
export const FXS_FRAMES = f2(EDIT + MONTAGE + CTA);

const ROOMS = ["u477/c_living.jpg", "u477/c_kitchen.jpg", "u477/c_bed1.jpg", "u477/c_bath1.jpg", "u477/c_doors.jpg", "u477/c_ext.jpg"];

// effects per clip, in source time t
const fx = (i: number, t: number, layer: "back" | "front"): React.ReactNode => {
  const c = CLIPS[i]; const h = head(c.a); const end = c.b + 0.01;
  const back = layer === "back";
  switch (i) {
    case 0: return back ? <WordPop t={t} at={1.66} end={end} text="$390,000" head={h} />
      : <PalmCard t={t} at={1.95} end={end} src="u477/c_ext.jpg" pos={{ x: h.x + 250, y: h.y + 230 }} />;
    case 1: return back ? null : <MapCard t={t} at={3.25} end={end} place="Lehigh Acres" sub="Florida, USA" pos={{ x: Math.max(200, h.x - 300), y: h.y - 40 }} />;
    case 2: return back ? <TextBehind t={t} at={5.5} end={end} text="ceilings" head={{ x: 540, y: h.y }} dy={-70} /> : null;
    case 3: return <Carousel3D t={t} at={7.75} end={end} srcs={ROOMS} center={{ x: h.x, y: h.y + 300 }} layer={layer} />;
    case 4: return back ? null : <StackedWords t={t} at={10.35} end={end} pos={{ x: h.x, y: h.y + 330 }}
      lines={[{ text: "laundry", at: 10.4 }, { text: "room", big: true, at: 10.78 }, { text: "with cabinets", at: 11.2 }]} />;
    case 5: return back ? null : <PhotoText t={t} at={14.58} end={end} text="KITCHEN" lead="the" src="u477/c_kitchen.jpg" pos={{ x: 540, y: h.y + 330 }} size={180} />;
    case 6: return back ? null : <InsetCard t={t} at={18.9} end={end} src="u477/c_doors.jpg" pos={{ x: 230, y: h.y + 120 }} />;
    case 7: return back ? null : <BWCards t={t} at={20.55} end={end} srcs={["u477/c_bath1.jpg", "u477/c_bath3.jpg"]} head={{ x: Math.max(h.x, 400), y: h.y }} />;
    case 8: return back ? <PhoneGrid t={t} at={24.15} end={end} head={{ x: 540, y: h.y - 40 }}
      cards={[{ src: "u477/c_bed1.jpg", label: "bedroom 1" }, { src: "u477/c_doors.jpg", label: "2 closets" }, { src: "u477/c_bath1.jpg", label: "walk-in" }, { src: "u477/c_living.jpg", label: "open plan" }]} /> : null;
    case 9: return back ? null : <StackedWords t={t} at={38.9} end={end} pos={{ x: h.x, y: h.y + 300 }} bigColor="#ff7a3d"
      lines={[{ text: "all of this", at: 38.94 }, { text: "yours.", big: true, at: 39.78 }, { text: "call me", at: 40.46 }]} />;
  }
  return null;
};

// one clip of the edit, rendered as a full 1080x1920 stage. lf = local frame inside the clip.
const Stage: React.FC<{ i: number; lf: number; audio?: boolean }> = ({ i, lf, audio }) => {
  const c = CLIPS[i]; const t = c.a + lf / FPS;
  const wrap = i === 6 ? zoomBlur(t, c.a, 0.18) : i === 9 ? lightFlashStage(t, 40.75, 0.6) : {};
  const showWords = c.hideWordsFrom === undefined || t < c.hideWordsFrom;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={wrap}>
        <OffthreadVideo src={staticFile("u477/base_clean.mp4")} startFrom={f2(c.a)} muted={!audio} style={{ width: 1080, height: 1920 }} />
        <AbsoluteFill>{fx(i, t, "back")}</AbsoluteFill>
        {FG.filter(([fa, fb]) => fb > c.a && fa < c.b).map(([fa, fb]) => {
          const s = Math.max(c.a, fa); const e = Math.min(c.b, fb);
          return (
            <Sequence key={fa} from={f2(s - c.a)} durationInFrames={Math.max(1, f2(e - s))}>
              <OffthreadVideo src={staticFile(`u477/fg_${fa.toFixed(1)}.webm`)} startFrom={f2(s - fa)} transparent muted style={{ width: 1080, height: 1920 }} />
            </Sequence>
          );
        })}
        <AbsoluteFill>{fx(i, t, "front")}</AbsoluteFill>
        <SmallWord t={t} words={W} pos={{ x: head(c.a).x, y: head(c.a).y + 380 }} hide={!showWords} />
      </AbsoluteFill>
      {i === 9 && <LightFlash t={t} at={40.75} dur={0.6} />}
    </AbsoluteFill>
  );
};

// plays the whole 10-clip edit (used in the card and the montage)
const Edit: React.FC<{ audio?: boolean; offset?: number }> = ({ audio, offset = 0 }) => (
  <AbsoluteFill>
    {CLIPS.map((c, i) => (
      <Sequence key={i} from={f2(STARTS[i]) - offset} durationInFrames={f2(c.b - c.a)}>
        <StageAt i={i} audio={audio} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
const StageAt: React.FC<{ i: number; audio?: boolean }> = ({ i, audio }) => { const lf = useCurrentFrame(); return <Stage i={i} lf={lf} audio={audio} />; };

const useFonts = () => {
  const [h] = useState(() => delayRender("fx fonts"));
  useEffect(() => {
    Promise.all(fxFontFaces().map((f) => f.load())).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const CARD = { x: 423, y: 576, w: 476, h: 846 };
const Page: React.FC<{ t: number }> = ({ t }) => {
  const idx = CLIPS.findIndex((_, i) => t >= STARTS[i] && t < (STARTS[i + 1] ?? EDIT));
  return (
    <AbsoluteFill style={{ background: "#f3ede6", backgroundImage: "radial-gradient(#d6cbc0 2.2px, transparent 2.4px)", backgroundSize: "44px 44px" }}>
      <div style={{ position: "absolute", top: 290, left: 0, right: 0, textAlign: "center", fontFamily: FX_FONT.bold, fontWeight: 800, fontSize: 104, color: "#1d1c1b", letterSpacing: -3 }}>10 effects</div>
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: FX_FONT.serif, fontStyle: "italic", fontSize: 110, color: ORANGE }}>LeadPilot<span style={{ fontFamily: FX_FONT.bold, fontStyle: "normal", fontSize: 80 }}> ✳</span></div>
      <div style={{ position: "absolute", top: 505, left: 0, right: 0, textAlign: "center", fontFamily: FX_FONT.semi, fontWeight: 600, fontSize: 38, color: "#8c857e" }}>(in one real estate reel)</div>
      {CLIPS.map((c, i) => {
        const on = i === idx; const done = i < idx;
        return (
          <div key={i} style={{ position: "absolute", left: 66, top: 578 + i * 88, height: 56, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 64, height: 56, borderRadius: 10, background: on ? ORANGE : "transparent", display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: FX_FONT.bold, fontWeight: 800, fontSize: 36, color: on ? "#fff" : "#1d1c1b" }}>{String(i + 1).padStart(2, "0")}</div>
            {(on || done) && <div style={{ fontFamily: on ? FX_FONT.bold : FX_FONT.semi, fontWeight: on ? 800 : 600, fontSize: 34, color: on ? "#1d1c1b" : "#a59d95" }}>{c.name}</div>}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 60px rgba(80,60,40,.25)" }}>
        <div style={{ width: 1080, height: 1920, transform: `scale(${CARD.w / 1080})`, transformOrigin: "0 0" }}><Edit audio /></div>
      </div>
      <Pill y={1478} />
    </AbsoluteFill>
  );
};
const Pill: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#fff", borderRadius: 60, padding: "20px 38px", boxShadow: "0 10px 26px rgba(120,90,60,.22), 0 0 0 2px #f0d6c8", display: "flex", alignItems: "center", gap: 14,
      fontFamily: FX_FONT.bold, fontWeight: 800, fontSize: 36, color: "#1d1c1b" }}>
      <div style={{ width: 40, height: 32, borderRadius: 8, background: ORANGE, color: "#fff", fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>•••</div>
      Want this edit? <span style={{ color: ORANGE }}>WhatsApp us</span>
    </div>
  </div>
);

const Montage: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const picks = [0, 3, 8, 2, 5, 7];
  const fade = lin(t, MONTAGE - 0.5, MONTAGE, 1, 0);
  return (
    <AbsoluteFill style={{ background: "#f3ede6", backgroundImage: "radial-gradient(#d6cbc0 2.2px, transparent 2.4px)", backgroundSize: "44px 44px", opacity: fade }}>
      {picks.map((ci, k) => {
        const col = k % 3, row = Math.floor(k / 3); const w = 316, h = 562;
        const x = 30 + col * (w + 21), y = 270 + row * (h + 220);
        const s = lin(t, k * 0.06, k * 0.06 + 0.3);
        // jump into the middle of that clip's effect
        const off = f2(STARTS[ci] + (CLIPS[ci].b - CLIPS[ci].a) * 0.45);
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, overflow: "hidden", opacity: s, transform: `scale(${0.9 + 0.1 * s})`, boxShadow: "0 16px 30px rgba(80,60,40,.2)" }}>
            <div style={{ width: 1080, height: 1920, transform: `scale(${w / 1080})`, transformOrigin: "0 0" }}>
              <Sequence from={0} durationInFrames={f2(MONTAGE)}>
                <ClipFrom i={ci} off={off - f2(STARTS[ci])} />
              </Sequence>
            </div>
          </div>
        );
      })}
      <Pill y={865} />
    </AbsoluteFill>
  );
};
const ClipFrom: React.FC<{ i: number; off: number }> = ({ i, off }) => { const lf = useCurrentFrame(); return <Stage i={i} lf={Math.min(lf + off, f2(CLIPS[i].b - CLIPS[i].a) - 1)} />; };

const CtaCard: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const a = lin(t, 0, 0.3); const s = lin(t, 0.35, 0.65);
  return (
    <AbsoluteFill style={{ background: "#2b2a29", justifyContent: "center", alignItems: "center", opacity: a }}>
      <div style={{ textAlign: "center", fontFamily: FX_FONT.black, fontWeight: 900, color: "#fff", fontSize: 66, lineHeight: 1.12 }}>
        WANT THESE EFFECTS<br />ON YOUR LISTINGS?<br />WHATSAPP <span style={{ color: "#e07b4c" }}>LEADPILOT</span>
      </div>
      <div style={{ marginTop: 34, fontFamily: FX_FONT.black, fontWeight: 900, fontSize: 104, color: "#e07b4c", opacity: s, transform: `scale(${0.8 + 0.2 * s})` }}>+91 84306 53187</div>
    </AbsoluteFill>
  );
};

export const FxShowcase: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(); const t = f / FPS;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={f2(EDIT)}><Page t={t} /></Sequence>
      <Sequence from={f2(EDIT)} durationInFrames={f2(MONTAGE)}><Montage /></Sequence>
      <Sequence from={f2(EDIT + MONTAGE)}><CtaCard /></Sequence>
      <Audio src={staticFile("daily/bgm/output003.mp3")} volume={(fr) => (fr < f2(EDIT) ? 0.1 : 0.45)} />
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={f2(STARTS[i])} durationInFrames={20}><Audio src={staticFile(i === 6 ? "sfx/re/woosh.wav" : "sfx/re/ui-pop.wav")} volume={0.35} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
