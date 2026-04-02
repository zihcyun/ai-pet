"use client";

import type { BodyStyleId } from "@/lib/pet/bodyStyleLibrary";
import { EyeSphere } from "@/components/EyeSphere";
import type { EyeEmotion } from "@/lib/pet/emotionOverlay";
import type { ActivePetConfig } from "@/lib/pet/types";
import type { ResolvedPetVisualState } from "@/lib/pet/resolvePetVisualState";
import type { Emotion } from "@/lib/types";
import { cn, formatDurationMs } from "@/lib/utils";

type PairingState = "idle_sleep" | "pairing_detected" | "pairing_sheet_open" | "connecting" | "onboarding_persona" | "generated_reveal" | "activated";

type PetScreenProps = {
  activePetConfig: ActivePetConfig;
  pairingState: PairingState;
  onPressHardwareButton: () => void;
  syncStatusLabel: string;
  configSourceLabel: string;
  realtimeStatusLabel: string;
  activeEyeEmotion: EyeEmotion;
  onEyeEmotionChange: (emotion: EyeEmotion) => void;
  speakingLevel: number;
  visualState: ResolvedPetVisualState;
  status: string;
  emotion: Emotion;
  transcript: string;
  petReply: string;
  errorMessage: string;
  statusText: string;
  statusTone: string;
  isBusy: boolean;
  textInput: string;
  onTextInputChange: (value: string) => void;
  onTextSubmit: () => void;
  onPromptSelect: (prompt: string) => void;
  onToggleVoiceCapture: () => void;
  voiceState: string;
  debug: {
    inputMode: string;
    replySource: string;
    emotionSource: string;
    expressionSource: string;
    visualSource: string;
    rendererMode: string;
    livePersona: string;
    appliedPersona: string;
    currentEyePreset: string;
    fallback: boolean;
    visualLock: boolean;
    latencyMs: number | null;
    activeEyeDNA: string;
    appliedEyeDNA: string;
    spacingRatio: number;
    pupilSize: number;
    blinkSpeed: number;
    bodyStyleId: BodyStyleId;
    interactionId: number;
    normalizedInput: string;
    localEyeExpression: string;
    randomSeed: number;
    variantSource: string;
    lastTranscriptSource: string;
    lastEmotion: Emotion;
    lastTranscript: string;
    debugReason: string;
    debugStage: string;
    resolverPasses: number;
  };
};

export function PetScreen({
  activePetConfig,
  pairingState,
  onPressHardwareButton,
  syncStatusLabel,
  configSourceLabel,
  realtimeStatusLabel,
  activeEyeEmotion,
  onEyeEmotionChange,
  speakingLevel,
  visualState,
  status,
  emotion,
  transcript,
  petReply,
  errorMessage,
  statusText,
  statusTone,
  isBusy,
  textInput,
  onTextInputChange,
  onTextSubmit,
  onPromptSelect,
  onToggleVoiceCapture,
  voiceState,
  debug
}: PetScreenProps) {
  const showDevControls = false;
  const showSuggestionChips = false;
  const connectionLabel = getConnectionLabel(pairingState, syncStatusLabel, configSourceLabel, realtimeStatusLabel);
  const interactionEnabled = pairingState === "activated" || pairingState === "generated_reveal";
  const showHardwareButton = pairingState !== "activated" && pairingState !== "generated_reveal";
  const stageMessage = getStageMessage(pairingState, status, voiceState, petReply);
  const stageCaption = getStageCaption(pairingState, status, voiceState, petReply);

  return (
    <section className="flex min-h-0 flex-col rounded-[2.35rem] bg-[radial-gradient(circle_at_top,rgba(134,244,255,0.14),transparent_24%),radial-gradient(circle_at_bottom,rgba(111,120,255,0.12),transparent_28%),linear-gradient(180deg,#02050b_0%,#050a12_42%,#05070d_100%)] p-3 shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
      <div className="flex min-h-0 flex-1 flex-col rounded-[1.9rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.008))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.045),inset_0_-24px_80px_rgba(0,0,0,0.16)] md:p-5">
        <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="surface-label">AI Pet</p>
              <h1 className="surface-title">A quiet companion that reacts with you</h1>
            </div>
            <div className="rounded-full bg-white/[0.055] px-3 py-2 text-[11px] text-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              {connectionLabel}
            </div>
          </div>

          <div className="pet-container relative mt-4 flex min-h-[380px] flex-1 items-center justify-center overflow-hidden rounded-[2.05rem] bg-[radial-gradient(circle_at_top,rgba(144,229,255,0.08),transparent_26%),linear-gradient(180deg,#02040a_0%,#03060d_100%)] py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),inset_0_0_120px_rgba(90,170,255,0.05),0_28px_80px_rgba(0,0,0,0.42)] md:min-h-[400px]">
            <EyeSphere speakingLevel={speakingLevel} eyeDNA={activePetConfig.eyeDNA} visualState={visualState} pairingState={pairingState} />
            {showHardwareButton ? (
              <button
                type="button"
                onClick={onPressHardwareButton}
                className="press-to-pair absolute bottom-1 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full border border-white/10 bg-white/10 text-[11px] tracking-[0.2em] text-white/80 backdrop-blur-md transition hover:bg-white/15"
              >
                <span>{pairingState === "idle_sleep" ? "Press to pair" : "Pairing nearby"}</span>
              </button>
            ) : null}
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-[1.35rem] bg-white/[0.035] p-3 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_18px_50px_rgba(0,0,0,0.18)]">
              <p className="text-[17px] text-white">{stageMessage}</p>
              <p className="mt-1.5 text-sm text-white/46">{stageCaption}</p>
              {errorMessage ? <p className="mt-2 text-sm text-rose-200">{errorMessage}</p> : null}
            </div>

            {showSuggestionChips ? (
              <div className={cn("flex flex-wrap justify-center gap-1.5 transition-opacity", !interactionEnabled && "pointer-events-none opacity-40")}>
                {["I feel lonely today", "Let's do something silly", "What is that glow?"].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isBusy || !interactionEnabled}
                    onClick={() => onPromptSelect(prompt)}
                    className="rounded-full bg-white/[0.045] px-3.5 py-1.5 text-sm text-white/74 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:bg-white/[0.075] hover:text-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="rounded-[1.4rem] bg-black/20 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_18px_50px_rgba(0,0,0,0.18)]">
              <div className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
                <input
                  value={textInput}
                  onChange={(event) => onTextInputChange(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      onTextSubmit();
                    }
                  }}
                  disabled={!interactionEnabled}
                  placeholder={interactionEnabled ? "Talk to your pet..." : "Finish pairing to begin talking"}
                  className="rounded-[1.05rem] bg-white/[0.05] px-4 py-2.5 text-sm text-white outline-none placeholder:text-white/32 ring-1 ring-transparent transition focus:bg-white/[0.07] focus:ring-white/10"
                />
                <button
                  type="button"
                  disabled={isBusy || !textInput.trim() || !interactionEnabled}
                  onClick={onTextSubmit}
                  className={cn(
                    "rounded-[1.05rem] px-4 py-2.5 text-sm font-medium transition",
                    isBusy || !textInput.trim() || !interactionEnabled
                      ? "cursor-not-allowed bg-white/[0.03] text-white/28"
                      : "bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-white/[0.13]"
                  )}
                >
                  Send
                </button>
                <button
                  type="button"
                  onClick={onToggleVoiceCapture}
                  disabled={isBusy || !interactionEnabled}
                  className={cn(
                    "rounded-[1.05rem] px-4 py-2.5 text-sm font-medium transition",
                    isBusy || !interactionEnabled
                      ? "cursor-wait bg-white/[0.03] text-white/28"
                      : "bg-white/[0.06] text-white/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:bg-white/[0.1]"
                  )}
                >
                  {voiceState === "listening"
                    ? "Listening..."
                    : voiceState === "processing"
                      ? "Thinking..."
                      : voiceState === "speaking"
                        ? "Speaking..."
                      : voiceState === "unsupported"
                        ? "Voice unavailable"
                        : voiceState === "error"
                          ? "Try again"
                          : "Voice"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2.5 text-xs text-white/42">
              <span>{statusText}</span>
              <span className={cn("h-1.5 w-1.5 rounded-full", status === "done" ? "bg-emerald-300" : status === "error" ? "bg-rose-300" : "bg-white/35")} />
              <span>{interactionEnabled ? formatEmotionLine(activeEyeEmotion, emotion) : formatPairingEmotionLine(pairingState)}</span>
            </div>

            {showDevControls ? (
              <>
                <div className="flex flex-wrap gap-2">
                  {(["neutral", "happy", "sleepy", "curious", "shy", "sad", "startled"] as EyeEmotion[]).map((emotionOption) => (
                    <button
                      key={emotionOption}
                      type="button"
                      onClick={() => onEyeEmotionChange(emotionOption)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs transition",
                        activeEyeEmotion === emotionOption
                          ? "border-pulse bg-pulse/16 text-white"
                          : "border-white/10 bg-white/[0.04] text-white/70 hover:border-white/20 hover:text-white"
                      )}
                    >
                      {emotionOption}
                    </button>
                  ))}
                </div>

                <div className="rounded-[1.25rem] border border-white/10 bg-black/30 p-3 text-xs text-white/70">
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                    <span>Active persona</span>
                    <span className="text-right md:text-left">{activePetConfig.renderPersonaId}</span>
                    <span className="text-right text-white/90">Source: {configSourceLabel}</span>
                    <span>Active preset</span>
                    <span className="text-right md:text-left">{activePetConfig.eyePresetId}</span>
                    <span className="text-right text-white/90">Realtime: {realtimeStatusLabel}</span>
                    <span>Active emotion</span>
                    <span className="text-right md:text-left">{activeEyeEmotion}</span>
                    <span className="text-right text-white/90">Base DNA to overlaid DNA</span>
                    <span>Base spacingRatio</span>
                    <span className="text-right md:text-left">{activePetConfig.eyeDNA.spacingRatio.toFixed(2)}</span>
                    <span className="text-right text-white/90">Final spacing: {visualState.eyeDNA.spacingRatio.toFixed(2)}</span>
                    <span>Base pupilSize</span>
                    <span className="text-right md:text-left">{activePetConfig.eyeDNA.pupilSize.toFixed(2)}</span>
                    <span className="text-right text-white/90">Final pupilSize: {visualState.eyeDNA.pupilSize.toFixed(2)}</span>
                    <span>Base blinkSpeed</span>
                    <span className="text-right md:text-left">{activePetConfig.eyeDNA.blinkSpeed.toFixed(1)}</span>
                    <span className="text-right text-white/90">Final blink: {visualState.eyeDNA.blinkSpeed.toFixed(1)}</span>
                    <span>Base eyelidOpen</span>
                    <span className="text-right md:text-left">{activePetConfig.eyeDNA.eyelidOpenRatio.toFixed(2)}</span>
                    <span className="text-right text-white/90">Final eyelidOpen: {visualState.eyeDNA.eyelidOpenRatio.toFixed(2)}</span>
                  </div>
                </div>

                <div className="glass-panel rounded-[1.5rem] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-white/45">Device Debug</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-white/60">
                    <span className="rounded-full border border-white/10 px-3 py-1">Input: {debug.inputMode}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Reply: {debug.replySource}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Emotion source: {debug.emotionSource}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Expr source: {debug.expressionSource}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Visual source: {debug.visualSource}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Renderer: {debug.rendererMode}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Live persona: {debug.livePersona}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Applied persona: {debug.appliedPersona}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Current eye preset: {debug.currentEyePreset}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Config source: {configSourceLabel}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Realtime: {realtimeStatusLabel}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Fallback: {debug.fallback ? "true" : "false"}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Visual lock: {debug.visualLock ? "true" : "false"}</span>
                    <span className="rounded-full border border-white/10 px-3 py-1">Latency: {formatDurationMs(debug.latencyMs)}</span>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function getConnectionLabel(pairingState: PairingState, syncStatusLabel: string, configSourceLabel: string, realtimeStatusLabel: string) {
  if (pairingState === "idle_sleep") return "Sleeping";
  if (pairingState === "pairing_detected" || pairingState === "pairing_sheet_open") return "Nearby";
  if (pairingState === "connecting") return "Connecting";
  if (pairingState === "onboarding_persona") return "Personalizing";
  if (pairingState === "generated_reveal") return "Awake";
  if (realtimeStatusLabel.includes("connected")) return "Connected";
  if (configSourceLabel.includes("cloud")) return "Synced";
  if (syncStatusLabel.includes("Previewing")) return "Previewing";
  return "Local";
}

function formatEmotionLine(activeEyeEmotion: EyeEmotion, emotion: Emotion) {
  if (activeEyeEmotion === "sleepy") return "A little sleepy right now.";
  if (activeEyeEmotion === "happy") return "Feeling bright and open.";
  if (activeEyeEmotion === "curious") return "Leaning in with curiosity.";
  if (activeEyeEmotion === "shy") return "Staying gentle and close.";
  if (activeEyeEmotion === "sad") return "Holding a softer mood.";
  if (activeEyeEmotion === "startled") return "More alert for a moment.";
  if (emotion === "caring") return "Holding your words carefully.";
  return "Quietly present.";
}

function formatPairingEmotionLine(pairingState: PairingState) {
  if (pairingState === "idle_sleep") return "Waiting for a gentle wake-up.";
  if (pairingState === "pairing_detected" || pairingState === "pairing_sheet_open") return "A signal is softly reaching it.";
  if (pairingState === "connecting") return "Waking into a new bond.";
  if (pairingState === "onboarding_persona") return "Listening for the personality you choose.";
  if (pairingState === "generated_reveal") return "Arrived and looking back at you.";
  return "Quietly present.";
}

function getStageMessage(pairingState: PairingState, status: string, voiceState: string, petReply: string) {
  if (voiceState === "listening" || status === "recording") return "Your companion is listening...";
  if (voiceState === "processing" || status === "transcribing") return "Your companion is thinking...";
  if (petReply) return "Your companion replied.";
  if (pairingState === "idle_sleep") return "A quiet companion is resting nearby.";
  if (pairingState === "pairing_detected" || pairingState === "pairing_sheet_open") return "It noticed your touch.";
  if (pairingState === "connecting") return "A soft connection is forming.";
  if (pairingState === "onboarding_persona") return "Choose the mood this companion will carry.";
  if (pairingState === "generated_reveal") return "Your companion has arrived.";
  return "I’m here with you.";
}

function getStageCaption(pairingState: PairingState, status: string, voiceState: string, petReply: string) {
  if (voiceState === "listening" || status === "recording") return "Speak softly. I’m here.";
  if (voiceState === "processing" || status === "transcribing") return "Just a moment.";
  if (petReply) return petReply;
  if (pairingState === "idle_sleep") return "Press the small button below the pet to begin pairing.";
  if (pairingState === "pairing_detected" || pairingState === "pairing_sheet_open") return "Open the companion app panel and connect when the sheet appears.";
  if (pairingState === "connecting") return "The phone and pet are syncing before setup begins.";
  if (pairingState === "onboarding_persona") return "Your choices will shape how the pet wakes up.";
  if (pairingState === "generated_reveal") return "The phone and pet are now showing the same newly awakened companion.";
  return "Say something gentle, playful, curious, or sleepy.";
}
