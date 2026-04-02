import type { PersonaId } from "@/lib/pet/personalityMap";
import { DEFAULT_QUIZ_TRAIT_SCORES, quizQuestions } from "@/lib/pet/personaQuizData";
import type { QuizAnswers, QuizPersonaId, QuizTraitScores } from "@/lib/pet/types";

const quizPersonaToRenderPersonaMap: Record<QuizPersonaId, PersonaId> = {
  gentle_playful: "gentle_playful",
  calm_observant: "calm_sensitive",
  curious_weird: "curious_chaotic",
  calm_sensitive: "calm_sensitive"
};

const renderPersonaToQuizPersonaMap: Record<PersonaId, QuizPersonaId> = {
  gentle_playful: "gentle_playful",
  calm_sensitive: "calm_observant",
  curious_chaotic: "curious_weird",
  shy_soft: "calm_observant",
  brave_warm: "gentle_playful"
};

export function getTraitsFromQuizAnswers(answers: QuizAnswers): QuizTraitScores {
  return quizQuestions.reduce<QuizTraitScores>((scores, question) => {
    const answerId = answers[question.id];
    const option = question.options.find((candidate) => candidate.id === answerId);
    if (!option) return scores;

    return {
      extroversion: scores.extroversion + (option.traitDelta.extroversion ?? 0),
      sensitivity: scores.sensitivity + (option.traitDelta.sensitivity ?? 0),
      playfulness: scores.playfulness + (option.traitDelta.playfulness ?? 0),
      curiosity: scores.curiosity + (option.traitDelta.curiosity ?? 0)
    };
  }, DEFAULT_QUIZ_TRAIT_SCORES);
}

export function getPersonaFromTraits(traits: QuizTraitScores): QuizPersonaId {
  const personaScores: Record<QuizPersonaId, number> = {
    gentle_playful: traits.playfulness * 1.2 + traits.extroversion * 0.9 + traits.sensitivity * 0.45,
    calm_observant: traits.sensitivity * 1.25 + (5 - traits.extroversion) * 0.8 + traits.curiosity * 0.45,
    curious_weird: traits.curiosity * 1.35 + traits.playfulness * 0.65 + traits.extroversion * 0.25,
    calm_sensitive: traits.sensitivity * 1.3 + (5 - traits.playfulness) * 0.65 + (5 - traits.extroversion) * 0.45
  };

  return (Object.entries(personaScores).sort((left, right) => right[1] - left[1])[0]?.[0] ?? "gentle_playful") as QuizPersonaId;
}

export function getRenderPersonaFromQuizPersona(personaId: QuizPersonaId): PersonaId {
  return quizPersonaToRenderPersonaMap[personaId];
}

export function getQuizPersonaFromRenderPersona(renderPersonaId: PersonaId): QuizPersonaId {
  if (renderPersonaId === "calm_sensitive") return "calm_sensitive";
  return renderPersonaToQuizPersonaMap[renderPersonaId] ?? "gentle_playful";
}
