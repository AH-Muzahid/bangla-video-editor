import React from "react";
import { Composition } from "remotion";
import { BanglaReelComposition } from "./Composition";
import timelineData from "./timeline.json";
import { TimelineConfig } from "./types";

const timeline = timelineData as TimelineConfig;

export const RemotionRoot: React.FC = () => {
  const fps = timeline.meta.fps || 30;
  const durationInFrames = Math.max(1, Math.round(timeline.meta.durationInSeconds * fps));

  return (
    <Composition
      id="BanglaReel"
      component={BanglaReelComposition}
      durationInFrames={durationInFrames}
      fps={fps}
      width={timeline.meta.width || 1080}
      height={timeline.meta.height || 1920}
    />
  );
};
