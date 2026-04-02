"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { conversationData, type ConversationItem } from "@/lib/pet/conversationData";

type VoiceConversationCallbacks = {
  onListening: (item: ConversationItem) => void;
  onThinking: (item: ConversationItem) => void;
  onReply: (item: ConversationItem) => void;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
};

export function useVoiceConversation({
  onListening,
  onThinking,
  onReply,
  onSpeechStart,
  onSpeechEnd
}: VoiceConversationCallbacks) {
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const nextConversationIndexRef = useRef(0);
  const timeoutIdsRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const timeoutId of timeoutIdsRef.current) {
      window.clearTimeout(timeoutId);
    }
    timeoutIdsRef.current = [];
  }, []);

  const cancel = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      const preferredVoice =
        voices.find((voice) => /en/i.test(voice.lang) && /(samantha|ava|allison|serena|karen|zira|susan|female)/i.test(`${voice.name} ${voice.voiceURI}`)) ??
        voices.find((voice) => /^en/i.test(voice.lang)) ??
        voices[0];

      voiceRef.current = preferredVoice ?? null;
    };

    pickVoice();
    window.speechSynthesis.addEventListener("voiceschanged", pickVoice);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", pickVoice);
      cancel();
    };
  }, [cancel]);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.voice = voiceRef.current;
    utterance.onstart = () => onSpeechStart?.();
    utterance.onend = () => onSpeechEnd?.();
    utterance.onerror = () => onSpeechEnd?.();

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return true;
  }, [onSpeechEnd, onSpeechStart]);

  const playNextConversation = useCallback(() => {
    cancel();
    const item = conversationData[nextConversationIndexRef.current % conversationData.length];
    nextConversationIndexRef.current += 1;

    onListening(item);
    timeoutIdsRef.current.push(
      window.setTimeout(() => {
        onThinking(item);
      }, 520)
    );
    timeoutIdsRef.current.push(
      window.setTimeout(() => {
        onReply(item);
        speak(item.response);
      }, 980)
    );
  }, [cancel, onListening, onReply, onThinking, speak]);

  return useMemo(
    () => ({
      playNextConversation,
      speak,
      cancel
    }),
    [cancel, playNextConversation, speak]
  );
}
