import type { EyeDNA, PersonaArchetypeId } from "./eye-dna";
import type { PersonaScores } from "./persona";
import { getDefaultEyeDNAForPersona, resolvePersonaArchetype } from "./persona";

export type GeneratedEyeProfile = {
  persona: PersonaArchetypeId;
  eyeDNA: EyeDNA;
};

export function buildEyeDnaFromPersonaScores(scores: PersonaScores): GeneratedEyeProfile {
  const persona = resolvePersonaArchetype(scores);
  const base = getDefaultEyeDNAForPersona(persona);
  const warmth = normalize(scores.warmth);
  const playfulness = normalize(scores.playfulness);
  const curiosity = normalize(scores.curiosity);
  const calm = normalize(scores.calm);
  const boldness = normalize(scores.boldness);
  const sensitivity = normalize(scores.sensitivity);

  return {
    persona,
    eyeDNA: {
      ...base,
      spacingRatio: clamp(base.spacingRatio + curiosity * 0.12 - sensitivity * 0.05, 0.25, 1.05),
      pupilSize: clamp(base.pupilSize + curiosity * 0.08 - sensitivity * 0.04, 0.82, 1.14),
      blinkSpeed: clamp(base.blinkSpeed + sensitivity * 0.8 - playfulness * 0.55, 4.2, 7.8),
      eyelidOpenRatio: clamp(base.eyelidOpenRatio + boldness * 0.05 - sensitivity * 0.04, 0.84, 1.08),
      gazeDrift: clamp(base.gazeDrift + curiosity * 0.5 + playfulness * 0.2 - calm * 0.2, 0, 2),
      highlightIntensity: clamp(base.highlightIntensity + warmth * 0.15 + playfulness * 0.08 - calm * 0.05, 0.6, 1.25),
      rarityFx: curiosity > 0.72 || playfulness > 0.75 ? "glitter" : warmth > 0.62 ? "sparkle" : base.rarityFx,
      baseEyeScale: clamp(base.baseEyeScale + boldness * 0.06 - sensitivity * 0.03, 0.9, 1.12),
      basePupilScale: clamp(base.basePupilScale + curiosity * 0.1 - calm * 0.04, 0.86, 1.16),
      baseGlow: clamp(base.baseGlow + warmth * 0.03 + playfulness * 0.02 - calm * 0.01, 0.04, 0.18),
      pupilBiasX: clamp(base.pupilBiasX + Math.round(curiosity * 2 - calm), 54, 62),
      pupilBiasY: clamp(base.pupilBiasY + Math.round(sensitivity - boldness), 57, 63)
    }
  };
}

function normalize(value: number) {
  return clamp(value, 0, 10) / 10;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
