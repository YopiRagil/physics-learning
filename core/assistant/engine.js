// Real engine for the learning assistant: WebLLM running in a Web Worker.
// This module is only imported after the learner opts in, because importing it loads the 6.5 MiB library.
//
// Engine = { chat(messages, { onToken(textSoFar), signal }) -> Promise<string>, interrupt(), dispose() }.
// When `signal` aborts, chat() stops generating and resolves with the text produced so far.
import { LOADED_FLAG_KEY, MAX_ANSWER_TOKENS, MODEL_ID, TEMPERATURE } from './config.js';

const LIBRARY_URL = new URL('../../vendor/web-llm/index.js', import.meta.url).href;
const WORKER_URL = new URL('./engine.worker.js', import.meta.url);

let libraryPromise = null;

/** Loads the vendored WebLLM library once. A failed load can be retried. */
export function loadLibrary() {
  if (!libraryPromise) {
    libraryPromise = import(LIBRARY_URL).catch((error) => {
      libraryPromise = null;
      throw error;
    });
  }
  return libraryPromise;
}

/** True when the model files are already in the browser cache (reads the cache only, downloads nothing). */
export async function isModelCached() {
  const webllm = await loadLibrary();
  return webllm.hasModelInCache(MODEL_ID);
}

/**
 * Turns a WebLLM or browser failure into an Error whose `reason` matches the widget's fallback reasons
 * ('no-webgpu', 'no-shader-f16') or 'load-failed'. The original message is kept for the technical detail.
 */
export function classifyError(error) {
  const message = String(error?.message ?? error ?? '');
  const result = error instanceof Error ? error : new Error(message);
  if (error?.fatal) result.fatal = true;
  if (/shader-?f16/i.test(message) || /ShaderF16/i.test(String(error?.name ?? ''))) result.reason = 'no-shader-f16';
  else if (/webgpu/i.test(message) && /(not available|not supported|unavailable|support)/i.test(message)) result.reason = 'no-webgpu';
  else result.reason = 'load-failed';
  return result;
}

/**
 * Downloads (first time) and loads the model, reporting progress as { fraction, text }.
 * Remembers in localStorage (a single boolean, never chat) that the model loaded once.
 */
export async function createEngine(onProgress) {
  const webllm = await loadLibrary();
  const worker = new Worker(WORKER_URL, { type: 'module' });
  // WebLLM only settles its promises when the worker answers. If the worker fails to load or dies, nothing
  // would ever settle, so a worker error is turned into a rejection that races every call below.
  const workerFailure = new Promise((_, reject) => {
    const fail = (event) => reject(Object.assign(new Error(event?.message || 'Worker asisten gagal dimuat atau berhenti.'), { fatal: true }));
    worker.addEventListener('error', fail, { once: true });
    worker.addEventListener('messageerror', fail, { once: true });
  });
  workerFailure.catch(() => {}); // the race below reports it; this only prevents an unhandled-rejection warning
  let engine;
  try {
    engine = await Promise.race([
      webllm.CreateWebWorkerMLCEngine(worker, MODEL_ID, {
        initProgressCallback: (report) => {
          if (onProgress) onProgress({ fraction: report.progress, text: report.text });
        },
      }),
      workerFailure,
    ]);
  } catch (error) {
    worker.terminate();
    throw classifyError(error);
  }
  try {
    localStorage.setItem(LOADED_FLAG_KEY, '1');
  } catch {
    // Storage can be blocked; the assistant still works, it just does not remember.
  }

  return {
    async chat(messages, { onToken, signal } = {}) {
      if (signal?.aborted) return '';
      let text = '';
      const stop = () => engine.interruptGenerate();
      if (signal) signal.addEventListener('abort', stop, { once: true });
      const generate = async () => {
        const stream = await engine.chat.completions.create({
          messages,
          stream: true,
          temperature: TEMPERATURE,
          max_tokens: MAX_ANSWER_TOKENS,
        });
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta?.content;
          if (delta) {
            text += delta;
            if (onToken) onToken(text);
          }
        }
      };
      try {
        await Promise.race([generate(), workerFailure]);
      } finally {
        if (signal) signal.removeEventListener('abort', stop);
      }
      return text;
    },
    interrupt() {
      engine.interruptGenerate();
    },
    dispose() {
      engine.unload().catch(() => {});
      worker.terminate();
    },
  };
}
