import type { EyeDNA } from "@/lib/pet/types";

export type { EyeDNA };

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

export function mergeEyeState(dna: EyeDNA, overrides: Partial<EyeState>): EyeState {
  return {
    ...dna,
    pupilX: dna.pupilBiasX + dna.gazeDrift * 6 + dna.asymmetry * 10,
    pupilY: dna.pupilBiasY - dna.gazeDrift * 2.4,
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

export function mergeBaseEyeDnaWithEmotionOverlay(baseEyeDna: EyeDNA, emotionOverlay: Partial<EyeState> = {}): EyeState {
  return mergeEyeState(baseEyeDna, emotionOverlay);
}
