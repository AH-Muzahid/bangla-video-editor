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
  "warm-gold": {
    bg: "linear-gradient(160deg, #fffdf7 0%, #fbf3dc 55%, #f6e7c1 100%)",
    cardBg: "#111214",
    text: "#18181b",
    accent: "#eab308",
    border: "rgba(234, 179, 8, 0.35)",
    glow: "rgba(250, 204, 21, 0.28)",
  },
  "mint-green": {
    bg: "linear-gradient(160deg, #f0fdf4 0%, #dcfce7 60%, #bbf7d0 100%)",
    cardBg: "#ffffff",
    text: "#14532d",
    accent: "#16a34a",
    border: "rgba(22, 163, 74, 0.28)",
    glow: "rgba(34, 197, 94, 0.22)",
  },
  "cosmic-purple": {
    bg: "radial-gradient(circle at 50% 45%, #2e1065 0%, #090514 65%, #000000 100%)",
    cardBg: "rgba(139, 92, 246, 0.14)",
    text: "#ffffff",
    accent: "#a855f7",
    border: "rgba(168, 85, 247, 0.4)",
    glow: "rgba(168, 85, 247, 0.32)",
  },
  "soft-rose": {
    bg: "linear-gradient(160deg, #fff1f2 0%, #ffe4e6 100%)",
    cardBg: "#ffffff",
    text: "#4c0519",
    accent: "#e11d48",
    border: "rgba(225, 29, 72, 0.22)",
    glow: "rgba(244, 63, 94, 0.18)",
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

  // 11. ref_11_avatar_icons: Warm cream card with circular avatar + glossy dark-gold icon squares
  if (scene.refId === "ref_11_avatar_icons") {
    const p = THEME_PALETTES[scene.theme ?? "warm-gold"];
    const cards = scene.iconCards ?? [
      { icon: "heart", label: "স্ট্যামিনা" },
      { icon: "flashlight", label: "এনার্জি" },
    ];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div
          style={{
            position: "relative",
            width: "94%",
            borderRadius: 40,
            background: "rgba(255,255,255,0.78)",
            border: "2px solid rgba(234,179,8,0.28)",
            padding: "48px 40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 32,
            boxShadow: "0 28px 64px rgba(0,0,0,0.12)",
            transform: `translateY(${interpolate(s1, [0, 1], [40, 0])}px)`,
            opacity: s1,
          }}
        >
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: 999,
              overflow: "hidden",
              border: "5px solid #eab308",
              background: "#18181b",
              flexShrink: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {scene.avatarSrc ? (
              <Img src={scene.avatarSrc.startsWith("http") ? scene.avatarSrc : staticFile(scene.avatarSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <DefaultIcon name="spark" color="#eab308" />
            )}
          </div>
          <div style={{ display: "flex", gap: 22, flex: 1, justifyContent: "center" }}>
            {cards.map((c, idx) => {
              const cardSpring = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 12, stiffness: 150 } });
              return (
                <div
                  key={idx}
                  style={{
                    width: 190,
                    height: 210,
                    borderRadius: 28,
                    background: "linear-gradient(160deg, #1f1f23 0%, #09090b 100%)",
                    border: "2px solid rgba(250,204,21,0.45)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 14,
                    transform: `scale(${cardSpring}) translateY(${floatY * (idx % 2 === 0 ? 1 : -1)}px)`,
                    boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
                  }}
                >
                  <DefaultIcon name={c.icon} color="#facc15" />
                  <div style={{ fontSize: 30, fontWeight: 700, color: "#fef08a" }}>{c.label}</div>
                </div>
              );
            })}
          </div>
        </div>
        {scene.title && (
          <div style={{ position: "relative", marginTop: 36, fontSize: 48, fontWeight: 800, color: p.text, textAlign: "center", opacity: s2 }}>
            <RichBanglaText text={scene.title} accent="#b45309" />
          </div>
        )}
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 12. ref_12_badge_icon_grid: Dark glossy icon cards with red X or green/gold Check badges (like chips/chocolate/biscuit)
  if (scene.refId === "ref_12_badge_icon_grid") {
    const p = THEME_PALETTES[scene.theme ?? "warm-gold"];
    const cards = scene.iconCards ?? [
      { icon: "box", label: "চিপস", status: "cross" },
      { icon: "box", label: "চকলেট", status: "cross" },
      { icon: "box", label: "বিস্কিট", status: "cross" },
    ];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div style={{ position: "relative", display: "flex", gap: 28, justifyContent: "center", flexWrap: "wrap" }}>
          {cards.map((c, idx) => {
            const cSpring = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 12, stiffness: 150 } });
            const isCheck = c.status === "check";
            const isCross = c.status === "cross";
            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  width: 260,
                  height: 290,
                  borderRadius: 34,
                  background: "linear-gradient(160deg, #1c1c21 0%, #09090b 100%)",
                  border: "2px solid rgba(250,204,21,0.45)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 18,
                  transform: `scale(${cSpring}) translateY(${floatY * (idx % 2 === 0 ? 1 : -1)}px)`,
                  boxShadow: "0 24px 54px rgba(0,0,0,0.3)",
                }}
              >
                {(isCross || isCheck) && (
                  <div
                    style={{
                      position: "absolute",
                      top: -14,
                      right: -14,
                      width: 56,
                      height: 56,
                      borderRadius: 999,
                      background: isCheck ? "#facc15" : "#ef4444",
                      color: isCheck ? "#09090b" : "#ffffff",
                      fontSize: 30,
                      fontWeight: 900,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      border: "4px solid #fffdf7",
                      boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
                    }}
                  >
                    {isCheck ? "✓" : "✕"}
                  </div>
                )}
                <DefaultIcon name={c.icon} color="#facc15" />
                <div style={{ fontSize: 36, fontWeight: 700, color: "#fef08a" }}>{c.label}</div>
              </div>
            );
          })}
        </div>
        {scene.title && (
          <div style={{ position: "relative", marginTop: 42, fontSize: 48, fontWeight: 800, color: p.text, textAlign: "center", opacity: s2 }}>
            <RichBanglaText text={scene.title} accent="#b45309" />
          </div>
        )}
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 13. ref_13_laptop_mockup: Dark card + laptop preview frame
  if (scene.refId === "ref_13_laptop_mockup") {
    const p = THEME_PALETTES[scene.theme ?? "warm-gold"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div
          style={{
            position: "relative",
            width: "94%",
            borderRadius: 36,
            background: "#111214",
            padding: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 28,
            boxShadow: "0 28px 64px rgba(0,0,0,0.35)",
            transform: `translateY(${interpolate(s1, [0, 1], [40, 0])}px)`,
            opacity: s1,
          }}
        >
          <div style={{ flex: 1, color: "#ffffff", fontSize: 44, fontWeight: 800, lineHeight: 1.35 }}>
            <RichBanglaText text={scene.title} accent="#facc15" />
          </div>
          <div
            style={{
              width: 380,
              height: 240,
              borderRadius: 18,
              border: "8px solid #3f3f46",
              background: "#09090b",
              overflow: "hidden",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {scene.mediaSrc ? (
              <Img src={scene.mediaSrc.startsWith("http") ? scene.mediaSrc : staticFile(scene.mediaSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ color: "#facc15", fontSize: 28, fontWeight: 700 }}>PREVIEW</div>
            )}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 14. ref_14_timeline_bullets: Vertical dotted timeline bullets on left + speaker frame on right
  if (scene.refId === "ref_14_timeline_bullets") {
    const p = THEME_PALETTES[scene.theme ?? "warm-gold"];
    const items = scene.bullets ?? ["অ্যাপ কিংবা", "ওয়েবসাইট থেকে"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div
          style={{
            position: "relative",
            width: "94%",
            borderRadius: 36,
            background: "rgba(255,255,255,0.82)",
            border: "2px solid rgba(234,179,8,0.28)",
            padding: 40,
            display: "flex",
            alignItems: "center",
            gap: 28,
            boxShadow: "0 24px 56px rgba(0,0,0,0.12)",
          }}
        >
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22, borderLeft: "3px dashed #eab308", paddingLeft: 24 }}>
            {items.map((item, idx) => {
              const bSpring = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14, stiffness: 140 } });
              return (
                <div
                  key={idx}
                  style={{
                    background: "#18181b",
                    color: "#ffffff",
                    padding: "18px 26px",
                    borderRadius: 18,
                    fontSize: 34,
                    fontWeight: 700,
                    transform: `translateX(${interpolate(bSpring, [0, 1], [-30, 0])}px)`,
                    opacity: bSpring,
                    boxShadow: "0 10px 24px rgba(0,0,0,0.2)",
                  }}
                >
                  {item}
                </div>
              );
            })}
          </div>
          {scene.mediaSrc && (
            <Img
              src={scene.mediaSrc.startsWith("http") ? scene.mediaSrc : staticFile(scene.mediaSrc)}
              style={{ width: 280, height: 320, borderRadius: 24, objectFit: "cover", border: "3px solid #eab308" }}
            />
          )}
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 15. ref_15_product_callout: Dark banner with glowing yellow product circle + CTA pill
  if (scene.refId === "ref_15_product_callout") {
    const p = THEME_PALETTES[scene.theme ?? "warm-gold"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div
          style={{
            position: "relative",
            width: "94%",
            borderRadius: 36,
            background: "linear-gradient(135deg, #18181b 0%, #27272a 100%)",
            border: "2px solid rgba(250,204,21,0.45)",
            padding: "44px 40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            boxShadow: "0 28px 64px rgba(0,0,0,0.35)",
            transform: `scale(${s1})`,
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 52, fontWeight: 800, color: "#facc15", lineHeight: 1.3 }}>
              <RichBanglaText text={scene.title} accent="#ffffff" />
            </div>
            {scene.subtitle && (
              <div
                style={{
                  marginTop: 22,
                  display: "inline-block",
                  padding: "12px 28px",
                  borderRadius: 999,
                  background: "#facc15",
                  color: "#09090b",
                  fontSize: 30,
                  fontWeight: 800,
                }}
              >
                {scene.subtitle}
              </div>
            )}
          </div>
          {scene.mediaSrc && (
            <div style={{ width: 220, height: 220, borderRadius: 999, background: "#facc15", padding: 10, display: "flex", justifyContent: "center", alignItems: "center" }}>
              <Img src={scene.mediaSrc.startsWith("http") ? scene.mediaSrc : staticFile(scene.mediaSrc)} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 999 }} />
            </div>
          )}
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 16. ref_16_calendar_grid: Weekly 7-day calendar grid with animated badges (from reel_01)
  if (scene.refId === "ref_16_calendar_grid") {
    const p = THEME_PALETTES[scene.theme ?? "warm-gold"];
    const days = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div style={{ position: "relative", width: "94%", textAlign: "center" }}>
          <div style={{ fontSize: 58, fontWeight: 800, color: p.text, marginBottom: 32, opacity: s1 }}>
            <RichBanglaText text={scene.title ?? "প্রত্যেক *সপ্তাহে*"} accent="#d97706" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>
            {days.map((day, idx) => {
              const dSpring = spring({ frame: Math.max(0, frame - idx * 3), fps, config: { damping: 12, stiffness: 150 } });
              return (
                <div
                  key={day}
                  style={{
                    background: "#ffffff",
                    border: "2px solid rgba(234,179,8,0.4)",
                    borderRadius: 20,
                    padding: "16px 10px",
                    transform: `scale(${dSpring})`,
                    boxShadow: "0 10px 24px rgba(0,0,0,0.08)",
                  }}
                >
                  <div style={{ background: "#eab308", color: "#fff", borderRadius: 8, padding: "4px 0", fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
                    {day}
                  </div>
                  <DefaultIcon name="spark" color="#d97706" />
                </div>
              );
            })}
          </div>
          {scene.subtitle && (
            <div style={{ marginTop: 32, fontSize: 42, fontWeight: 700, color: p.text, opacity: s3 }}>
              <RichBanglaText text={scene.subtitle} accent="#d97706" />
            </div>
          )}
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 17. ref_17_waveform_audio: Conversation card with animated audio waveform bars (from reel_01)
  if (scene.refId === "ref_17_waveform_audio") {
    const p = THEME_PALETTES[scene.theme ?? "warm-gold"];
    const bars = Array.from({ length: 18 }, (_, i) => 24 + Math.abs(Math.sin(frame * 0.28 + i * 0.7)) * 68);
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div
          style={{
            position: "relative",
            width: "92%",
            borderRadius: 34,
            background: "#18181b",
            border: "2px solid rgba(234,179,8,0.4)",
            padding: "42px 36px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
            transform: `translateY(${interpolate(s1, [0, 1], [40, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 38, fontWeight: 800, color: "#facc15", marginBottom: 24 }}>
            {scene.title ?? "Conversation"}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, height: 110 }}>
            {bars.map((h, i) => (
              <div key={i} style={{ width: 12, height: h, borderRadius: 999, background: "#facc15" }} />
            ))}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 18. ref_18_collage_grid: 2x2 rounded photo collage with bold Bengali headline (from reel_07)
  if (scene.refId === "ref_18_collage_grid") {
    const p = THEME_PALETTES[scene.theme ?? "mint-green"];
    const imgs = scene.gridImages ?? [];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div style={{ position: "relative", width: "94%", textAlign: "center" }}>
          {scene.badge && (
            <div style={{ display: "inline-block", padding: "8px 22px", borderRadius: 999, background: "#ef4444", color: "#fff", fontSize: 28, fontWeight: 800, marginBottom: 16 }}>
              {scene.badge}
            </div>
          )}
          <div style={{ fontSize: 58, fontWeight: 800, color: p.text, marginBottom: 30, opacity: s1 }}>
            <RichBanglaText text={scene.title} accent={p.accent} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                style={{
                  height: 260,
                  borderRadius: 24,
                  overflow: "hidden",
                  border: `3px solid ${p.accent}`,
                  background: "rgba(255,255,255,0.7)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  transform: `scale(${spring({ frame: Math.max(0, frame - idx * 4), fps })})`,
                }}
              >
                {imgs[idx] ? (
                  <Img src={imgs[idx].startsWith("http") ? imgs[idx] : staticFile(imgs[idx])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <DefaultIcon name="spark" color={p.accent} />
                )}
              </div>
            ))}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 19. ref_19_concentric_orbit: Deep cosmic purple glowing concentric rings (from reel_13 Digonto demo)
  if (scene.refId === "ref_19_concentric_orbit") {
    const p = THEME_PALETTES[scene.theme ?? "cosmic-purple"];
    const labels = scene.orbitLabels ?? ["Family", "Extended", "Team"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        {scene.title && (
          <div style={{ position: "absolute", top: 200, fontSize: 44, fontWeight: 700, color: "#e9d5ff", opacity: s1 }}>
            <RichBanglaText text={scene.title} accent="#c084fc" />
          </div>
        )}
        <div style={{ position: "relative", width: 720, height: 720, display: "flex", justifyContent: "center", alignItems: "center" }}>
          {[680, 500, 320].map((size, i) => (
            <div
              key={size}
              style={{
                position: "absolute",
                width: size,
                height: size,
                borderRadius: 999,
                border: "2px solid rgba(168,85,247,0.45)",
                boxShadow: "0 0 32px rgba(168,85,247,0.22)",
                transform: `rotate(${frame * (i % 2 === 0 ? 0.35 : -0.35)}deg)`,
              }}
            />
          ))}
          <div
            style={{
              position: "relative",
              padding: "24px 52px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #7e22ce 0%, #4c1d95 100%)",
              border: "3px solid #d8b4fe",
              fontSize: 56,
              fontWeight: 900,
              color: "#ffffff",
              boxShadow: "0 0 48px rgba(168,85,247,0.7)",
              transform: `scale(${s1})`,
            }}
          >
            {scene.badge ?? "আমি"}
          </div>
          {labels.slice(0, 3).map((lbl, idx) => (
            <div
              key={lbl}
              style={{
                position: "absolute",
                top: idx === 0 ? 70 : idx === 1 ? 560 : 300,
                left: idx === 2 ? 40 : undefined,
                padding: "10px 24px",
                borderRadius: 999,
                background: "rgba(88,28,135,0.85)",
                border: "1.5px solid #c084fc",
                color: "#f3e8ff",
                fontSize: 28,
                fontWeight: 700,
                opacity: s2,
              }}
            >
              {lbl}
            </div>
          ))}
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 20. ref_20_bold_overlay_top: Huge Bengali hook text at top over speaker + bottom pill (from reel_02/07/14)
  if (scene.refId === "ref_20_bold_overlay_top") {
    const p = THEME_PALETTES[scene.theme ?? "minimal-black"];
    return (
      <AbsoluteFill style={{ justifyContent: "space-between", alignItems: "center", padding: "140px 56px 260px", fontFamily: FONT_SANS }}>
        <div style={{ textAlign: "center", transform: `translateY(${interpolate(s1, [0, 1], [-30, 0])}px)`, opacity: s1 }}>
          {scene.badge && (
            <div style={{ fontSize: 36, fontWeight: 700, color: "#ffffff", textShadow: "0 4px 16px rgba(0,0,0,0.8)", marginBottom: 8 }}>
              {scene.badge}
            </div>
          )}
          <div style={{ fontSize: 92, fontWeight: 900, color: p.accent, lineHeight: 1.15, textShadow: "0 8px 28px rgba(0,0,0,0.85)" }}>
            {scene.title}
          </div>
        </div>
        {scene.subtitle && (
          <div
            style={{
              padding: "16px 38px",
              borderRadius: 18,
              background: "#fdfbf7",
              color: "#18181b",
              fontSize: 38,
              fontWeight: 800,
              boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
              transform: `scale(${s2})`,
            }}
          >
            {scene.subtitle}
          </div>
        )}
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 21. ref_21_chat_bubble: Clean pastel screen with floating white chat bubble (from reel_02/10)
  if (scene.refId === "ref_21_chat_bubble") {
    const p = THEME_PALETTES[scene.theme ?? "soft-rose"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 64, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div
          style={{
            position: "relative",
            background: "#ffffff",
            borderRadius: 32,
            padding: "40px 48px",
            boxShadow: "0 24px 56px rgba(0,0,0,0.12)",
            border: `2px solid ${p.border}`,
            maxWidth: "90%",
            textAlign: "center",
            transform: `scale(${s1})`,
          }}
        >
          <div style={{ fontSize: 48, fontWeight: 700, color: p.text, lineHeight: 1.4 }}>
            <RichBanglaText text={scene.title} accent={p.accent} />
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 22. ref_22_kinetic_echo: Repeated faded word background with bold center hero word (from reel_09)
  if (scene.refId === "ref_22_kinetic_echo") {
    const p = THEME_PALETTES[scene.theme ?? "minimal-black"];
    const word = scene.title ?? "LIMITLESS";
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily: FONT_SANS, overflow: "hidden" }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div style={{ position: "relative", textAlign: "center", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 100, fontWeight: 900, color: p.text, opacity: 0.12, letterSpacing: 6 }}>{word}</div>
          <div style={{ fontSize: 112, fontWeight: 900, color: p.accent, letterSpacing: 6, transform: `scale(${s1})`, textShadow: `0 10px 40px ${p.glow}` }}>
            {word}
          </div>
          <div style={{ fontSize: 100, fontWeight: 900, color: p.text, opacity: 0.12, letterSpacing: 6 }}>{word}</div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 23. ref_23_notepad_list: Cream paper notepad with numbered Bengali list (from reel_16, reel_22)
  if (scene.refId === "ref_23_notepad_list") {
    const items = scene.bullets ?? ["১. AI অটোমেশন", "২. ফেসবুক এড", "৩. ভিডিও এডিটিং"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg="linear-gradient(160deg, #fdfbf7 0%, #f3ebd3 100%)" glow="rgba(234,179,8,0.18)" />}
        <div
          style={{
            position: "relative",
            width: "92%",
            borderRadius: 28,
            background: "#fffef9",
            border: "2px solid #e5dcc5",
            padding: "48px 44px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.14)",
            transform: `translateY(${interpolate(s1, [0, 1], [40, 0])}px)`,
          }}
        >
          {scene.title && (
            <div style={{ fontSize: 48, fontWeight: 800, color: "#1c1917", marginBottom: 28, borderBottom: "3px solid #eab308", paddingBottom: 14 }}>
              <RichBanglaText text={scene.title} accent="#b45309" />
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {items.map((item, idx) => {
              const bSpring = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 14, stiffness: 140 } });
              return (
                <div
                  key={idx}
                  style={{
                    fontSize: 40,
                    fontWeight: 700,
                    color: "#292524",
                    padding: "14px 20px",
                    borderRadius: 14,
                    background: idx === 0 ? "rgba(250,204,21,0.28)" : "rgba(0,0,0,0.03)",
                    transform: `translateX(${interpolate(bSpring, [0, 1], [-24, 0])}px)`,
                    opacity: bSpring,
                  }}
                >
                  {item}
                </div>
              );
            })}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 24. ref_24_speaker_checklist_pip: Floating white checklist card on top-right over speaker (from reel_22)
  if (scene.refId === "ref_24_speaker_checklist_pip") {
    const items = scene.bullets ?? ["AI অটোমেশন", "ফেসবুক এড", "ভিডিও এডিটিং"];
    return (
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "flex-end", padding: "180px 44px", fontFamily: FONT_SANS }}>
        <div
          style={{
            width: 460,
            borderRadius: 26,
            background: "rgba(255,255,255,0.96)",
            padding: "28px 26px",
            boxShadow: "0 20px 48px rgba(0,0,0,0.35)",
            border: "2px solid rgba(250,204,21,0.6)",
            transform: `translateX(${interpolate(s1, [0, 1], [60, 0])}px)`,
            opacity: s1,
          }}
        >
          {scene.title && (
            <div style={{ fontSize: 30, fontWeight: 800, color: "#18181b", marginBottom: 16 }}>
              {scene.title}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {items.map((item, idx) => (
              <div key={idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f4f4f5", padding: "10px 14px", borderRadius: 12 }}>
                <span style={{ fontSize: 24, fontWeight: 700, color: "#18181b" }}>{item}</span>
                <span style={{ padding: "4px 10px", borderRadius: 999, background: "#facc15", color: "#09090b", fontSize: 18, fontWeight: 800 }}>✓</span>
              </div>
            ))}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 25. ref_25_horizontal_stepper: Hero title + purple pill + horizontal dotted stepper (from reel_26)
  if (scene.refId === "ref_25_horizontal_stepper") {
    const steps = scene.bullets ?? ["গ্রেড ওয়ান", "গ্রেড থ্রি", "গ্রেড সিক্স"];
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 56, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg="linear-gradient(160deg, #f8fafc 0%, #e2e8f0 100%)" glow="rgba(124,58,237,0.18)" />}
        <div style={{ position: "relative", width: "94%", textAlign: "center" }}>
          <div style={{ fontSize: 72, fontWeight: 900, color: "#d97706", marginBottom: 18, opacity: s1 }}>
            {scene.title}
          </div>
          {scene.subtitle && (
            <div style={{ display: "inline-block", padding: "12px 34px", borderRadius: 999, background: "#6d28d9", color: "#fff", fontSize: 34, fontWeight: 800, marginBottom: 42, transform: `scale(${s2})` }}>
              {scene.subtitle}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", padding: "0 20px" }}>
            <div style={{ position: "absolute", left: 40, right: 40, top: 20, height: 4, background: "#6d28d9", opacity: 0.4 }} />
            {steps.map((st, idx) => (
              <div key={idx} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: 999, background: "#6d28d9", border: "5px solid #fff", boxShadow: "0 6px 16px rgba(109,40,217,0.4)" }} />
                <div style={{ fontSize: 28, fontWeight: 700, color: "#1e293b" }}>{st}</div>
              </div>
            ))}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 26. ref_26_radial_gauge: Animated circular percentage gauge (from reel_21, reel_23)
  if (scene.refId === "ref_26_radial_gauge") {
    const p = THEME_PALETTES[scene.theme ?? "dark-glass"];
    const pct = Math.min(100, Math.max(0, Number(scene.statValue?.replace(/[^0-9]/g, "") || 75)));
    const dashOffset = 565 - (565 * pct * s1) / 100;
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg={p.bg} glow={p.glow} />}
        <div style={{ position: "relative", width: 320, height: 320, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <svg width="320" height="320" viewBox="0 0 220 220" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="110" cy="110" r="90" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="20" />
            <circle cx="110" cy="110" r="90" fill="none" stroke="#ef4444" strokeWidth="20" strokeDasharray="565" strokeDashoffset={dashOffset} strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", fontSize: 64, fontWeight: 900, color: p.text }}>
            {scene.statValue ?? `${pct}%`}
          </div>
        </div>
        {scene.title && (
          <div style={{ position: "relative", marginTop: 28, fontSize: 48, fontWeight: 800, color: p.text, opacity: s2 }}>
            <RichBanglaText text={scene.title} accent={p.accent} />
          </div>
        )}
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 27. ref_27_cinematic_red_vignette: High-contrast dark-red vignette + bold gold typography (from reel_17, reel_19)
  if (scene.refId === "ref_27_cinematic_red_vignette") {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 64, fontFamily: FONT_SANS }}>
        {!isOverlay && <SubtleBackdrop bg="radial-gradient(circle at 50% 45%, #7f1d1d 0%, #180505 60%, #000000 100%)" glow="rgba(239,68,68,0.35)" />}
        <div style={{ position: "relative", textAlign: "center", transform: `scale(${s1})` }}>
          {scene.subtitle && (
            <div style={{ fontSize: 38, fontWeight: 700, color: "#fca5a5", marginBottom: 14 }}>{scene.subtitle}</div>
          )}
          <div style={{ fontSize: 96, fontWeight: 900, color: "#facc15", lineHeight: 1.2, textShadow: "0 10px 36px rgba(0,0,0,0.75)" }}>
            {scene.title}
          </div>
        </div>
        <SceneTransition type={scene.transition} />
      </AbsoluteFill>
    );
  }

  // 28. ref_28_highlighted_bar: Neon yellow highlight bar behind bold text over speaker (from reel_18, reel_22)
  if (scene.refId === "ref_28_highlighted_bar") {
    return (
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 320, fontFamily: FONT_SANS }}>
        <div style={{ textAlign: "center", transform: `scale(${s1})`, opacity: s1 }}>
          {scene.subtitle && (
            <div style={{ fontSize: 32, fontWeight: 700, color: "#ffffff", textShadow: "0 4px 12px rgba(0,0,0,0.85)", marginBottom: 8 }}>
              {scene.subtitle}
            </div>
          )}
          <div
            style={{
              display: "inline-block",
              background: "#eab308",
              color: "#09090b",
              padding: "12px 34px",
              borderRadius: 12,
              fontSize: 58,
              fontWeight: 900,
              boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            }}
          >
            {scene.title}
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
