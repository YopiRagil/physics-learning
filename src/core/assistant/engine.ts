// Real engine for the learning assistant: WebLLM running in a Web Worker.
// This module is only imported after the learner opts in, because importing it loads the 6.5 MiB library.
//
// Engine = { chat(messages, { onToken(textSoFar), signal }) -> Promise<string>, interrupt(), dispose() }.
// When `signal` aborts, chat() stops generating and resolves with the text produced so far.
import { LOADED_FLAG_KEY, MAX_ANSWER_TOKENS, MODEL_ID, TEMPERATURE } from './config';
import type { ChatMessage } from './prompt';
import { readErrorProp } from './support';

/** Static files under public/: the vendored library is not processed by the bundler, the worker is a plain module file. */
const LIBRARY_URL: string = '/vendor/web-llm/index.js';
const WORKER_URL = '/assistant/engine.worker.js';

/** Reasons set by classifyError(); they match the widget's fallback reasons. */
export type EngineErrorReason = 'no-webgpu' | 'no-shader-f16' | 'load-failed';

/** An Error that classifyError() tagged with a fallback reason, and optionally marked fatal (the worker died). */
export interface EngineError extends Error {
  reason?: EngineErrorReason;
  fatal?: boolean;
}

export interface EngineProgress {
  /** 0..1 */
  fraction: number;
  text: string;
}

export interface ChatOptions {
  onToken?: (textSoFar: string) => void;
  signal?: AbortSignal;
}

export interface Engine {
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
  interrupt(): void;
  dispose(): void;
}

/** The part of the vendored WebLLM bundle that this file calls. */
interface WebLLMChunk {
  choices?: { delta?: { content?: string | null } }[];
}

interface WebLLMEngine {
  chat: {
    completions: {
      create(request: {
        messages: ChatMessage[];
        stream: true;
        temperature: number;
        max_tokens: number;
      }): Promise<AsyncIterable<WebLLMChunk>>;
    };
  };
  interruptGenerate(): void;
  unload(): Promise<void>;
}

interface WebLLMLibrary {
  hasModelInCache(modelId: string): Promise<boolean>;
  CreateWebWorkerMLCEngine(
    worker: Worker,
    modelId: string,
    config: { initProgressCallback: (report: { progress: number; text: string }) => void },
  ): Promise<WebLLMEngine>;
}

let libraryPromise: Promise<WebLLMLibrary> | null = null;

/** Loads the vendored WebLLM library once. A failed load can be retried. */
export function loadLibrary(): Promise<WebLLMLibrary> {
  if (!libraryPromise) {
    // The import is typed through the local interface above (a dynamic import of a URL string has no type).
    libraryPromise = (import(/* webpackIgnore: true */ /* turbopackIgnore: true */ LIBRARY_URL) as Promise<WebLLMLibrary>).catch(
      (error: unknown) => {
        libraryPromise = null;
        throw error;
      },
    );
  }
  return libraryPromise;
}

/** True when the model files are already in the browser cache (reads the cache only, downloads nothing). */
export async function isModelCached(): Promise<boolean> {
  const webllm = await loadLibrary();
  return webllm.hasModelInCache(MODEL_ID);
}

/**
 * Turns a WebLLM or browser failure into an Error whose `reason` matches the widget's fallback reasons
 * ('no-webgpu', 'no-shader-f16') or 'load-failed'. The original message is kept for the technical detail.
 */
export function classifyError(error: unknown): EngineError {
  const message = String(readErrorProp(error, 'message') ?? error ?? '');
  const result: EngineError = error instanceof Error ? error : new Error(message);
  if (readErrorProp(error, 'fatal')) result.fatal = true;
  if (/shader-?f16/i.test(message) || /ShaderF16/i.test(String(readErrorProp(error, 'name') ?? ''))) result.reason = 'no-shader-f16';
  else if (/webgpu/i.test(message) && /(not available|not supported|unavailable|support)/i.test(message)) result.reason = 'no-webgpu';
  else result.reason = 'load-failed';
  return result;
}

/**
 * Downloads (first time) and loads the model, reporting progress as { fraction, text }.
 * Remembers in localStorage (a single boolean, never chat) that the model loaded once.
 */
export async function createEngine(onProgress?: (progress: EngineProgress) => void): Promise<Engine> {
  const webllm = await loadLibrary();
  const worker = new Worker(WORKER_URL, { type: 'module' });
  // WebLLM only settles its promises when the worker answers. If the worker fails to load or dies, nothing
  // would ever settle, so a worker error is turned into a rejection that races every call below.
  const workerFailure = new Promise<never>((_, reject) => {
    const fail = (event: Event) => {
      const detail = readErrorProp(event, 'message');
      const message = typeof detail === 'string' && detail ? detail : 'Worker asisten gagal dimuat atau berhenti.';
      reject(Object.assign(new Error(message), { fatal: true }));
    };
    worker.addEventListener('error', fail, { once: true });
    worker.addEventListener('messageerror', fail, { once: true });
  });
  workerFailure.catch(() => {}); // the race below reports it; this only prevents an unhandled-rejection warning
  let engine: WebLLMEngine;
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
    async chat(messages: ChatMessage[], { onToken, signal }: ChatOptions = {}): Promise<string> {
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
    interrupt(): void {
      engine.interruptGenerate();
    },
    dispose(): void {
      engine.unload().catch(() => {});
      worker.terminate();
    },
  };
}
