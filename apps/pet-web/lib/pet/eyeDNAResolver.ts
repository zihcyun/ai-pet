import type { PetProfile } from "@ai-pet/shared";
import { getEyePresetFromPersona } from "@/lib/pet/eyeLayoutPersonaMap";
import { getEyeDNAFromPersona, normalizeEyeDNA } from "@/lib/pet/eyeDnaEngine";
import type { PersonaId } from "@/lib/pet/personalityMap";
import { getQuizPersonaFromRenderPersona, getRenderPersonaFromQuizPersona } from "@/lib/pet/personaResolver";
import type { ActivePetConfig, QuizAnswers, QuizPersonaId, QuizTraitScores } from "@/lib/pet/types";

export function buildActivePetConfig(args: {
  personaId: QuizPersonaId;
  quizAnswers: QuizAnswers;
  traits?: QuizTraitScores;
  updatedAt?: string;
}): ActivePetConfig {
  const renderPersonaId = getRenderPersonaFromQuizPersona(args.personaId);
  const eyePresetId = getEyePresetFromPersona(args.personaId).id;

  return {
    version: 1,
    personaId: args.personaId,
    renderPersonaId,
    eyePresetId,
    eyeDNA: getEyeDNAFromPersona(args.personaId, args.traits),
    quizAnswers: args.quizAnswers,
    updatedAt: args.updatedAt ?? new Date().toISOString()
  };
}

export function buildDefaultActivePetConfig(): ActivePetConfig {
  return buildActivePetConfig({
    personaId: "gentle_playful",
    quizAnswers: {}
  });
}

export function buildFallbackConfigFromInitialProfile(initialProfile: PetProfile | null): ActivePetConfig {
  if (!initialProfile) return buildDefaultActivePetConfig();

  const renderPersonaId = initialProfile.personaArchetype as PersonaId;
  const personaId = getQuizPersonaFromRenderPersona(renderPersonaId);
  const eyePresetId = getEyePresetFromPersona(personaId).id;

  return {
    version: 1,
    personaId,
    renderPersonaId,
    eyePresetId,
    eyeDNA: normalizeEyeDNA({
      ...(initialProfile.eyeDNA as Partial<ActivePetConfig["eyeDNA"]>),
      temperament: personaId
    }),
    quizAnswers: {},
    updatedAt: initialProfile.updatedAt
  };
}
