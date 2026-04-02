import type { ActivePetConfig } from "@/lib/pet/types";

const ACTIVE_PET_CONFIG_STORAGE_KEY = "ai-pet-ball:active-pet-config:v1";

// Local mock today. Future setup-app or backend sync should replace this storage boundary with a remote adapter.
export function loadActivePetConfigFromStorage(): ActivePetConfig | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(ACTIVE_PET_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActivePetConfig;
    if (parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveActivePetConfigToStorage(config: ActivePetConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_PET_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearActivePetConfigFromStorage() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACTIVE_PET_CONFIG_STORAGE_KEY);
}
