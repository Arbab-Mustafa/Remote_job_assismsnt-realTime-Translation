import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import {
  translateWithOllama,
  checkOllamaStatus,
} from "./services/ollamaService";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", // Vite default port
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log(`[Server] Client connected: ${socket.id}`);

  // Handle translation requests
  socket.on(
    "translate",
    async (data: { id?: string; text: string; targetLanguage: string }) => {
      try {
        console.log(`[Server] Translation request from ${socket.id}:`, data);

        const { id, text, targetLanguage } = data;

        if (!text || !text.trim()) {
          socket.emit("translation-error", {
            error: "Empty text provided",
            id,
          });
          return;
        }

        // Translate using Ollama
        const translation = await translateWithOllama(text, targetLanguage);

        // Send translation back to client (include id if present)
        socket.emit("translation", {
          id,
          originalText: text,
          translatedText: translation,
          targetLanguage,
          timestamp: new Date().toISOString(),
        });

        console.log(`[Server] Translation sent to ${socket.id} (id=${id})`);
      } catch (error: any) {
        console.error(
          `[Server] Translation error for ${socket.id}:`,
          error.message
        );
        socket.emit("translation-error", {
          error: error.message,
          originalText: data.text,
          id: data.id,
        });
      }
    }
  );

  socket.on("disconnect", () => {
    console.log(`[Server] Client disconnected: ${socket.id}`);
  });
});

// Start server
async function startServer() {
  try {
    // Check Ollama status on startup
    console.log("[Server] Checking Ollama connection...");
    const ollamaAvailable = await checkOllamaStatus();

    if (!ollamaAvailable) {
      console.warn(
        "[Server] ⚠️  Ollama is not running. Please start it with: ollama serve"
      );
      console.warn(
        "[Server] ⚠️  Server will start but translations will fail."
      );
    }

    httpServer.listen(PORT, () => {
      console.log(`[Server] ✓ Server running on http://localhost:${PORT}`);
      console.log(`[Server] ✓ Socket.io ready for connections`);
    });
  } catch (error) {
    console.error("[Server] Failed to start:", error);
    process.exit(1);
  }
}

startServer();
