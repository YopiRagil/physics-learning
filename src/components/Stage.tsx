'use client';

// Frame for a scene (children) plus the Mulai/Jeda and Ulang buttons, and, for scenes with a timeline,
// the time scrubber, the playback speed choices and the "Putar cerita" button.
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { RichText } from './RichText';

export const SPEEDS = [0.25, 0.5, 1, 2] as const;
const SCRUB_STEPS = 1000;

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

interface Props {
  /** Name of the slider that Mulai moves, for scenes without a motion of their own. */
  playHint?: string;
  /** true shows the time scrubber and the playback speed choices. */
  timeline: boolean;
  /** true shows the "Putar cerita" button (only meaningful with a timeline). */
  story: boolean;
  running: boolean;
  /** 0..1, moves the scrubber to follow playback. */
  progress: number;
  speed: number;
  onRun: () => void;
  onPause: () => void;
  onReset: () => void;
  onSeek: (fraction: number) => void;
  onSpeed: (speed: number) => void;
  onStory: () => void;
  children: ReactNode;
}

const formatSpeed = (speed: number): string => `${String(speed).replace('.', ',')}×`;

export function Stage({ playHint, timeline, story, running, progress, speed, onRun, onPause, onReset, onSeek, onSpeed, onStory, children }: Props) {
  const speedButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = Math.round((Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0) * SCRUB_STEPS);

  const onSpeedKey = (event: React.KeyboardEvent, current: number) => {
    const step = ARROW_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const index = SPEEDS.indexOf(current as (typeof SPEEDS)[number]);
    const next = (index + step + SPEEDS.length) % SPEEDS.length;
    onSpeed(SPEEDS[next]);
    speedButtons.current[next]?.focus();
  };

  return (
    <div>
      <div className="stage-frame">{children}</div>
      <div className="stage-bar">
        <button type="button" className="primary" onClick={running ? onPause : onRun}>
          {running ? 'Jeda' : 'Mulai'}
        </button>
        <button type="button" onClick={onReset}>
          Ulang
        </button>
        {story && (
          <button type="button" onClick={onStory}>
            Putar cerita
          </button>
        )}
        {playHint && (
          <span className="stage-hint">
            Menggerakkan: <RichText text={playHint} />
          </span>
        )}
      </div>
      {timeline && (
        <div className="stage-timeline">
          <input
            type="range"
            min={0}
            max={SCRUB_STEPS}
            step={5}
            value={steps}
            aria-label="Geser waktu"
            aria-valuetext={`${Math.round((steps / SCRUB_STEPS) * 100)}% dari putaran`}
            onChange={(event) => onSeek(Number(event.target.value) / SCRUB_STEPS)}
          />
          <div className="stage-speeds" role="radiogroup" aria-label="Kecepatan putar">
            {SPEEDS.map((item, index) => (
              <button
                key={item}
                ref={(el) => {
                  speedButtons.current[index] = el;
                }}
                type="button"
                role="radio"
                aria-checked={item === speed}
                tabIndex={item === speed ? 0 : -1}
                onClick={() => onSpeed(item)}
                onKeyDown={(event) => onSpeedKey(event, item)}
              >
                {formatSpeed(item)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
