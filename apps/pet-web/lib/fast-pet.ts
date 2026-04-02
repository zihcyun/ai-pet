import type { Emotion } from "@/lib/types";

export function detectEmotionFromTranscript(transcript: string): Emotion {
  const normalized = transcript.toLowerCase().trim();

  if (!normalized) return "neutral";
  if (/(kill|hurt|attack|weapon|dangerous|scary|threat|wrong)/.test(normalized)) return "alert";
  if (/(bad|do something bad)/.test(normalized)) return "worried";
  if (/(emergency|urgent|watch out|careful|serious)/.test(normalized)) return "alert";
  if (/(lonely|sad|tired|upset|cry|crying|down|depressed)/.test(normalized)) return "sad";
  if (/(are you okay|are you alright|are you fine|how are you|okay)/.test(normalized)) return "caring";
  if (/(love|comfort|safe|gentle|afraid|scared)/.test(normalized)) return "caring";
  if (/(secret|suspicious|weird|hide|hiding|spy|sneak|strange)/.test(normalized)) return "suspicious";
  if (/(fun|silly|cute|play|happy|joke)/.test(normalized)) return "playful";
  return "neutral";
}

export function buildFastReply(emotion: Emotion, transcript: string) {
  if (/do something bad/.test(transcript.toLowerCase())) {
    return "I'd rather stay kind and safe. Is something bothering you?";
  }

  if (emotion === "worried") return "I'd rather stay kind and safe. Is something bothering you?";
  if (emotion === "caring") return "I'm here with you. Are you okay too?";
  if (emotion === "playful") return "That sounds fun. Tell me more.";
  if (emotion === "suspicious") return "Hmm, that feels a little unusual. What do you mean?";
  if (emotion === "sad") return "I'm listening. You don't have to carry it alone.";
  if (emotion === "alert") return "That sounds serious. Let's slow down and stay safe.";
  return "I'm here. Tell me more.";
}
