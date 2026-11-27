'use client';

// Picks Dasar / Menengah / Lanjut. A radio group with a roving tab stop and arrow-key navigation.
import { useRef } from 'react';
import { LEVELS, LEVEL_LABELS } from '@/core/levels';
import type { Level } from '@/core/types';

interface Props {
  level: Level;
  onChange: (level: Level) => void;
}

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function LevelSwitch({ level, onChange }: Props) {
  const buttons = useRef<Partial<Record<Level, HTMLButtonElement | null>>>({});

  const choose = (next: Level) => {
    if (next !== level) onChange(next);
  };

  const onKeyDown = (event: React.KeyboardEvent, current: Level) => {
    const step = ARROW_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const next = LEVELS[(LEVELS.indexOf(current) + step + LEVELS.length) % LEVELS.length];
    choose(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="level-group" role="radiogroup" aria-label="Tingkat materi">
      {LEVELS.map((item) => (
        <button
          key={item}
          ref={(el) => {
            buttons.current[item] = el;
          }}
          type="button"
          role="radio"
          aria-checked={item === level}
          tabIndex={item === level ? 0 : -1}
          onClick={() => choose(item)}
          onKeyDown={(event) => onKeyDown(event, item)}
        >
          {LEVEL_LABELS[item]}
        </button>
      ))}
    </div>
  );
}
