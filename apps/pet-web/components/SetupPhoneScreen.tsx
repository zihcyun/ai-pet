"use client";

import { useEffect, useMemo, useState } from "react";
import { EyeSphere } from "@/components/EyeSphere";
import { supabase } from "@/lib/supabase";
import { buildActivePetConfig } from "@/lib/pet/eyeDNAResolver";
import { quizQuestions } from "@/lib/pet/personaQuizData";
import { getPersonaFromTraits, getTraitsFromQuizAnswers } from "@/lib/pet/personaResolver";
import type { PetConfigSyncStatus } from "@/lib/pet/petConfigStore";
import type { ResolvedPetVisualState } from "@/lib/pet/resolvePetVisualState";
import type { ActivePetConfig, QuizAnswers } from "@/lib/pet/types";
import { cn } from "@/lib/utils";

type PairingState = "idle_sleep" | "pairing_detected" | "pairing_sheet_open" | "connecting" | "onboarding_persona" | "generated_reveal" | "activated";

type SetupPhoneScreenProps = {
  appliedPetConfig: ActivePetConfig;
  pairingState: PairingState;
  syncStatus: PetConfigSyncStatus;
  visualState: ResolvedPetVisualState;
  onApplyConfig: (config: ActivePetConfig) => void;
  onResetConfig: () => void;
  onPreviewStateChange: (isPreviewing: boolean) => void;
  onConnectPet: () => void;
  onDismissPairing: () => void;
  onCompleteOnboarding: () => void;
  isSetupCompleted: boolean;
};

type CloudSaveStatus = "idle" | "saving" | "saved" | "error";

export function SetupPhoneScreen({
  appliedPetConfig,
  pairingState,
  syncStatus,
  visualState,
  onApplyConfig,
  onResetConfig,
  onPreviewStateChange,
  onConnectPet,
  onDismissPairing,
  onCompleteOnboarding,
  isSetupCompleted
}: SetupPhoneScreenProps) {
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswers>(appliedPetConfig.quizAnswers);
  const [setupStepIndex, setSetupStepIndex] = useState(resolveSetupStepIndex(appliedPetConfig.quizAnswers));
  const [justApplied, setJustApplied] = useState(false);
  const [cloudSaveStatus, setCloudSaveStatus] = useState<CloudSaveStatus>("idle");

  const personalityTraits = useMemo(() => getTraitsFromQuizAnswers(quizAnswers), [quizAnswers]);
  const livePreviewPersonaId = useMemo(() => getPersonaFromTraits(personalityTraits), [personalityTraits]);
  const livePreviewConfig = useMemo(
    () =>
      buildActivePetConfig({
        personaId: livePreviewPersonaId,
        quizAnswers,
        traits: personalityTraits,
        updatedAt: appliedPetConfig.updatedAt
      }),
    [appliedPetConfig.updatedAt, livePreviewPersonaId, personalityTraits, quizAnswers]
  );
  const isSetupComplete = quizQuestions.every((question) => Boolean(quizAnswers[question.id]));
  const hasPendingChanges = JSON.stringify(quizAnswers) !== JSON.stringify(appliedPetConfig.quizAnswers);
  const currentQuestion = quizQuestions[setupStepIndex];
  const showQuestionnaire = pairingState === "onboarding_persona";
  const showRevealScreen = pairingState === "generated_reveal" || pairingState === "activated";
  const showPairingSheet = pairingState === "pairing_sheet_open" || pairingState === "connecting";
  const isFirstQuestion = setupStepIndex === 0;
  const isLastQuestion = setupStepIndex === quizQuestions.length - 1;
  const isCurrentQuestionAnswered = Boolean(quizAnswers[currentQuestion.id]);
  const showBackButton = setupStepIndex > 0;
  const showGenerateButton = setupStepIndex === quizQuestions.length - 1;

  useEffect(() => {
    setQuizAnswers(appliedPetConfig.quizAnswers);
    setSetupStepIndex(resolveSetupStepIndex(appliedPetConfig.quizAnswers));
    setJustApplied(false);
  }, [appliedPetConfig.updatedAt, appliedPetConfig.quizAnswers]);

  useEffect(() => {
    if (pairingState !== "onboarding_persona") return;
    setQuizAnswers({});
    setSetupStepIndex(0);
    setJustApplied(false);
    setCloudSaveStatus("idle");
  }, [pairingState]);

  useEffect(() => {
    onPreviewStateChange(hasPendingChanges);
  }, [hasPendingChanges, onPreviewStateChange]);

  useEffect(() => {
    console.log("[emotion] phone pet updated", {
      visualEmotion: visualState.visualEmotion,
      eyeStyleId: visualState.eyeStyleId,
      eyeEmotion: visualState.eyeEmotion
    });
  }, [visualState.eyeEmotion, visualState.eyeStyleId, visualState.visualEmotion]);

  function handleQuizAnswer(questionId: string, optionId: string) {
    setQuizAnswers((current) => ({
      ...current,
      [questionId]: optionId
    }));
    setJustApplied(false);
    setCloudSaveStatus("idle");
    if (!isLastQuestion) {
      setSetupStepIndex((current) => Math.min(quizQuestions.length - 1, current + 1));
    }
  }

  async function applyCurrentPreview() {
    const nextConfig = {
      ...livePreviewConfig,
      updatedAt: new Date().toISOString()
    };
    const eyeDnaJson = buildCloudEyeDna(nextConfig);

    onApplyConfig(nextConfig);
    onCompleteOnboarding();
    setJustApplied(true);
    setCloudSaveStatus("saving");

    const petId = "demo-pet-001";
    const payload = {
      pet_id: petId,
      version: nextConfig.version,
      persona_id: nextConfig.personaId,
      eye_preset_id: nextConfig.eyePresetId,
      eye_dna_json: eyeDnaJson,
      updated_at: nextConfig.updatedAt
    };

    console.log("save started", payload);

    const { error } = await supabase.from("pet_configs").upsert(payload, {
      onConflict: "pet_id"
    });

    if (error) {
      console.log("save error", error);
      setCloudSaveStatus("error");
      return;
    }

    console.log("save success", payload);
    setCloudSaveStatus("saved");
  }

  return (
    <section className="glass-panel flex min-h-0 flex-col rounded-[1.75rem] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="surface-label">Companion App</p>
          <h2 className="surface-title">Shape your pet’s personality</h2>
        </div>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-[332px] flex-1 items-center pt-4 md:pt-5">
        <div
          className={cn(
            "w-full rounded-[2.05rem]",
            showRevealScreen
              ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.055),rgba(255,255,255,0.015))] p-[5px] shadow-[0_26px_70px_rgba(0,0,0,0.28),inset_0_0_0_1px_rgba(255,255,255,0.08)]"
              : "bg-white/[0.035] p-2 shadow-[0_22px_60px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.04)]"
          )}
        >
          <div
            className={cn(
              "relative aspect-[9/19] overflow-hidden rounded-[1.75rem] bg-transparent",
              showRevealScreen ? "bg-[#04070d] p-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]" : "p-3.5"
            )}
          >
            <div className="relative flex h-full flex-col">
              {showQuestionnaire ? (
                <div className="flex h-full flex-col transition-all duration-500 ease-out">
                  <div className="relative z-10 flex justify-center gap-2 pt-1">
                    {quizQuestions.map((question, index) => {
                      const isActive = index === setupStepIndex;

                      return (
                        <span
                          key={question.id}
                          className={cn(
                            "h-[6px] w-[6px] rounded-full transition-all duration-300",
                            isActive
                              ? "bg-white/95"
                              : "bg-white/35"
                          )}
                        />
                      );
                    })}
                  </div>

                  <div className="flex flex-1 flex-col justify-center py-6">
                    <div className="rounded-[1.35rem] bg-white/[0.045] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
                      <p className="text-xs uppercase tracking-[0.22em] text-white/45">Question</p>
                      <h3 className="mt-1.5 text-[17px] font-semibold leading-6 text-white">{currentQuestion.prompt}</h3>
                      <div className="mt-3 space-y-2">
                        {currentQuestion.options.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => handleQuizAnswer(currentQuestion.id, option.id)}
                            className={cn(
                              "w-full rounded-[1.05rem] px-4 py-2.5 text-left text-sm transition",
                              quizAnswers[currentQuestion.id] === option.id
                                ? "bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                                : "bg-white/[0.04] text-white/75 hover:bg-white/[0.08] hover:text-white"
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={cn("pt-2", !showBackButton && !showGenerateButton ? "min-h-[1.5rem]" : showGenerateButton ? "grid grid-cols-2 gap-2" : "")}>
                    {showBackButton ? (
                      <button
                        type="button"
                        onClick={() => setSetupStepIndex((current) => Math.max(0, current - 1))}
                        className="rounded-[1rem] bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-white/[0.09] hover:text-white"
                      >
                        Back
                      </button>
                    ) : null}

                    {showGenerateButton ? (
                      <button
                        type="button"
                        onClick={applyCurrentPreview}
                        disabled={!isCurrentQuestionAnswered || !isSetupComplete}
                        className={cn(
                          "rounded-[1rem] px-4 py-2.5 text-sm font-semibold transition",
                          isCurrentQuestionAnswered && isSetupComplete
                            ? "bg-white text-[#091019] hover:bg-white/90"
                            : "cursor-not-allowed bg-white/[0.03] text-white/30"
                        )}
                      >
                        Generate
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div
                className={cn(
                  "absolute inset-0 flex flex-col items-center justify-center px-5 text-center transition-all duration-700 ease-out",
                  showRevealScreen ? "opacity-100" : "pointer-events-none opacity-0"
                )}
              >
                <div className="absolute inset-0 rounded-[1.75rem] bg-[radial-gradient(circle_at_top,rgba(145,226,255,0.18),transparent_28%),radial-gradient(circle_at_bottom,rgba(255,255,255,0.08),transparent_40%),linear-gradient(180deg,rgba(7,11,18,0.96),rgba(3,6,12,0.98))]" />
                <div className="absolute inset-x-10 top-[14%] h-20 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14),transparent_72%)] blur-3xl" />
                <div
                  className={cn(
                    "relative z-10 flex h-full w-full flex-col items-center justify-start px-1 pb-9 pt-14 transition-all duration-700 ease-out",
                    showRevealScreen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  )}
                >
                  <div className="phone-hero-group">
                    <div className="flex w-full flex-col items-center">
                      <p
                        className={cn(
                          "max-w-[210px] text-center text-[18px] leading-6 text-white/92 transition-all duration-700 ease-out",
                          showRevealScreen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                        )}
                      >
                        Welcome, your soulmate has come to Earth.
                      </p>
                    </div>
                    <div
                      className={cn(
                        "phone-pet-stage transition-all duration-700 ease-out [transition-delay:120ms]",
                        showRevealScreen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                      )}
                    >
                      <div className="phone-pet-wrapper">
                        <EyeSphere
                          speakingLevel={0}
                          eyeDNA={appliedPetConfig.eyeDNA}
                          visualState={visualState}
                          pairingState="generated_reveal"
                          sizeClassName="h-[192px] w-[192px] max-w-none md:h-[192px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {!showQuestionnaire && !showRevealScreen ? (
                <div className="flex h-full flex-col">
                  <div className="phone-home-screen mt-2 flex-1 rounded-[1.6rem] p-0 grayscale brightness-[0.6]">
                    <div className="phone-status-bar">
                      <span>9:41</span>
                      <div className="phone-status-icons">
                        <span className="phone-status-dot" />
                        <span className="phone-status-dot" />
                        <span className="phone-status-pill" />
                      </div>
                    </div>

                    <div className="app-grid">
                      {[
                        "Mail",
                        "Maps",
                        "Home",
                        "Camera",
                        "Notes",
                        "Clock",
                        "Music",
                        "Health",
                        "Files",
                        "Store",
                        "Books",
                        "AI Pet"
                      ].map((app, index) => (
                        <div key={app} className="app-slot">
                          <div className={cn("app-icon", index === 11 && "app-icon-featured")} />
                          <span className="app-label">{app}</span>
                        </div>
                        ))}
                    </div>

                    <div className="dock">
                      {["Phone", "Safari", "Messages", "Music"].map((app) => (
                        <div key={app} className="app-slot">
                          <div className="app-icon dock-icon" />
                          <span className="app-label">{app}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
              <p className="hidden mt-2 text-center text-xs text-white/55">
                {cloudSaveStatus === "saving"
                  ? "Saving..."
                  : cloudSaveStatus === "saved"
                    ? "Saved to cloud"
                    : cloudSaveStatus === "error"
                      ? "Failed to save"
                      : " "}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCloudSaveStatus("idle");
                  onResetConfig();
                }}
                className="hidden mt-2 rounded-[1rem] bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white/75 transition hover:bg-white/[0.08] hover:text-white"
              >
                Start over
              </button>

              <p className="hidden mt-3 text-center text-xs text-white/45">
                {justApplied ? "Your pet is ready." : hasPendingChanges ? "Your pet preview is updating." : syncStatusLabel(syncStatus)}
              </p>
            </div>

            {showPairingSheet ? (
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20">
                <div
                  className={cn(
                    "pairing-sheet pointer-events-auto rounded-[1.55rem] bg-[linear-gradient(180deg,rgba(22,31,42,0.96),rgba(10,15,23,0.98))] p-4 shadow-[0_28px_70px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.05)] transition-all duration-500 ease-out",
                    pairingState === "connecting" ? "translate-y-0 opacity-100" : "translate-y-0 opacity-100"
                  )}
                >
                  <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/12" />
                  <div className="flex items-start gap-3">
                    <div className="mt-1 h-11 w-11 shrink-0 rounded-[1.2rem] bg-[radial-gradient(circle_at_top,rgba(141,230,255,0.4),rgba(255,255,255,0.04))]" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">AI Pet</p>
                      <p className="mt-1 text-sm leading-5 text-white/58">
                        {pairingState === "connecting" ? "A quiet companion is joining your phone." : "A quiet companion is ready to connect."}
                      </p>
                    </div>
                  </div>
                  {pairingState === "connecting" ? (
                    <div className="mt-4 rounded-[1rem] bg-white/[0.05] px-4 py-3 text-center text-sm text-white/70">
                      Connecting...
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onConnectPet}
                        className="rounded-[1rem] bg-white px-4 py-2.5 text-sm font-semibold text-[#091019] transition hover:bg-white/90"
                      >
                        Connect
                      </button>
                      <button
                        type="button"
                        onClick={onDismissPairing}
                        className="rounded-[1rem] bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white/72 transition hover:bg-white/[0.1] hover:text-white"
                      >
                        Not now
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function buildCloudEyeDna(config: ActivePetConfig) {
  // Keep the cloud payload DNA-first so the future setup app can sync a full eye definition,
  // while `eye_preset_id` remains available as a lightweight taxonomy or migration hint.
  return {
    ...config.eyeDNA
  };
}

function resolveSetupStepIndex(answers: QuizAnswers) {
  const firstIncompleteIndex = quizQuestions.findIndex((question) => !answers[question.id]);
  return firstIncompleteIndex === -1 ? quizQuestions.length - 1 : firstIncompleteIndex;
}

function syncStatusLabel(syncStatus: PetConfigSyncStatus) {
  switch (syncStatus) {
    case "previewing":
      return "Previewing";
    case "applied":
      return "Saved";
    case "restored":
      return "Restored";
    default:
      return "Ready";
  }
}

function getPhoneLandingCopy(pairingState: PairingState, isSetupCompleted: boolean) {
  if (pairingState === "connecting") return "Your phone found the pet. Stay close while the connection settles.";
  if (pairingState === "pairing_sheet_open") return "A pairing card is ready to connect this companion.";
  if (isSetupCompleted) return "This companion remembers a personality, but it still waits for a fresh connection.";
  return "When the pet is nearby, press its button to begin a calm first pairing.";
}
