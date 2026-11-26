// WebGPU capability check for the assistant. The model needs WebGPU and the shader-f16 feature.

/**
 * Returns { ok, reason }. reason is null when ok, otherwise one of:
 * 'insecure-context' (WebGPU is only exposed on https or localhost), 'no-webgpu', 'no-adapter', 'no-shader-f16'.
 * nav and secure are parameters so the check can be exercised without a real GPU.
 */
export async function detectSupport(nav = navigator, secure = globalThis.isSecureContext !== false) {
  if (!nav || !nav.gpu) return { ok: false, reason: secure ? 'no-webgpu' : 'insecure-context' };
  let adapter = null;
  try {
    adapter = await nav.gpu.requestAdapter();
  } catch {
    adapter = null;
  }
  if (!adapter) return { ok: false, reason: 'no-adapter' };
  if (!adapter.features || !adapter.features.has('shader-f16')) return { ok: false, reason: 'no-shader-f16' };
  return { ok: true, reason: null };
}
