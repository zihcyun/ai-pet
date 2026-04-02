import type { Emotion } from "@/lib/types";
import type { EyeState } from "@/lib/pet/eye-dna";

export type VisualEmotion = "neutral" | "sad" | "playful" | "worried" | "calm" | "curious" | "alert";
export type PetEffect = "none" | "softGlow" | "colorPulse" | "shake" | "fire";
export type ShaderMode = "soft" | "dim" | "colorShift" | "pulse" | "heat";

export type EmotionVisualConfig = {
  visualEmotion: VisualEmotion;
  eyeOverrides: Partial<EyeState>;
  bodyGradient: [string, string, string?];
  glowIntensity: number;
  blurStrength: number;
  bodyScale: number;
  wobble: number;
  shaderMode: ShaderMode;
  effect: PetEffect;
  groundGlow: string;
  highlightStrength: number;
  blobMode: boolean;
};

export const emotionMap: Record<VisualEmotion, EmotionVisualConfig> = {
  neutral: {
    visualEmotion: "neutral",
    eyeOverrides: { pupilX: 59, pupilY: 61, eyeScale: 1, lidScaleY: 1, eyeOpacity: 1, eyeGlow: 0.08, pupilScale: 1 },
    bodyGradient: ["#5b6cff", "#1b1f3a", "#5ac8fa"],
    glowIntensity: 0.25,
    blurStrength: 18,
    bodyScale: 1,
    wobble: 0.3,
    shaderMode: "soft",
    effect: "none",
    groundGlow: "#6d63ff",
    highlightStrength: 1,
    blobMode: false
  },
  sad: {
    visualEmotion: "sad",
    eyeOverrides: { pupilX: 57, pupilY: 63, eyeScale: 0.88, lidScaleY: 0.88, eyeOpacity: 0.95, eyeGlow: 0.04, pupilScale: 0.86, eyeOffsetY: 8 },
    bodyGradient: ["#4d6fa8", "#1a2340", "#2f4a7c"],
    glowIntensity: 0.14,
    blurStrength: 12,
    bodyScale: 0.98,
    wobble: 0.45,
    shaderMode: "dim",
    effect: "softGlow",
    groundGlow: "#5967b5",
    highlightStrength: 0.86,
    blobMode: true
  },
  playful: {
    visualEmotion: "playful",
    eyeOverrides: { pupilX: 61, pupilY: 59, eyeScale: 1.14, lidScaleY: 1, eyeOpacity: 1, eyeGlow: 0.16, pupilScale: 1.16, eyeOffsetY: -2 },
    bodyGradient: ["#ff7aa8", "#56ffb4", "#556bff"],
    glowIntensity: 0.42,
    blurStrength: 26,
    bodyScale: 1.03,
    wobble: 1.4,
    shaderMode: "colorShift",
    effect: "colorPulse",
    groundGlow: "#ff7ec6",
    highlightStrength: 1.08,
    blobMode: false
  },
  worried: {
    visualEmotion: "worried",
    eyeOverrides: { pupilX: 58, pupilY: 58, eyeScale: 1.03, lidScaleY: 1.08, eyeOpacity: 1, eyeGlow: 0.1, pupilScale: 0.82, eyeOffsetY: 2 },
    bodyGradient: ["#7f8ccf", "#2a2d48", "#ffcc66"],
    glowIntensity: 0.22,
    blurStrength: 16,
    bodyScale: 0.99,
    wobble: 1.8,
    shaderMode: "pulse",
    effect: "shake",
    groundGlow: "#d4b05f",
    highlightStrength: 0.96,
    blobMode: false
  },
  calm: {
    visualEmotion: "calm",
    eyeOverrides: { pupilX: 58, pupilY: 60, eyeScale: 0.97, lidScaleY: 0.95, eyeOpacity: 0.94, eyeGlow: 0.06, pupilScale: 0.94, eyeOffsetY: 2 },
    bodyGradient: ["#6b7cff", "#1b1f3a", "#5ac8fa"],
    glowIntensity: 0.18,
    blurStrength: 14,
    bodyScale: 0.99,
    wobble: 0.35,
    shaderMode: "soft",
    effect: "softGlow",
    groundGlow: "#68a0ff",
    highlightStrength: 0.92,
    blobMode: true
  },
  curious: {
    visualEmotion: "curious",
    eyeOverrides: { pupilX: 62, pupilY: 58, eyeScale: 1.06, lidScaleY: 1.02, eyeOpacity: 1, eyeGlow: 0.12, pupilScale: 1.04, eyeOffsetY: -1 },
    bodyGradient: ["#7ee7ff", "#29405b", "#6b7cff"],
    glowIntensity: 0.28,
    blurStrength: 20,
    bodyScale: 1.01,
    wobble: 0.8,
    shaderMode: "pulse",
    effect: "colorPulse",
    groundGlow: "#6de8ff",
    highlightStrength: 1.05,
    blobMode: false
  },
  alert: {
    visualEmotion: "alert",
    eyeOverrides: { pupilX: 58, pupilY: 57, eyeScale: 1.05, lidScaleY: 1.12, eyeOpacity: 1, eyeGlow: 0.15, pupilScale: 0.8, eyeOffsetY: -2 },
    bodyGradient: ["#ffb347", "#ff5a36", "#581100"],
    glowIntensity: 0.55,
    blurStrength: 28,
    bodyScale: 1.05,
    wobble: 2.2,
    shaderMode: "heat",
    effect: "fire",
    groundGlow: "#ff934f",
    highlightStrength: 1.12,
    blobMode: false
  }
};

export function mapEmotionToVisualEmotion(emotion: Emotion): VisualEmotion {
  switch (emotion) {
    case "playful":
    case "excited":
    case "playful_naughty":
      return "playful";
    case "sad":
      return "sad";
    case "worried":
      return "worried";
    case "alert":
      return "alert";
    case "thinking":
    case "suspicious":
    case "naughty":
      return "curious";
    case "caring":
      return "calm";
    case "neutral":
    default:
      return "neutral";
  }
}
