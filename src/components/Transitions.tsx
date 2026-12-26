import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { TransitionType } from "../types";

export const SceneTransition: React.FC<{ type?: TransitionType }> = ({
  type = "none",
}) => {
  const frame = useCurrentFrame();

  if (type === "flash") {
    const opacity = interpolate(frame, [0, 3, 10], [0.85, 0.4, 0], {
      extrapolateRight: "clamp",
    });
    if (opacity <= 0.01) return null;
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#ffffff",
          opacity,
          pointerEvents: "none",
        }}
      />
    );
  }

  return null;
};
