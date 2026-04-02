"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { supabase } from "@/lib/supabase";
import { normalizeEyeDNA } from "@/lib/pet/eyeDnaEngine";
import { clearActivePetConfigFromStorage, loadActivePetConfigFromStorage, saveActivePetConfigToStorage } from "@/lib/pet/petConfigStorage";
import { getRenderPersonaFromQuizPersona } from "@/lib/pet/personaResolver";
import type { ActivePetConfig } from "@/lib/pet/types";

export type PetConfigSyncStatus = "ready" | "previewing" | "applied" | "restored";
export type PetConfigSourceStatus = "loading_cloud" | "loaded_cloud" | "using_local_fallback" | "failed_cloud_load";
export type PetConfigRealtimeStatus = "connecting" | "connected" | "update_received" | "disconnected";

type PetConfigStoreState = {
  activePetConfig: ActivePetConfig;
  syncStatus: PetConfigSyncStatus;
  committedStatus: Exclude<PetConfigSyncStatus, "previewing">;
  sourceStatus: PetConfigSourceStatus;
  realtimeStatus: PetConfigRealtimeStatus;
  hydrated: boolean;
};

let storeState: PetConfigStoreState | null = null;
const listeners = new Set<() => void>();
const PET_ID = "demo-pet-001";
let cloudLoadStarted = false;
let realtimeChannel: ReturnType<typeof supabase.channel> | null = null;
let realtimeSubscriberCount = 0;

function emitChange() {
  listeners.forEach((listener) => listener());
}

function setStoreState(nextState: PetConfigStoreState) {
  if (
    storeState != null &&
    storeState.activePetConfig === nextState.activePetConfig &&
    storeState.syncStatus === nextState.syncStatus &&
    storeState.committedStatus === nextState.committedStatus &&
    storeState.sourceStatus === nextState.sourceStatus &&
    storeState.realtimeStatus === nextState.realtimeStatus &&
    storeState.hydrated === nextState.hydrated
  ) {
    return;
  }

  storeState = nextState;
  emitChange();
}

function ensureState(fallbackConfig: ActivePetConfig) {
  if (storeState == null) {
    storeState = {
      activePetConfig: fallbackConfig,
      syncStatus: "ready",
      committedStatus: "ready",
      sourceStatus: "loading_cloud",
      realtimeStatus: "connecting",
      hydrated: false
    };
  }

  return storeState;
}

export function initializePetConfigStore(fallbackConfig: ActivePetConfig) {
  const current = ensureState(fallbackConfig);
  if (current.hydrated) return;

  const savedConfig = loadActivePetConfigFromStorage();
  if (savedConfig) {
    setStoreState({
      ...current,
      activePetConfig: savedConfig,
      syncStatus: "restored",
      committedStatus: "restored",
      sourceStatus: "loading_cloud",
      realtimeStatus: current.realtimeStatus,
      hydrated: true
    });
  } else {
    setStoreState({
      ...current,
      activePetConfig: fallbackConfig,
      syncStatus: "ready",
      committedStatus: "ready",
      sourceStatus: "loading_cloud",
      realtimeStatus: current.realtimeStatus,
      hydrated: true
    });
  }
}

export async function loadPetConfigFromCloud(fallbackConfig: ActivePetConfig) {
  if (cloudLoadStarted) return;
  cloudLoadStarted = true;

  ensureState(fallbackConfig);
  console.log("loading pet config", { petId: PET_ID });

  const localConfig = loadActivePetConfigFromStorage();
  const localFallback = localConfig ?? fallbackConfig;

  const { data, error } = await supabase
    .from("pet_configs")
    .select("pet_id, version, persona_id, eye_preset_id, eye_dna_json, updated_at")
    .eq("pet_id", PET_ID)
    .maybeSingle();

  if (error) {
    console.log("failed to load pet config", error);
    setStoreState({
      ...(storeState ?? ensureState(localFallback)),
      activePetConfig: localFallback,
      sourceStatus: "failed_cloud_load",
      hydrated: true
    });
    return;
  }

  if (!data) {
    setStoreState({
      ...(storeState ?? ensureState(localFallback)),
      activePetConfig: localFallback,
      sourceStatus: "using_local_fallback",
      hydrated: true
    });
    return;
  }

  const cloudConfig = mapSupabaseRowToActivePetConfig(data, localConfig);
  console.log("loaded pet config", cloudConfig);
  saveActivePetConfigToStorage(cloudConfig);
  setStoreState({
    ...(storeState ?? ensureState(cloudConfig)),
    activePetConfig: cloudConfig,
    syncStatus: "restored",
    committedStatus: "restored",
    sourceStatus: "loaded_cloud",
    hydrated: true
  });
}

function startPetConfigRealtime(fallbackConfig: ActivePetConfig) {
  const current = ensureState(fallbackConfig);
  if (realtimeChannel) return;

  setStoreState({
    ...current,
    realtimeStatus: "connecting"
  });

  realtimeChannel = supabase
    .channel(`pet-config:${PET_ID}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "pet_configs",
        filter: `pet_id=eq.${PET_ID}`
      },
      (payload) => {
        console.log("realtime payload received", payload);

        if (payload.eventType !== "INSERT" && payload.eventType !== "UPDATE") {
          return;
        }

        const nextRow = payload.new as
          | {
              pet_id: string;
              version: number;
              persona_id: string;
              eye_preset_id: string;
              eye_dna_json: ActivePetConfig["eyeDNA"];
              updated_at: string;
            }
          | undefined;

        if (!nextRow || nextRow.pet_id !== PET_ID) {
          return;
        }

        const localConfig = loadActivePetConfigFromStorage();
        const nextConfig = mapSupabaseRowToActivePetConfig(nextRow, localConfig);
        console.log("active pet config updated from realtime", nextConfig);
        saveActivePetConfigToStorage(nextConfig);
        setStoreState({
          ...(storeState ?? ensureState(nextConfig)),
          activePetConfig: nextConfig,
          syncStatus: "restored",
          committedStatus: "restored",
          sourceStatus: "loaded_cloud",
          realtimeStatus: "update_received",
          hydrated: true
        });
      }
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        console.log("realtime connected", { petId: PET_ID });
        if (storeState == null) return;
        setStoreState({
          ...storeState,
          realtimeStatus: "connected"
        });
        return;
      }

      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
        console.log("realtime disconnected", { petId: PET_ID, status });
        if (storeState == null) return;
        setStoreState({
          ...storeState,
          realtimeStatus: "disconnected"
        });
      }
    });
}

function stopPetConfigRealtime() {
  if (!realtimeChannel) return;

  const channel = realtimeChannel;
  realtimeChannel = null;
  console.log("realtime disconnected", { petId: PET_ID, status: "cleanup" });
  if (storeState != null) {
    setStoreState({
      ...storeState,
      realtimeStatus: "disconnected"
    });
  }
  void supabase.removeChannel(channel);
}

export function applyPetConfig(config: ActivePetConfig) {
  if (storeState == null) {
    setStoreState({
      activePetConfig: config,
      syncStatus: "applied",
      committedStatus: "applied",
      sourceStatus: "loaded_cloud",
      realtimeStatus: "connecting",
      hydrated: true
    });
  } else {
    setStoreState({
      ...storeState,
      activePetConfig: config,
      syncStatus: "applied",
      committedStatus: "applied",
      sourceStatus: storeState.sourceStatus,
      hydrated: true
    });
  }

  saveActivePetConfigToStorage(config);
}

export function resetPetConfig(fallbackConfig: ActivePetConfig) {
  clearActivePetConfigFromStorage();
  const current = ensureState(fallbackConfig);
  setStoreState({
    activePetConfig: fallbackConfig,
    syncStatus: "ready",
    committedStatus: "ready",
    sourceStatus: "using_local_fallback",
    realtimeStatus: current.realtimeStatus,
    hydrated: true
  });
}

export function setPetConfigPreviewing(isPreviewing: boolean) {
  if (storeState == null) return;
  setStoreState({
    ...storeState,
    syncStatus: isPreviewing ? "previewing" : storeState.committedStatus
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  if (storeState == null) {
    throw new Error("Pet config store accessed before initialization.");
  }

  return storeState;
}

function getServerSnapshot(fallbackConfig: ActivePetConfig) {
  return ensureState(fallbackConfig);
}

export function usePetConfigStore(fallbackConfig: ActivePetConfig) {
  ensureState(fallbackConfig);

  useLayoutEffect(() => {
    initializePetConfigStore(fallbackConfig);
  }, [fallbackConfig]);

  useEffect(() => {
    void loadPetConfigFromCloud(fallbackConfig);
  }, [fallbackConfig]);

  useEffect(() => {
    realtimeSubscriberCount += 1;
    startPetConfigRealtime(fallbackConfig);

    return () => {
      realtimeSubscriberCount -= 1;
      if (realtimeSubscriberCount <= 0) {
        realtimeSubscriberCount = 0;
        stopPetConfigRealtime();
      }
    };
  }, [fallbackConfig]);

  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => getServerSnapshot(fallbackConfig)
  );
}

function mapSupabaseRowToActivePetConfig(
  row: {
    pet_id: string;
    version: number;
    persona_id: string;
    eye_preset_id: string;
    eye_dna_json: ActivePetConfig["eyeDNA"];
    updated_at: string;
  },
  localConfig: ActivePetConfig | null
): ActivePetConfig {
  const personaId = row.persona_id as ActivePetConfig["personaId"];

  return {
    version: 1,
    personaId,
    renderPersonaId: getRenderPersonaFromQuizPersona(personaId),
    eyePresetId: row.eye_preset_id,
    eyeDNA: normalizeEyeDNA({
      ...(row.eye_dna_json as Partial<ActivePetConfig["eyeDNA"]>),
      temperament: personaId
    }),
    quizAnswers: localConfig?.personaId === personaId ? localConfig.quizAnswers : {},
    updatedAt: row.updated_at
  };
}
