import type { EyeEmotion } from "@/lib/pet/emotionOverlay";

export function getEmotionFromUserInput(text: string): EyeEmotion {
  const normalized = text.toLowerCase().trim();

  if (!normalized) return "neutral";
  if (/(lonely|sad|down|cry|crying|heartbroken)/.test(normalized)) return "sad";
  if (/(tired|sleepy|exhausted|drained|need sleep)/.test(normalized)) return "sleepy";
  if (/(happy|yay|fun|excited|amazing|great)/.test(normalized)) return "happy";
  if (/(what is that|huh|why|how come|tell me more|\?)/.test(normalized)) return "curious";
  if (/(scared|omg|ahh|ah!|whoa|startled|surprised)/.test(normalized)) return "startled";
  if (/(shy|embarrassed|blush|awkward)/.test(normalized)) return "shy";
  return "neutral";
}

export function buildFakePetReply(emotion: EyeEmotion): string {
  switch (emotion) {
    case "happy":
      return "I'm excited too!";
    case "sleepy":
      return "Mmm... let's slow down together.";
    case "curious":
      return "Hmm... tell me more.";
    case "shy":
      return "I'll stay close and gentle.";
    case "sad":
      return "I'm here with you.";
    case "startled":
      return "Oh! That surprised me.";
    case "neutral":
    default:
      return "I'm listening.";
  }
}
