export type EyeDNA = {
  baseShape: "round" | "soft-almond" | "droplet";
  irisStyle: "softGradient" | "glass" | "luminous";
  pupilStyle: "dot" | "large-dot";
  eyelidStyle: "none" | "soft" | "sleepy";
  highlightStyle: "single" | "double";
  symmetryMode: "mirrored" | "slightly-offset";
  rarityFx: "none" | "sparkle" | "glitter";
  temperament: PersonaArchetypeId;
  spacingRatio: number;
  pupilSize: number;
  blinkSpeed: number;
  eyelidOpenRatio: number;
  gazeDrift: number;
  highlightIntensity: number;
  baseEyeScale: number;
  basePupilScale: number;
  baseGlow: number;
  pupilBiasX: number;
  pupilBiasY: number;
};

export type EyeState = EyeDNA & {
  pupilX: number;
  pupilY: number;
  eyeScale: number;
  lidScaleY: number;
  eyeOpacity: number;
  eyeGlow: number;
  pupilScale: number;
  eyeSpacing: number;
  eyeOffsetY: number;
  blinkDuration: number;
};

export type EyeStateOverlay = Partial<
  Pick<
    EyeState,
    "pupilX" | "pupilY" | "eyeScale" | "lidScaleY" | "eyeOpacity" | "eyeGlow" | "pupilScale" | "eyeSpacing" | "eyeOffsetY" | "blinkDuration"
  >
>;

export type PersonaArchetypeId =
  | "gentle_playful"
  | "calm_sensitive"
  | "curious_chaotic"
  | "shy_soft"
  | "brave_warm";

export function mergeEyeState(dna: EyeDNA, overrides: Partial<EyeState>): EyeState {
  return {
    ...dna,
    pupilX: dna.pupilBiasX + dna.gazeDrift,
    pupilY: dna.pupilBiasY - dna.gazeDrift * 0.4,
    eyeScale: dna.baseEyeScale,
    lidScaleY: dna.eyelidOpenRatio,
    eyeOpacity: 1,
    eyeGlow: dna.baseGlow,
    pupilScale: dna.basePupilScale * dna.pupilSize,
    eyeSpacing: 18 * dna.spacingRatio,
    eyeOffsetY: 0,
    blinkDuration: dna.blinkSpeed,
    ...overrides
  };
}

export function mergeBaseEyeDnaWithEmotionOverlay(baseEyeDna: EyeDNA, emotionOverlay: EyeStateOverlay = {}): EyeState {
  return mergeEyeState(baseEyeDna, emotionOverlay);
}
