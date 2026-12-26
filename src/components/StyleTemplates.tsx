import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneItem, ThemeVariant } from "../types";
import { SceneTransition } from "./Transitions";

const THEME_PALETTES: Record<
  ThemeVariant,
  { bg: string; cardBg: string; text: string; accent: string; border: string; glow: string }
> = {
  "royal-blue": {
    bg: "linear-gradient(160deg, #072763 0%, #124ec2 52%, #081e4f 100%)",
    cardBg: "rgba(255, 255, 255, 0.14)",
    text: "#ffffff",
    accent: "#60a5fa",
    border: "rgba(255, 255, 255, 0.3)",
    glow: "rgba(96, 165, 250, 0.28)",
  },
  "dark-glass": {
    bg: "linear-gradient(160deg, #050507 0%, #111827 55%, #090d16 100%)",
    cardBg: "rgba(255, 255, 255, 0.07)",
    text: "#f8fafc",
    accent: "#38bdf8",
    border: "rgba(255, 255, 255, 0.18)",
    glow: "rgba(56, 189, 248, 0.22)",
  },
  "cream-paper": {
    bg: "linear-gradient(160deg, #fdfbf7 0%, #efe6d5 100%)",
    cardBg: "rgba(255, 255, 255, 0.88)",
    text: "#1c1917",
    accent: "#d97706",
    border: "rgba(28, 25, 23, 0.16)",
    glow: "rgba(217, 119, 6, 0.15)",
  },
  "minimal-black": {
    bg: "radial-gradient(circle at 50% 35%, #18181b 0%, #000000 75%)",
    cardBg: "rgba(24, 24, 27, 0.88)",
    text: "#ffffff",
    accent: "#facc15",
    border: "rgba(255, 255, 255, 0.18)",
    glow: "rgba(250, 204, 21, 0.18)",
  },
  emerald: {
    bg: "linear-gradient(160deg, #033528 0%, #047857 52%, #02221a 100%)",
    cardBg: "rgba(255, 255, 255, 0.12)",
    text: "#ecfdf5",
    accent: "#34d399",
    border: "rgba(255, 255, 255, 0.25)",
    glow: "rgba(52, 211, 153, 0.24)",
  },
};

const FONT_SANS = "'Noto Sans Bengali', 'Hind Siliguri', sans-serif";
const FONT_SERIF = "'Noto Serif Bengali', serif";

/** Renders *highlighted* segments in accent color */
const RichBanglaText: React.FC<{ text?: string; accent: string }> = ({
  text = "",
  accent,
}) => {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("*") && part.endsWith("*")) {
          return (
            <span
              key={i}
              style={{
                color: accent,
                textDecoration: "underline",
                textDecorationColor: accent,
                textUnderlineOffset: 10,
                textDecorationThickness: 4,
              }}
            >
              {part.slice(1, -1)}
            </span>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
};

const SubtleBackdrop: React.FC<{ bg: string; glow: string }> = ({ bg, glow }) => (
  <>
    <AbsoluteFill style={{ background: bg }} />
    <AbsoluteFill
      style={{
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px)",
        backgroundSize: "38px 38px",
        opacity: 0.55,
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 40%, ${glow} 0%, transparent 60%)`,
      }}
    />
  </>
);

const DefaultIcon: React.FC<{ name: string; color?: string }> = ({
  name,
  color = "#ffffff",
}) => {
  const lower = name.toLowerCase();
  if (lower.includes("flash") || lower.includes("light")) {
    return (
      <svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes("phone") || lower.includes("camera") || lower.includes("mobile")) {
    return (
      <svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9">
        <rect x="6" y="2" width="12" height="20" rx="2.5" />
        <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes("spark") || lower.includes("ai") || lower.includes("star")) {
    return (
      <svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9">
        <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
      </svg>
    );
  }
  return (
    <svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const SceneRenderer: React.FC<{ scene: SceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = THEME_PALETTES[scene.theme ?? "dark-glass"];

  const s1 = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const s2 = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 14, stiffness: 130 } });
  const s3 = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 120 } });

  const gentleDrift = interpolate(frame, [0, 90], [1, 1.035], { extrapolateRight: "clamp" });
  const floatY = Math.sin(frame / 14) * 6;

  const isOverlay = scene.displayMode === "overlay-top" || scene.displayMode === "overlay-center";

  // 1. ref_01_hook
  if (scene.refId === "ref_01_hook") {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 72, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
        <div style={{ position: "relative", transform: `scale(${gentleDrift})`, textAlign: "center" }}>
          {scene.badge && (
            <div
              style={{
                display: "inline-block",
                padding: "12px 30px",
                borderRadius: 999,
                background: palette.accent,
                color: "#09090b",
                fontSize: 30,
                fontWeight: 800,
                marginBottom: 34,
                transform: `translateY(${interpolate(s1, [0, 1], [30, 0])}px)`,
                opacity: s1,
                boxShadow: "0 10px 28px rgba(0,0,0,0.35)",
              }}
            >
              {scene.badge}
            </div>
          )}
          <div
            style={{
              fontSize: 84,
              fontWeight: 800,
              color: palette.text,
              lineHeight: 1.25,
              transform: `translateY(${interpolate(s2, [0, 1], [50, 0])}px)`,
              opacity: s2,
              textShadow: "0 12px 36px rgba(0,0,0,0.45)",
            }}
          >
            <RichBanglaText text={scene.title} accent={palette.accent} />
          </div>
          {scene.subtitle && (
            <div
              style={{
                marginTop: 28,
                fontSize: 40,
                color: palette.text,
                opacity: s3 * 0.88,
                transform: `translateY(${interpolate(s3, [0, 1], [24, 0])}px)`,
                lineHeight: 1.4,
              }}
            >
              <RichBanglaText text={scene.subtitle} accent={palette.accent} />
            </div>
          )}
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 2. ref_02_blue_card (Icon feature card with staggered icon pop + floating motion)
  if (scene.refId === "ref_02_blue_card") {
    const iconList = scene.icons && scene.icons.length > 0 ? scene.icons : ["flashlight", "smartphone"];
    const p = scene.theme ? palette : THEME_PALETTES["royal-blue"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 64, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div
          style={{
            position: "relative",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 44,
          }}
        >
          <div style={{ display: "flex", gap: 38, justifyContent: "center" }}>
            {iconList.map((icon, idx) => {
              const iconSpring = spring({
                frame: Math.max(0, frame - idx * 5),
                fps,
                config: { damping: 12, stiffness: 150 },
              });
              const resolvedSrc =
                icon.startsWith("icons/") || icon.startsWith("broll/")
                  ? staticFile(icon)
                  : icon;
              return (
                <div
                  key={idx}
                  style={{
                    width: 220,
                    height: 220,
                    borderRadius: 40,
                    background: "rgba(255,255,255,0.16)",
                    border: "2px solid rgba(255,255,255,0.38)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    transform: `scale(${iconSpring}) translateY(${floatY * (idx % 2 === 0 ? 1 : -1)}px)`,
                    opacity: iconSpring,
                    boxShadow: "0 24px 54px rgba(0,0,0,0.32)",
                  }}
                >
                  {icon.endsWith(".svg") || icon.endsWith(".png") ? (
                    <Img src={resolvedSrc} style={{ width: 112, height: 112, objectFit: "contain" }} />
                  ) : (
                    <DefaultIcon name={icon} color="#ffffff" />
                  )}
                </div>
              );
            })}
          </div>

          <div
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "2.5px dashed rgba(255,255,255,0.48)",
              borderRadius: 30,
              padding: "38px 48px",
              textAlign: "center",
              width: "92%",
              transform: `translateY(${interpolate(s2, [0, 1], [40, 0])}px)`,
              opacity: s2,
              boxShadow: "0 20px 44px rgba(0,0,0,0.22)",
            }}
          >
            <div style={{ fontSize: 54, fontWeight: 800, color: "#ffffff", lineHeight: 1.35 }}>
              <RichBanglaText text={scene.title} accent="#facc15" />
            </div>
            {scene.subtitle && (
              <div style={{ marginTop: 14, fontSize: 34, color: "rgba(255,255,255,0.9)", opacity: s3 }}>
                {scene.subtitle}
              </div>
            )}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 3. ref_03_photo_stack
  if (scene.refId === "ref_03_photo_stack") {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 64, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
        <div
          style={{
            position: "relative",
            width: 720,
            height: 720,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            transform: `translateY(${interpolate(s1, [0, 1], [50, 0])}px)`,
            opacity: s1,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 620,
              height: 620,
              borderRadius: 36,
              background: palette.cardBg,
              border: `2px solid ${palette.border}`,
              transform: `rotate(${interpolate(s2, [0, 1], [0, -6])}deg) translate(-24px, 16px)`,
            }}
          />
          <div
            style={{
              position: "relative",
              width: 640,
              height: 640,
              borderRadius: 36,
              background: palette.cardBg,
              border: `2px solid ${palette.border}`,
              padding: 44,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
              boxShadow: "0 28px 60px rgba(0,0,0,0.45)",
            }}
          >
            {scene.mediaSrc && (
              <Img
                src={scene.mediaSrc.startsWith("http") ? scene.mediaSrc : staticFile(scene.mediaSrc)}
                style={{ width: "100%", height: 340, objectFit: "cover", borderRadius: 20, marginBottom: 28 }}
              />
            )}
            <div style={{ fontSize: 52, fontWeight: 700, color: palette.text, lineHeight: 1.35 }}>
              <RichBanglaText text={scene.title} accent={palette.accent} />
            </div>
            {scene.subtitle && (
              <div style={{ marginTop: 14, fontSize: 32, color: palette.accent }}>{scene.subtitle}</div>
            )}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 4. ref_04_emphasis_quote
  if (scene.refId === "ref_04_emphasis_quote") {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 72, fontFamily: FONT_SERIF }}>
        {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
        <div style={{ position: "relative", transform: `scale(${interpolate(s1, [0, 1], [0.85, 1]) * gentleDrift})`, opacity: s1, textAlign: "center" }}>
          {scene.subtitle && (
            <div style={{ fontSize: 40, color: palette.accent, marginBottom: 20, fontFamily: FONT_SANS }}>
              {scene.subtitle}
            </div>
          )}
          <div style={{ fontSize: 108, fontWeight: 700, color: palette.text, lineHeight: 1.2, textShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
            <RichBanglaText text={scene.title} accent={palette.accent} />
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 5. ref_05_split_broll
  if (scene.refId === "ref_05_split_broll") {
    return (
      <AbsoluteFill style={{ fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
        <div
          style={{
            position: "relative",
            height: "52%",
            width: "100%",
            overflow: "hidden",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "#0f172a",
            borderBottom: `4px solid ${palette.accent}`,
          }}
        >
          {scene.mediaSrc ? (
            <Img
              src={scene.mediaSrc.startsWith("http") ? scene.mediaSrc : staticFile(scene.mediaSrc)}
              style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${gentleDrift})` }}
            />
          ) : (
            <div style={{ fontSize: 44, color: palette.accent, fontWeight: 700 }}>
              {scene.badge ?? "B-ROLL"}
            </div>
          )}
        </div>
        <div
          style={{
            position: "relative",
            height: "48%",
            padding: 64,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            transform: `translateY(${interpolate(s2, [0, 1], [40, 0])}px)`,
            opacity: s2,
          }}
        >
          <div style={{ fontSize: 58, fontWeight: 700, color: palette.text, lineHeight: 1.35 }}>
            <RichBanglaText text={scene.title} accent={palette.accent} />
          </div>
          {scene.subtitle && (
            <div style={{ marginTop: 18, fontSize: 34, color: palette.accent }}>{scene.subtitle}</div>
          )}
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 6. ref_06_stat_highlight
  if (scene.refId === "ref_06_stat_highlight") {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 72, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
        <div style={{ position: "relative", textAlign: "center" }}>
          <div
            style={{
              fontSize: 164,
              fontWeight: 900,
              color: palette.accent,
              lineHeight: 1,
              transform: `scale(${interpolate(s1, [0, 1], [0.7, 1])})`,
              opacity: s1,
              textShadow: `0 16px 48px ${palette.glow}`,
            }}
          >
            {scene.statValue ?? "100%"}
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 54,
              fontWeight: 700,
              color: palette.text,
              transform: `translateY(${interpolate(s2, [0, 1], [30, 0])}px)`,
              opacity: s2,
            }}
          >
            <RichBanglaText text={scene.statLabel ?? scene.title} accent={palette.accent} />
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 7. ref_07_dark_glass_card
  if (scene.refId === "ref_07_dark_glass_card") {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 64, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
        <div
          style={{
            position: "relative",
            transform: `translateY(${interpolate(s1, [0, 1], [40, 0])}px)`,
            opacity: s1,
            width: "92%",
            padding: "56px 48px",
            borderRadius: 36,
            background: palette.cardBg,
            border: `2px solid ${palette.border}`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
            textAlign: "center",
          }}
        >
          {scene.badge && (
            <div style={{ fontSize: 28, color: palette.accent, fontWeight: 700, marginBottom: 16 }}>
              {scene.badge}
            </div>
          )}
          <div style={{ fontSize: 56, fontWeight: 700, color: palette.text, lineHeight: 1.35 }}>
            <RichBanglaText text={scene.title} accent={palette.accent} />
          </div>
          {scene.subtitle && (
            <div style={{ marginTop: 20, fontSize: 34, color: palette.text, opacity: 0.82 }}>
              {scene.subtitle}
            </div>
          )}
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 8. ref_08_comparison
  if (scene.refId === "ref_08_comparison") {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
        <div style={{ position: "relative", fontSize: 52, fontWeight: 800, color: palette.text, marginBottom: 40, opacity: s1 }}>
          <RichBanglaText text={scene.title} accent={palette.accent} />
        </div>
        <div style={{ position: "relative", display: "flex", gap: 28, width: "100%", height: 640 }}>
          <div
            style={{
              flex: 1,
              borderRadius: 28,
              background: "rgba(239,68,68,0.16)",
              border: "2px solid rgba(239,68,68,0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: 28,
              fontSize: 42,
              fontWeight: 700,
              color: "#fecaca",
              textAlign: "center",
              transform: `translateX(${interpolate(s2, [0, 1], [-40, 0])}px)`,
              opacity: s2,
            }}
          >
            {scene.leftLabel ?? "আগে"}
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: 28,
              background: "rgba(34,197,94,0.16)",
              border: "2px solid rgba(34,197,94,0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: 28,
              fontSize: 42,
              fontWeight: 700,
              color: "#bbf7d0",
              textAlign: "center",
              transform: `translateX(${interpolate(s3, [0, 1], [40, 0])}px)`,
              opacity: s3,
            }}
          >
            {scene.rightLabel ?? "পরে"}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 9 & 10. ref_09_speaker_only / ref_10_cta
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 72, fontFamily: FONT_SANS }}>
      {!isOverlay && <SubtleBackdrop bg={palette.bg} glow={palette.glow} />}
      <div style={{ position: "relative", transform: `translateY(${interpolate(s1, [0, 1], [40, 0])}px)`, opacity: s1, textAlign: "center" }}>
        <div style={{ fontSize: 64, fontWeight: 800, color: palette.text, lineHeight: 1.3 }}>
          <RichBanglaText text={scene.title} accent={palette.accent} />
        </div>
        {scene.subtitle && (
          <div
            style={{
              marginTop: 30,
              display: "inline-block",
              padding: "18px 42px",
              borderRadius: 999,
              background: palette.accent,
              color: "#09090b",
              fontSize: 38,
              fontWeight: 800,
              transform: `scale(${s2})`,
              boxShadow: "0 14px 36px rgba(0,0,0,0.35)",
            }}
          >
            {scene.subtitle}
          </div>
        )}
      </div>
      <SceneTransition type={scene.transition} />
    </AbsoluteFill>
  );
};
