import { Episode, SERIES_CAST } from "./types";
// Short hand-written test episode (no audio): checks rig, sets, cameras, subtitles.
export const SAMPLE_EP: Episode = {
  id: "sample", number: 0, title: "The Lost Robot", folder: "synapse/sample",
  cast: SERIES_CAST,
  scenes: [
    { set: "park", tod: "day", music: "calm", place: { max: [-2.2, 0.6, 30], lily: [1.8, 0.8, -30] },
      lines: [
        { who: "narrator", text: "It was a quiet Sunday in Synapse City, until Max found something strange.", cam: "wide" },
        { who: "max", text: "Lily! Come here, you have to see this!", acts: { max: "wave" }, exprs: { max: "surprised" } },
        { who: "lily", text: "What is it this time, Max?", moves: { lily: [0, 0.9] }, cam: "track:lily" },
        { who: "max", text: "A tiny robot. And I think it is crying.", acts: { max: "point" }, cam: "two:max,lily" },
        { who: "lily", text: "Robots can't cry... can they?", acts: { lily: "think" }, cam: "close:lily" },
      ] },
    { set: "home", tod: "night", music: "mystery", caption: "Later that night…", place: { max: [-1.2, 0.8, 20], gus: [1.4, 0.5, -20], mia: [0.2, 2.0, 0] },
      lines: [
        { who: "gus", text: "Okay. I fixed its battery. It should wake up any second now.", acts: { gus: "type" }, cam: "medium:gus" },
        { who: "mia", text: "Yay! Can we keep it? Please, please, please!", acts: { mia: "cheer" }, cam: "low:mia" },
        { who: "max", text: "Let's ask it first, Mia.", acts: { max: "laugh" }, cam: "ots:mia>max" },
      ] },
  ],
};
