# Realtime Voice Translator — README

Short: a small full-stack demo that captures microphone speech (sentence-level) in the browser, sends each sentence to a Node.js backend over Socket.io, translates via a local Ollama (Mistral) instance, and shows translations in real time.

This README contains A→Z steps to run the project locally, troubleshooting tips, and notes for recording your screen demo.

## Prerequisites
- Node.js (LTS >= 18) and npm
- Ollama installed locally (if you want real translations): https://ollama.ai/
- Recommended browser for demo: Chrome or Edge (SpeechRecognition support)

## Repository layout (important files)
- backend/
  - `package.json`, `src/server.ts`, `src/services/ollamaService.ts`
- frontend/
  - `package.json`, `src/App.tsx`, `src/socket.ts`, `src/hooks/useSpeech.ts`
- `SETUP_FRONTEND.txt`, `SETUP_BACKEND.txt` — step-by-step setup notes

## 1) Start Ollama (local AI backend)
If you plan to use the local Mistral model via Ollama (recommended for this demo):

1. Open a terminal and start Ollama server:

```bash
ollama serve
```

2. If the model `mistral` is not available, pull it:

```bash
ollama pull mistral
```

Notes: Ollama typically listens on `http://localhost:11434`. The backend expects that default.

If you do NOT want to use Ollama, the backend can be modified to return mocked translations instead (see `backend/src/services/ollamaService.ts`).

## 2) Run the backend

1. In a terminal:

```bash
cd backend
npm install
npm run dev
```

2. What this does:
- Starts an Express + Socket.io server on port 3001 (default).
- It exposes a health endpoint: `GET /health`.

If server logs show errors about Ollama connectivity, ensure `ollama serve` is running and model is present. The backend includes a retry and longer timeout, but if Ollama is unresponsive translations will fail with an explanatory error.

## 3) Run the frontend

1. In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

2. Open the Vite dev URL (usually `http://localhost:5173`) in Chrome or Edge.

3. UI notes:
- Use the `Source` select to choose the speech recognition language (affects Web Speech API).
- Use the `Target` select to choose the translation language (sent to backend as a human-readable language name like "Spanish").
- Click `Start Recording`, allow microphone access, speak sentences; final transcripts are detected and sent to the backend. Translations appear per sentence.

## Environment variables
- `VITE_BACKEND_URL` (optional) — override the frontend socket backend URL (default `http://localhost:3001`). Put it in `frontend/.env` with `VITE_BACKEND_URL=http://localhost:3001`.

## Troubleshooting
- Socket shows "Disconnected": ensure backend running and CORS allows `http://localhost:5173`. Backend already allows this by default.
- Speech does not start / `supported: no`: your browser may not support the Web Speech API. Use Chrome/Edge or implement the MediaRecorder fallback.
- Ollama timeouts: ensure `ollama serve` is running and `mistral` model is pulled. Increase backend timeout if using very large models.

## Recording your screencast (requirements reminder)
- Start screen+voice recording before you begin project setup and keep a single continuous recording.
- Narration suggestions:
  - Explain what you will build and why.
  - Show folder layout and `SETUP_FRONTEND.txt` / `SETUP_BACKEND.txt` files.
  - Run the commands (install, start backend, start frontend), narrate errors and fixes.
  - Demonstrate the app by speaking a few sentences and showing translations.
- Recommended free recorder: OBS Studio (use `mkv`, remux to `mp4` after recording).

## Helpful commands (copyable)

Start Ollama (separate terminal):
```bash
ollama serve
```

Backend (separate terminal):
```bash
cd backend
npm install
npm run dev
```

Frontend (separate terminal):
```bash
cd frontend
npm install
npm run dev
```

Build for production:
```bash
cd frontend
npm run build

cd backend
npm run build
```

## Notes on editing and source control
- Make small, descriptive commits: e.g. `git commit -m "feat(frontend): add speech recognition hook and socket client"`
- If you need to remove commits locally, use interactive rebase or reset (careful when pushing):

```bash
# to remove the last N commits locally (dangerous if pushed):
git reset --hard HEAD~N
# to force-push to remote (if you understand consequences):
git push --force origin master
```

Only use force-push if you are certain — it rewrites history and can disrupt collaborators.

## Where to look in the code
- Frontend speech hook: `frontend/src/hooks/useSpeech.ts`
- Frontend socket client: `frontend/src/socket.ts`
- Frontend UI: `frontend/src/App.tsx`
- Backend server: `backend/src/server.ts`
- Ollama wrapper: `backend/src/services/ollamaService.ts`

---

If you'd like, I can also generate a short recording script you can read while doing the screen recording. Tell me whether you want a brief script, and I'll add it.
