import {
  CLOSE_SPACING_EYE_PRESET,
  EXTRA_CLOSE_SPACING_EYE_PRESET,
  getEyeLayoutPresetById,
  ORIGINAL_SPACING_EYE_PRESET,
  type EyeLayoutPreset,
  type EyeLayoutPresetId
} from "@ai-pet/shared";

const personaToPresetMap: Record<string, EyeLayoutPresetId> = {
  gentle_playful: CLOSE_SPACING_EYE_PRESET.id,
  calm_observant: ORIGINAL_SPACING_EYE_PRESET.id,
  calm_sensitive: ORIGINAL_SPACING_EYE_PRESET.id,
  curious_weird: EXTRA_CLOSE_SPACING_EYE_PRESET.id,
  curious_chaotic: EXTRA_CLOSE_SPACING_EYE_PRESET.id,
  shy_soft: ORIGINAL_SPACING_EYE_PRESET.id,
  brave_warm: CLOSE_SPACING_EYE_PRESET.id
};

export function getEyePresetFromPersona(personaId: string): EyeLayoutPreset {
  const presetId = personaToPresetMap[personaId] ?? ORIGINAL_SPACING_EYE_PRESET.id;
  return getEyeLayoutPresetById(presetId);
}
