import type { Emotion, VoiceApiErrorResponse, VoiceApiResponse, VoiceRouteResponse } from "@/lib/types";

const validEmotions: Emotion[] = [
  "caring",
  "playful",
  "neutral",
  "worried",
  "suspicious",
  "alert",
  "naughty",
  "sad",
  "excited",
  "thinking",
  "playful_naughty"
];

export const fallbackVoiceResponse: VoiceApiErrorResponse = {
  error: "Something went wrong.",
  text: "",
  emotion: "thinking",
  reply: "Something went wrong.",
  audioUrl: ""
};

export function isValidEmotion(value: unknown): value is Emotion {
  return typeof value === "string" && validEmotions.includes(value as Emotion);
}

export function normalizeVoiceApiResponse(payload: unknown): VoiceApiErrorResponse {
  if (!payload || typeof payload !== "object") {
    return fallbackVoiceResponse;
  }

  const candidate = payload as Partial<VoiceApiErrorResponse>;

  return {
    error: typeof candidate.error === "string" ? candidate.error : undefined,
    text: typeof candidate.text === "string" ? candidate.text : "",
    emotion: isValidEmotion(candidate.emotion) ? candidate.emotion : "thinking",
    reply: typeof candidate.reply === "string" && candidate.reply.trim() ? candidate.reply : "Something went wrong.",
    audioUrl: typeof candidate.audioUrl === "string" ? candidate.audioUrl : ""
  };
}

export function toClientVoiceResponse(payload: VoiceApiErrorResponse): VoiceApiResponse {
  return {
    text: payload.text,
    emotion: payload.emotion,
    reply: payload.reply,
    audioUrl: payload.audioUrl
  };
}

export function normalizeVoiceRouteResponse(payload: unknown): VoiceRouteResponse {
  if (!payload || typeof payload !== "object") {
    return {
      transcript: "",
      replyText: "",
      emotion: "neutral",
      error: "Something went wrong.",
      debug: {
        usedFallback: true,
        stage: "request",
        reason: "Invalid JSON payload"
      }
    };
  }

  const candidate = payload as Partial<VoiceRouteResponse>;

  return {
    transcript: typeof candidate.transcript === "string" ? candidate.transcript : "",
    replyText: typeof candidate.replyText === "string" ? candidate.replyText : "",
    emotion: isValidEmotion(candidate.emotion) ? candidate.emotion : "neutral",
    error: typeof candidate.error === "string" ? candidate.error : undefined,
    debug:
      candidate.debug &&
      typeof candidate.debug === "object" &&
      typeof candidate.debug.usedFallback === "boolean" &&
      typeof candidate.debug.stage === "string"
        ? {
            usedFallback: candidate.debug.usedFallback,
            stage:
              candidate.debug.stage === "request" ||
              candidate.debug.stage === "validation" ||
              candidate.debug.stage === "transcription" ||
              candidate.debug.stage === "reply" ||
              candidate.debug.stage === "complete"
                ? candidate.debug.stage
                : "request",
            reason: typeof candidate.debug.reason === "string" ? candidate.debug.reason : undefined,
            replySource:
              candidate.debug.replySource === "ai" ||
              candidate.debug.replySource === "rule-based" ||
              candidate.debug.replySource === "ai-timeout" ||
              candidate.debug.replySource === "ai-error"
                ? candidate.debug.replySource
                : undefined
          }
        : undefined
  };
}
