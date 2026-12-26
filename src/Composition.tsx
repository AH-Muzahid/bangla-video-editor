import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { KineticSubtitles } from "./components/KineticSubtitles";
import { SceneRenderer } from "./components/StyleTemplates";
import { TimelineConfig } from "./types";
import timelineData from "./timeline.json";

const timeline = timelineData as TimelineConfig;

export const BanglaReelComposition: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {timeline.meta.speakerVideoSrc && (
        <OffthreadVideo
          src={
            timeline.meta.speakerVideoSrc.startsWith("http")
              ? timeline.meta.speakerVideoSrc
              : staticFile(timeline.meta.speakerVideoSrc)
          }
        />
      )}

      {timeline.scenes.map((scene) => {
        const from = Math.round(scene.start * fps);
        const durationInFrames = Math.max(1, Math.round((scene.end - scene.start) * fps));
        const sfxFile =
          scene.sfx && scene.sfx !== "none" ? `sfx/${scene.sfx}.wav` : null;

        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            <SceneRenderer scene={scene} />
            {sfxFile && <Audio src={staticFile(sfxFile)} volume={0.6} />}
          </Sequence>
        );
      })}

      <KineticSubtitles captions={timeline.captions} />
    </AbsoluteFill>
  );
};
