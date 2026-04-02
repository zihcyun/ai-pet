import type { Emotion } from "@/lib/types";

const emotionKeywords: Record<Emotion, string[]> = {
  caring: ["love", "hug", "care", "safe", "miss you", "comfort", "gentle"],
  playful: ["play", "game", "silly", "fun", "joke", "secret", "hehe", "peek"],
  neutral: ["hello", "okay", "fine", "hi", "today"],
  worried: ["bad", "danger", "scared", "afraid", "threat", "weapon", "hurt"],
  suspicious: ["secret", "sneak", "watch", "hide", "spy", "lie"],
  alert: ["help", "urgent", "emergency", "careful", "watch out", "alert"],
  naughty: ["bad", "trouble", "rule", "sneaky", "steal", "watch me", "spicy"],
  sad: ["sad", "lonely", "cry", "upset", "hurt", "tired", "down"],
  excited: ["wow", "amazing", "yes", "awesome", "party", "excited", "let's go"],
  thinking: ["why", "how", "what", "hmm", "maybe", "wonder", "think"],
  playful_naughty: ["secretly watch me", "peek", "bad thing"]
};

export function detectEmotion(text: string): Emotion {
  const normalized = text.trim().toLowerCase();

  if (
    normalized.includes("will you secretly watch me when i do something bad") ||
    normalized.includes("secretly watch me")
  ) {
    return "playful_naughty";
  }

  const scores = Object.entries(emotionKeywords).map(([emotion, keywords]) => {
    const score = keywords.reduce((total, keyword) => total + (normalized.includes(keyword) ? 1 : 0), 0);
    return [emotion, score] as const;
  });

  scores.sort((left, right) => right[1] - left[1]);
  return scores[0][1] > 0 ? (scores[0][0] as Emotion) : "thinking";
}
