import { getEyePresetFromPersona } from "@/lib/pet/eyeLayoutPersonaMap";
import type { EyeDNA, EyeDnaHighlightStyle, EyeDnaIrisStyle, EyeDnaRarityFx, QuizPersonaId, QuizTraitScores } from "@/lib/pet/types";

const TRAIT_MAX = 10;

const PERSONA_DNA_ARCHETYPES: Record<QuizPersonaId, EyeDNA> = {
  gentle_playful: {
    spacingRatio: 0.5,
    pupilSize: 1.02,
    blinkSpeed: 5.3,
    eyelidOpenRatio: 1.02,
    gazeDrift: 0.18,
    irisStyle: "softGradient",
    highlightStyle: "double",
    rarityFx: "sparkle",
    softness: 0.86,
    asymmetry: 0.08,
    baseShape: "round",
    pupilStyle: "large-dot",
    eyelidStyle: "soft",
    symmetryMode: "mirrored",
    temperament: "gentle_playful",
    highlightIntensity: 0.96,
    baseEyeScale: 1.02,
    basePupilScale: 0.56,
    baseGlow: 0.1,
    pupilBiasX: 58,
    pupilBiasY: 60
  },
  calm_observant: {
    spacingRatio: 0.92,
    pupilSize: 0.92,
    blinkSpeed: 6.9,
    eyelidOpenRatio: 0.93,
    gazeDrift: 0.1,
    irisStyle: "glass",
    highlightStyle: "single",
    rarityFx: "none",
    softness: 0.74,
    asymmetry: 0.03,
    baseShape: "soft-almond",
    pupilStyle: "dot",
    eyelidStyle: "soft",
    symmetryMode: "mirrored",
    temperament: "calm_observant",
    highlightIntensity: 0.72,
    baseEyeScale: 0.98,
    basePupilScale: 0.5,
    baseGlow: 0.06,
    pupilBiasX: 57,
    pupilBiasY: 60
  },
  curious_weird: {
    spacingRatio: 0.28,
    pupilSize: 1.08,
    blinkSpeed: 4.9,
    eyelidOpenRatio: 1.04,
    gazeDrift: 0.28,
    irisStyle: "luminous",
    highlightStyle: "double",
    rarityFx: "glitter",
    softness: 0.58,
    asymmetry: 0.22,
    baseShape: "droplet",
    pupilStyle: "large-dot",
    eyelidStyle: "none",
    symmetryMode: "slightly-offset",
    temperament: "curious_weird",
    highlightIntensity: 1,
    baseEyeScale: 1.05,
    basePupilScale: 0.6,
    baseGlow: 0.14,
    pupilBiasX: 59,
    pupilBiasY: 58
  },
  calm_sensitive: {
    spacingRatio: 0.76,
    pupilSize: 0.96,
    blinkSpeed: 6.2,
    eyelidOpenRatio: 0.9,
    gazeDrift: 0.12,
    irisStyle: "softGradient",
    highlightStyle: "single",
    rarityFx: "sparkle",
    softness: 0.94,
    asymmetry: 0.05,
    baseShape: "soft-almond",
    pupilStyle: "dot",
    eyelidStyle: "sleepy",
    symmetryMode: "mirrored",
    temperament: "calm_sensitive",
    highlightIntensity: 0.84,
    baseEyeScale: 0.97,
    basePupilScale: 0.52,
    baseGlow: 0.08,
    pupilBiasX: 58,
    pupilBiasY: 61
  }
};

export function generateEyeDNAFromTraits(traits: QuizTraitScores): EyeDNA {
  const extroversion = normalizeTrait(traits.extroversion);
  const sensitivity = normalizeTrait(traits.sensitivity);
  const playfulness = normalizeTrait(traits.playfulness);
  const curiosity = normalizeTrait(traits.curiosity);

  return normalizeEyeDNA({
    ...PERSONA_DNA_ARCHETYPES.gentle_playful,
    spacingRatio: 0.9 - curiosity * 0.5 + sensitivity * 0.06,
    pupilSize: 0.88 + playfulness * 0.22 + curiosity * 0.08 - sensitivity * 0.05,
    blinkSpeed: 6.9 - playfulness * 1.4 - extroversion * 0.55 + sensitivity * 0.75,
    eyelidOpenRatio: 0.9 + extroversion * 0.16 - sensitivity * 0.1,
    gazeDrift: 0.08 + extroversion * 0.12 + curiosity * 0.22,
    irisStyle: resolveTraitIrisStyle(curiosity, sensitivity),
    highlightStyle: resolveTraitHighlightStyle(sensitivity, playfulness),
    rarityFx: resolveTraitRarity(curiosity, playfulness),
    softness: 0.55 + sensitivity * 0.35 - curiosity * 0.08,
    asymmetry: curiosity * 0.24 + extroversion * 0.05,
    baseShape: curiosity > 0.72 ? "droplet" : sensitivity > 0.68 ? "soft-almond" : "round",
    pupilStyle: playfulness > 0.58 || curiosity > 0.72 ? "large-dot" : "dot",
    eyelidStyle: sensitivity > 0.76 ? "sleepy" : sensitivity > 0.52 ? "soft" : "none",
    symmetryMode: curiosity > 0.66 ? "slightly-offset" : "mirrored",
    temperament: "gentle_playful",
    highlightIntensity: 0.72 + playfulness * 0.18 + sensitivity * 0.12,
    baseEyeScale: 0.96 + extroversion * 0.08 + curiosity * 0.04,
    basePupilScale: 0.5 + playfulness * 0.06 + curiosity * 0.04,
    baseGlow: 0.06 + playfulness * 0.04 + curiosity * 0.05,
    pupilBiasX: 57 + extroversion * 2,
    pupilBiasY: 59 + sensitivity * 2
  });
}

export function getEyeDNAFromPersona(personaId: QuizPersonaId, traits?: QuizTraitScores): EyeDNA {
  const archetype = PERSONA_DNA_ARCHETYPES[personaId];
  const traitDrivenDna = traits ? generateEyeDNAFromTraits(traits) : archetype;
  const preset = getEyePresetFromPersona(personaId);

  return normalizeEyeDNA({
    ...traitDrivenDna,
    ...archetype,
    spacingRatio: preset.spacingRatio * 0.65 + traitDrivenDna.spacingRatio * 0.35,
    pupilSize: blend(archetype.pupilSize, traitDrivenDna.pupilSize, 0.45),
    blinkSpeed: blend(archetype.blinkSpeed, traitDrivenDna.blinkSpeed, 0.5),
    eyelidOpenRatio: blend(archetype.eyelidOpenRatio, traitDrivenDna.eyelidOpenRatio, 0.45),
    gazeDrift: blend(archetype.gazeDrift, traitDrivenDna.gazeDrift, 0.55),
    softness: blend(archetype.softness, traitDrivenDna.softness, 0.45),
    asymmetry: blend(archetype.asymmetry, traitDrivenDna.asymmetry, 0.6),
    highlightIntensity: blend(archetype.highlightIntensity, traitDrivenDna.highlightIntensity, 0.45),
    baseEyeScale: blend(archetype.baseEyeScale, traitDrivenDna.baseEyeScale, 0.4),
    basePupilScale: blend(archetype.basePupilScale, traitDrivenDna.basePupilScale, 0.45),
    baseGlow: blend(archetype.baseGlow, traitDrivenDna.baseGlow, 0.5),
    pupilBiasX: blend(archetype.pupilBiasX, traitDrivenDna.pupilBiasX, 0.45),
    pupilBiasY: blend(archetype.pupilBiasY, traitDrivenDna.pupilBiasY, 0.45),
    temperament: personaId
  });
}

export function normalizeEyeDNA(dna: Partial<EyeDNA>): EyeDNA {
  const fallback = PERSONA_DNA_ARCHETYPES.gentle_playful;
  const spacingRatio = clamp(dna.spacingRatio ?? fallback.spacingRatio, 0.2, 1);
  const asymmetry = clamp(dna.asymmetry ?? fallback.asymmetry, 0, 0.3);

  return {
    ...fallback,
    ...dna,
    spacingRatio,
    pupilSize: clamp(dna.pupilSize ?? fallback.pupilSize, 0.78, 1.18),
    blinkSpeed: clamp(dna.blinkSpeed ?? fallback.blinkSpeed, 4.2, 7.8),
    eyelidOpenRatio: clamp(dna.eyelidOpenRatio ?? fallback.eyelidOpenRatio, 0.76, 1.12),
    gazeDrift: clamp(dna.gazeDrift ?? fallback.gazeDrift, 0, 0.4),
    softness: clamp(dna.softness ?? fallback.softness, 0.35, 1),
    asymmetry,
    irisStyle: normalizeIrisStyle(dna.irisStyle),
    highlightStyle: normalizeHighlightStyle(dna.highlightStyle),
    rarityFx: normalizeRarityFx(dna.rarityFx),
    symmetryMode: asymmetry > 0.12 ? "slightly-offset" : "mirrored",
    temperament: dna.temperament ?? fallback.temperament,
    highlightIntensity: clamp(dna.highlightIntensity ?? fallback.highlightIntensity, 0.55, 1.05),
    baseEyeScale: clamp(dna.baseEyeScale ?? fallback.baseEyeScale, 0.9, 1.1),
    basePupilScale: clamp(dna.basePupilScale ?? fallback.basePupilScale, 0.45, 0.7),
    baseGlow: clamp(dna.baseGlow ?? fallback.baseGlow, 0.04, 0.18),
    pupilBiasX: clamp(dna.pupilBiasX ?? fallback.pupilBiasX, 54, 62),
    pupilBiasY: clamp(dna.pupilBiasY ?? fallback.pupilBiasY, 56, 64)
  };
}

function normalizeTrait(value: number) {
  return clamp(value / TRAIT_MAX, 0, 1);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function blend(base: number, next: number, influence: number) {
  return base + (next - base) * influence;
}

function resolveTraitIrisStyle(curiosity: number, sensitivity: number): EyeDnaIrisStyle {
  if (curiosity > 0.7) return "luminous";
  if (sensitivity > 0.62) return "softGradient";
  return "glass";
}

function resolveTraitHighlightStyle(sensitivity: number, playfulness: number): EyeDnaHighlightStyle {
  return sensitivity > 0.52 || playfulness > 0.6 ? "double" : "single";
}

function resolveTraitRarity(curiosity: number, playfulness: number): EyeDnaRarityFx {
  if (curiosity > 0.78) return "glitter";
  if (playfulness > 0.62 || curiosity > 0.56) return "sparkle";
  return "none";
}

function normalizeIrisStyle(style: EyeDNA["irisStyle"] | undefined): EyeDnaIrisStyle {
  return style === "softGradient" || style === "glass" || style === "luminous" ? style : "softGradient";
}

function normalizeHighlightStyle(style: EyeDNA["highlightStyle"] | undefined): EyeDnaHighlightStyle {
  return style === "single" || style === "double" ? style : "single";
}

function normalizeRarityFx(value: EyeDNA["rarityFx"] | undefined): EyeDnaRarityFx {
  return value === "none" || value === "sparkle" || value === "glitter" ? value : "none";
}
