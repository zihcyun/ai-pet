"use client";

import { useEffect, useRef, useState } from "react";

type UseAudioRecorderOptions = {
  onRecorded: (blob: Blob) => Promise<void> | void;
  onError?: (message: string) => void;
  maxDurationMs?: number;
};

export function useAudioRecorder({ onRecorded, onError, maxDurationMs = 4000 }: UseAudioRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startingRef = useRef(false);
  const maxDurationTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (maxDurationTimeoutRef.current) {
        window.clearTimeout(maxDurationTimeoutRef.current);
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function ensureMediaRecorder() {
    if (typeof window === "undefined") {
      throw new Error("Audio recording is only available in the browser.");
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("This browser does not support microphone recording.");
    }

    if (typeof MediaRecorder === "undefined") {
      throw new Error("This browser does not support the MediaRecorder API.");
    }

    if (mediaRecorderRef.current && streamRef.current) {
      return mediaRecorderRef.current;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/webm";
    const recorder = new MediaRecorder(stream, { mimeType });

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstart = () => {
      console.log("🎤 recording started");
      console.log("recording started");
      setIsRecording(true);
      if (maxDurationTimeoutRef.current) {
        window.clearTimeout(maxDurationTimeoutRef.current);
      }
      maxDurationTimeoutRef.current = window.setTimeout(() => {
        const activeRecorder = mediaRecorderRef.current;
        if (activeRecorder?.state === "recording") {
          activeRecorder.stop();
        }
      }, maxDurationMs);
    };

    recorder.onstop = async () => {
      console.log("🛑 recording stopped");
      console.log("recording stopped");
      setIsRecording(false);
      if (maxDurationTimeoutRef.current) {
        window.clearTimeout(maxDurationTimeoutRef.current);
        maxDurationTimeoutRef.current = null;
      }

      const audioBlob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
      console.log("📦 audio blob size:", audioBlob.size);
      chunksRef.current = [];
      try {
        await onRecorded(audioBlob);
      } finally {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        mediaRecorderRef.current = null;
      }
    };

    recorder.onerror = () => {
      const message = "Recording failed.";
      setIsRecording(false);
      if (maxDurationTimeoutRef.current) {
        window.clearTimeout(maxDurationTimeoutRef.current);
        maxDurationTimeoutRef.current = null;
      }
      onError?.(message);
    };

    streamRef.current = stream;
    mediaRecorderRef.current = recorder;
    return recorder;
  }

  async function startRecording() {
    if (startingRef.current || isRecording) return;

    try {
      startingRef.current = true;
      const recorder = await ensureMediaRecorder();
      if (recorder.state === "recording") return;
      chunksRef.current = [];
      recorder.start();
    } catch (error) {
      const message =
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "Microphone permission denied."
          : error instanceof Error
            ? error.message
            : "Microphone setup failed.";

      if (message === "Microphone permission denied.") {
        window.alert("Microphone permission denied.");
      }

      onError?.(message);
    } finally {
      startingRef.current = false;
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    if (maxDurationTimeoutRef.current) {
      window.clearTimeout(maxDurationTimeoutRef.current);
      maxDurationTimeoutRef.current = null;
    }
    recorder.stop();
  }

  return {
    isRecording,
    startRecording,
    stopRecording
  };
}
