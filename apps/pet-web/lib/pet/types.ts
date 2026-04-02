import type { PersonaId } from "@/lib/pet/personalityMap";

export type QuizTraitScores = {
  extroversion: number;
  sensitivity: number;
  playfulness: number;
  curiosity: number;
};

export type QuizPersonaId = "gentle_playful" | "calm_observant" | "curious_weird" | "calm_sensitive";

export type EyeDnaIrisStyle = "softGradient" | "glass" | "luminous";
export type EyeDnaHighlightStyle = "single" | "double";
export type EyeDnaRarityFx = "none" | "sparkle" | "glitter";

export type EyeDNA = {
  spacingRatio: number;
  pupilSize: number;
  blinkSpeed: number;
  eyelidOpenRatio: number;
  gazeDrift: number;
  irisStyle: EyeDnaIrisStyle;
  highlightStyle: EyeDnaHighlightStyle;
  rarityFx: EyeDnaRarityFx;
  softness: number;
  asymmetry: number;
  baseShape: "round" | "soft-almond" | "droplet";
  pupilStyle: "dot" | "large-dot";
  eyelidStyle: "none" | "soft" | "sleepy";
  symmetryMode: "mirrored" | "slightly-offset";
  temperament: QuizPersonaId;
  highlightIntensity: number;
  baseEyeScale: number;
  basePupilScale: number;
  baseGlow: number;
  pupilBiasX: number;
  pupilBiasY: number;
};

export type QuizAnswerOption = {
  id: string;
  label: string;
  traitDelta: Partial<QuizTraitScores>;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizAnswerOption[];
};

export type QuizAnswers = Partial<Record<string, string>>;

export type ActivePetConfig = {
  version: 1;
  personaId: QuizPersonaId;
  renderPersonaId: PersonaId;
  eyePresetId: string;
  eyeDNA: EyeDNA;
  quizAnswers: QuizAnswers;
  updatedAt: string;
};
