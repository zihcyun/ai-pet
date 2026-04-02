export type EyeLayoutPreset = {
  id: string;
  name: string;
  spacingRatio: number;
  eyeScale: number;
};

export const ORIGINAL_SPACING_EYE_PRESET: EyeLayoutPreset = {
  id: "original_spacing",
  name: "Original Spacing",
  spacingRatio: 1,
  eyeScale: 1.0
};

export const CLOSE_SPACING_EYE_PRESET: EyeLayoutPreset = {
  id: "eye_close_spacing_v1",
  name: "Close Spacing",
  spacingRatio: 0.5,
  eyeScale: 1.0
};

export const EXTRA_CLOSE_SPACING_EYE_PRESET: EyeLayoutPreset = {
  id: "extra_close_spacing",
  name: "Extra Close",
  spacingRatio: 0.25,
  eyeScale: 1.0
};

// Future setup-app preset selection should read from this shared list and persist the chosen preset id on PetProfile.
export const eyeLayoutPresets = [
  ORIGINAL_SPACING_EYE_PRESET,
  CLOSE_SPACING_EYE_PRESET,
  EXTRA_CLOSE_SPACING_EYE_PRESET
] as const;

export type EyeLayoutPresetId = (typeof eyeLayoutPresets)[number]["id"];

export function getEyeLayoutPresetById(presetId: EyeLayoutPresetId) {
  return eyeLayoutPresets.find((preset) => preset.id === presetId) ?? ORIGINAL_SPACING_EYE_PRESET;
}
