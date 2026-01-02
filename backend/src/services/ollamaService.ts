import axios from "axios";

/**
 * Ollama Service - Handles communication with local Ollama instance
 * Assumes Ollama is running on localhost:11434 with Mistral model
 */

const OLLAMA_BASE_URL = "http://localhost:11434";
const MODEL = "mistral"; // Can be changed to other models like 'llama2', 'codellama', etc.

interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

/**
 * Translate text using Ollama's Mistral model
 * @param text - The text to translate
 * @param targetLanguage - The target language (e.g., 'Spanish', 'French', 'German')
 * @returns Translated text
 */
export async function translateWithOllama(
  text: string,
  targetLanguage: string = "Spanish"
): Promise<string> {
  try {
    console.log(`[Ollama] Translating to ${targetLanguage}: "${text}"`);

    const prompt = `Translate the following English text to ${targetLanguage}. Only provide the translation, no explanations:\n\n"${text}"`;

    // Use a small retry loop to mitigate transient timeouts.
    const maxAttempts = 2;
    let lastError: any = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await axios.post(
          `${OLLAMA_BASE_URL}/api/generate`,
          {
            model: MODEL,
            prompt: prompt,
            stream: false,
          },
          {
            // Increase timeout to allow larger models / slower responses
            timeout: 120000, // 120 seconds
          }
        );

        const translation = (response.data.response || "").toString().trim();
        console.log(
          `[Ollama] Translation received: "${translation}" (attempt ${attempt})`
        );
        return translation;
      } catch (err: any) {
        lastError = err;
        console.warn(`[Ollama] Attempt ${attempt} failed:`, err.message || err);
        if (attempt < maxAttempts) {
          // exponential backoff before retrying
          const waitMs = 500 * Math.pow(2, attempt - 1);
          await new Promise((res) => setTimeout(res, waitMs));
        }
      }
    }

    console.error(
      "[Ollama] All attempts failed:",
      lastError?.message || lastError
    );
    // rethrow a clearer error for upstream handling
    if (lastError?.code === "ECONNREFUSED") {
      throw new Error(
        "Cannot connect to Ollama. Please ensure Ollama is running (ollama serve)"
      );
    }
    throw new Error(
      `Translation failed: ${lastError?.message || String(lastError)}`
    );
  } catch (error: any) {
    console.error("[Ollama] Translation error:", error.message);

    // Provide helpful error messages
    if (error.code === "ECONNREFUSED") {
      throw new Error(
        "Cannot connect to Ollama. Please ensure Ollama is running (ollama serve)"
      );
    } else if (error.response?.status === 404) {
      throw new Error(
        `Model "${MODEL}" not found. Please pull it: ollama pull ${MODEL}`
      );
    } else {
      throw new Error(`Translation failed: ${error.message}`);
    }
  }
}

/**
 * Check if Ollama is running and the model is available
 */
export async function checkOllamaStatus(): Promise<boolean> {
  try {
    const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
    const models = response.data.models || [];
    const hasModel = models.some((m: any) => m.name.includes(MODEL));

    if (!hasModel) {
      console.warn(
        `[Ollama] Warning: Model "${MODEL}" not found. Run: ollama pull ${MODEL}`
      );
    } else {
      console.log(
        `[Ollama] ✓ Connected successfully. Model "${MODEL}" is ready.`
      );
    }

    return true;
  } catch (error: any) {
    console.error("[Ollama] Not available:", error.message);
    return false;
  }
}
