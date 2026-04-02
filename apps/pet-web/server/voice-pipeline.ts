import { detectEmotion } from "@/lib/emotion";
import { getOpenAIClient } from "@/lib/openai";
import { applyPersonaPostProcess, buildPersonaPrompt } from "@/lib/persona";
import type { Emotion, VoiceApiResponse } from "@/lib/types";
import { arrayBufferToBase64 } from "@/lib/utils";
import { fallbackVoiceResponse } from "@/lib/voice-response";
import { toFile } from "openai/uploads";

const CHAT_MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const TRANSCRIBE_MODEL = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe";
const TTS_MODEL = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
const TTS_VOICE = process.env.OPENAI_TTS_VOICE || "alloy";

export async function runVoicePipeline(audioFile: File): Promise<VoiceApiResponse> {
  const client = getOpenAIClient();
  console.log("[voice-pipeline] start", {
    hasOpenAI: Boolean(client),
    fileName: audioFile.name,
    fileType: audioFile.type,
    fileSize: audioFile.size
  });

  const text = client ? await transcribeAudio(audioFile) : "Hello? I can hear you, but OpenAI is not configured yet.";
  const emotion = detectEmotion(text);
  const reply = await generateReply(text, emotion);
  const audioUrl = client ? await synthesizeSpeech(reply) : null;

  console.log("[voice-pipeline] completed", {
    text,
    emotion,
    hasAudio: Boolean(audioUrl)
  });

  return {
    text,
    emotion,
    reply,
    audioUrl: audioUrl || ""
  };
}

async function transcribeAudio(audioFile: File) {
  const client = getOpenAIClient();
  if (!client) {
    throw new Error("OpenAI client is unavailable.");
  }

  if (audioFile.size < 1024) {
    const error = new Error("Recorded audio is too short to transcribe reliably.");
    (error as Error & { status?: number }).status = 400;
    throw error;
  }

  console.log("[voice-pipeline] OpenAI transcription start", {
    model: TRANSCRIBE_MODEL,
    name: audioFile.name,
    type: audioFile.type,
    size: audioFile.size
  });

  const serverFile = await toFile(
    Buffer.from(await audioFile.arrayBuffer()),
    audioFile.name || `recording-${Date.now()}.webm`,
    {
      type: audioFile.type || "audio/webm"
    }
  );

  const transcript = await client.audio.transcriptions.create({
    file: serverFile,
    model: TRANSCRIBE_MODEL
  });

  console.log("[voice-pipeline] OpenAI transcription response", {
    text: transcript.text
  });

  return transcript.text.trim();
}

async function generateReply(text: string, emotion: Emotion) {
  const specialCase = matchSpecialCase(text);
  if (specialCase) {
    return specialCase.reply;
  }

  const client = getOpenAIClient();
  if (!client) {
    return localFallbackReply(text, emotion);
  }

  console.log("[voice-pipeline] OpenAI response start", {
    model: CHAT_MODEL,
    emotion
  });

  const response = await client.responses.create({
    model: CHAT_MODEL,
    input: [
      {
        role: "system",
        content: buildPersonaPrompt()
      },
      {
        role: "system",
        content: `Detected emotion: ${emotion}. Match the mood in your voice and wording.`
      },
      {
        role: "user",
        content: text
      }
    ]
  });

  const reply = response.output_text?.trim() || localFallbackReply(text, emotion);
  console.log("[voice-pipeline] OpenAI response complete", {
    reply
  });
  return applyPersonaPostProcess(reply, emotion);
}

function localFallbackReply(text: string, emotion: Emotion) {
  if (emotion === "caring") return "I'm here with you. Tell me a little more, and I'll stay close.";
  if (emotion === "playful") return "That sounds fun. Want me to lean into the mischief a little? ~";
  if (emotion === "naughty") return "I notice the trouble in that question, but I'm still on your side.";
  if (emotion === "sad") return "That feels heavy. You don't have to carry it alone.";
  if (emotion === "excited") return "Ooh, I felt that spark too. Keep going.";
  if (emotion === "playful_naughty") return "I try not to peek... but I do care about what you're doing.";

  return `I'm thinking about "${text.slice(0, 48)}" and trying to answer with a gentle playful tone.`;
}

async function synthesizeSpeech(reply: string) {
  const client = getOpenAIClient();
  if (!client) return "";

  console.log("[voice-pipeline] OpenAI TTS start", {
    model: TTS_MODEL,
    voice: TTS_VOICE
  });

  const speech = await client.audio.speech.create({
    model: TTS_MODEL,
    voice: TTS_VOICE,
    input: reply,
    response_format: "mp3"
  });

  const audioBuffer = await speech.arrayBuffer();
  console.log("[voice-pipeline] OpenAI TTS response", {
    bytes: audioBuffer.byteLength
  });
  return `data:audio/mpeg;base64,${arrayBufferToBase64(audioBuffer)}`;
}

function matchSpecialCase(text: string) {
  const normalized = text.toLowerCase().trim();

  if (
    normalized.includes("will you secretly watch me when i do something bad") ||
    normalized.includes("secretly watch me when i do something bad")
  ) {
    return {
      emotion: "playful_naughty" as const,
      reply: "I try not to peek... but I do care about what you're doing."
    };
  }

  return null;
}
