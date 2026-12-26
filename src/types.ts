export type StyleRefId =
  | "ref_01_hook"
  | "ref_02_blue_card"
  | "ref_03_photo_stack"
  | "ref_04_emphasis_quote"
  | "ref_05_split_broll"
  | "ref_06_stat_highlight"
  | "ref_07_dark_glass_card"
  | "ref_08_comparison"
  | "ref_09_speaker_only"
  | "ref_10_cta"
  | "ref_11_avatar_icons"
  | "ref_12_badge_icon_grid"
  | "ref_13_laptop_mockup"
  | "ref_14_timeline_bullets"
  | "ref_15_product_callout"
  | "ref_16_calendar_grid"
  | "ref_17_waveform_audio"
  | "ref_18_collage_grid"
  | "ref_19_concentric_orbit"
  | "ref_20_bold_overlay_top"
  | "ref_21_chat_bubble"
  | "ref_22_kinetic_echo"
  | "ref_23_notepad_list"
  | "ref_24_speaker_checklist_pip"
  | "ref_25_horizontal_stepper"
  | "ref_26_radial_gauge"
  | "ref_27_cinematic_red_vignette"
  | "ref_28_highlighted_bar";

export type ThemeVariant =
  | "royal-blue"
  | "dark-glass"
  | "cream-paper"
  | "minimal-black"
  | "emerald"
  | "warm-gold"
  | "mint-green"
  | "cosmic-purple"
  | "soft-rose";

export type TransitionType = "flash" | "slide-up" | "zoom" | "none";
export type SfxType = "whoosh" | "pop" | "flash" | "tick" | "none";

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
}

export interface IconCardItem {
  icon: string;
  label: string;
  status?: "cross" | "check" | "none";
}

export interface SceneItem {
  id: string;
  refId: StyleRefId;
  theme?: ThemeVariant;
  start: number;
  end: number;
  title?: string;
  subtitle?: string;
  badge?: string;
  icons?: string[];
  iconCards?: IconCardItem[];
  bullets?: string[];
  gridImages?: string[];
  orbitLabels?: string[];
  mediaSrc?: string;
  avatarSrc?: string;
  statValue?: string;
  statLabel?: string;
  leftLabel?: string;
  rightLabel?: string;
  displayMode?: "fullscreen" | "overlay-top" | "overlay-center";
  transition?: TransitionType;
  sfx?: SfxType;
}

export interface TimelineConfig {
  meta: {
    title: string;
    fps: number;
    width: number;
    height: number;
    durationInSeconds: number;
    speakerVideoSrc?: string;
  };
  scenes: SceneItem[];
  captions: WordTimestamp[];
}
