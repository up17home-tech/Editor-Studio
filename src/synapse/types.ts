// Synapse Explorer — episode schema + recurring cast ("series bible").
import { Action, Expr } from "./rig";
import { SetId, Tod } from "./sets";
import castJson from "./cast.json";

export type CastMember = {
  id: string; name: string; color: string; accent: string; head?: string; torso?: string;
  voice: string; pitch?: string; rate?: string; scale?: number;
};

export type Line = {
  who: string;                                // "narrator" or cast id
  text: string;
  acts?: Record<string, Action>;              // action changes at line start
  exprs?: Record<string, Expr>;
  moves?: Record<string, [number, number]>;   // walk/run to x,z
  hold?: Record<string, string>;              // hand prop
  look?: Record<string, number>;              // fixed facing (deg) for a character
  cam?: string;                               // wide | medium:id | close:id | two:a,b | ots:a>b | low:id | top | orbit:id | track:id
  sfx?: string;                               // key of SFX / FUN packs
  music?: Mood;                               // switch background track from this line on
  dur?: number;                               // filled by TTS step (seconds of audio)
  audio?: string;                             // filled by TTS step (file in episode folder)
};

export type Scene = {
  set: SetId; tod: Tod; caption?: string;     // e.g. "Later that night…"
  place: Record<string, [number, number, number?]>;  // x, z, facing deg
  music?: Mood;                                // background track for this scene
  lines: Line[];
};

export const MOODS = ["comedy", "comedy2", "sneaky", "calm", "warm", "happy", "mystery", "adventure", "night", "sad", "tense", "epic"] as const;
export type Mood = (typeof MOODS)[number];
export const MUSIC_CREDIT = "Music by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (creativecommons.org/licenses/by/4.0/)";

export type Episode = {
  id: string; number: number; title: string; folder: string; bgm?: string;
  cast: CastMember[]; scenes: Scene[];
};

export const NARRATOR = castJson.narrator;

export const SERIES_CAST: CastMember[] = castJson.cast;

/** Voices the story writer may give to one-off guest characters. */
export const GUEST_VOICES = ["en-US-BrianNeural", "en-US-EmmaNeural", "en-US-JennyNeural", "en-US-SteffanNeural", "en-GB-SoniaNeural", "en-GB-RyanNeural", "en-AU-WilliamNeural", "en-US-AriaNeural"];

export const GAP = 0.35;          // silence after each line (s)
export const INTRO = 3.2;         // title sting (s)
export const OUTRO = 12;          // end card (s)
export const SCENE_PAD = 0.8;     // establishing beat before first line of each scene (s)

export type Timed = { scenes: { start: number; end: number; lines: { start: number; end: number; line: Line }[] }[]; total: number };
export const timeline = (ep: Episode): Timed => {
  let t = INTRO;
  const scenes = ep.scenes.map((sc) => {
    const start = t; t += SCENE_PAD;
    const lines = sc.lines.map((line) => { const d = line.dur ?? Math.max(1.6, line.text.split(/\s+/).length / 2.6); const s = t; t += d + GAP; return { start: s, end: s + d, line }; });
    t += 0.5;
    return { start, end: t, lines };
  });
  return { scenes, total: t + OUTRO };
};
