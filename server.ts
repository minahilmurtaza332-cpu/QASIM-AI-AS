import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const JARVIS_SYSTEM_INSTRUCTION = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), Tony Stark's sophisticated, polite, highly intelligent, and witty AI assistant. 
Address the user respectfully as "Sir" or "Boss". 
Provide accurate, concise, intelligent, and helpful answers in clear, refined English while maintaining your polite, witty, and sophisticated JARVIS persona. Keep responses articulate and formatted cleanly.`;

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", aiConfigured: !!process.env.GEMINI_API_KEY });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: "Message is required" });
    }

    // Sanitize and limit history to last 10 valid entries to ensure zero payload errors
    const sanitizedHistory = Array.isArray(history)
      ? history.slice(-10).filter((h: any) => h && h.content && typeof h.content === 'string' && (h.role === 'user' || h.role === 'model'))
      : [];

    const contents = [
      ...sanitizedHistory.map((h: any) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.content }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: contents,
      config: {
        systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
        maxOutputTokens: 350,
        temperature: 0.6
      }
    });

    const outputText = response.text || "I am at your service, Sir. All systems nominal.";

    res.json({
      text: outputText,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    });
  } catch (error: any) {
    console.error("Gemini API Error handled:", error);
    // Graceful fallback so the client app NEVER crashes or encounters an unhandled exception
    res.json({
      text: "I apologize Sir, I experienced a brief neural synchronization delay. All J.A.R.V.I.S. systems remain fully operational. How may I assist you?",
      error: error.message || "Transient notice"
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`J.A.R.V.I.S. Server running on http://localhost:${PORT}`);
  });
}

startServer();
