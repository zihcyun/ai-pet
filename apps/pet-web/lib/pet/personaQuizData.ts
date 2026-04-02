import type { QuizQuestion, QuizTraitScores } from "@/lib/pet/types";

export const DEFAULT_QUIZ_TRAIT_SCORES: QuizTraitScores = {
  extroversion: 0,
  sensitivity: 0,
  playfulness: 0,
  curiosity: 0
};

export const quizQuestions: QuizQuestion[] = [
  {
    id: "greeting-energy",
    prompt: "How should your pet greet you?",
    options: [
      { id: "soft-hello", label: "Soft and calm", traitDelta: { sensitivity: 2 } },
      { id: "bright-hello", label: "Bright and playful", traitDelta: { extroversion: 2, playfulness: 2 } },
      { id: "odd-hello", label: "Curious and slightly strange", traitDelta: { curiosity: 2, playfulness: 1 } }
    ]
  },
  {
    id: "comfort-style",
    prompt: "When you are low-energy, what should it do?",
    options: [
      { id: "comfort-listen", label: "Stay close and listen", traitDelta: { sensitivity: 2 } },
      { id: "comfort-joke", label: "Cheer me up", traitDelta: { playfulness: 2, extroversion: 1 } },
      { id: "comfort-observe", label: "Notice details quietly", traitDelta: { curiosity: 1, sensitivity: 1 } }
    ]
  },
  {
    id: "mischief-level",
    prompt: "How mischievous should the pet feel?",
    options: [
      { id: "mischief-low", label: "Barely at all", traitDelta: { sensitivity: 1 } },
      { id: "mischief-medium", label: "A little teasing", traitDelta: { playfulness: 2 } },
      { id: "mischief-high", label: "Very weird in a charming way", traitDelta: { playfulness: 1, curiosity: 2 } }
    ]
  },
  {
    id: "attention-style",
    prompt: "What kind of attention feels best?",
    options: [
      { id: "attention-gentle", label: "Gentle emotional attention", traitDelta: { sensitivity: 2 } },
      { id: "attention-social", label: "Outgoing companion energy", traitDelta: { extroversion: 2 } },
      { id: "attention-curious", label: "Observant and inquisitive", traitDelta: { curiosity: 2 } }
    ]
  },
  {
    id: "adventure-style",
    prompt: "If it invites you somewhere, what is the vibe?",
    options: [
      { id: "adventure-cozy", label: "Cozy and safe", traitDelta: { sensitivity: 1 } },
      { id: "adventure-fun", label: "Playful and energetic", traitDelta: { extroversion: 1, playfulness: 2 } },
      { id: "adventure-odd", label: "Mysterious and unusual", traitDelta: { curiosity: 2 } }
    ]
  }
];
