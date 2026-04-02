import type { Emotion } from "@/lib/types";
import type { BodyStyleId } from "@/lib/pet/bodyStyleLibrary";
import type { EyeExpressionId } from "@/lib/pet/eyeStyleLibrary";
import { mapEmotionToVisualEmotion, type VisualEmotion } from "@/lib/pet/emotionMap";

type WeightedId<T extends string> = {
  id: T;
  weight: number;
};

export type EmotionVisualCandidates = {
  visualEmotion: VisualEmotion;
  bodyCandidates: WeightedId<BodyStyleId>[];
  eyeCandidates: WeightedId<EyeExpressionId>[];
};

const emotionVisualMap: Record<VisualEmotion, EmotionVisualCandidates> = {
  neutral: {
    visualEmotion: "neutral",
    bodyCandidates: [
      { id: "soft_blob_flow", weight: 7 },
      { id: "liquid_wave_ribbon", weight: 2 }
    ],
    eyeCandidates: [{ id: "glossy_round_cute", weight: 9 }]
  },
  calm: {
    visualEmotion: "calm",
    bodyCandidates: [{ id: "soft_blob_flow", weight: 7 }],
    eyeCandidates: [
      { id: "glossy_round_cute", weight: 6 },
      { id: "expressive_brow_face", weight: 3 }
    ]
  },
  sad: {
    visualEmotion: "sad",
    bodyCandidates: [{ id: "soft_blob_flow", weight: 8 }],
    eyeCandidates: [
      { id: "glossy_round_cute", weight: 5 },
      { id: "expressive_brow_face", weight: 4 }
    ]
  },
  playful: {
    visualEmotion: "playful",
    bodyCandidates: [
      { id: "liquid_wave_ribbon", weight: 6 },
      { id: "soft_blob_flow", weight: 3 }
    ],
    eyeCandidates: [
      { id: "star_oval_magic", weight: 6 },
      { id: "glossy_round_cute", weight: 4 }
    ]
  },
  worried: {
    visualEmotion: "worried",
    bodyCandidates: [
      { id: "soft_blob_flow", weight: 5 },
      { id: "liquid_wave_ribbon", weight: 3 }
    ],
    eyeCandidates: [
      { id: "expressive_brow_face", weight: 6 },
      { id: "x_overload", weight: 3 }
    ]
  },
  curious: {
    visualEmotion: "curious",
    bodyCandidates: [
      { id: "soft_blob_flow", weight: 4 },
      { id: "liquid_wave_ribbon", weight: 5 }
    ],
    eyeCandidates: [
      { id: "glossy_round_cute", weight: 5 },
      { id: "expressive_brow_face", weight: 3 }
    ]
  },
  alert: {
    visualEmotion: "alert",
    bodyCandidates: [
      { id: "liquid_wave_ribbon", weight: 5 },
      { id: "soft_blob_flow", weight: 4 }
    ],
    eyeCandidates: [
      { id: "x_overload", weight: 6 },
      { id: "expressive_brow_face", weight: 3 }
    ]
  }
};

export function resolveEmotionVisualCandidates(emotion: Emotion, inputText: string): EmotionVisualCandidates {
  const visualEmotion = mapEmotionToVisualEmotion(emotion);
  const base = emotionVisualMap[visualEmotion];
  const lower = inputText.toLowerCase();

  if (/\b(lonely|sad|tired|miss|down)\b/.test(lower)) {
    return {
      visualEmotion,
      bodyCandidates: [{ id: "soft_blob_flow", weight: 9 }],
      eyeCandidates: [
        { id: "expressive_brow_face", weight: 5 },
        { id: "glossy_round_cute", weight: 5 }
      ]
    };
  }

  if (/\b(silly|funny|joke|play|cute|wow|amazing|excited)\b/.test(lower)) {
    return {
      visualEmotion,
      bodyCandidates: [
        { id: "liquid_wave_ribbon", weight: 7 },
        { id: "soft_blob_flow", weight: 2 }
      ],
      eyeCandidates: [
        { id: "star_oval_magic", weight: 7 },
        { id: "glossy_round_cute", weight: 3 }
      ]
    };
  }

  if (/\b(bad|danger|attack|scared|chaos|worried)\b/.test(lower)) {
    return {
      visualEmotion,
      bodyCandidates: [
        { id: "liquid_wave_ribbon", weight: 6 },
        { id: "soft_blob_flow", weight: 4 }
      ],
      eyeCandidates: [
        { id: "x_overload", weight: 6 },
        { id: "expressive_brow_face", weight: 4 }
      ]
    };
  }

  return base;
}
