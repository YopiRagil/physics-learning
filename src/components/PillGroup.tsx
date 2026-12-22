'use client';

// A row of pill buttons with one choice. A radio group with a roving tab stop and arrow-key navigation.
import { useRef } from 'react';
import type { ReactNode } from 'react';

interface Props<T extends string> {
  label: string;
  options: readonly T[];
  optionLabels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
  /** Shown instead of the text; the text then becomes the tooltip and the accessible name. */
  icons?: Record<T, ReactNode>;
}

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function PillGroup<T extends string>({ label, options, optionLabels, value, onChange, className = '', icons }: Props<T>) {
  const buttons = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});

  const choose = (next: T) => {
    if (next !== value) onChange(next);
  };

  const onKeyDown = (event: React.KeyboardEvent, current: T) => {
    const step = ARROW_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const next = options[(options.indexOf(current) + step + options.length) % options.length];
    choose(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className={`level-group ${className}`.trim()} role="radiogroup" aria-label={label}>
      {options.map((item) => (
        <button
          key={item}
          ref={(el) => {
            buttons.current[item] = el;
          }}
          type="button"
          role="radio"
          aria-checked={item === value}
          aria-label={icons && optionLabels[item]}
          title={icons && optionLabels[item]}
          tabIndex={item === value ? 0 : -1}
          onClick={() => choose(item)}
          onKeyDown={(event) => onKeyDown(event, item)}
        >
          {icons ? icons[item] : optionLabels[item]}
        </button>
      ))}
    </div>
  );
}
