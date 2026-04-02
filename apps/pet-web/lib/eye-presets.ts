import type { Emotion } from "@/lib/types";

export type EyeMood = {
  style: "soulful" | "symbolic" | "hybrid";
  symbol: "star" | "line" | "cross";
  blinkSpeed: "slow" | "fast";
  glow: number;
  glowColor: string;
  bounce: number;
  squint: number;
  sideGlance: number;
  droop: number;
  sparkle: boolean;
  eyeScale: number;
  eyeYOffset: number;
  pupilScale: number;
};

export const eyeMoodMap: Record<Emotion, EyeMood> = {
  caring: {
    style: "soulful",
    symbol: "star",
    blinkSpeed: "slow",
    glow: 1,
    glowColor: "#ffd4b2",
    bounce: 0.03,
    squint: 0.04,
    sideGlance: 0,
    droop: 0,
    sparkle: false,
    eyeScale: 1.08,
    eyeYOffset: 4,
    pupilScale: 0.92
  },
  playful: {
    style: "hybrid",
    symbol: "star",
    blinkSpeed: "fast",
    glow: 0.95,
    glowColor: "#ffb486",
    bounce: 0.95,
    squint: -0.06,
    sideGlance: 0.12,
    droop: 0,
    sparkle: true,
    eyeScale: 1.2,
    eyeYOffset: -4,
    pupilScale: 1.08
  },
  neutral: {
    style: "soulful",
    symbol: "star",
    blinkSpeed: "slow",
    glow: 0.6,
    glowColor: "#9fdfff",
    bounce: 0.08,
    squint: 0.08,
    sideGlance: 0,
    droop: 0,
    sparkle: false,
    eyeScale: 1,
    eyeYOffset: 0,
    pupilScale: 1
  },
  worried: {
    style: "soulful",
    symbol: "line",
    blinkSpeed: "slow",
    glow: 0.72,
    glowColor: "#b8d7ff",
    bounce: 0.02,
    squint: -0.22,
    sideGlance: 0,
    droop: 0.1,
    sparkle: false,
    eyeScale: 1.16,
    eyeYOffset: -1,
    pupilScale: 0.82
  },
  suspicious: {
    style: "hybrid",
    symbol: "line",
    blinkSpeed: "slow",
    glow: 0.7,
    glowColor: "#ffd59b",
    bounce: 0.04,
    squint: 0.5,
    sideGlance: 0.72,
    droop: 0,
    sparkle: false,
    eyeScale: 0.92,
    eyeYOffset: 1,
    pupilScale: 0.9
  },
  alert: {
    style: "symbolic",
    symbol: "star",
    blinkSpeed: "fast",
    glow: 1,
    glowColor: "#ff9f86",
    bounce: 0.08,
    squint: -0.22,
    sideGlance: 0,
    droop: 0,
    sparkle: true,
    eyeScale: 0.9,
    eyeYOffset: -2,
    pupilScale: 0.78
  },
  naughty: {
    style: "hybrid",
    symbol: "cross",
    blinkSpeed: "fast",
    glow: 0.75,
    glowColor: "#ff93c4",
    bounce: 0.22,
    squint: 0.48,
    sideGlance: 0.45,
    droop: 0,
    sparkle: false,
    eyeScale: 0.96,
    eyeYOffset: 0,
    pupilScale: 0.94
  },
  sad: {
    style: "soulful",
    symbol: "line",
    blinkSpeed: "slow",
    glow: 0.45,
    glowColor: "#8ea7ff",
    bounce: 0,
    squint: 0.15,
    sideGlance: 0,
    droop: 0.6,
    sparkle: false,
    eyeScale: 0.9,
    eyeYOffset: 8,
    pupilScale: 0.9
  },
  excited: {
    style: "symbolic",
    symbol: "star",
    blinkSpeed: "fast",
    glow: 1,
    glowColor: "#ffd773",
    bounce: 0.8,
    squint: 0,
    sideGlance: 0,
    droop: 0,
    sparkle: true,
    eyeScale: 1.18,
    eyeYOffset: -3,
    pupilScale: 1.05
  },
  thinking: {
    style: "symbolic",
    symbol: "line",
    blinkSpeed: "slow",
    glow: 0.65,
    glowColor: "#7ee7ff",
    bounce: 0.06,
    squint: 0.2,
    sideGlance: 0.14,
    droop: 0,
    sparkle: false,
    eyeScale: 0.96,
    eyeYOffset: 0,
    pupilScale: 0.92
  },
  playful_naughty: {
    style: "hybrid",
    symbol: "star",
    blinkSpeed: "fast",
    glow: 0.95,
    glowColor: "#ff9cc8",
    bounce: 0.4,
    squint: 0.34,
    sideGlance: 0.4,
    droop: 0,
    sparkle: true,
    eyeScale: 1.08,
    eyeYOffset: -1,
    pupilScale: 1.02
  }
};
