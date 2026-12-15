import "dotenv/config";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  Type,
  type FunctionDeclaration,
} from "@google/genai";
import { buildSokrateSystemInstruction, type Language } from "./src/data/andreasProfile.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_MALE_VOICE = "Charon";

// Dedicated module-scope v1beta client required for Gemini Live API & /voices
export const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

let cachedMaleVoiceName: string | null = null;

async function resolveProfessionalMaleVoice(): Promise<string> {
  if (cachedMaleVoiceName) {
    return cachedMaleVoiceName;
  }
  if (!process.env.GEMINI_API_KEY) {
    return DEFAULT_MALE_VOICE;
  }
  try {
    const { voices = [] } = await liveAi.voices.list({
      type: ["prebuilt"],
      gender: ["male"],
      page_size: 50,
    });
    const preferredOrder = ["Charon", "Orus", "Fenrir", "Puck"];
    for (const candidate of preferredOrder) {
      const match = voices.find(
        (v) => v.id?.toLowerCase() === candidate.toLowerCase()
      );
      if (match?.id) {
        cachedMaleVoiceName = match.id;
        return match.id;
      }
    }
    const firstMale = voices.find((v) => Boolean(v.id));
    if (firstMale?.id) {
      cachedMaleVoiceName = firstMale.id;
      return firstMale.id;
    }
  } catch (err) {
    console.warn("Could not list preset voices, using default male voice:", err);
  }
  cachedMaleVoiceName = DEFAULT_MALE_VOICE;
  return DEFAULT_MALE_VOICE;
}

const focusProfileSectionTool: FunctionDeclaration = {
  name: "focusProfileSection",
  description:
    "Highlights a specific section of Andreas Socratous's career portfolio on the visitor's screen while Sokrate speaks about it.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      section: {
        type: Type.STRING,
        description:
          "The section identifier to highlight: 'profile', 'experience', 'education', 'leadership', 'skills', or 'contact'.",
      },
    },
    required: ["section"],
  },
};

function sendJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function createServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      assistant: "Sokrate",
      model: "gemini-4-live",
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const requestUrl = new URL(
      request.url || "/",
      `http://${request.headers.host || "localhost"}`
    );
    if (requestUrl.pathname === "/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", async (clientWs, request) => {
    const requestUrl = new URL(
      request.url || "/live",
      `http://${request.headers.host || "localhost"}`
    );
    const langParam = requestUrl.searchParams.get("lang");
    const initialLang: Language = langParam === "fr" ? "fr" : "en";

    if (!process.env.GEMINI_API_KEY) {
      sendJson(clientWs, {
        type: "error",
        message:
          "GEMINI_API_KEY is not configured. Please check the Settings > Secrets panel.",
      });
      clientWs.close(1011, "Missing GEMINI_API_KEY");
      return;
    }

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;

    const cleanupSession = () => {
      if (isClosing) return;
      isClosing = true;
      if (session) {
        try {
          session.close();
        } catch {
          // Ignore close errors during teardown
        }
        session = null;
      }
    };

    clientWs.on("close", cleanupSession);
    clientWs.on("error", cleanupSession);

    try {
      const voiceName = await resolveProfessionalMaleVoice();

      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{ functionDeclarations: [focusProfileSectionTool] }],
          systemInstruction: buildSokrateSystemInstruction(initialLang),
        },
        callbacks: {
          onopen: () => {
            sendJson(clientWs, {
              type: "ready",
              voice: voiceName,
              lang: initialLang,
            });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              sendJson(clientWs, {
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }

            if (content?.outputTranscription?.text) {
              sendJson(clientWs, {
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJson(clientWs, {
                  type: "audio",
                  data: part.inlineData.data,
                });
              }
            }

            if (content?.interrupted) {
              sendJson(clientWs, { type: "interrupted" });
            }

            if (content?.turnComplete) {
              sendJson(clientWs, { type: "turnComplete" });
            }

            for (const call of message.toolCall?.functionCalls ?? []) {
              if (call.name === "focusProfileSection") {
                const sectionArg =
                  typeof call.args?.section === "string"
                    ? call.args.section
                    : "profile";
                sendJson(clientWs, {
                  type: "focusSection",
                  section: sectionArg,
                });
                try {
                  session?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          focused: sectionArg,
                          status: "displayed_to_visitor",
                        },
                      },
                    ],
                  });
                } catch (toolErr) {
                  console.error("Failed to send tool response:", toolErr);
                }
              }
            }
          },
          onerror: (err) => {
            console.error("Gemini Live session error:", err);
            sendJson(clientWs, {
              type: "error",
              message:
                err instanceof Error
                  ? err.message
                  : "Live voice connection encountered an error.",
            });
          },
          onclose: (event) => {
            if (!isClosing) {
              sendJson(clientWs, {
                type: "closed",
                reason: event?.reason || "Session ended",
              });
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close();
              }
            }
          },
        },
      });
    } catch (err) {
      console.error("Failed to connect to Gemini Live:", err);
      sendJson(clientWs, {
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Unable to connect to Gemini Live API.",
      });
      clientWs.close(1011, "Gemini Live connection failed");
      return;
    }

    clientWs.on("message", (raw) => {
      if (!session || isClosing) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          data?: string;
          text?: string;
          lang?: Language;
        };

        const audioBase64 = msg.audio ?? msg.data;
        if ((msg.type === "audio" || !msg.type) && audioBase64) {
          session.sendRealtimeInput({
            audio: {
              data: audioBase64,
              mimeType: "audio/pcm;rate=16000",
            },
          });
          return;
        }

        if (msg.type === "text" && msg.text?.trim()) {
          session.sendRealtimeInput({
            text: msg.text.trim(),
          });
          return;
        }

        if (msg.type === "updateLang" && (msg.lang === "en" || msg.lang === "fr")) {
          session.sendContextUpdate({
            systemInstruction: buildSokrateSystemInstruction(msg.lang),
          });
        }
      } catch (err) {
        console.error("Failed to process client WebSocket message:", err);
      }
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Sokrate server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});
