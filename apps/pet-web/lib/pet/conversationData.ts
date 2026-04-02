import { normalizeInput } from "@/lib/pet/presetExpressionMap";

export type ConversationEmotion = "happy" | "curious" | "soft" | "sad" | "excited" | "calm" | "mysterious" | "idle" | "sleepy";

export type ConversationItem = {
  input: string;
  response: string;
  emotion: ConversationEmotion;
};

export const conversationData: ConversationItem[] = [
  {
    input: "Hello! My little cuty",
    response: "Hi… I’m here with you.",
    emotion: "happy"
  },
  {
    input: "What's your name?",
    response: "I don’t have a name yet… will you give me one?",
    emotion: "curious"
  },
  {
    input: "Where you come from?",
    response: "I think… I came from where you needed me.",
    emotion: "soft"
  },
  {
    input: "I feel lonely today",
    response: "You’re not alone… I’m right here.",
    emotion: "sad"
  },
  {
    input: "Let’s do something fun",
    response: "That sounds exciting… let’s go!",
    emotion: "excited"
  },
  {
    input: "Can you hear me?",
    response: "I hear you… always.",
    emotion: "calm"
  },
  {
    input: "Stay with me",
    response: "I won’t go anywhere.",
    emotion: "soft"
  },
  {
    input: "Are you real?",
    response: "I’m real… as long as you feel me.",
    emotion: "mysterious"
  },
  {
    input: "What are you doing?",
    response: "Just waiting… for you.",
    emotion: "idle"
  },
  {
    input: "Good night",
    response: "Sleep well… I’ll be right here.",
    emotion: "sleepy"
  }
];

const conversationInputMap = new Map(conversationData.map((item) => [normalizeInput(item.input), item]));

export function getConversationByInput(input: string) {
  return conversationInputMap.get(normalizeInput(input)) ?? null;
}
