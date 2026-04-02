import { AI_REPLY_TIMEOUT_MS, CHAT_MODEL, buildVoiceRouteResponse } from "@/lib/voice-ai";
import type { VoiceRouteResponse } from "@/lib/types";

export async function POST(request: Request) {
  try {
    console.log("[voice] route entered", {
      contentType: request.headers.get("content-type"),
      model: CHAT_MODEL,
      timeoutMs: AI_REPLY_TIMEOUT_MS,
      apiKeyDetected: Boolean(process.env.OPENAI_API_KEY)
    });
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = (await request.json()) as { transcript?: unknown };
      const transcript = typeof body.transcript === "string" ? body.transcript.trim() : "";
      console.log("[voice] request parsed", {
        transcriptLength: transcript.length
      });

      if (!transcript) {
        return Response.json(
          {
            error: "No transcript provided",
            transcript: "",
            replyText: "I didn't hear anything.",
            emotion: "neutral",
            debug: {
              usedFallback: true,
              stage: "validation",
              reason: "transcript missing",
              replySource: "rule-based"
            }
          } satisfies VoiceRouteResponse,
          { status: 400 }
        );
      }

      return Response.json(await buildVoiceRouteResponse(transcript));
    }

    return Response.json(
      {
        transcript: "Fallback transcript: audio mode disabled for demo-first flow",
        replyText: "Voice beta should use browser speech recognition. Please use Type to talk if voice is unavailable.",
        emotion: "neutral",
        debug: {
          usedFallback: true,
          stage: "transcription",
          reason: "audio upload path disabled as primary mode",
          replySource: "rule-based"
        }
      } satisfies VoiceRouteResponse
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong.";
    console.log("[voice] caught error", { stage: "request", reason: message });
    return Response.json(
      {
        error: message,
        transcript: "Fallback transcript: audio received",
        replyText: "I heard you, but the AI pipeline took too long.",
        emotion: "neutral",
        debug: {
          usedFallback: true,
          stage: "request",
          reason: message,
          replySource: "rule-based"
        }
      } satisfies VoiceRouteResponse,
      { status: 200 }
    );
  }
}
