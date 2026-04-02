import type { EyeDNA, PersonaArchetypeId } from "./eye-dna";
import type { PersonaScores } from "./persona";
import { buildEyeDnaFromPersonaScores } from "./eye-generator";
import { personalityMap } from "./persona";

export type PetProfile = {
  id: string;
  name: string;
  personaArchetype: PersonaArchetypeId;
  personaLabel: string;
  personaDescription: string;
  personaScores: PersonaScores;
  eyeDNA: EyeDNA;
  source: "setup-app";
  createdAt: string;
  updatedAt: string;
};

export type CreatePetProfileInput = {
  name: string;
  personaScores: PersonaScores;
};

export function createPetProfileDraft(input: CreatePetProfileInput): Omit<PetProfile, "id" | "createdAt" | "updatedAt"> {
  const generated = buildEyeDnaFromPersonaScores(input.personaScores);
  const archetype = personalityMap[generated.persona];

  return {
    name: input.name.trim() || "My AI Pet",
    personaArchetype: generated.persona,
    personaLabel: archetype.label,
    personaDescription: archetype.description,
    personaScores: input.personaScores,
    eyeDNA: generated.eyeDNA,
    source: "setup-app"
  };
}
