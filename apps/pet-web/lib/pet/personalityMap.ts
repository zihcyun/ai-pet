import type { PersonaArchetypeId } from "@ai-pet/shared";
import { personalityMap } from "@ai-pet/shared";

export type PersonaId = PersonaArchetypeId;
export type PersonalityProfile = (typeof personalityMap)[PersonaId];

export { personalityMap };

export function getEyeDnaStorageKey(persona: PersonaId, profileId?: string) {
  if (profileId) return `ai-pet-ball:eye-dna:profile:${profileId}`;
  return `ai-pet-ball:eye-dna:${persona}`;
}
