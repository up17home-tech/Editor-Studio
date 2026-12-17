import React from "react";
import { Composition } from "remotion";
import { DVSEdit, DVSProps } from "./dvs/DVSEdit";
import { DVSBA, BAProps, baMetadata, editMetadata } from "./dvs/DVSBA";
const E: DVSProps = { words: [], shots: [], ovs: [], accent: "#ffd23f", label: "", total: 1 };
const B: BAProps = { raw: "", hook: "", segs: [{ from: 0, dur: 1, mode: "raw" }], audience: "", cta: "", label: "" };
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DVSEdit" component={DVSEdit} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={E} calculateMetadata={editMetadata} />
    <Composition id="DVSBA" component={DVSBA} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={B} calculateMetadata={baMetadata} />
  </>
);
