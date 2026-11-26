# WebLLM (vendored)

- File: `index.js`, `@mlc-ai/web-llm` 0.2.89 (`lib/index.js` from the official npm package, 6,822,309 bytes, self-contained ES module)
- Source: npm registry tarball `web-llm-0.2.89.tgz`, sha512 verified against the registry's `dist.integrity`
  (`sha512-DfWwDED9Lrdh3IspBvDiJypGqQ4KVrjz1FYNQc9fqNOyetpk8QvWj75mld8aEaGGWfU1/83yNZw5vFI6599Fxg==`)
- License: Apache-2.0 (`LICENSE` is the file shipped in the package)
- The version is pinned. To update, replace `index.js` with a verified release, re-read the checks below, update
  `WEBLLM_VERSION` in `core/assistant/config.js`, and bump the library cache name and `CACHE_VERSION` in `sw.js`.

## What was checked when vendoring (2026-11-26, by reading the file, not by running it)
- No bare `import ... from "package"` lines: the bundle is self-contained.
- Exports used by Physic exist: `CreateWebWorkerMLCEngine`, `WebWorkerMLCEngineHandler`, `hasModelInCache`,
  `deleteModelAllInfoInCache`, `prebuiltAppConfig`. Chat options `initProgressCallback` and `interruptGenerate` exist.
- Model entry `Qwen2.5-1.5B-Instruct-q4f16_1-MLC`: model `https://huggingface.co/mlc-ai/Qwen2.5-1.5B-Instruct-q4f16_1-MLC`,
  model_lib `modelLibURLPrefix + modelVersion + "/Qwen2-1.5B-Instruct-q4f16_1_cs1k-webgpu.wasm"`,
  `vram_required_MB: 1629.75`, `low_resource_required: true`, `context_window_size: 4096`. This entry has no
  `required_features` field, but the library raises `ShaderF16SupportError` when the device lacks `shader-f16`
  for a model that needs it, and Physic checks `shader-f16` itself before offering the model.
- `modelVersion = "v0_2_87/base"`, `modelLibURLPrefix = "https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/main/web-llm-models/"`.
- Hosts that downloads use: `huggingface.co` (weights and config) and `raw.githubusercontent.com` (model library `.wasm`).
  Other URLs in the file are comments, license text, error-message hints or XML namespaces.
- Cache names used by the library: `webllm/model`, `webllm/wasm`, `webllm/config` (Cache API).
- No `sendBeacon`. `WebSocket` appears only in the TVM RPC server code; `XMLHttpRequest` and `importScripts` appear only
  in generated runtime module boilerplate; `fetch(` calls take model, config and wasm URLs. No analytics code was found.
  Whether every one of these code paths is unreachable in normal use is not proven by reading: check the browser
  network log when changing the version.
