import { buildFastReply, detectEmotionFromTranscript } from "@/lib/fast-pet";
import { getOpenAIClient } from "@/lib/openai";
import type { Emotion, VoiceRouteResponse } from "@/lib/types";

export const CHAT_MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";
export const AI_REPLY_TIMEOUT_MS = 12000;
const ALLOWED_EMOTIONS: Emotion[] = ["playful", "caring", "worried", "suspicious", "sad", "alert", "neutral"];

export async function buildVoiceRouteResponse(transcript: string): Promise<VoiceRouteResponse> {
  const fallbackEmotion = detectEmotionFromTranscript(transcript);
  const fallbackReply = buildFastReply(fallbackEmotion, transcript);

  try {
    console.log("[voice] transcript received", {
      transcriptLength: transcript.length,
      transcriptPreview: transcript.slice(0, 120)
    });
    console.log("[voice] AI request started", {
      model: CHAT_MODEL,
      timeoutMs: AI_REPLY_TIMEOUT_MS,
      apiKeyDetected: Boolean(process.env.OPENAI_API_KEY)
    });

    const aiResult = await withTimeout(generateStructuredReply(transcript), AI_REPLY_TIMEOUT_MS, `AI request timed out after ${AI_REPLY_TIMEOUT_MS}ms`);
    console.log("[voice] AI request finished", {
      model: CHAT_MODEL,
      parsedEmotion: aiResult.emotion
    });
    console.log("[voice] raw AI response received", aiResult.rawText);
    console.log("[voice] JSON parse success");

    const response = {
      transcript,
      replyText: aiResult.replyText,
      emotion: aiResult.emotion,
      debug: {
        usedFallback: false,
        stage: "complete",
        reason: `AI primary path succeeded (${CHAT_MODEL}, timeout=${AI_REPLY_TIMEOUT_MS}ms)`,
        replySource: "ai"
      }
    } satisfies VoiceRouteResponse;

    console.log("[voice] returning AI response", response);
    return response;
  } catch (error) {
    const reason = formatOpenAIError(error);
    console.log("[voice] JSON parse failure or AI error", { reason });
    const response = {
      transcript,
      replyText: fallbackReply,
      emotion: fallbackEmotion,
      debug: {
        usedFallback: true,
        stage: "reply",
        reason,
        replySource: "rule-based"
      }
    } satisfies VoiceRouteResponse;

    console.log("[voice] returning fallback response", response);
    return response;
  }
}

export async function debugVoiceAI(transcript: string) {
  console.log("[voice:test] transcript received", {
    transcriptLength: transcript.length,
    transcriptPreview: transcript.slice(0, 120),
    model: CHAT_MODEL,
    timeoutMs: AI_REPLY_TIMEOUT_MS,
    apiKeyDetected: Boolean(process.env.OPENAI_API_KEY)
  });

  try {
    const aiResult = await withTimeout(generateStructuredReply(transcript), AI_REPLY_TIMEOUT_MS, `AI request timed out after ${AI_REPLY_TIMEOUT_MS}ms`);
    return {
      ok: true,
      transcript,
      model: CHAT_MODEL,
      timeoutMs: AI_REPLY_TIMEOUT_MS,
      apiKeyDetected: Boolean(process.env.OPENAI_API_KEY),
      rawModelOutput: aiResult.rawText,
      parsedReplyText: aiResult.replyText,
      parsedEmotion: aiResult.emotion,
      debug: {
        usedFallback: false,
        reason: "AI debug call succeeded"
      }
    };
  } catch (error) {
    const reason = formatOpenAIError(error);
    return {
      ok: false,
      transcript,
      model: CHAT_MODEL,
      timeoutMs: AI_REPLY_TIMEOUT_MS,
      apiKeyDetected: Boolean(process.env.OPENAI_API_KEY),
      rawModelOutput: "",
      parsedReplyText: "",
      parsedEmotion: "",
      debug: {
        usedFallback: true,
        reason
      }
    };
  }
}

async function generateStructuredReply(transcript: string) {
  const client = getOpenAIClient();
  if (!client) {
    throw new Error("OPENAI_API_KEY missing");
  }

  const completion = await client.chat.completions.create({
    model: CHAT_MODEL,
    temperature: 0.6,
    max_tokens: 140,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          'You are a warm, safe, slightly playful emotional companion pet. Given a user utterance, respond briefly and choose one emotion from: playful, caring, worried, suspicious, sad, alert, neutral. Return JSON only: {"replyText":"...","emotion":"..."}'
      },
      {
        role: "user",
        content: transcript
      }
    ]
  });

  const rawText = completion.choices[0]?.message?.content?.trim() || "";
  if (!rawText) {
    throw new Error("AI response was empty");
  }

  const parsed = parseStructuredReply(rawText);
  if (!parsed) {
    throw new Error("AI response parse failed");
  }

  return {
    rawText,
    ...parsed
  };
}

function parseStructuredReply(raw: string): { replyText: string; emotion: Emotion } | null {
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/, "").trim();

  try {
    const parsed = JSON.parse(cleaned) as { replyText?: unknown; emotion?: unknown };
    const replyText = typeof parsed.replyText === "string" ? parsed.replyText.trim() : "";
    const emotion = typeof parsed.emotion === "string" ? parsed.emotion.trim() : "";

    if (!replyText || !ALLOWED_EMOTIONS.includes(emotion as Emotion)) {
      return null;
    }

    return {
      replyText,
      emotion: emotion as Emotion
    };
  } catch {
    return null;
  }
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string) {
  return await Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error(message)), timeoutMs);
    })
  ]);
}

function formatOpenAIError(error: unknown) {
  if (error && typeof error === "object") {
    const candidate = error as { message?: unknown; status?: unknown; name?: unknown };
    const message = typeof candidate.message === "string" ? candidate.message : "Unknown AI error";
    const status = typeof candidate.status === "number" ? `status=${candidate.status}` : "";
    const name = typeof candidate.name === "string" ? candidate.name : "";
    return [name, status, message, `timeout=${AI_REPLY_TIMEOUT_MS}ms`].filter(Boolean).join(" | ");
  }

  return `Unknown AI error | timeout=${AI_REPLY_TIMEOUT_MS}ms`;
}
