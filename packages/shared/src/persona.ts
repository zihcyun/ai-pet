import type { EyeDNA, PersonaArchetypeId } from "./eye-dna";

export type PersonaScores = {
  warmth: number;
  playfulness: number;
  curiosity: number;
  calm: number;
  boldness: number;
  sensitivity: number;
};

export type PersonaQuestionOption = {
  id: string;
  label: string;
  description: string;
  scoreDelta: Partial<PersonaScores>;
};

export type PersonaQuestion = {
  id: string;
  prompt: string;
  options: PersonaQuestionOption[];
};

export type PersonalityProfile = {
  persona: PersonaArchetypeId;
  label: string;
  description: string;
  eyeDNA: EyeDNA;
  bodyBias: {
    softness: number;
    saturation: number;
    warmth: number;
    motion: number;
  };
};

export const DEFAULT_PERSONA_SCORES: PersonaScores = {
  warmth: 5,
  playfulness: 5,
  curiosity: 5,
  calm: 5,
  boldness: 5,
  sensitivity: 5
};

export const personaQuestions: PersonaQuestion[] = [
  {
    id: "comfort-style",
    prompt: "When your pet notices you're stressed, how should it respond?",
    options: [
      {
        id: "comfort-gentle",
        label: "Gentle comfort",
        description: "Soft, emotionally attentive, and reassuring.",
        scoreDelta: { warmth: 3, sensitivity: 2, calm: 1 }
      },
      {
        id: "comfort-playful",
        label: "Playful distraction",
        description: "Brighten the mood and coax a smile out of me.",
        scoreDelta: { playfulness: 3, warmth: 1, boldness: 1 }
      },
      {
        id: "comfort-direct",
        label: "Direct support",
        description: "Ground me and help me move forward.",
        scoreDelta: { boldness: 3, calm: 1, warmth: 1 }
      }
    ]
  },
  {
    id: "energy-level",
    prompt: "What kind of energy should your pet bring into the room?",
    options: [
      {
        id: "energy-soft",
        label: "Soft and steady",
        description: "Quietly present, calm, and soothing.",
        scoreDelta: { calm: 3, sensitivity: 1 }
      },
      {
        id: "energy-curious",
        label: "Curious sparkle",
        description: "Observant, inventive, and a little unexpected.",
        scoreDelta: { curiosity: 3, playfulness: 1 }
      },
      {
        id: "energy-bold",
        label: "Warm confidence",
        description: "Strong presence, protective, still affectionate.",
        scoreDelta: { boldness: 3, warmth: 1 }
      }
    ]
  },
  {
    id: "bonding-style",
    prompt: "How should the pet build trust with you?",
    options: [
      {
        id: "bonding-shy",
        label: "Slow and shy",
        description: "Earn closeness carefully and gently.",
        scoreDelta: { sensitivity: 3, calm: 2 }
      },
      {
        id: "bonding-playful",
        label: "By teasing a little",
        description: "Friendly mischief and warmth.",
        scoreDelta: { playfulness: 3, warmth: 1, curiosity: 1 }
      },
      {
        id: "bonding-adventure",
        label: "By exploring together",
        description: "Shared discovery and momentum.",
        scoreDelta: { curiosity: 3, boldness: 1 }
      }
    ]
  }
];

export const personalityMap: Record<PersonaArchetypeId, PersonalityProfile> = {
  gentle_playful: {
    persona: "gentle_playful",
    label: "Gentle Playful",
    description: "Warm, affectionate, and a little mischievous.",
    eyeDNA: {
      baseShape: "round",
      irisStyle: "softGradient",
      pupilStyle: "dot",
      eyelidStyle: "soft",
      highlightStyle: "double",
      symmetryMode: "mirrored",
      rarityFx: "sparkle",
      temperament: "gentle_playful",
      spacingRatio: 0.5,
      pupilSize: 1,
      blinkSpeed: 5.4,
      eyelidOpenRatio: 1,
      gazeDrift: 0.8,
      highlightIntensity: 1,
      baseEyeScale: 1.02,
      basePupilScale: 1,
      baseGlow: 0.1,
      pupilBiasX: 58,
      pupilBiasY: 60
    },
    bodyBias: { softness: 1, saturation: 1.08, warmth: 1.04, motion: 1.05 }
  },
  calm_sensitive: {
    persona: "calm_sensitive",
    label: "Calm Sensitive",
    description: "Quiet, observant, and emotionally careful.",
    eyeDNA: {
      baseShape: "soft-almond",
      irisStyle: "glass",
      pupilStyle: "dot",
      eyelidStyle: "sleepy",
      highlightStyle: "single",
      symmetryMode: "mirrored",
      rarityFx: "none",
      temperament: "calm_sensitive",
      spacingRatio: 1,
      pupilSize: 0.94,
      blinkSpeed: 7.2,
      eyelidOpenRatio: 0.96,
      gazeDrift: 0.2,
      highlightIntensity: 0.74,
      baseEyeScale: 0.98,
      basePupilScale: 0.94,
      baseGlow: 0.06,
      pupilBiasX: 57,
      pupilBiasY: 60
    },
    bodyBias: { softness: 1.1, saturation: 0.92, warmth: 0.96, motion: 0.9 }
  },
  curious_chaotic: {
    persona: "curious_chaotic",
    label: "Curious Chaotic",
    description: "Restless, bright-eyed, and a little unpredictable.",
    eyeDNA: {
      baseShape: "round",
      irisStyle: "luminous",
      pupilStyle: "large-dot",
      eyelidStyle: "none",
      highlightStyle: "double",
      symmetryMode: "slightly-offset",
      rarityFx: "glitter",
      temperament: "curious_chaotic",
      spacingRatio: 0.25,
      pupilSize: 1.08,
      blinkSpeed: 4.8,
      eyelidOpenRatio: 1.02,
      gazeDrift: 1.4,
      highlightIntensity: 1.08,
      baseEyeScale: 1.05,
      basePupilScale: 1.08,
      baseGlow: 0.12,
      pupilBiasX: 60,
      pupilBiasY: 59
    },
    bodyBias: { softness: 0.95, saturation: 1.15, warmth: 1, motion: 1.18 }
  },
  shy_soft: {
    persona: "shy_soft",
    label: "Shy Soft",
    description: "Tender, hesitant, and deeply sweet.",
    eyeDNA: {
      baseShape: "droplet",
      irisStyle: "glass",
      pupilStyle: "dot",
      eyelidStyle: "soft",
      highlightStyle: "single",
      symmetryMode: "mirrored",
      rarityFx: "none",
      temperament: "shy_soft",
      spacingRatio: 0.88,
      pupilSize: 0.92,
      blinkSpeed: 7,
      eyelidOpenRatio: 0.94,
      gazeDrift: 0.25,
      highlightIntensity: 0.72,
      baseEyeScale: 0.96,
      basePupilScale: 0.92,
      baseGlow: 0.05,
      pupilBiasX: 56,
      pupilBiasY: 61
    },
    bodyBias: { softness: 1.12, saturation: 0.9, warmth: 0.94, motion: 0.88 }
  },
  brave_warm: {
    persona: "brave_warm",
    label: "Brave Warm",
    description: "Protective, clear-eyed, and strongly affectionate.",
    eyeDNA: {
      baseShape: "soft-almond",
      irisStyle: "luminous",
      pupilStyle: "large-dot",
      eyelidStyle: "none",
      highlightStyle: "double",
      symmetryMode: "mirrored",
      rarityFx: "sparkle",
      temperament: "brave_warm",
      spacingRatio: 0.64,
      pupilSize: 1.02,
      blinkSpeed: 5.6,
      eyelidOpenRatio: 1.01,
      gazeDrift: 0.9,
      highlightIntensity: 1.02,
      baseEyeScale: 1.04,
      basePupilScale: 1.02,
      baseGlow: 0.11,
      pupilBiasX: 59,
      pupilBiasY: 59
    },
    bodyBias: { softness: 0.98, saturation: 1.04, warmth: 1.12, motion: 1.02 }
  }
};

export function clampScore(value: number) {
  return Math.max(0, Math.min(10, value));
}

export function mergePersonaScoreDelta(base: PersonaScores, delta: Partial<PersonaScores>) {
  return {
    warmth: clampScore(base.warmth + (delta.warmth ?? 0)),
    playfulness: clampScore(base.playfulness + (delta.playfulness ?? 0)),
    curiosity: clampScore(base.curiosity + (delta.curiosity ?? 0)),
    calm: clampScore(base.calm + (delta.calm ?? 0)),
    boldness: clampScore(base.boldness + (delta.boldness ?? 0)),
    sensitivity: clampScore(base.sensitivity + (delta.sensitivity ?? 0))
  };
}

export function resolvePersonaArchetype(scores: PersonaScores): PersonaArchetypeId {
  const candidates: Record<PersonaArchetypeId, number> = {
    gentle_playful: scores.warmth * 1.2 + scores.playfulness * 1.15 + scores.sensitivity * 0.45,
    calm_sensitive: scores.calm * 1.2 + scores.sensitivity * 1.2 + scores.warmth * 0.35,
    curious_chaotic: scores.curiosity * 1.25 + scores.playfulness * 0.75 + (10 - scores.calm) * 0.8,
    shy_soft: scores.sensitivity * 1.2 + scores.calm * 0.9 + (10 - scores.boldness) * 0.85,
    brave_warm: scores.boldness * 1.2 + scores.warmth * 1 + scores.playfulness * 0.25
  };

  return (Object.entries(candidates).sort((left, right) => right[1] - left[1])[0]?.[0] ?? "gentle_playful") as PersonaArchetypeId;
}

export function getDefaultEyeDNAForPersona(persona: PersonaArchetypeId): EyeDNA {
  return personalityMap[persona].eyeDNA;
}
