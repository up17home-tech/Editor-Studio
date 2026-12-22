import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { Footage, makeGroups, Outro, pop, SceneGraphic, THEMES } from "../daily/DailyReel";
import type { Theme, TimedScene, Word } from "../daily/DailyReel";

// Weekly long-form LeadPilot YouTube video (16:9). Same look as the Shorts (DailyReel):
// full-bleed footage, chapter title on the left, the animated graphic (workflow, chat, checklist...) on the right,
// word-highlight captions at the bottom. Built by scripts/reel_server/server.mjs (plan.type = "long").

export type LongScene = TimedScene & { chapter: string; chapterNo: number };
export type LongProps = {
  voice: string;
  bgm?: string | null;
  voiceDuration: number;
  words: Word[];
  scenes: LongScene[];
  keywords: string[];
  theme: number;
  title: string;
  website: string;
  outroCta?: string | null;
};

const FPS = 30;
const OUTRO = 5;
const FONT = "Inter, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const longDefaults: LongProps = {
  voice: "voiceover.mp3",
  bgm: null,
  voiceDuration: 9,
  words: "Every missed call is a missed client and here is how to fix it".split(" ").map((t, i) => ({ t, s: i * 0.6, e: i * 0.6 + 0.5 })),
  scenes: [
    { kind: "headline", text: "Every missed call is a missed client", from: 0, dur: 3, chapter: "Intro", chapterNo: 0 },
    { kind: "workflow", title: "How it works", steps: ["Call comes in", "AI answers", "Details saved", "Callback booked"], from: 3, dur: 3, chapter: "How the system works", chapterNo: 2 },
    { kind: "chat", messages: [{ from: "customer", text: "Do you have openings this week?" }, { from: "ai", text: "Yes! Thursday 2 PM or Friday 10 AM?" }], from: 6, dur: 3, chapter: "What your customer sees", chapterNo: 3 },
  ],
  keywords: ["missed", "client"],
  theme: 0,
  title: "Demo",
  website: "leadpilotaiagency.in",
  outroCta: "BOOK A FREE AUDIT",
};

export const calcLong: CalculateMetadataFunction<LongProps> = ({ props }) => ({
  durationInFrames: Math.ceil((props.voiceDuration + 0.6 + OUTRO) * FPS),
});

// ---------- big centered headline (chapter openers) ----------
const WideHeadline: React.FC<{ th: Theme; text: string; keywords: string[]; chapter: string; chapterNo: number }> = ({ th, text, keywords, chapter, chapterNo }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  const kw = new Set(keywords.map((k) => k.toLowerCase()));
  const chip = pop(f, fps, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 180px" }}>
      {chapterNo > 0 && (
        <div style={{ color: th.b, fontFamily: FONT, fontWeight: 800, fontSize: 30, letterSpacing: 6, marginBottom: 26, opacity: chip, transform: `translateY(${(1 - chip) * 20}px)` }}>
          CHAPTER {chapterNo} · {chapter.toUpperCase()}
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", justifyContent: "center", maxWidth: 1500 }}>
        {words.map((w, i) => {
          const s = pop(f, fps, 3 + i * 3, 210);
          const hot = kw.has(w.toLowerCase().replace(/[^a-z0-9]/g, "")) || i === words.length - 1;
          return (
            <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: words.length > 8 ? 92 : 112, lineHeight: 1.05, letterSpacing: -3, textTransform: "uppercase", color: hot ? th.b : "#fff", textShadow: hot ? `0 0 40px ${th.a}AA, 0 6px 0 rgba(0,0,0,.35)` : "0 6px 30px rgba(0,0,0,.6)", opacity: s, transform: `translateY(${(1 - s) * 50}px) scale(${0.75 + 0.25 * s})`, filter: `blur(${(1 - s) * 8}px)` }}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- left column: chapter label + title ----------
const ChapterSide: React.FC<{ th: Theme; chapter: string; chapterNo: number }> = ({ th, chapter, chapterNo }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, fps, 2, 150);
  return (
    <div style={{ position: "absolute", left: 100, top: 300, width: 800, opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: `${th.a}26`, border: `2px solid ${th.a}`, color: "#fff", padding: "10px 24px", borderRadius: 99, fontSize: 26, fontWeight: 800, fontFamily: FONT, letterSpacing: 3 }}>
        <span style={{ width: 12, height: 12, borderRadius: 9, background: th.b, boxShadow: `0 0 14px ${th.b}` }} />
        {chapterNo > 0 ? `CHAPTER ${chapterNo}` : "INTRO"}
      </div>
      <div style={{ marginTop: 28, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 68, lineHeight: 1.05, letterSpacing: -2, textShadow: "0 8px 30px rgba(0,0,0,.6)" }}>{chapter}</div>
      <div style={{ marginTop: 30, width: interpolate(f, [6, 30], [0, 220], { ...clamp, easing: Easing.out(Easing.cubic) }), height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${th.a}, ${th.c})`, boxShadow: `0 0 18px ${th.a}` }} />
    </div>
  );
};

// ---------- right: the 9:16 Shorts graphic, scaled into a panel ----------
const PANEL_SCALE = 0.78;
const GraphicPanel: React.FC<{ sc: LongScene; th: Theme; keywords: string[] }> = ({ sc, th, keywords }) => (
  <div style={{ position: "absolute", left: 1920 - 1080 * PANEL_SCALE - 60, top: 110 - 170 * PANEL_SCALE, width: 1080, height: 1920, transform: `scale(${PANEL_SCALE})`, transformOrigin: "top left" }}>
    <SceneGraphic sc={sc} th={th} keywords={keywords} />
  </div>
);

const SceneShell: React.FC<{ sc: LongScene; i: number; th: Theme; keywords: string[] }> = ({ sc, i, th, keywords }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const mode = i === 0 ? 0 : i % 3;
  const style: React.CSSProperties =
    mode === 1 ? { transform: `translateX(${(1 - t) * 1920}px)`, filter: `blur(${(1 - t) * 20}px)` }
    : mode === 2 ? { transform: `scale(${1.25 - 0.25 * t})`, filter: `blur(${(1 - t) * 14}px)`, opacity: t }
    : { transform: `scale(${1.06 - 0.06 * t})`, opacity: Math.min(1, t * 1.5) };
  const flash = i > 0 ? interpolate(f, [0, 2, 7], [0.4, 0.25, 0], clamp) : 0;
  const head = sc.kind === "headline";
  return (
    <AbsoluteFill style={style}>
      <Footage clip={sc.clip} idx={i} th={th} dur={sc.dur} />
      {!head && <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(4,6,12,.82) 0%, rgba(4,6,12,.55) 45%, rgba(4,6,12,.2) 70%, rgba(4,6,12,.35) 100%)" }} />}
      {head ? (
        <WideHeadline th={th} text={sc.text} keywords={keywords} chapter={sc.chapter} chapterNo={sc.chapterNo} />
      ) : (
        <>
          <ChapterSide th={th} chapter={sc.chapter} chapterNo={sc.chapterNo} />
          <GraphicPanel sc={sc} th={th} keywords={keywords} />
        </>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// ---------- captions (lower third) ----------
const Captions: React.FC<{ words: Word[]; th: Theme; keywords: string[] }> = ({ words, th, keywords }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const groups = React.useMemo(() => makeGroups(words), [words]);
  const kw = new Set(keywords.map((k) => k.toLowerCase()));
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const s = pop(f, fps, Math.round(g.s * fps), 230);
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 905, display: "flex", justifyContent: "center", gap: "0 16px", transform: `scale(${0.85 + 0.15 * s})`, opacity: s }}>
      {g.words.map((w, i) => {
        const active = t >= w.s && t < (g.words[i + 1]?.s ?? g.e);
        const hot = kw.has(w.t.toLowerCase().replace(/[^a-z0-9]/g, ""));
        return (
          <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, letterSpacing: -1, textTransform: "uppercase", lineHeight: 1.1, color: hot ? th.b : "#fff", WebkitTextStroke: "2px rgba(0,0,0,.85)", paintOrder: "stroke fill", textShadow: "0 6px 20px rgba(0,0,0,.75)", padding: "2px 12px", borderRadius: 14, background: active ? th.a : "transparent", boxShadow: active ? `0 0 30px ${th.a}99` : "none" }}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

const Chrome: React.FC<{ th: Theme; total: number }> = ({ th, total }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 7, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${th.a}, ${th.c})`, boxShadow: `0 0 16px ${th.a}` }} />
      <div style={{ position: "absolute", left: 60, top: 44, display: "flex", alignItems: "center", gap: 12, background: "rgba(8,10,16,.6)", border: "1.5px solid rgba(255,255,255,.18)", borderRadius: 99, padding: "8px 20px 8px 10px" }}>
        <div style={{ width: 40, height: 40, borderRadius: 99, background: `linear-gradient(135deg, ${th.a}, ${th.c})`, color: "#fff", fontWeight: 900, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>LP</div>
        <span style={{ color: "#fff", fontSize: 23, fontWeight: 800, fontFamily: FONT, letterSpacing: 1 }}>LEADPILOT AI AGENCY</span>
      </div>
      <div style={{ position: "absolute", right: 60, top: 50, color: "rgba(255,255,255,.8)", fontSize: 18, fontWeight: 700, fontFamily: FONT, background: "rgba(8,10,16,.6)", borderRadius: 99, padding: "7px 16px", border: "1.5px solid rgba(255,255,255,.18)" }}>AI voiceover · examples are illustrative</div>
    </>
  );
};

export const LongVideo: React.FC<LongProps> = (p) => {
  const { fps, durationInFrames } = useVideoConfig();
  const th = THEMES[Math.abs(p.theme) % THEMES.length];
  const voiceEnd = Math.ceil((p.voiceDuration + 0.6) * fps);
  return (
    <AbsoluteFill style={{ background: "#05070C" }}>
      {p.scenes.map((sc, i) => {
        const from = Math.round(sc.from * fps);
        const next = p.scenes[i + 1];
        const to = next ? Math.round(next.from * fps) : voiceEnd;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
            <SceneShell sc={sc} i={i} th={th} keywords={p.keywords} />
          </Sequence>
        );
      })}
      <Sequence from={0} durationInFrames={voiceEnd}>
        <Captions words={p.words} th={th} keywords={p.keywords} />
        <Chrome th={th} total={voiceEnd} />
      </Sequence>
      <Sequence from={voiceEnd}>
        <Outro th={th} whatsapp={null} website={p.website} cta={p.outroCta || "BOOK A FREE AUDIT"} />
      </Sequence>
      <Audio src={staticFile(p.voice)} />
      {p.bgm && <Audio src={staticFile(p.bgm)} loop volume={(f) => interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, 0.07, 0.07, 0], clamp)} />}
    </AbsoluteFill>
  );
};
