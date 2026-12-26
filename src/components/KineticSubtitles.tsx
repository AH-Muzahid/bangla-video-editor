import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { WordTimestamp } from "../types";

export const KineticSubtitles: React.FC<{ captions: WordTimestamp[] }> = ({
  captions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Group words into 3-word phrases for clean mobile readability
  const CHUNK_SIZE = 3;
  const chunks: WordTimestamp[][] = [];
  for (let i = 0; i < captions.length; i += CHUNK_SIZE) {
    chunks.push(captions.slice(i, i + CHUNK_SIZE));
  }

  const activeChunk = chunks.find(
    (chunk) =>
      chunk.length > 0 &&
      currentTime >= chunk[0].start &&
      currentTime <= chunk[chunk.length - 1].end + 0.15
  );

  if (!activeChunk) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 190,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 14,
          padding: "18px 34px",
          borderRadius: 24,
          background: "rgba(0, 0, 0, 0.72)",
          border: "1.5px solid rgba(255, 255, 255, 0.18)",
          maxWidth: "88%",
          fontFamily: "'Noto Sans Bengali', sans-serif",
        }}
      >
        {activeChunk.map((item, idx) => {
          const isSpoken = currentTime >= item.start && currentTime <= item.end;
          return (
            <span
              key={idx}
              style={{
                fontSize: 46,
                fontWeight: 800,
                color: isSpoken ? "#facc15" : "#ffffff",
                transform: isSpoken ? "scale(1.08)" : "scale(1)",
                transition: "transform 0.08s ease",
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
