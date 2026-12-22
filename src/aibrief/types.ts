// AI Brief — daily motion-graphics AI news + automation idea video for the Synapse Explorer channel.
// Same voice/render pipeline as the Synapse story episodes (scenes[].lines[] voiced by scripts/synapse-tts.sh).

export type BLine = { who: string; text: string; dur?: number; audio?: string; sfx?: string };

export type Card = { title: string; items: string[] };

export type BScene = {
  kind: "intro" | "headline" | "bullets" | "stat" | "flow" | "compare" | "tool" | "quote" | "chapter" | "cta" | "demo" | "split";
  demo?: "call" | "approve" | "hide" | "file" | "chat"; // Short only: drawn UI demo, phases follow items
  chapter?: string;          // label shown top-right + YouTube chapter
  kicker?: string;           // small label above the heading
  heading?: string;          // main text (headline / heading / tool name / quote text)
  sub?: string;              // secondary text (source, tagline, quote author, stat label)
  value?: string;            // stat value, e.g. "3x" or "70%"
  items?: string[];          // bullets / flow steps / features / points
  left?: Card; right?: Card; // compare
  lines: BLine[];
};

export type Brief = {
  id: string; number: number; title: string; folder: string; date?: string; format?: "aibrief";
  cast: { id: string; name: string; voice: string; rate?: string; pitch?: string }[];
  scenes: BScene[];
  meta?: { thumb?: import("./Thumb").ThumbSpec; description?: string; tags?: string[] };
  cover?: import("./Thumb").ThumbSpec; // Short only: cover shown for the first half second (YouTube takes Short covers from the video)
  short?: { title?: string; scenes: BScene[] }; // 9:16 Short cut of the same topic (posted 1 h after the long)
};

export const FPS = 30;
export const PRE = 0.6;     // silence before first line
export const GAP = 0.28;    // after each line
export const PAD = 0.55;    // before first line of each scene
export const TAIL = 0.45;   // after last line of each scene
export const OUTRO = 9;     // end card

export type BTimed = { scenes: { start: number; end: number; lines: { start: number; end: number; line: BLine }[] }[]; total: number };

export const SHORT_OUTRO = 2.5; // Short end beat
export const briefTimeline = (b: Brief, outro = OUTRO): BTimed => {
  let t = PRE;
  const scenes = b.scenes.map((sc, i) => {
    const start = i === 0 ? 0 : t;
    t += i === 0 ? 0 : PAD;
    const lines = sc.lines.map((line) => {
      const d = line.dur ?? Math.max(1.5, line.text.split(/\s+/).length / 2.5);
      const s = t; t += d + GAP; return { start: s, end: s + d, line };
    });
    t += TAIL;
    return { start, end: t, lines };
  });
  return { scenes, total: t + outro };
};

export const MUSIC = "techchill"; // public/synapse/bgm/techchill.mp3 (Kevin MacLeod "Chill Wave", CC BY): soft lo-fi tech bed
export const MUSIC_CREDIT = "Music: \"Chill Wave\" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (creativecommons.org/licenses/by/4.0/)";
