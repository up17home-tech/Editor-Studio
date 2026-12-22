import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Background } from "./Background";
import { Caption } from "./Caption";
import { ChapterCard } from "./ChapterCard";
import { BottomChrome, TopChrome } from "./Chrome";
import { CHAPTERS } from "./data";
import { HeroCard } from "./HeroCard";
import { OutroCard } from "./OutroCard";
import { RobotTrack } from "./Robot";
import { BEAT_FRAMES, C, FONT, INTRO_FRAMES, OUTRO_FRAMES } from "./theme";

const accentAt = (frame: number) => {
  if (frame < INTRO_FRAMES) {
    return C.teal;
  }
  if (frame >= INTRO_FRAMES + CHAPTERS.length * BEAT_FRAMES) {
    return C.green;
  }
  const index = Math.floor((frame - INTRO_FRAMES) / BEAT_FRAMES);
  return CHAPTERS[index]?.accent ?? C.green;
};

export const AutomationReel: React.FC = () => {
  const frame = useCurrentFrame();
  const accent = accentAt(frame);
  const outroStart = INTRO_FRAMES + CHAPTERS.length * BEAT_FRAMES;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        fontFamily: FONT,
        overflow: "hidden",
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <Background accent={accent} />
      <TopChrome />

      <Sequence from={0} durationInFrames={INTRO_FRAMES} name="Intro">
        <HeroCard />
        <Caption lines={["aapke business", "ke liye hum ye", "sab banate hain"]} instant />
      </Sequence>

      {CHAPTERS.map((chapter, index) => (
        <Sequence
          key={chapter.no}
          from={INTRO_FRAMES + index * BEAT_FRAMES}
          durationInFrames={BEAT_FRAMES}
          name={`${chapter.no} ${chapter.title}`}
        >
          <ChapterCard chapter={chapter} index={index} />
          <Caption lines={chapter.caption} />
        </Sequence>
      ))}

      <Sequence from={outroStart} durationInFrames={OUTRO_FRAMES} name="Outro">
        <OutroCard />
        <Caption lines={["dm karo —", "hum bana denge"]} />
      </Sequence>

      <RobotTrack accent={accent} />
      <BottomChrome accent={accent} />
    </AbsoluteFill>
  );
};
