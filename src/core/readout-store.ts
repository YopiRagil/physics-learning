// A tiny external store for the live readout. The simulation updates it every frame; only the components that
// subscribe to it re-render, so the rest of the page (the lesson text, the sliders) is not rendered 60 times a second.
import type { Readout } from './types';

export interface ReadoutStore {
  get(): Readout | null;
  set(next: Readout | null): void;
  subscribe(listener: () => void): () => void;
}

export function createReadoutStore(): ReadoutStore {
  let value: Readout | null = null;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next) {
      value = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
