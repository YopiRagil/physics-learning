// Dasar level: a heavy and a light ball fall together on a chosen body, drawn in 3D.
import { BODIES } from '../../../core/physics/constants';
import { surfaceGravity, freeFallTime, fallenDistance } from '../../../core/physics/gravity';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';

const TRAVEL = 180; // distance in drawing units that represents the full height
const HEAVY = { x: -50, r: 16 };
const LIGHT = { x: 70, r: 9 };
const RULER_X = -138;

const STYLE = `
.ff-text { fill: var(--c-stage-text); font: 12px var(--font-body); }
.ff-muted { fill: var(--c-stage-muted); font: 11px var(--font-body); }
.ff-timer { fill: var(--c-stage-text); font: 700 15px var(--font-body); font-variant-numeric: tabular-nums; }
.ff-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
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
  const { root, svg } = mountSvgRoot(host, 'Bola berat dan bola ringan jatuh bersamaan', STYLE);
  const bodyLabel = svgEl('text', { class: 'ff-text', x: 10, y: 18 });
  const timerLabel = svgEl('text', { class: 'ff-timer', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(bodyLabel, timerLabel);

  // the world origin is on the ground, below the middle of the two balls
  const picture = createPicture3d(svg, { cx: 200, cy: 254, scale: 1, yaw: 0, pitch: 0.18 }, (view) => {
    floor(view, -165, 165, 0, 110, '#475569');
    // ruler: a post with a mark at every quarter of the height
    view.box([RULER_X, TRAVEL / 2, 0], [5, TRAVEL, 5], '#94a3b8');
    for (let step = 0; step <= 4; step += 1) {
      const y = (step / 4) * TRAVEL;
      view.box([RULER_X + 6, y, 0], [14, 2, 5], '#e2e8f0', { bias: 5 });
      view.label([RULER_X, y, 0], 'ff-muted', `${formatNumber((values.height * step) / 4, 2)} m`, { dx: -7, dy: 4, anchor: 'end' });
    }
    const bottom = TRAVEL * (1 - fallenDistance(values.height, calc.g, t) / values.height); // lower edge of both balls
    const ball = ({ x, r }: { x: number; r: number }, color: string, name: string) => {
      view.face(arc([x, 0, 0], r, 0, 2 * Math.PI, 'level'), '#1e293b', { opacity: 0.6, bias: BEHIND / 2 }); // shadow: where it will land
      view.ball([x, bottom + r, 0], r, color);
      view.label([x, TRAVEL + 40, 0], 'ff-muted', name);
    };
    ball(HEAVY, '#f97316', 'Bola berat · 10 kg');
    ball(LIGHT, '#3b82f6', 'Bola ringan · 1 kg');
  }, 'ff-halo', { yaw: 0.7, pitch: [0.1, 0.35] });

  let values!: FreeFallValues; // assigned by the first update()
  let calc!: { g: number; time: number }; // set together with values
  let t = 0;
  let done = false;

  function render() {
    picture.redraw();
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
      picture.resetView();
      if (calc) render();
    },
    destroy() {
      root.remove();
    },
  };
}
