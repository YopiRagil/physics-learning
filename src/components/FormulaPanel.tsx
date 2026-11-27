'use client';

// Live formula with the current values. The formula text comes from our own scene code (never from user input).
import { useSyncExternalStore } from 'react';
import type { ReadoutStore } from '@/core/readout-store';

export function FormulaPanel({ store }: { store: ReadoutStore }) {
  const readout = useSyncExternalStore(store.subscribe, store.get, () => null);
  const html = readout?.formulaHtml ?? '';
  return (
    <div>
      {/* React only writes the live region again when the HTML text changed, so screen readers are not flooded every frame. */}
      <div className="formula-line" aria-live="polite" dangerouslySetInnerHTML={{ __html: html }} />
      <dl className="formula-items">
        {(readout?.items ?? []).map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.unit ? `${item.value} ${item.unit}` : String(item.value)}</dd>
          </div>
        ))}
      </dl>
      {readout?.note ? <p className="formula-note">{readout.note}</p> : null}
    </div>
  );
}
