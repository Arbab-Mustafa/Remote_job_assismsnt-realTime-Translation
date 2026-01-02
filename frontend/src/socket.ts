import { io, Socket } from "socket.io-client";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";

type TranslationEvent = {
  id?: string;
  originalText: string;
  translatedText: string;
  targetLanguage: string;
  timestamp: string;
};

const socket: Socket = io(BACKEND_URL, {
  autoConnect: true,
});

export function sendTranslate(
  id: string | undefined,
  text: string,
  targetLanguage = "Spanish"
) {
  socket.emit("translate", { id, text, targetLanguage });
}

export function onTranslation(cb: (data: TranslationEvent) => void) {
  socket.on("translation", cb);
}

export function onTranslationError(cb: (err: any) => void) {
  socket.on("translation-error", cb);
}

export function onConnect(cb: () => void) {
  socket.on("connect", cb);
}

export function onDisconnect(cb: () => void) {
  socket.on("disconnect", cb);
}

export default socket;
