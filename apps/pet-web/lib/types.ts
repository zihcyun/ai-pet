export type Emotion =
  | "caring"
  | "playful"
  | "neutral"
  | "worried"
  | "suspicious"
  | "alert"
  | "sad"
  | "naughty"
  | "excited"
  | "thinking"
  | "playful_naughty";

export type VoiceApiResponse = {
  text: string;
  emotion: Emotion;
  reply: string;
  audioUrl: string;
};

export type VoiceApiErrorResponse = VoiceApiResponse & {
  error?: string;
};

export type VoiceRouteResponse = {
  transcript: string;
  replyText: string;
  emotion: Emotion;
  error?: string;
  debug?: {
    usedFallback: boolean;
    stage: "request" | "validation" | "transcription" | "reply" | "complete";
    reason?: string;
    replySource?: "ai" | "rule-based" | "ai-timeout" | "ai-error";
  };
};
