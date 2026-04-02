import type { EyeState } from "@/lib/pet/eye-dna";

export const DEFAULT_EYE_STYLE = "glossy_round_cute" as const;
export const PUPIL_SCALE_BASE = 0.55;
export const EYE_BASE_SIZE = 56;
export const PUPIL_DIAMETER_RATIO = 0.34;
export const HIGHLIGHT_DIAMETER_RATIO = 0.1;

export type EyeExpressionId =
  | typeof DEFAULT_EYE_STYLE
  | "star_oval_magic"
  | "x_overload"
  | "expressive_brow_face";

export type EyeMotionProfile = "idle" | "playful" | "worried" | "sad" | "blank" | "soft_breathing_drift";
export type EyeBrowStyle = "none" | "softConcern" | "skeptical" | "determined" | "raised" | "caring" | "arched";

export type EyeExpressionDefinition = {
  id: EyeExpressionId;
  scleraShape: "round" | "ovalVertical" | "softRound" | "softRoundOrNone";
  pupilShape: "round" | "star" | "x";
  pupilScaleX: number;
  pupilScaleY: number;
  pupilScale: number;
  eyeRotation: number;
  irisEnabled: boolean;
  irisStyle: "softDarkGradient" | "softTint" | "none";
  highlightStyle: "doubleGloss" | "minimal" | "low" | "none";
  browStyle: EyeBrowStyle;
  eyelidStyle: "none" | "open";
  contrast: "high" | "medium";
  motionProfile: EyeMotionProfile;
  accentDot?: boolean;
  accentDotSize?: number;
  accentDotX?: number;
  accentDotY?: number;
  scleraWidthRatio?: number;
  scleraHeightRatio?: number;
  eyeOverrides?: Partial<EyeState>;
};

export const eyeExpressionLibrary: Record<EyeExpressionId, EyeExpressionDefinition> = {
  glossy_round_cute: {
    id: "glossy_round_cute",
    scleraShape: "round",
    pupilShape: "round",
    pupilScaleX: 1,
    pupilScaleY: 1,
    pupilScale: 1,
    eyeRotation: 0,
    irisEnabled: true,
    irisStyle: "softDarkGradient",
    highlightStyle: "doubleGloss",
    browStyle: "none",
    eyelidStyle: "none",
    contrast: "high",
    motionProfile: "soft_breathing_drift",
    eyeOverrides: {
      eyeScale: 1.06,
      pupilX: 62,
      pupilY: 63,
      eyeGlow: 0.12,
      pupilScale: 1
    }
  },
  star_oval_magic: {
    id: "star_oval_magic",
    scleraShape: "ovalVertical",
    pupilShape: "star",
    pupilScaleX: 0.64,
    pupilScaleY: 0.64,
    pupilScale: PUPIL_SCALE_BASE,
    eyeRotation: 0,
    irisEnabled: false,
    irisStyle: "none",
    highlightStyle: "none",
    browStyle: "none",
    eyelidStyle: "none",
    contrast: "high",
    motionProfile: "playful",
    accentDot: true,
    accentDotSize: 0.08,
    accentDotX: 75,
    accentDotY: 70,
    scleraWidthRatio: 0.64,
    scleraHeightRatio: 1,
    eyeOverrides: {
      eyeScale: 1.06,
      pupilX: 47,
      pupilY: 43,
      eyeOffsetY: -1,
      eyeGlow: 0.1,
      pupilScale: PUPIL_SCALE_BASE
    }
  },
  x_overload: {
    id: "x_overload",
    scleraShape: "softRoundOrNone",
    pupilShape: "x",
    pupilScaleX: 0.62,
    pupilScaleY: 0.62,
    pupilScale: PUPIL_SCALE_BASE + 0.05,
    eyeRotation: 0,
    irisEnabled: false,
    irisStyle: "none",
    highlightStyle: "none",
    browStyle: "arched",
    eyelidStyle: "open",
    contrast: "high",
    motionProfile: "worried",
    eyeOverrides: {
      eyeScale: 1.07,
      pupilX: 55,
      pupilY: 55,
      eyeGlow: 0.13,
      pupilScale: PUPIL_SCALE_BASE + 0.05
    }
  },
  expressive_brow_face: {
    id: "expressive_brow_face",
    scleraShape: "softRound",
    pupilShape: "round",
    pupilScaleX: 0.54,
    pupilScaleY: 0.54,
    pupilScale: PUPIL_SCALE_BASE,
    eyeRotation: 0,
    irisEnabled: false,
    irisStyle: "none",
    highlightStyle: "low",
    browStyle: "softConcern",
    eyelidStyle: "open",
    contrast: "high",
    motionProfile: "worried",
    eyeOverrides: {
      eyeScale: 1.03,
      pupilX: 55,
      pupilY: 56,
      eyeOffsetY: -1,
      eyeGlow: 0.09,
      pupilScale: PUPIL_SCALE_BASE
    }
  }
};
