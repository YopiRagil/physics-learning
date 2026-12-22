'use client';

// One control for a manifest Slider: a range slider with a typed value box, or a group of choice buttons.
// onChange receives the raw user input; the page writes the normalized value back through `value`.
import { memo, useId, useRef, useState } from 'react';
import { RichText } from './RichText';
import type { Slider, SliderValue } from '@/core/types';

interface Props {
  slider: Slider;
  value: SliderValue;
  onChange: (id: string, raw: string | number) => void;
}

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function RangeControl({ slider, value, onChange }: Props & { slider: Extract<Slider, { kind: 'range' }> }) {
  const rangeId = useId();
  // While the learner types, the box shows the draft; the value is committed on Enter or when the box loses focus.
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(value).replace('.', ',');

  const commit = () => {
    if (draft === null) return;
    onChange(slider.id, draft);
    setDraft(null);
  };

  return (
    <div className="slider">
      <div className="slider-row">
        <label htmlFor={rangeId}>
          <RichText text={slider.label} />
        </label>
        <span className="slider-num">
          <input
            type="text"
            inputMode="decimal"
            aria-label={`${slider.label}, ketik nilai`}
            value={shown}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commit();
            }}
          />
          <span>
            <RichText text={slider.unit} />
          </span>
        </span>
      </div>
      <input
        id={rangeId}
        type="range"
        min={slider.min}
        max={slider.max}
        step={slider.step}
        value={Number(value)}
        aria-valuetext={`${String(value).replace('.', ',')} ${slider.unit}`}
        onChange={(event) => onChange(slider.id, event.target.value)}
      />
    </div>
  );
}

function ChoiceControl({ slider, value, onChange }: Props & { slider: Extract<Slider, { kind: 'choice' }> }) {
  const labelId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: React.KeyboardEvent, current: string) => {
    const step = ARROW_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const index = slider.options.findIndex((option) => option.value === current);
    const next = (index + step + slider.options.length) % slider.options.length;
    onChange(slider.id, slider.options[next].value);
    buttons.current[next]?.focus();
  };

  return (
    <div className="slider">
      <div className="slider-label" id={labelId}>
        <RichText text={slider.label} />
      </div>
      <div className="slider-choices" role="radiogroup" aria-labelledby={labelId}>
        {slider.options.map((option, index) => {
          const checked = option.value === String(value);
          return (
            <button
              key={option.value}
              ref={(el) => {
                buttons.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => onChange(slider.id, option.value)}
              onKeyDown={(event) => onKeyDown(event, option.value)}
            >
              <RichText text={option.label} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SliderControlImpl(props: Props) {
  return props.slider.kind === 'choice' ? (
    <ChoiceControl {...props} slider={props.slider} />
  ) : (
    <RangeControl {...props} slider={props.slider} />
  );
}

export const SliderControl = memo(SliderControlImpl);
