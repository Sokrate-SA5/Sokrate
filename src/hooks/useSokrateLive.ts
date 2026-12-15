import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "../data/andreasProfile";

export type LiveConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "error";

export interface TranscriptEntry {
  id: string;
  speaker: "visitor" | "sokrate";
  text: string;
  timestamp: string;
}

interface UseSokrateLiveOptions {
  lang: Language;
  onFocusSection?: (section: string) => void;
}

function downsampleTo16k(
  input: Float32Array,
  sourceSampleRate: number
): Float32Array {
  if (sourceSampleRate === 16000) {
    return input;
  }
  const ratio = sourceSampleRate / 16000;
  const targetLength = Math.max(1, Math.round(input.length / ratio));
  const result = new Float32Array(targetLength);
  for (let i = 0; i < targetLength; i++) {
    const pos = i * ratio;
    const index = Math.floor(pos);
    const frac = pos - index;
    const nextIndex = Math.min(index + 1, input.length - 1);
    result[i] = input[index] * (1 - frac) + input[nextIndex] * frac;
  }
  return result;
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(len / 2);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function useSokrateLive({
  lang,
  onFocusSection,
}: UseSokrateLiveOptions) {
  const [status, setStatus] = useState<LiveConnectionStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [activeVoiceName, setActiveVoiceName] = useState<string>("Charon");

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef<boolean>(false);
  const onFocusSectionRef = useRef(onFocusSection);
  const pendingTextRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    onFocusSectionRef.current = onFocusSection;
  }, [onFocusSection]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Update system instruction language cleanly if user toggles EN/FR during active session
  useEffect(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "updateLang", lang }));
    }
  }, [lang]);

  const appendTranscript = useCallback(
    (speaker: "visitor" | "sokrate", chunk: string) => {
      const cleaned = chunk;
      if (!cleaned) return;
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.speaker === speaker) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...last,
            text: last.text + cleaned,
          };
          return updated;
        }
        return [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            speaker,
            text: cleaned.trimStart(),
            timestamp: formatTimeNow(),
          },
        ];
      });
    },
    []
  );

  const stopPlaybackQueue = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // Ignore already-stopped sources
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsSpeaking(false);
  }, []);

  const disconnect = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    stopPlaybackQueue();

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
        processorRef.current.onaudioprocess = null;
      } catch {
        // Ignore cleanup errors
      }
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    inputAnalyserRef.current = null;
    outputAnalyserRef.current = null;

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (
        ws.readyState === WebSocket.OPEN ||
        ws.readyState === WebSocket.CONNECTING
      ) {
        ws.close();
      }
    }

    pendingTextRef.current = null;
    setIsMuted(false);
    isMutedRef.current = false;
    setAudioLevel(0);
    setStatus("idle");
  }, [stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  const scheduleOutputAudio = useCallback(
    (base64Pcm: string) => {
      const outputCtx = outputCtxRef.current;
      const analyser = outputAnalyserRef.current;
      if (!outputCtx) return;

      if (outputCtx.state === "suspended") {
        outputCtx.resume().catch(() => {});
      }

      const samples = base64Pcm16ToFloat32(base64Pcm);
      if (samples.length === 0) return;

      const audioBuffer = outputCtx.createBuffer(1, samples.length, 24000);
      audioBuffer.getChannelData(0).set(samples);

      const source = outputCtx.createBufferSource();
      source.buffer = audioBuffer;
      if (analyser) {
        source.connect(analyser);
        analyser.connect(outputCtx.destination);
      } else {
        source.connect(outputCtx.destination);
      }

      const now = outputCtx.currentTime;
      const startTime = Math.max(now + 0.015, nextStartTimeRef.current);
      nextStartTimeRef.current = startTime + audioBuffer.duration;

      activeSourcesRef.current.add(source);
      setIsSpeaking(true);

      source.onended = () => {
        activeSourcesRef.current.delete(source);
        if (activeSourcesRef.current.size === 0) {
          setIsSpeaking(false);
        }
      };

      source.start(startTime);
    },
    []
  );

  const startMeterLoop = useCallback(() => {
    const buffer = new Uint8Array(64);
    const tick = () => {
      let peak = 0;
      const outAnalyser = outputAnalyserRef.current;
      const inAnalyser = inputAnalyserRef.current;

      if (outAnalyser && activeSourcesRef.current.size > 0) {
        outAnalyser.getByteTimeDomainData(buffer);
        for (let i = 0; i < buffer.length; i++) {
          const norm = Math.abs(buffer[i] - 128) / 128;
          if (norm > peak) peak = norm;
        }
      } else if (inAnalyser && !isMutedRef.current) {
        inAnalyser.getByteTimeDomainData(buffer);
        for (let i = 0; i < buffer.length; i++) {
          const norm = Math.abs(buffer[i] - 128) / 128;
          if (norm > peak) peak = norm;
        }
      }

      setAudioLevel((prev) => prev * 0.65 + Math.min(1, peak * 2.2) * 0.35);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const connect = useCallback(
    async (initialPromptText?: string) => {
      if (status === "connecting" || status === "connected") {
        if (
          initialPromptText &&
          wsRef.current &&
          wsRef.current.readyState === WebSocket.OPEN
        ) {
          appendTranscript("visitor", initialPromptText);
          wsRef.current.send(
            JSON.stringify({ type: "text", text: initialPromptText })
          );
        }
        return;
      }

      setErrorMessage(null);
      setStatus("connecting");
      pendingTextRef.current = initialPromptText ?? null;

      try {
        // Request microphone access (if available; allow text-assisted fallback if mic denied only with clear notice)
        let micStream: MediaStream | null = null;
        try {
          micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
        } catch (micErr) {
          throw new Error(
            lang === "fr"
              ? "Accès au microphone requis pour la conversation vocale en direct."
              : "Microphone permission is required for live voice conversation."
          );
        }

        mediaStreamRef.current = micStream;

        const inputCtx = new AudioContext({ sampleRate: 16000 });
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;

        if (inputCtx.state === "suspended") await inputCtx.resume();
        if (outputCtx.state === "suspended") await outputCtx.resume();

        const inputAnalyser = inputCtx.createAnalyser();
        inputAnalyser.fftSize = 128;
        inputAnalyserRef.current = inputAnalyser;

        const outputAnalyser = outputCtx.createAnalyser();
        outputAnalyser.fftSize = 128;
        outputAnalyserRef.current = outputAnalyser;

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/live?lang=${lang}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          const source = inputCtx.createMediaStreamSource(micStream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          processorRef.current = processor;

          // Mute feedback loop through silent gain
          const silentGain = inputCtx.createGain();
          silentGain.gain.value = 0;

          source.connect(inputAnalyser);
          source.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(inputCtx.destination);

          processor.onaudioprocess = (event) => {
            if (isMutedRef.current) return;
            if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
              return;
            }
            const raw = event.inputBuffer.getChannelData(0);
            const pcm16k = downsampleTo16k(raw, inputCtx.sampleRate);
            const base64 = float32ToPcm16Base64(pcm16k);
            wsRef.current.send(JSON.stringify({ type: "audio", data: base64 }));
          };

          startMeterLoop();
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string) as {
              type?: string;
              data?: string;
              text?: string;
              voice?: string;
              section?: string;
              message?: string;
            };

            if (msg.type === "ready") {
              setStatus("connected");
              if (msg.voice) setActiveVoiceName(msg.voice);
              const queued = pendingTextRef.current;
              pendingTextRef.current = null;
              if (queued) {
                appendTranscript("visitor", queued);
                ws.send(JSON.stringify({ type: "text", text: queued }));
              } else {
                // Trigger a warm bilingual greeting from Sokrate immediately on connect
                const opener =
                  lang === "fr"
                    ? "Bonjour Sokrate, présente-toi brièvement et explique comment tu peux aider un recruteur à découvrir Andreas Socratous."
                    : "Hello Sokrate, briefly introduce yourself and how you can present Andreas Socratous's career.";
                ws.send(JSON.stringify({ type: "text", text: opener }));
              }
              return;
            }

            if (msg.type === "audio" && msg.data) {
              scheduleOutputAudio(msg.data);
              return;
            }

            if (msg.type === "inputTranscript" && msg.text) {
              appendTranscript("visitor", msg.text);
              return;
            }

            if (msg.type === "outputTranscript" && msg.text) {
              appendTranscript("sokrate", msg.text);
              return;
            }

            if (msg.type === "interrupted") {
              stopPlaybackQueue();
              return;
            }

            if (msg.type === "focusSection" && msg.section) {
              onFocusSectionRef.current?.(msg.section);
              return;
            }

            if (msg.type === "error") {
              setErrorMessage(
                msg.message || "Live voice connection encountered an error."
              );
              setStatus("error");
            }
          } catch (parseErr) {
            console.error("Invalid WebSocket payload:", parseErr);
          }
        };

        ws.onerror = () => {
          setErrorMessage(
            lang === "fr"
              ? "Erreur de connexion temps réel avec Sokrate."
              : "Real-time connection error with Sokrate."
          );
          setStatus("error");
        };

        ws.onclose = () => {
          if (wsRef.current === ws) {
            disconnect();
          }
        };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to start voice session.";
        disconnect();
        setErrorMessage(message);
        setStatus("error");
      }
    },
    [
      appendTranscript,
      disconnect,
      lang,
      scheduleOutputAudio,
      startMeterLoop,
      status,
      stopPlaybackQueue,
    ]
  );

  const sendTextPrompt = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (status !== "connected") {
        await connect(trimmed);
        return;
      }

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        appendTranscript("visitor", trimmed);
        wsRef.current.send(JSON.stringify({ type: "text", text: trimmed }));
      }
    },
    [appendTranscript, connect, status]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
  }, []);

  return {
    status,
    isMuted,
    isSpeaking,
    audioLevel,
    errorMessage,
    transcripts,
    activeVoiceName,
    connect,
    disconnect,
    toggleMute,
    sendTextPrompt,
    clearTranscripts,
  };
}
