import type { Emotion } from "@/lib/types";
import type { EyeExpressionId } from "@/lib/pet/eyeStyleLibrary";

export const presetExpressionMap: Record<string, { emotion: Emotion; eyeExpression: EyeExpressionId }> = {
  "i feel lonely today": {
    emotion: "sad",
    eyeExpression: "expressive_brow_face"
  },
  "let's do something silly": {
    emotion: "playful",
    eyeExpression: "star_oval_magic"
  },
  "will you do something bad": {
    emotion: "worried",
    eyeExpression: "x_overload"
  }
};

export function normalizeInput(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[’']/g, "'")
    .replace(/[?!.,]/g, "")
    .replace(/\s+/g, " ");
}

export function resolveLocalPresetExpression(text: string) {
  return presetExpressionMap[normalizeInput(text)] ?? null;
}
