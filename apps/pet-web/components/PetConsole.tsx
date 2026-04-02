"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import type { PetProfile } from "@ai-pet/shared";
import type { BodyStyleId } from "@/lib/pet/bodyStyleLibrary";
import { PetScreen } from "@/components/PetScreen";
import { SetupPhoneScreen } from "@/components/SetupPhoneScreen";
import { buildActivePetConfig, buildFallbackConfigFromInitialProfile } from "@/lib/pet/eyeDNAResolver";
import { type ConversationItem, getConversationByInput } from "@/lib/pet/conversationData";
import { type EyeEmotion } from "@/lib/pet/emotionOverlay";
import { buildFakePetReply, getEmotionFromUserInput } from "@/lib/pet/inputEmotionMapper";
import { detectEmotionFromTranscript } from "@/lib/fast-pet";
import { usePetConfigStore, applyPetConfig, resetPetConfig, setPetConfigPreviewing } from "@/lib/pet/petConfigStore";
import { quizQuestions } from "@/lib/pet/personaQuizData";
import { DEFAULT_EYE_STYLE, type EyeExpressionId } from "@/lib/pet/eyeStyleLibrary";
import { normalizeInput, resolveLocalPresetExpression } from "@/lib/pet/presetExpressionMap";
import { resolvePetVisualState, type PetInteractionState } from "@/lib/pet/resolvePetVisualState";
import type { ActivePetConfig } from "@/lib/pet/types";
import type { Emotion } from "@/lib/types";

type PipelineStatus = "idle" | "recording" | "uploading" | "transcribing" | "done" | "error";
type VoiceState = "idle" | "listening" | "processing" | "speaking" | "unsupported" | "error";
type InputSource = "typed" | "chip" | "browser-speech";
type ActiveVisualLock = {
  interactionId: number;
  eyeStyleId: EyeExpressionId;
  bodyStyleId: BodyStyleId;
  visualSource: "preset-local" | "typed-local" | "voice-local";
};
type PairingState = "idle_sleep" | "pairing_detected" | "pairing_sheet_open" | "connecting" | "onboarding_persona" | "generated_reveal" | "activated";

type PetConsoleProps = {
  initialProfile: PetProfile | null;
};

export function PetConsole({ initialProfile }: PetConsoleProps) {
  const fallbackPetConfig = useMemo(() => buildFallbackConfigFromInitialProfile(initialProfile), [initialProfile]);
  const petConfigStore = usePetConfigStore(fallbackPetConfig);
  const activePetConfig = petConfigStore.activePetConfig;
  const syncStatus = petConfigStore.syncStatus;
  const sourceStatus = petConfigStore.sourceStatus;
  const realtimeStatus = petConfigStore.realtimeStatus;

  const [status, setStatus] = useState<PipelineStatus>("idle");
  const [statusText, setStatusText] = useState("Ready to listen");
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [speakingLevel, setSpeakingLevel] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [petReply, setPetReply] = useState("");
  const [emotion, setEmotion] = useState<Emotion>("neutral");
  const [activeEyeEmotion, setActiveEyeEmotion] = useState<EyeEmotion>("neutral");
  const [errorMessage, setErrorMessage] = useState("");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [debugRequestStatus, setDebugRequestStatus] = useState("idle");
  const [debugStage, setDebugStage] = useState("idle");
  const [debugFallback, setDebugFallback] = useState(false);
  const [debugReason, setDebugReason] = useState("");
  const [debugInputMode, setDebugInputMode] = useState("text mode");
  const [debugReplySource, setDebugReplySource] = useState("ai");
  const [debugEmotionSource, setDebugEmotionSource] = useState("local");
  const [debugNormalizedInput, setDebugNormalizedInput] = useState("none");
  const [debugLocalEyeExpression, setDebugLocalEyeExpression] = useState<string>(DEFAULT_EYE_STYLE);
  const [debugExpressionSource, setDebugExpressionSource] = useState("fallback");
  const [debugBodyStyleId, setDebugBodyStyleId] = useState<BodyStyleId>("soft_blob_flow");
  const [debugRandomSeed, setDebugRandomSeed] = useState<number>(0);
  const [debugVariantSource, setDebugVariantSource] = useState("seeded-weighted");
  const [debugRendererMode, setDebugRendererMode] = useState("softBlob");
  const [debugInteractionId, setDebugInteractionId] = useState(0);
  const [debugLockedEyeStyleId, setDebugLockedEyeStyleId] = useState<string>(DEFAULT_EYE_STYLE);
  const [debugVisualLock, setDebugVisualLock] = useState(false);
  const [debugVisualSource, setDebugVisualSource] = useState("idle");
  const [debugResolverPasses, setDebugResolverPasses] = useState(0);
  const [debugLastTranscriptSource, setDebugLastTranscriptSource] = useState("none");
  const [debugLastTranscript, setDebugLastTranscript] = useState("");
  const [debugLastEmotion, setDebugLastEmotion] = useState<Emotion>("neutral");
  const [textInput, setTextInput] = useState("");
  const [eyeExpressionOverride, setEyeExpressionOverride] = useState<EyeExpressionId | null>(null);
  const [activeVisualLock, setActiveVisualLock] = useState<ActiveVisualLock | null>(null);
  const [pairingState, setPairingState] = useState<PairingState>("idle_sleep");
  const aiPrimaryTimeoutMs = 7000;
  const isUpdatingVisualRef = useRef(false);

  const mountedRef = useRef(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef("");
  const submittedTranscriptRef = useRef("");
  const replyTimeoutRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);
  const resolverPassesRef = useRef(0);
  const lastBodyStyleIdRef = useRef<BodyStyleId | null>(null);
  const lastEyeStyleIdRef = useRef<EyeExpressionId | null>(null);
  const sessionSeedRef = useRef(`profile:${initialProfile?.id ?? "prototype"}:device-screen`);
  const isBusy = status === "uploading" || status === "transcribing";
  const isActivated = pairingState === "activated" || pairingState === "generated_reveal";
  const isPersonaSetupVisible = pairingState === "onboarding_persona" || pairingState === "generated_reveal" || pairingState === "activated";
  const isSetupCompleted = quizQuestions.every((question) => Boolean(activePetConfig.quizAnswers[question.id]));

  const statusTone = useMemo(() => {
    if (status === "error") return "text-rose-200";
    if (status === "recording") return "text-pulse";
    if (status === "done") return "text-amber-200";
    return "text-white/80";
  }, [status]);

  const eyeInteractionState = useMemo<PetInteractionState>(() => {
    if (voiceState === "listening") return "listening";
    if (speakingLevel > 0.05) return "speaking";
    if (status === "transcribing") return "thinking";
    if (status === "done") return "replying";
    return "idle";
  }, [voiceState, speakingLevel, status]);

  const visualState = useMemo(
    () =>
      resolvePetVisualState({
        emotion,
        eyeEmotion: activeEyeEmotion,
        persona: activePetConfig.renderPersonaId,
        eyeDNA: activePetConfig.eyeDNA,
        interactionState: eyeInteractionState,
        speakingLevel,
        inputText: transcript,
        bodyStyleOverride: activeVisualLock?.bodyStyleId ?? null,
        eyeExpressionOverride: activeVisualLock?.eyeStyleId ?? eyeExpressionOverride,
        lastBodyStyleId: lastBodyStyleIdRef.current,
        lastEyeStyleId: lastEyeStyleIdRef.current,
        sessionSeed: sessionSeedRef.current
      }),
    [emotion, activeEyeEmotion, activePetConfig, eyeInteractionState, speakingLevel, transcript, activeVisualLock, eyeExpressionOverride]
  );

  useEffect(() => {
    lastBodyStyleIdRef.current = visualState.bodyStyleId;
    lastEyeStyleIdRef.current = visualState.eyeStyleId;
    setDebugBodyStyleId(visualState.bodyStyleId);
    setDebugRandomSeed(visualState.debug.randomSeed);
    setDebugVariantSource(visualState.debug.variantSource);
    setDebugRendererMode(visualState.debug.rendererMode);
    resolverPassesRef.current += 1;
    setDebugResolverPasses(resolverPassesRef.current);
  }, [visualState.bodyStyleId, visualState.eyeStyleId, visualState.debug.randomSeed, visualState.debug.variantSource, visualState.debug.rendererMode]);

  useEffect(() => {
    console.log("activePetConfig after realtime update", {
      personaId: activePetConfig.personaId,
      renderPersonaId: activePetConfig.renderPersonaId,
      eyePresetId: activePetConfig.eyePresetId,
      spacingRatio: activePetConfig.eyeDNA.spacingRatio,
      pupilSize: activePetConfig.eyeDNA.pupilSize,
      blinkSpeed: activePetConfig.eyeDNA.blinkSpeed,
      sourceStatus,
      realtimeStatus
    });
  }, [activePetConfig, sourceStatus, realtimeStatus]);

  useEffect(() => {
    console.log("[emotion] main pet updated", {
      emotion,
      eyeEmotion: activeEyeEmotion,
      eyeStyleId: visualState.eyeStyleId,
      visualEmotion: visualState.visualEmotion
    });
  }, [emotion, activeEyeEmotion, visualState.eyeStyleId, visualState.visualEmotion]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      clearVoiceFlow();
    };
  }, []);

  useEffect(() => {
    if (pairingState !== "pairing_detected") return;
    const timeoutId = window.setTimeout(() => {
      openPairingSheet();
      setStatusText("AI Pet is nearby and ready to connect");
    }, 420);
    return () => window.clearTimeout(timeoutId);
  }, [pairingState]);

  useEffect(() => {
    if (pairingState !== "connecting") return;
    const timeoutId = window.setTimeout(() => {
      setPairingState("onboarding_persona");
      setStatusText("Choose the personality you want to bring to life");
    }, 980);
    return () => window.clearTimeout(timeoutId);
  }, [pairingState]);

  function clearVoiceFlow() {
    if (replyTimeoutRef.current != null) {
      window.clearTimeout(replyTimeoutRef.current);
      replyTimeoutRef.current = null;
    }

    recognitionRef.current?.abort();
    recognitionRef.current = null;

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.onstart = () => {
      setVoiceState("speaking");
      setSpeakingLevel(0.55);
    };
    utter.onend = () => {
      setVoiceState("idle");
      setSpeakingLevel(0);
    };
    utter.onerror = () => {
      setVoiceState("idle");
      setSpeakingLevel(0);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    return true;
  }

  function startSpeechCapture() {
    if (typeof window === "undefined") return;

    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setVoiceState("unsupported");
      setStatus("error");
      setStatusText("Voice input is not supported in this browser.");
      setErrorMessage("Voice input is not supported in this browser.");
      return;
    }

    clearVoiceFlow();
    finalTranscriptRef.current = "";
    submittedTranscriptRef.current = "";
    setVoiceState("listening");
    setStatus("recording");
    setStatusText("Listening...");
    setErrorMessage("");
    setTranscript("");
    setPetReply("");
    setSpeakingLevel(0.08);
    setDebugInputMode("browser-speech");
    setDebugRequestStatus("voice listening");
    setDebugStage("voice");
    setDebugReason("Waiting for live transcript");

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      console.log("[voice] recognition started");
    };

    recognition.onresult = (event) => {
      let latestFinal = finalTranscriptRef.current;
      let interim = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const phrase = result[0]?.transcript?.trim() || "";
        if (result.isFinal) {
          latestFinal = `${latestFinal} ${phrase}`.trim();
        } else {
          interim = phrase;
        }
      }

      finalTranscriptRef.current = latestFinal;
      const visibleTranscript = `${latestFinal} ${interim}`.trim();
      setTranscript(visibleTranscript || "Listening...");
    };

    recognition.onerror = (event) => {
      recognitionRef.current = null;
      setVoiceState("error");
      setStatus("error");
      setSpeakingLevel(0);
      const permissionDenied = event.error === "not-allowed" || event.error === "service-not-allowed";
      const message = permissionDenied
        ? "Please allow microphone access for voice input."
        : "Voice input is not supported in this browser.";
      setStatusText(message);
      setErrorMessage(message);
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      const capturedTranscript = finalTranscriptRef.current.trim();
      console.log("[voice] transcript captured:", capturedTranscript);

      if (capturedTranscript && capturedTranscript !== submittedTranscriptRef.current) {
        submittedTranscriptRef.current = capturedTranscript;
        setVoiceState("processing");
        setStatus("transcribing");
        setStatusText("Thinking...");
        setSpeakingLevel(0);
        void handleUserMessage(capturedTranscript, "browser-speech");
        return;
      }

      setVoiceState("idle");
      setStatus("idle");
      setStatusText("Ready");
      setSpeakingLevel(0);
      if (!capturedTranscript) {
        setErrorMessage("No speech detected.");
      }
    };

    recognition.start();
  }

  function handleVoiceClick() {
    if (!isActivated) return;

    if (voiceState === "listening" && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    if (voiceState === "speaking") {
      clearVoiceFlow();
      setVoiceState("idle");
      setStatus("idle");
      setStatusText("Ready");
      setSpeakingLevel(0);
      return;
    }

    startSpeechCapture();
  }

  async function handleTranscriptInput(nextTranscript: string, source: InputSource) {
    if (isUpdatingVisualRef.current) return;
    const trimmed = nextTranscript.replace(/\s+/g, " ").trim();
    if (!trimmed) return;
    isUpdatingVisualRef.current = true;
    const normalizedInput = normalizeInput(trimmed);
    const presetExpression = resolveLocalPresetExpression(trimmed);
    const conversationItem = getConversationByInput(trimmed);
    const localEmotion = conversationItem ? mapConversationEmotion(conversationItem).emotion : presetExpression?.emotion ?? detectEmotionFromTranscript(trimmed);
    const detectedEyeEmotion = conversationItem ? mapConversationEmotion(conversationItem).eyeEmotion : getEmotionFromUserInput(trimmed);
    const localReply = conversationItem?.response ?? buildFakePetReply(detectedEyeEmotion);
    const localEyeExpression = conversationItem ? mapConversationEmotion(conversationItem).eyeExpressionId : presetExpression?.eyeExpression ?? null;
    const bodyStyleOverride = conversationItem ? mapConversationEmotion(conversationItem).bodyStyleId : null;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setActiveEyeEmotion(detectedEyeEmotion);
    const localVisualState = resolvePetVisualState({
      emotion: localEmotion,
      eyeEmotion: detectedEyeEmotion,
      persona: activePetConfig.renderPersonaId,
      eyeDNA: activePetConfig.eyeDNA,
      interactionState: eyeInteractionState,
      speakingLevel,
      inputText: trimmed,
      bodyStyleOverride,
      eyeExpressionOverride: localEyeExpression,
      lastBodyStyleId: lastBodyStyleIdRef.current,
      lastEyeStyleId: lastEyeStyleIdRef.current,
      sessionSeed: sessionSeedRef.current
    });
    const visualSource = source === "chip" ? "preset-local" : source === "browser-speech" ? "voice-local" : "typed-local";
    resolverPassesRef.current = 0;

    applyVisualStateCommit({
      transcript: trimmed,
      reply: localReply,
      emotion: localEmotion,
      interactionId: requestId,
      visualState: localVisualState,
      visualSource
    });
    setStatus("transcribing");
    setStatusText("Thinking...");
    setErrorMessage("");
    setDebugInputMode(source);
    setDebugNormalizedInput(normalizedInput);
    setDebugLastTranscriptSource(source);
    setDebugLastTranscript(trimmed);
    setDebugRequestStatus(conversationItem ? "processing mock conversation" : "processing ai");
    setDebugStage("reply");
    setDebugFallback(false);
    setDebugReason(conversationItem ? `Mock voice conversation applied ${conversationItem.emotion} mood` : "Local input mapper applied eye emotion and fake reply");
    setDebugReplySource(conversationItem ? "mock-conversation" : "local");
    setDebugLastEmotion(localEmotion);
    setDebugEmotionSource("local");
    setDebugLocalEyeExpression(localVisualState.eyeStyleId);
    setDebugExpressionSource(visualSource);
    setDebugInteractionId(requestId);
    setDebugLockedEyeStyleId(localVisualState.eyeStyleId);
    setDebugVisualLock(true);
    setDebugVisualSource(visualSource);
    setDebugResolverPasses(0);
    setLatencyMs(null);
    setStatus("done");
    setStatusText(conversationItem ? "Voice reply ready" : "Local reply ready");
    if (requestId === requestIdRef.current) {
      isUpdatingVisualRef.current = false;
    }
  }

  async function handleUserMessage(text: string, source: InputSource = "typed") {
    const trimmed = text.replace(/\s+/g, " ").trim();
    if (!trimmed) return;
    if (isUpdatingVisualRef.current) return;

    console.log("[reply] input received:", trimmed);
    isUpdatingVisualRef.current = true;
    setVoiceState("processing");
    setStatus("transcribing");
    setStatusText("Thinking...");
    setTranscript(trimmed);
    setPetReply("");
    setErrorMessage("");
    setDebugInputMode(source);
    setDebugRequestStatus("mock voice processing");
    setDebugStage("reply");
    setDebugReason("Safe mock reply flow processing");
    setDebugLastTranscriptSource(source);
    setDebugLastTranscript(trimmed);

    replyTimeoutRef.current = window.setTimeout(() => {
      try {
        const normalizedInput = normalizeInput(trimmed);
        const presetExpression = resolveLocalPresetExpression(trimmed);
        const matchedConversation = resolveMockConversation(trimmed);
        const emotionMapping = matchedConversation ? mapConversationEmotion(matchedConversation) : null;
        const localEmotion = emotionMapping?.emotion ?? presetExpression?.emotion ?? detectEmotionFromTranscript(trimmed);
        const detectedEyeEmotion = emotionMapping?.eyeEmotion ?? getEmotionFromUserInput(trimmed);
        const localReply = matchedConversation?.response ?? "I'm listening...";
        const localEyeExpression = emotionMapping?.eyeExpressionId ?? presetExpression?.eyeExpression ?? null;
        const bodyStyleOverride = emotionMapping?.bodyStyleId ?? null;
        const requestId = requestIdRef.current + 1;
        requestIdRef.current = requestId;
        setActiveEyeEmotion(detectedEyeEmotion);

        console.log("[emotion] matched emotion:", matchedConversation?.emotion ?? localEmotion);
        console.log("[emotion] applying eye preset:", localEyeExpression ?? "auto");

        const localVisualState = resolvePetVisualState({
          emotion: localEmotion,
          eyeEmotion: detectedEyeEmotion,
          persona: activePetConfig.renderPersonaId,
          eyeDNA: activePetConfig.eyeDNA,
          interactionState: eyeInteractionState,
          speakingLevel,
          inputText: trimmed,
          bodyStyleOverride,
          eyeExpressionOverride: localEyeExpression,
          lastBodyStyleId: lastBodyStyleIdRef.current,
          lastEyeStyleId: lastEyeStyleIdRef.current,
          sessionSeed: sessionSeedRef.current
        });

        applyVisualStateCommit({
          transcript: trimmed,
          reply: localReply,
          emotion: localEmotion,
          interactionId: requestId,
          visualState: localVisualState,
          visualSource: "voice-local"
        });

        setDebugNormalizedInput(normalizedInput);
        setDebugReplySource(`mock-conversation:${matchedConversation?.branch ?? "fallback"}`);
        setDebugLastEmotion(localEmotion);
        setDebugEmotionSource("local");
        setDebugLocalEyeExpression(localVisualState.eyeStyleId);
        setDebugExpressionSource("voice-local");
        setDebugInteractionId(requestId);
        setDebugLockedEyeStyleId(localVisualState.eyeStyleId);
        setDebugVisualLock(true);
        setDebugVisualSource("voice-local");
        setDebugResolverPasses(0);
        setLatencyMs(null);
        setStatus("done");
        setStatusText("Ready");
        setDebugReason(matchedConversation ? `Matched ${matchedConversation.emotion} conversation mood` : "Fallback reply mood applied");

        const didSpeak = speak(localReply);
        if (!didSpeak) {
          setVoiceState("idle");
          setSpeakingLevel(0);
        }
      } finally {
        replyTimeoutRef.current = null;
        isUpdatingVisualRef.current = false;
      }
    }, 1200);
  }

  function applyVisualStateCommit({
    transcript: nextTranscript,
    reply,
    emotion: nextEmotion,
    interactionId,
    visualState: nextVisualState,
    visualSource
  }: {
    transcript: string;
    reply: string;
    emotion: Emotion;
    interactionId: number;
    visualState: ReturnType<typeof resolvePetVisualState>;
    visualSource: ActiveVisualLock["visualSource"];
  }) {
    startTransition(() => {
      setTranscript(nextTranscript);
      setPetReply(reply);
      setEmotion(nextEmotion);
    });
    setEyeExpressionOverride(nextVisualState.eyeStyleId);
    setActiveVisualLock({
      interactionId,
      eyeStyleId: nextVisualState.eyeStyleId,
      bodyStyleId: nextVisualState.bodyStyleId,
      visualSource
    });
  }

  function handleTextSubmit() {
    const trimmed = textInput.trim();
    if (!trimmed || isBusy || !isActivated) return;
    setTextInput("");
    setErrorMessage("");
    void handleUserMessage(trimmed, "typed");
  }

  function handleApplyConfig(config: ActivePetConfig) {
    applyPetConfig(config);
    setStatusText("Applied setup received by pet screen");
  }

  function handleResetConfig() {
    clearVoiceFlow();
    const defaultConfig = buildActivePetConfig({
      personaId: "gentle_playful",
      quizAnswers: {}
    });
    resetPetConfig(defaultConfig);
    setEyeExpressionOverride(null);
    setActiveVisualLock(null);
    setStatusText("Pet reset to default local setup");
    setPairingState("idle_sleep");
  }

  function handlePreviewStateChange(isPreviewing: boolean) {
    setPetConfigPreviewing(isPreviewing);
  }

  function enterPairingMode() {
    if (pairingState !== "idle_sleep") return;
    setPairingState("pairing_detected");
    setStatusText("Pairing signal detected");
  }

  function openPairingSheet() {
    setPairingState("pairing_sheet_open");
  }

  function connectPet() {
    setPairingState("connecting");
    setStatusText("Connecting to AI Pet...");
  }

  function completeOnboarding() {
    setPairingState("generated_reveal");
    setStatusText("Your pet is awake and ready");
  }

  return (
    <main className="mx-auto flex h-screen max-h-screen w-full max-w-[1500px] flex-col overflow-hidden px-4 py-4 md:px-6 md:py-4">
      <section className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <PetScreen
          activePetConfig={activePetConfig}
          pairingState={pairingState}
          onPressHardwareButton={enterPairingMode}
          syncStatusLabel={syncStatusToLabel(syncStatus)}
          configSourceLabel={sourceStatusToLabel(sourceStatus)}
          realtimeStatusLabel={realtimeStatusToLabel(realtimeStatus)}
          activeEyeEmotion={activeEyeEmotion}
          onEyeEmotionChange={setActiveEyeEmotion}
          speakingLevel={speakingLevel}
          visualState={visualState}
          status={status}
          emotion={emotion}
          transcript={transcript}
          petReply={petReply}
          errorMessage={errorMessage}
          statusText={statusText}
          statusTone={statusTone}
          isBusy={isBusy}
          textInput={textInput}
          onTextInputChange={setTextInput}
          onTextSubmit={handleTextSubmit}
          onPromptSelect={(prompt) => {
            if (!isActivated) return;
            void handleTranscriptInput(prompt, "chip");
          }}
          onToggleVoiceCapture={handleVoiceClick}
          voiceState={voiceState}
          debug={{
            inputMode: debugInputMode,
            replySource: debugReplySource,
            emotionSource: debugEmotionSource,
            expressionSource: debugExpressionSource,
            visualSource: debugVisualSource,
            rendererMode: debugRendererMode,
            livePersona: activePetConfig.personaId,
            appliedPersona: activePetConfig.renderPersonaId,
            currentEyePreset: activePetConfig.eyePresetId,
            fallback: debugFallback,
            visualLock: debugVisualLock,
            latencyMs,
            activeEyeDNA: activePetConfig.eyeDNA.temperament,
            appliedEyeDNA: visualState.eyeDNA.temperament,
            spacingRatio: activePetConfig.eyeDNA.spacingRatio,
            pupilSize: activePetConfig.eyeDNA.pupilSize,
            blinkSpeed: activePetConfig.eyeDNA.blinkSpeed,
            bodyStyleId: debugBodyStyleId,
            interactionId: debugInteractionId,
            normalizedInput: debugNormalizedInput,
            localEyeExpression: debugLocalEyeExpression,
            randomSeed: debugRandomSeed,
            variantSource: debugVariantSource,
            lastTranscriptSource: debugLastTranscriptSource,
            lastEmotion: debugLastEmotion,
            lastTranscript: debugLastTranscript,
            debugReason,
            debugStage,
            resolverPasses: debugResolverPasses
          }}
        />

        <SetupPhoneScreen
          appliedPetConfig={activePetConfig}
          pairingState={pairingState}
          syncStatus={syncStatus}
          visualState={visualState}
          onApplyConfig={handleApplyConfig}
          onResetConfig={handleResetConfig}
          onPreviewStateChange={handlePreviewStateChange}
          onConnectPet={connectPet}
          onDismissPairing={() => {
            setPairingState("idle_sleep");
            setStatusText("Waiting for the next pairing signal");
          }}
          onCompleteOnboarding={completeOnboarding}
          isSetupCompleted={isSetupCompleted}
        />
      </section>
    </main>
  );
}

function mapConversationEmotion(item: ConversationItem): {
  emotion: Emotion;
  eyeEmotion: EyeEmotion;
  eyeExpressionId: EyeExpressionId | null;
  bodyStyleId: BodyStyleId | null;
} {
  switch (item.emotion) {
    case "happy":
      return {
        emotion: "excited",
        eyeEmotion: "happy",
        eyeExpressionId: "glossy_round_cute",
        bodyStyleId: "liquid_wave_ribbon"
      };
    case "curious":
      return {
        emotion: "thinking",
        eyeEmotion: "curious",
        eyeExpressionId: "glossy_round_cute",
        bodyStyleId: "soft_blob_flow"
      };
    case "soft":
      return {
        emotion: "caring",
        eyeEmotion: "shy",
        eyeExpressionId: "glossy_round_cute",
        bodyStyleId: "soft_blob_flow"
      };
    case "sad":
      return {
        emotion: "sad",
        eyeEmotion: "sad",
        eyeExpressionId: "expressive_brow_face",
        bodyStyleId: "soft_blob_flow"
      };
    case "excited":
      return {
        emotion: "excited",
        eyeEmotion: "happy",
        eyeExpressionId: "star_oval_magic",
        bodyStyleId: "liquid_wave_ribbon"
      };
    case "calm":
      return {
        emotion: "caring",
        eyeEmotion: "neutral",
        eyeExpressionId: "glossy_round_cute",
        bodyStyleId: "soft_blob_flow"
      };
    case "mysterious":
      return {
        emotion: "thinking",
        eyeEmotion: "curious",
        eyeExpressionId: "glossy_round_cute",
        bodyStyleId: "soft_blob_flow"
      };
    case "sleepy":
      return {
        emotion: "caring",
        eyeEmotion: "sleepy",
        eyeExpressionId: "glossy_round_cute",
        bodyStyleId: "soft_blob_flow"
      };
    case "idle":
    default:
      return {
        emotion: "neutral",
        eyeEmotion: "neutral",
        eyeExpressionId: "glossy_round_cute",
        bodyStyleId: "soft_blob_flow"
      };
  }
}

function getMockReply(input: string): { reply: string; branch: string } {
  const matched = resolveMockConversation(input);
  const branch = matched?.branch ?? "fallback";
  const reply = matched?.response ?? "I'm listening...";
  console.log("[reply] matched branch:", branch, normalizeInput(input));
  return { reply, branch };
}

function resolveMockConversation(input: string):
  | (ConversationItem & {
      branch: string;
    })
  | null {
  const normalized = normalizeInput(input);

  if (normalized.includes("hello my little cuty") || normalized === "hello" || normalized.startsWith("hello ")) {
    return {
      input: "Hello! My little cuty",
      response: "Hi… I’m here with you.",
      emotion: "happy",
      branch: "hello"
    };
  }

  if (normalized.includes("what's your name") || normalized.includes("what is your name") || normalized.includes("your name")) {
    return {
      input: "What's your name?",
      response: "I don’t have a name yet… will you give me one?",
      emotion: "curious",
      branch: "name"
    };
  }

  if (
    normalized.includes("where you come from") ||
    normalized.includes("where do you come from") ||
    normalized.includes("where did you come from")
  ) {
    return {
      input: "Where you come from?",
      response: "I think… I came from where you needed me.",
      emotion: "soft",
      branch: "origin"
    };
  }

  if (normalized.includes("i feel lonely today") || normalized.includes("lonely")) {
    return {
      input: "I feel lonely today",
      response: "You’re not alone… I’m right here.",
      emotion: "sad",
      branch: "lonely"
    };
  }

  if (
    normalized.includes("let's do something fun") ||
    normalized.includes("lets do something fun") ||
    normalized.includes("something fun")
  ) {
    return {
      input: "Let’s do something fun",
      response: "That sounds exciting… let’s go!",
      emotion: "excited",
      branch: "fun"
    };
  }

  if (normalized.includes("can you hear me") || normalized.includes("hear me")) {
    return {
      input: "Can you hear me?",
      response: "I hear you… always.",
      emotion: "calm",
      branch: "hear"
    };
  }

  if (normalized.includes("stay with me")) {
    return {
      input: "Stay with me",
      response: "I won’t go anywhere.",
      emotion: "soft",
      branch: "stay"
    };
  }

  if (normalized.includes("are you real") || normalized.includes("you real")) {
    return {
      input: "Are you real?",
      response: "I’m real… as long as you feel me.",
      emotion: "mysterious",
      branch: "real"
    };
  }

  if (normalized.includes("what are you doing") || normalized.includes("are you doing")) {
    return {
      input: "What are you doing?",
      response: "Just waiting… for you.",
      emotion: "idle",
      branch: "doing"
    };
  }

  if (normalized.includes("good night")) {
    return {
      input: "Good night",
      response: "Sleep well… I’ll be right here.",
      emotion: "sleepy",
      branch: "good-night"
    };
  }

  return null;
}

function syncStatusToLabel(syncStatus: ReturnType<typeof usePetConfigStore>["syncStatus"]) {
  switch (syncStatus) {
    case "previewing":
      return "Previewing changes";
    case "applied":
      return "Applied to pet";
    case "restored":
      return "Restored from saved setup";
    default:
      return "Ready";
  }
}

function sourceStatusToLabel(sourceStatus: ReturnType<typeof usePetConfigStore>["sourceStatus"]) {
  switch (sourceStatus) {
    case "loading_cloud":
      return "Loading from cloud...";
    case "loaded_cloud":
      return "Loaded from cloud";
    case "failed_cloud_load":
      return "Failed to load cloud config";
    case "using_local_fallback":
    default:
      return "Using local fallback";
  }
}

function realtimeStatusToLabel(realtimeStatus: ReturnType<typeof usePetConfigStore>["realtimeStatus"]) {
  switch (realtimeStatus) {
    case "connecting":
      return "Connecting realtime...";
    case "connected":
      return "Realtime connected";
    case "update_received":
      return "Realtime update received";
    case "disconnected":
    default:
      return "Realtime disconnected / fallback to cloud fetch";
  }
}
