// All settings of the learning assistant live in this one file.
// To switch model: change MODEL_ID (it must exist in the pinned WebLLM's prebuilt model list), and update
// MODEL_LABEL and APPROX_DOWNLOAD_TEXT so the activation screen tells the truth about the download size.

/** Pinned WebLLM version of the vendored bundle in vendor/web-llm/ (for documentation; the code does not read it). */
export const WEBLLM_VERSION = '0.2.89';

/** Model id from WebLLM's prebuilt list. Default: Qwen2.5-1.5B-Instruct, 4-bit weights, f16 compute. */
export const MODEL_ID = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC';
export const MODEL_LABEL = 'Qwen2.5 1.5B Instruct';

/** Shown before the learner opts in. The weights are about 0.88 GB (verified 2026-11-26), plus a small model library. */
export const APPROX_DOWNLOAD_TEXT = 'sekitar 0,9 GB';

/** Generation settings. */
export const TEMPERATURE = 0.3;
export const MAX_ANSWER_TOKENS = 400;

/** How much course material goes into one prompt (the model has a 4096-token window). */
export const RETRIEVAL_TOP_K = 4;
export const RETRIEVAL_MAX_CHARS = 2600;

/** Limits that keep the prompt bounded. */
export const QUESTION_MAX_CHARS = 500;
export const HISTORY_MAX_MESSAGES = 6;
export const HISTORY_MESSAGE_MAX_CHARS = 600;

/** localStorage key for the single boolean "the model was loaded before" (never stores chat). */
export const LOADED_FLAG_KEY = 'physic.assistant.modelLoaded';

/**
 * Cache name prefix for the runtime-cached vendor/web-llm files. It must NOT start with "physic-":
 * the service worker deletes every "physic-*" cache that is not the current version.
 */
export const LIB_CACHE_PREFIX = 'assistant-web-llm-';
