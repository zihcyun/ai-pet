import type { Emotion } from "@/lib/types";
import type { EyeDNA, EyeState } from "@/lib/pet/eye-dna";
import { applyEmotionOverlay, type EyeEmotion } from "@/lib/pet/emotionOverlay";
import { mergeBaseEyeDnaWithEmotionOverlay } from "@/lib/pet/eye-dna";
import { bodyStyleLibrary, DEFAULT_BODY_STYLE, type BodyStyleDefinition, type BodyStyleId } from "@/lib/pet/bodyStyleLibrary";
import { resolveEmotionVisualCandidates } from "@/lib/pet/emotionVisualResolver";
import { emotionMap, mapEmotionToVisualEmotion, type PetEffect, type ShaderMode, type VisualEmotion } from "@/lib/pet/emotionMap";
import { DEFAULT_EYE_STYLE, eyeExpressionLibrary, type EyeExpressionDefinition, type EyeExpressionId } from "@/lib/pet/eyeStyleLibrary";
import { personalityMap, type PersonaId } from "@/lib/pet/personalityMap";
import { pickWeightedVariant } from "@/lib/pet/randomVisualSelector";

export type PetInteractionState = "idle" | "listening" | "speaking" | "thinking" | "replying";

export type ResolvedPetVisualState = {
  persona: PersonaId;
  emotion: Emotion;
  eyeEmotion: EyeEmotion;
  visualEmotion: VisualEmotion;
  baseEyeDNA: EyeDNA;
  eyeDNA: EyeDNA;
  eyeState: EyeState;
  bodyStyleId: BodyStyleId;
  bodyStyle: BodyStyleDefinition;
  eyeStyleId: EyeExpressionId;
  eyeStyle: EyeExpressionDefinition;
  bodyGradient: [string, string, string?];
  orbColor1: string;
  orbColor2: string;
  orbColor3: string;
  glowIntensity: number;
  blurStrength: number;
  bodyScale: number;
  wobble: number;
  shaderMode: ShaderMode;
  effect: PetEffect;
  groundGlow: string;
  highlightStrength: number;
  blobMode: boolean;
  voiceReactive: number;
  debug: {
    activeEmotion: Emotion;
    visualEmotion: VisualEmotion;
    persona: PersonaId;
    effect: PetEffect;
    shaderMode: ShaderMode;
    eyeStyleId: EyeExpressionId;
    bodyStyleId: BodyStyleId;
    pupilShape: EyeExpressionDefinition["pupilShape"];
    browStyle: EyeExpressionDefinition["browStyle"];
    highlightStyle: EyeExpressionDefinition["highlightStyle"];
    lidStyle: EyeExpressionDefinition["eyelidStyle"];
    randomSeed: number;
    variantSource: string;
    rendererMode: BodyStyleDefinition["rendererMode"];
    isFallback: boolean;
    renderSource: "initial" | "resolved";
  };
};

export function resolvePetVisualState({
  emotion,
  eyeEmotion,
  persona,
  eyeDNA,
  interactionState,
  speakingLevel,
  inputText,
  bodyStyleOverride,
  eyeExpressionOverride,
  lastBodyStyleId,
  lastEyeStyleId,
  sessionSeed
}: {
  emotion: Emotion;
  eyeEmotion: EyeEmotion;
  persona: PersonaId;
  eyeDNA: EyeDNA;
  interactionState: PetInteractionState;
  speakingLevel: number;
  inputText: string;
  bodyStyleOverride?: BodyStyleId | null;
  eyeExpressionOverride?: EyeExpressionId | null;
  lastBodyStyleId?: BodyStyleId | null;
  lastEyeStyleId?: EyeExpressionId | null;
  sessionSeed?: string;
}): ResolvedPetVisualState {
  const personality = personalityMap[persona];
  const visualEmotion = mapEmotionToVisualEmotion(emotion);
  const emotionConfig = emotionMap[visualEmotion];
  const overlaidEyeDNA = applyEmotionOverlay(eyeDNA, eyeEmotion);
  const candidates = resolveEmotionVisualCandidates(emotion, inputText);
  const variantSeedBase = `${sessionSeed ?? "session"}|${persona}|${visualEmotion}|${overlaidEyeDNA.temperament}|${inputText.toLowerCase()}`;
  const bodyPick = pickWeightedVariant<BodyStyleId>({
    candidates: candidates.bodyCandidates,
    seed: `${variantSeedBase}|body`,
    avoid: lastBodyStyleId ?? null
  });
  const rawBodyStyleId = bodyStyleOverride ?? bodyPick.id;
  const bodyStyleId = sanitizeBodyStyleId(rawBodyStyleId);
  const bodyStyle = bodyStyleLibrary[bodyStyleId];
  const rawEyeStyleId =
    eyeExpressionOverride != null
      ? eyeExpressionOverride
      : pickWeightedVariant<EyeExpressionId>({
          candidates: candidates.eyeCandidates,
          seed: `${variantSeedBase}|eye`,
          avoid: lastEyeStyleId ?? null
        }).id;
  const eyeStyleId = sanitizeEyeStyleId(rawEyeStyleId);
  const eyeStyle = eyeExpressionLibrary[eyeStyleId];
  const baseEyeState = mergeBaseEyeDnaWithEmotionOverlay(overlaidEyeDNA, emotionConfig.eyeOverrides);
  const styledEyeState = {
    ...baseEyeState,
    ...eyeStyle.eyeOverrides,
    eyeSpacing: baseEyeState.eyeSpacing,
    blinkDuration: baseEyeState.blinkDuration
  };
  const interactionEye = applyInteractionToEye(styledEyeState, interactionState, speakingLevel);
  const voiceReactive = Math.min(1.4, 1 + speakingLevel * 0.35);
  const randomSeed = bodyPick.randomSeed;

  return {
    persona,
    emotion,
    eyeEmotion,
    visualEmotion,
    baseEyeDNA: eyeDNA,
    eyeDNA: overlaidEyeDNA,
    eyeState: interactionEye,
    bodyStyleId: bodyStyle.id,
    bodyStyle,
    eyeStyleId: eyeStyle.id,
    eyeStyle,
    bodyGradient: emotionConfig.bodyGradient,
    orbColor1: bodyStyle.palette[0],
    orbColor2: bodyStyle.palette[1],
    orbColor3: bodyStyle.palette[2],
    glowIntensity: emotionConfig.glowIntensity * personality.bodyBias.saturation * (0.82 + bodyStyle.glow * 0.7),
    blurStrength: emotionConfig.blurStrength * personality.bodyBias.softness * (0.7 + bodyStyle.blur / 30),
    bodyScale: emotionConfig.bodyScale * bodyStyle.bodyScale,
    wobble: emotionConfig.wobble * personality.bodyBias.motion + bodyStyle.wobble,
    shaderMode: emotionConfig.shaderMode,
    effect: emotionConfig.effect,
    groundGlow: emotionConfig.groundGlow,
    highlightStrength: emotionConfig.highlightStrength * personality.bodyBias.warmth,
    blobMode: emotionConfig.blobMode,
    voiceReactive,
    debug: {
      activeEmotion: emotion,
      visualEmotion,
      persona,
      effect: emotionConfig.effect,
      shaderMode: emotionConfig.shaderMode,
      eyeStyleId: eyeStyle.id,
      bodyStyleId: bodyStyle.id,
      pupilShape: eyeStyle.pupilShape,
      browStyle: eyeStyle.browStyle,
      highlightStyle: eyeStyle.highlightStyle,
      lidStyle: eyeStyle.eyelidStyle,
      randomSeed,
      variantSource: eyeExpressionOverride ? "preset-lock" : "seeded-weighted",
      rendererMode: bodyStyle.rendererMode,
      isFallback: eyeStyleId !== rawEyeStyleId || bodyStyleId !== rawBodyStyleId,
      renderSource: lastEyeStyleId == null ? "initial" : "resolved"
    }
  };
}

function sanitizeBodyStyleId(bodyStyleId: string): BodyStyleId {
  return bodyStyleId in bodyStyleLibrary ? (bodyStyleId as BodyStyleId) : DEFAULT_BODY_STYLE;
}

function sanitizeEyeStyleId(eyeStyleId: string): EyeExpressionId {
  if (
    eyeStyleId === "anime_glossy_soft" ||
    eyeStyleId === "anime_glossy_default" ||
    eyeStyleId === "minimal_bar" ||
    eyeStyleId === "barVertical" ||
    eyeStyleId === "coreBarsEyes" ||
    eyeStyleId === "glossy_round" ||
    eyeStyleId === "star_oval" ||
    eyeStyleId === "x_eyes" ||
    eyeStyleId === "worried_oval"
  ) {
    return DEFAULT_EYE_STYLE;
  }

  return eyeStyleId in eyeExpressionLibrary ? (eyeStyleId as EyeExpressionId) : DEFAULT_EYE_STYLE;
}

function applyInteractionToEye(eye: EyeState, interactionState: PetInteractionState, speakingLevel: number) {
  let next = eye;
  const gazeLift = eye.gazeDrift * 0.8;

  switch (interactionState) {
    case "listening":
      next = {
        ...eye,
        pupilX: eye.pupilX + 1 + eye.gazeDrift * 0.2,
        pupilY: eye.pupilY - 2 - gazeLift * 0.15,
        eyeScale: eye.eyeScale + 0.03,
        eyeGlow: eye.eyeGlow + 0.02
      };
      break;
    case "speaking":
      next = {
        ...eye,
        eyeScale: eye.eyeScale + 0.03 + speakingLevel * 0.04,
        pupilScale: eye.pupilScale + speakingLevel * 0.08,
        eyeGlow: eye.eyeGlow + 0.03
      };
      break;
    case "thinking":
      next = {
        ...eye,
        pupilY: eye.pupilY - 3 - gazeLift * 0.2,
        eyeGlow: eye.eyeGlow + 0.015
      };
      break;
    case "replying":
      next = {
        ...eye,
        eyeGlow: eye.eyeGlow + 0.025
      };
      break;
    default:
      next = eye;
  }

  return next;
}
