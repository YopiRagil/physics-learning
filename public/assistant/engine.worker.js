// Web Worker that hosts the WebLLM engine, so the page stays responsive while the model loads and answers.
// Started by src/core/assistant/engine.ts (as a module worker) only after the learner opts in.
import { WebWorkerMLCEngineHandler } from '/vendor/web-llm/index.js';

const handler = new WebWorkerMLCEngineHandler();
self.onmessage = (message) => handler.onmessage(message);
