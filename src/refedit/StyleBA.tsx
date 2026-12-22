import React from "react";
import { BAWrap, BeforeClip, baFrames } from "./BAWrap";
import { DKGStyle, DKG_STYLE_FRAMES } from "../dkgstyle/DKGStyle";
import { GymStyle, GYM_STYLE_FRAMES } from "../gymstyle/GymStyle";
import { DentStyle, DENT_STYLE_FRAMES } from "../dentstyle/DentStyle";

const DKG_B: BeforeClip[] = [{ src: "dkgstyle/src.mp4", from: 0, dur: 4 }];
const GYM_B: BeforeClip[] = [
  { src: "gymstyle/a.mp4", from: 0, dur: 2.2 },
  { src: "gymstyle/b.mp4", from: 3.5, dur: 2.2 },
];
const DENT_B: BeforeClip[] = [{ src: "dentstyle/src.mp4", from: 0.3, dur: 3.5 }];

export const DKG_BA_FRAMES = baFrames(DKG_B, DKG_STYLE_FRAMES);
export const GYM_BA_FRAMES = baFrames(GYM_B, GYM_STYLE_FRAMES);
export const DENT_BA_FRAMES = baFrames(DENT_B, DENT_STYLE_FRAMES);

export const DKGStyleBA: React.FC = () => (
  <BAWrap niche="Real Estate" hook="Plain talking video → agent-style reel" clips={DKG_B} innerFrames={DKG_STYLE_FRAMES}>
    <DKGStyle />
  </BAWrap>
);
export const GymStyleBA: React.FC<{ hasFg?: boolean }> = ({ hasFg = true }) => (
  <BAWrap niche="Gym / Fitness" hook="2 phone clips → gym ad" clips={GYM_B} innerFrames={GYM_STYLE_FRAMES}>
    <GymStyle hasFg={hasFg} />
  </BAWrap>
);
export const DentStyleBA: React.FC = () => (
  <BAWrap niche="Dental Clinic" hook="Clinic clip → cinematic promo" clips={DENT_B} innerFrames={DENT_STYLE_FRAMES}>
    <DentStyle />
  </BAWrap>
);

import { SkinStyle, SKIN_STYLE_FRAMES } from "../skinstyle/SkinStyle";
const SKIN_B: BeforeClip[] = [{ src: "skinstyle/src.mp4", from: 0, dur: 3.5 }];
export const SKIN_BA_FRAMES = baFrames(SKIN_B, SKIN_STYLE_FRAMES);
export const SkinStyleBA: React.FC = () => (
  <BAWrap niche="Skincare / Beauty" hook="UGC clip → product hero reel" clips={SKIN_B} innerFrames={SKIN_STYLE_FRAMES}>
    <SkinStyle />
  </BAWrap>
);

import { ModelStyle, MODEL_STYLE_FRAMES } from "../modelstyle/ModelStyle";
const MODEL_B: BeforeClip[] = [{ src: "modelstyle/src.mp4", from: 0.3, dur: 3.5 }];
export const MODEL_BA_FRAMES = baFrames(MODEL_B, MODEL_STYLE_FRAMES);
export const ModelStyleBA: React.FC = () => (
  <BAWrap niche="Model Shoot" hook="Single shoot clip → fashion edit" clips={MODEL_B} innerFrames={MODEL_STYLE_FRAMES}>
    <ModelStyle />
  </BAWrap>
);

import { SongStyle, SONG_STYLE_FRAMES } from "../songstyle/SongStyle";
const SONG_B: BeforeClip[] = [{ src: "songstyle/src.mp4", from: 4, dur: 3.5, contain: true }];
export const SONG_BA_FRAMES = baFrames(SONG_B, SONG_STYLE_FRAMES);
export const SongStyleBA: React.FC = () => (
  <BAWrap niche="Song / Personal reel" hook="16:9 song clip → music-video reel" clips={SONG_B} innerFrames={SONG_STYLE_FRAMES}>
    <SongStyle />
  </BAWrap>
);

import { GroomStyle, GROOM_STYLE_FRAMES } from "../groomstyle/GroomStyle";
const GROOM_B: BeforeClip[] = [{ src: "groomstyle/src.mp4", from: 9.5, dur: 3.5 }];
export const GROOM_BA_FRAMES = baFrames(GROOM_B, GROOM_STYLE_FRAMES);
export const GroomStyleBA: React.FC = () => (
  <BAWrap niche="Wedding / Groom film" hook="Raw sideways footage → graded wedding film" clips={GROOM_B} innerFrames={GROOM_STYLE_FRAMES}>
    <GroomStyle />
  </BAWrap>
);
