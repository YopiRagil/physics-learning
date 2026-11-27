// Dasar level: a heavy and a light ball fall together on a chosen body.
import { BODIES } from '../../../core/physics/constants';
import { surfaceGravity, freeFallTime, fallenDistance } from '../../../core/physics/gravity';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
const GROUND_Y = 270;
const TOP_Y = 90; // bottom edge of both balls at the start; also the top of the ruler
const TRAVEL = GROUND_Y - TOP_Y; // distance in drawing units that represents the full height
const HEAVY = { x: 150, r: 16 };
const LIGHT = { x: 270, r: 9 };

const STYLE = `
.ff-ground { stroke: var(--c-ground); stroke-width: 3; }
.ff-tick { stroke: var(--c-stage-muted); stroke-width: 1; }
.ff-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.ff-muted { fill: var(--c-stage-muted); font: 11px var(--font-body); }
.ff-timer { fill: var(--c-stage-text); font: 700 15px var(--font-body); font-variant-numeric: tabular-nums; }
.ff-heavy { fill: var(--c-body-b); transform: translateY(calc(var(--fall, 0) * var(--travel))); }
.ff-light { fill: var(--c-body-a); transform: translateY(calc(var(--fall, 0) * var(--travel))); }
`;

/** Slider values of this level (ids from the manifest): body id and drop height in m. */
export interface FreeFallValues {
  body: string;
  height: number;
}

/** Looks a body up by a runtime id (the slider gives a plain string, so the result may be missing). */
const bodyById = (id: string): (typeof BODIES)[keyof typeof BODIES] | undefined =>
  (BODIES as Record<string, (typeof BODIES)[keyof typeof BODIES] | undefined>)[id];

/** Pure physics for this scene: g (m/s^2) on the chosen body and the total fall time (s). */
export function computeFreeFall({ body, height }: FreeFallValues): { g: number; time: number } {
  const reference = bodyById(body);
  if (!reference) throw new RangeError(`Unknown body: ${body}`);
  const g = surfaceGravity(reference.mass, reference.radius);
  return { g, time: freeFallTime(height, g) };
}

export function createScene(host: HTMLElement): Scene<FreeFallValues> {
  const root = document.createElement('div');
  root.style.cssText = 'width:100%;height:100%;';
  const style = document.createElement('style');
  style.textContent = STYLE;

  const svg = svgEl('svg', {
    viewBox: '0 0 400 300',
    preserveAspectRatio: 'xMidYMid meet',
    role: 'img',
    'aria-label': 'Bola berat dan bola ringan jatuh bersamaan',
  });
  svg.style.cssText = `width:100%;height:100%;display:block;--travel:${TRAVEL}px;`;

  const bodyLabel = svgEl('text', { class: 'ff-text', x: 10, y: 18 });
  const timerLabel = svgEl('text', { class: 'ff-timer', x: 390, y: 18, 'text-anchor': 'end' });
  const ruler = svgEl('g');
  svg.append(
    bodyLabel,
    timerLabel,
    ruler,
    svgEl('line', { class: 'ff-ground', x1: 60, y1: GROUND_Y, x2: 390, y2: GROUND_Y }),
    svgEl('text', { class: 'ff-muted', x: HEAVY.x, y: 48, 'text-anchor': 'middle' }, 'Bola berat · 10 kg'),
    svgEl('text', { class: 'ff-muted', x: LIGHT.x, y: 48, 'text-anchor': 'middle' }, 'Bola ringan · 1 kg'),
    svgEl('circle', { class: 'ff-heavy', cx: HEAVY.x, cy: TOP_Y - HEAVY.r, r: HEAVY.r }),
    svgEl('circle', { class: 'ff-light', cx: LIGHT.x, cy: TOP_Y - LIGHT.r, r: LIGHT.r }),
  );
  root.append(style, svg);
  host.append(root);

  let values!: FreeFallValues; // assigned by the first update()
  let calc!: { g: number; time: number }; // set together with values
  let t = 0;
  let done = false;

  function drawRuler() {
    ruler.replaceChildren();
    for (let step = 0; step <= 4; step += 1) {
      const y = GROUND_Y - (step / 4) * TRAVEL;
      ruler.append(
        svgEl('line', { class: 'ff-tick', x1: 56, y1: y, x2: 62, y2: y }),
        svgEl('text', { class: 'ff-muted', x: 52, y: y + 4, 'text-anchor': 'end' }, `${formatNumber((values.height * step) / 4, 2)} m`),
      );
    }
    ruler.append(svgEl('line', { class: 'ff-tick', x1: 62, y1: TOP_Y, x2: 62, y2: GROUND_Y }));
  }

  function render() {
    const ratio = fallenDistance(values.height, calc.g, t) / values.height;
    svg.style.setProperty('--fall', String(ratio));
    timerLabel.textContent = `t = ${formatFixed(t, 2)} s`;
  }

  function readout(): Readout {
    const speed = calc.g * t;
    let note = '';
    if (done) {
      note = 'Kedua bola mendarat bersamaan. Massa tidak memengaruhi kecepatan jatuh (tanpa hambatan udara).';
    } else if (t === 0) {
      note = 'Tekan Mulai untuk menjatuhkan kedua bola.';
    }
    return {
      // Dasar shows only g (spec section 7.3); the fall time appears in the readout items instead.
      formulaHtml: `g = <b>${formatFixed(calc.g, 2)}</b> m/s²`,
      items: [
        { label: 'Benda langit', value: bodyById(values.body)?.name ?? '', unit: '' },
        { label: 'Percepatan gravitasi (g)', value: formatFixed(calc.g, 2), unit: 'm/s²' },
        { label: 'Waktu jatuh total', value: formatFixed(calc.time, 2), unit: 's' },
        { label: 'Waktu berjalan', value: formatFixed(t, 2), unit: 's' },
        { label: 'Kecepatan', value: formatFixed(speed, 2), unit: 'm/s' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: FreeFallValues): Readout {
      values = next;
      calc = computeFreeFall(values);
      t = 0;
      done = false;
      bodyLabel.textContent = `${bodyById(values.body)?.name} · g = ${formatFixed(calc.g, 2)} m/s²`;
      drawRuler();
      render();
      return readout();
    },
    tick(dt: number): Readout {
      if (!done) {
        t = Math.min(t + dt, calc.time);
        done = t >= calc.time;
        render();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (calc) render();
    },
    destroy() {
      root.remove();
    },
  };
}
