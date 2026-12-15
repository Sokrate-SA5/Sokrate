import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff, Send, Volume2 } from "lucide-react";
import type { Language } from "../data/andreasProfile";
import type {
  LiveConnectionStatus,
  TranscriptEntry,
} from "../hooks/useSokrateLive";

interface SokrateConsoleProps {
  lang: Language;
  status: LiveConnectionStatus;
  isMuted: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  errorMessage: string | null;
  transcripts: TranscriptEntry[];
  onStart: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  onSendPrompt: (text: string) => void;
  onClearTranscripts: () => void;
}

const STARTER_PROMPTS = {
  en: [
    "Why hire Andreas?",
    "Tell me about Sodexo Live & Prestige",
    "His 3 student presidencies",
    "Switch to French — Parle-moi de son parcours",
  ],
  fr: [
    "Pourquoi recruter Andreas ?",
    "Son alternance chez Sodexo Live & Prestige",
    "Ses 3 présidences associatives",
    "Switch to English — Tell me about his Master",
  ],
};

const BAR_WEIGHTS = [0.35, 0.55, 0.78, 0.95, 1.0, 0.88, 0.68, 0.48, 0.32];

export const SokrateConsole: React.FC<SokrateConsoleProps> = ({
  lang,
  status,
  isMuted,
  isSpeaking,
  audioLevel,
  errorMessage,
  transcripts,
  onStart,
  onStop,
  onToggleMute,
  onSendPrompt,
  onClearTranscripts,
}) => {
  const [textInput, setTextInput] = useState("");
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcripts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    onSendPrompt(textInput);
    setTextInput("");
  };

  const isConnected = status === "connected";
  const isConnecting = status === "connecting";

  const statusText =
    status === "connecting"
      ? lang === "fr"
        ? "Connexion à Sokrate..."
        : "Connecting to Sokrate..."
      : isConnected
        ? isSpeaking
          ? lang === "fr"
            ? "Sokrate s'exprime"
            : "Sokrate is speaking"
          : isMuted
            ? lang === "fr"
              ? "Microphone coupé"
              : "Microphone muted"
            : lang === "fr"
              ? "À l'écoute — parlez en français ou anglais"
              : "Listening — speak in English or French"
        : lang === "fr"
          ? "Prêt pour un échange vocal bilingue"
          : "Ready for a bilingual voice conversation";

  return (
    <section
      aria-label="Sokrate Live Voice Assistant"
      className="flex h-full flex-col justify-between rounded-2xl border border-[#191816]/12 bg-[#EFEAE0]/70 p-6 sm:p-8"
    >
      {/* Top Studio Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[#191816]/10 pb-5">
        <div>
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#191816]">
              Sokrate
            </h2>
            <span className="text-xs font-medium text-[#56524B]">
              {lang === "fr"
                ? "Assistant vocal · Voix masculine"
                : "Voice Advocate · Executive Male Tone"}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#56524B]">
            {lang === "fr"
              ? "Français & Anglais · Propulsé par Gemini Live"
              : "English & French · Real-Time Voice"}
          </p>
        </div>

        {transcripts.length > 0 && (
          <button
            type="button"
            onClick={onClearTranscripts}
            className="shrink-0 whitespace-nowrap text-xs font-medium text-[#56524B] underline-offset-4 hover:text-[#191816] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3044]"
          >
            {lang === "fr" ? "Effacer" : "Clear"}
          </button>
        )}
      </div>

      {/* Acoustic Visualizer & Live State */}
      <div className="my-5 flex flex-col items-center justify-center rounded-xl border border-[#191816]/8 bg-[#F7F4EE] px-4 py-6">
        <div
          className="flex h-14 items-center justify-center gap-1.5"
          aria-hidden="true"
        >
          {BAR_WEIGHTS.map((weight, idx) => {
            const activeScale = isConnected
              ? Math.max(0.22, Math.min(1.15, 0.22 + audioLevel * weight * 1.1))
              : isConnecting
                ? 0.35 + (idx % 2) * 0.15
                : 0.18 + weight * 0.12;
            return (
              <span
                key={idx}
                className={`block h-10 w-1 rounded-full transition-transform duration-100 ${
                  isConnected
                    ? isSpeaking
                      ? "bg-[#1B3044]"
                      : "bg-[#191816]/70"
                    : "bg-[#191816]/25"
                }`}
                style={{
                  transform: `scaleY(${activeScale})`,
                }}
              />
            );
          })}
        </div>

        <p className="mt-3 text-center text-xs font-medium tracking-wide text-[#56524B]">
          {statusText}
        </p>

        {/* Primary Action Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {!isConnected && !isConnecting ? (
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-[42px] items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#1B3044] px-5 py-2.5 text-sm font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#122231] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3044]"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === "fr"
                  ? "Démarrer la conversation"
                  : "Start Voice Session"}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleMute}
                disabled={!isConnected}
                className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3044] disabled:opacity-50 ${
                  isMuted
                    ? "border-[#1B3044] bg-[#1B3044]/10 text-[#1B3044]"
                    : "border-[#191816]/15 bg-[#F7F4EE] text-[#191816] hover:bg-[#EFEAE0]"
                }`}
              >
                {isMuted ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {isMuted
                    ? lang === "fr"
                      ? "Réactiver"
                      : "Unmute"
                    : lang === "fr"
                      ? "Muet"
                      : "Mute"}
                </span>
              </button>

              <button
                type="button"
                onClick={onStop}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#191816] px-4 py-2.5 text-sm font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#33302C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191816]"
              >
                <PhoneOff className="h-4 w-4" aria-hidden="true" />
                <span>{lang === "fr" ? "Terminer" : "End Session"}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error Notice */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#8C2D19]/25 bg-[#8C2D19]/8 px-3.5 py-2.5 text-xs text-[#6E1F10]"
        >
          {errorMessage}
        </div>
      )}

      {/* Transcript Dialogue Feed */}
      <div className="mb-4 flex-1 overflow-y-auto rounded-xl border border-[#191816]/8 bg-[#F7F4EE]/85 p-4 min-h-[150px] max-h-[210px]">
        {transcripts.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center py-4">
            <Volume2
              className="mb-2 h-4 w-4 text-[#56524B]/70"
              aria-hidden="true"
            />
            <p className="max-w-xs text-xs leading-relaxed text-[#56524B]">
              {lang === "fr"
                ? "Posez une question à voix haute ou choisissez un sujet ci-dessous pour découvrir le profil d'Andreas."
                : "Speak naturally or select a topic below. Sokrate responds in real-time voice in English or French."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {transcripts.map((entry) => (
              <div key={entry.id} className="text-xs leading-relaxed">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-[#191816]">
                    {entry.speaker === "sokrate"
                      ? "Sokrate"
                      : lang === "fr"
                        ? "Vous"
                        : "You"}
                  </span>
                  <span className="text-[11px] tabular-nums text-[#56524B]/80">
                    {entry.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-[#191816]/85">{entry.text}</p>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>
        )}
      </div>

      {/* Quick Topic Buttons + Direct Prompt Input */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {STARTER_PROMPTS[lang].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSendPrompt(prompt)}
              className="rounded-md border border-[#191816]/12 bg-[#F7F4EE] px-2.5 py-1.5 text-left text-xs font-medium text-[#191816]/85 transition-colors duration-150 hover:border-[#1B3044]/40 hover:bg-[#EFEAE0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3044]"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              lang === "fr"
                ? "Écrire une question à Sokrate..."
                : "Type a question for Sokrate..."
            }
            aria-label={
              lang === "fr"
                ? "Écrire une question à Sokrate"
                : "Type a question for Sokrate"
            }
            className="min-h-[40px] flex-1 rounded-lg border border-[#191816]/14 bg-[#F7F4EE] px-3.5 py-2 text-xs text-[#191816] placeholder:text-[#56524B]/70 focus:border-[#1B3044] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!textInput.trim()}
            aria-label={lang === "fr" ? "Envoyer" : "Send"}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#191816]/14 bg-[#F7F4EE] text-[#191816] transition-colors duration-150 hover:bg-[#1B3044] hover:text-[#F7F4EE] disabled:opacity-40 disabled:hover:bg-[#F7F4EE] disabled:hover:text-[#191816] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3044]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
};
