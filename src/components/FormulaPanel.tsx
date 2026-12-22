'use client';

// Live formula with the current values. The formula text comes from our own scene code (never from user input).
import { useSyncExternalStore } from 'react';
import { RichText } from './RichText';
import type { ReadoutStore } from '@/core/readout-store';
import { subscriptHtml } from '@/core/subscript';

/** An angle is written without a space before its unit (40°); every other unit gets one. */
const withUnit = (value: string | number, unit?: string): string => (unit ? `${value}${unit === '°' ? '' : ' '}${unit}` : String(value));

export function FormulaPanel({ store, running }: { store: ReadoutStore; running: boolean }) {
  const readout = useSyncExternalStore(store.subscribe, store.get, () => null);
  const html = subscriptHtml(readout?.formulaHtml ?? '');
  return (
    <div>
      {/* The numbers change every frame while the simulation runs, so they are only announced when it stands still. */}
      <div className="formula-line" aria-live={running ? 'off' : 'polite'} dangerouslySetInnerHTML={{ __html: html }} />
      <dl className="formula-items">
        {(readout?.items ?? []).map((item) => (
          <div key={item.label}>
            <dt>
              <RichText text={item.label} />
            </dt>
            <dd>
              <RichText text={withUnit(item.value, item.unit)} />
            </dd>
          </div>
        ))}
      </dl>
      {readout?.note ? (
        <p className="formula-note">
          <RichText text={readout.note} />
        </p>
      ) : null}
    </div>
  );
}
