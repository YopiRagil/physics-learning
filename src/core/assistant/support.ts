// WebGPU capability check for the assistant. The model needs WebGPU and the shader-f16 feature.

export type SupportReason = 'insecure-context' | 'no-webgpu' | 'no-adapter' | 'no-shader-f16';

export type SupportResult = { ok: true; reason: null } | { ok: false; reason: SupportReason };

/** The small part of the WebGPU API used here (the DOM typings in use do not include navigator.gpu). */
interface GpuAdapterLike {
  features?: { has(name: string): boolean };
}

interface GpuLike {
  requestAdapter(): Promise<GpuAdapterLike | null>;
}

export interface GpuNavigator {
  gpu?: GpuLike;
}

/**
 * Reads one property of an unknown caught value (WebLLM, the worker and the browser throw errors of many shapes).
 * Returns undefined when the value is not an object.
 */
export function readErrorProp(error: unknown, key: string): unknown {
  return typeof error === 'object' && error !== null ? (error as Record<string, unknown>)[key] : undefined;
}

/**
 * Returns { ok, reason }. reason is null when ok, otherwise one of:
 * 'insecure-context' (WebGPU is only exposed on https or localhost), 'no-webgpu', 'no-adapter', 'no-shader-f16'.
 * nav and secure are parameters so the check can be exercised without a real GPU.
 */
export async function detectSupport(
  nav: GpuNavigator | null | undefined = navigator as GpuNavigator, // Navigator has no typed `gpu` here, so a narrow cast
  secure: boolean = globalThis.isSecureContext !== false,
): Promise<SupportResult> {
  if (!nav || !nav.gpu) return { ok: false, reason: secure ? 'no-webgpu' : 'insecure-context' };
  let adapter: GpuAdapterLike | null = null;
  try {
    adapter = await nav.gpu.requestAdapter();
  } catch {
    adapter = null;
  }
  if (!adapter) return { ok: false, reason: 'no-adapter' };
  if (!adapter.features || !adapter.features.has('shader-f16')) return { ok: false, reason: 'no-shader-f16' };
  return { ok: true, reason: null };
}
