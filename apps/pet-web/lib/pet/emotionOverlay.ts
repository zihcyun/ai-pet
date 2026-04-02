import { normalizeEyeDNA } from "@/lib/pet/eyeDnaEngine";
import type { EyeDNA } from "@/lib/pet/types";

export type EyeEmotion = "neutral" | "happy" | "sleepy" | "curious" | "shy" | "sad" | "startled";

export function applyEmotionOverlay(baseDNA: EyeDNA, emotion: EyeEmotion): EyeDNA {
  switch (emotion) {
    case "happy":
      return normalizeEyeDNA({
        ...baseDNA,
        pupilSize: baseDNA.pupilSize + 0.08,
        eyelidOpenRatio: baseDNA.eyelidOpenRatio + 0.1,
        blinkSpeed: baseDNA.blinkSpeed - 0.45,
        highlightIntensity: baseDNA.highlightIntensity + 0.12,
        softness: baseDNA.softness + 0.05,
        baseGlow: baseDNA.baseGlow + 0.015
      });
    case "sleepy":
      return normalizeEyeDNA({
        ...baseDNA,
        eyelidOpenRatio: baseDNA.eyelidOpenRatio - 0.2,
        blinkSpeed: baseDNA.blinkSpeed + 0.9,
        softness: baseDNA.softness + 0.12,
        highlightIntensity: baseDNA.highlightIntensity - 0.08,
        gazeDrift: baseDNA.gazeDrift - 0.04
      });
    case "curious":
      return normalizeEyeDNA({
        ...baseDNA,
        spacingRatio: baseDNA.spacingRatio - 0.08,
        gazeDrift: baseDNA.gazeDrift + 0.12,
        asymmetry: baseDNA.asymmetry + 0.08,
        pupilSize: baseDNA.pupilSize + 0.04,
        highlightIntensity: baseDNA.highlightIntensity + 0.08
      });
    case "shy":
      return normalizeEyeDNA({
        ...baseDNA,
        eyelidOpenRatio: baseDNA.eyelidOpenRatio - 0.08,
        highlightIntensity: baseDNA.highlightIntensity - 0.12,
        gazeDrift: baseDNA.gazeDrift - 0.03,
        softness: baseDNA.softness + 0.08,
        pupilBiasX: baseDNA.pupilBiasX - 1
      });
    case "sad":
      return normalizeEyeDNA({
        ...baseDNA,
        eyelidOpenRatio: baseDNA.eyelidOpenRatio - 0.16,
        blinkSpeed: baseDNA.blinkSpeed + 0.7,
        highlightIntensity: baseDNA.highlightIntensity - 0.16,
        softness: baseDNA.softness + 0.06,
        baseGlow: baseDNA.baseGlow - 0.02
      });
    case "startled":
      return normalizeEyeDNA({
        ...baseDNA,
        eyelidOpenRatio: baseDNA.eyelidOpenRatio + 0.18,
        pupilSize: baseDNA.pupilSize + 0.1,
        blinkSpeed: baseDNA.blinkSpeed - 0.6,
        softness: baseDNA.softness - 0.14,
        gazeDrift: baseDNA.gazeDrift - 0.05,
        highlightIntensity: baseDNA.highlightIntensity + 0.06
      });
    case "neutral":
    default:
      return normalizeEyeDNA(baseDNA);
  }
}
