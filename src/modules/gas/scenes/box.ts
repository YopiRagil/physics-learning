// Dasar level: n mol of an ideal gas in a box closed by a movable piston. The piston position follows the volume slider,
// the number of drawn molecules represents the amount (12 per mol) and their drawn speed scales with sqrt(T). Positions
// come from a closed formula (straight flight folded back by the walls, a triangle wave), not from integration, and the
// start positions and directions are a fixed seeded sequence, so the same slider values always give the same picture.
// The box is a thin 3D case: the drawn motion is two-dimensional (parallel to the front), each molecule keeps its own depth.
// The pressure P = n R T / V comes from core/physics/gas.ts.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { idealPressure } from '../../../core/physics/gas';
import { AVOGADRO_CONSTANT } from '../../../core/physics/constants';
import { GAS_CONSTANT } from '../../../core/physics/thermo';
import { BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { mountSvg } from './view';

const BOX = { left: -176, height: 140, depth: 44 }; // px, around the middle of the stage
const PX_PER_LITER = 6; // box width in px per liter, so the drawn front area (at a fixed depth) is proportional to the volume
const PER_MOL = 12; // drawn molecules per mol (they only represent the amount)
const MAX_MOLECULES = 36; // 3 mol, the largest slider value
const MOLECULE_R = 3.2;
const SPEED_SCALE = 36; // px/s: Rayleigh scale of the drawn speeds at 300 K
const REFERENCE_T = 300; // K, where the drawn speed scale applies
const GAUGE = { x: 24, width: 352, y: 236, height: 12, minKPa: 5, decades: 3 };
const GAUGE_TICKS_KPA = [10, 100, 1000];

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface BoxValues {
  /** mol */
  moles: number;
  /** K */
  temperature: number;
  /** liters */
  volume: number;
}

/** Deterministic pseudo-random generator (mulberry32), so the picture never depends on Math.random(). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Start state of each drawable molecule: position (0..1 of the free box), direction, and a speed factor with a spread of speeds. */
const POOL = (() => {
  const random = seeded(20261218);
  return Array.from({ length: MAX_MOLECULES }, () => {
    const u = random();
    const v = random();
    const angle = random() * 2 * Math.PI;
    const q = random();
    const factor = Math.max(0.4, Math.sqrt(-2 * Math.log(1 - (0.03 + 0.94 * q)))); // 2D Maxwell-like spread of speeds
    return { u, v, angle, factor };
  });
})();

/** Fixed depth of molecule i inside the thin box, evenly spread (golden-ratio sequence). */
const depthOf = (i: number): number => (((i * 0.618034) % 1) - 0.5) * (BOX.depth - 2 * MOLECULE_R - 4);

/** Triangle-wave reflection: where a point that flew straight to `position` ends up inside [0, length] after bouncing off both walls. */
function fold(position: number, length: number): number {
  const period = 2 * length;
  const m = ((position % period) + period) % period;
  return m <= length ? m : period - m;
}

/** Pure physics for this scene: moles in mol, temperature in K, volume in liters. */
export function computeBox({ moles, temperature, volume }: BoxValues) {
  const cubicMeters = volume / 1000;
  const pressure = idealPressure(moles, temperature, cubicMeters); // Pa
  return {
    cubicMeters,
    pressure,
    ratio: (pressure * cubicMeters) / (moles * temperature), // equals R
    drawn: Math.round(PER_MOL * moles),
    speedFactor: Math.sqrt(temperature / REFERENCE_T),
  };
}

export function createScene(host: HTMLElement): Scene<BoxValues> {
  const { root, svg } = mountSvg(host, 'Kotak berisi molekul gas yang memantul, dengan piston yang dapat digeser dan batang tekanan');

  const title = svgEl('text', { class: 'gs-strong', x: 10, y: 16 });
  const subtitle = svgEl('text', { class: 'gs-muted', x: 10, y: 34 });
  const pressureLabel = svgEl('text', { class: 'gs-strong', x: GAUGE.x, y: GAUGE.y - 6 });
  const fill = svgEl('rect', { x: GAUGE.x, y: GAUGE.y, height: GAUGE.height, fill: '#fb923c' });
  svg.append(
    title, subtitle, pressureLabel,
    svgEl('text', { class: 'gs-muted', x: GAUGE.x + GAUGE.width, y: GAUGE.y - 6, 'text-anchor': 'end' }, 'skala logaritmik'),
    svgEl('rect', { x: GAUGE.x, y: GAUGE.y, width: GAUGE.width, height: GAUGE.height, fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1 }),
    fill,
    svgEl('text', { class: 'gs-muted', x: 10, y: 276 }, 'Gambar hanya mewakili: 12 titik per mol, bukan jumlah sebenarnya.'),
    svgEl('text', { class: 'gs-muted', x: 10, y: 291 }, 'Laju gambar sebanding √T; skalanya tampilan, bukan m/s.'),
  );
  for (const kPa of GAUGE_TICKS_KPA) {
    const tickX = GAUGE.x + (GAUGE.width * Math.log10(kPa / GAUGE.minKPa)) / GAUGE.decades;
    svg.append(
      svgEl('line', { class: 'gs-axis', x1: tickX, y1: GAUGE.y + GAUGE.height, x2: tickX, y2: GAUGE.y + GAUGE.height + 4 }),
      svgEl('text', { class: 'gs-muted', x: tickX, y: GAUGE.y + GAUGE.height + 15, 'text-anchor': 'middle' }, `${formatNumber(kPa, 0)} kPa`),
    );
  }

  const picture = createPicture3d(svg, { cx: 200, cy: 123, scale: 1, yaw: 0, pitch: 0.24 }, (view) => {
    const width = values.volume * PX_PER_LITER;
    const [left, right] = [BOX.left, BOX.left + width];
    const [low, high] = [-BOX.height / 2, BOX.height / 2];
    const [back, front] = [-BOX.depth / 2, BOX.depth / 2];
    const frame = (path: Vec3[], bias: number) => view.line(path, '#cbd5e1', 1.8, { bias });

    // glass case: solid floor and left end, back wall tinted, the rest only edges
    floor(view, left - 5, right, low, BOX.depth, '#475569', 0, 5);
    view.box([left - 2.5, 0, 0], [5, BOX.height, BOX.depth], '#64748b', { bias: BEHIND / 2 });
    view.face([[left, low, back], [right, low, back], [right, high, back], [left, high, back]], '#38bdf8', { opacity: 0.1, bias: BEHIND / 2 });
    frame([[left, high, back], [right, high, back]], BEHIND / 2);
    frame([[left, high, front], [right, high, front]], 300);
    frame([[left, low, front], [right, low, front]], 300);

    const lengthX = width - 2 * MOLECULE_R;
    const lengthY = BOX.height - 2 * MOLECULE_R;
    for (let i = 0; i < calc.drawn; i += 1) {
      const m = POOL[i];
      const speed = SPEED_SCALE * calc.speedFactor * m.factor;
      const x = left + MOLECULE_R + fold(m.u * lengthX + speed * Math.cos(m.angle) * t, lengthX);
      const y = high - MOLECULE_R - fold(m.v * lengthY + speed * Math.sin(m.angle) * t, lengthY);
      view.ball([x, y, depthOf(i)], MOLECULE_R, '#7dd3fc');
    }

    // the piston hides molecules only when it is turned toward the viewer
    const toward = view.at([1, 0, 0]).depth > view.at([0, 0, 0]).depth ? 200 : -200;
    view.box([right + 4, 0, 0], [8, BOX.height, BOX.depth], '#94a3b8', { bias: toward });
    view.box([right + 22, 0, 0], [28, 7, 7], '#cbd5e1', { bias: 2 * toward });
    view.box([right + 40, 0, 0], [8, 26, 26], '#94a3b8', { bias: 3 * toward });

    const mark = low - 12;
    view.line([[left, mark + 4, front], [left, mark, front], [right, mark, front], [right, mark + 4, front]], '#94a3b8', 1);
    view.label([left + width / 2, mark, front], 'gs-muted', `V = ${formatNumber(values.volume, 0)} L`, { dy: 11 });
  }, 'gs-halo', { yaw: 0.25, pitch: [0.12, 0.32] });

  let values: BoxValues;
  let calc: ReturnType<typeof computeBox>;
  let readoutNow: Readout;
  let t = 0; // s of screen time

  function layout(): void {
    title.textContent = `n = ${formatFixed(values.moles, 1)} mol  ·  T = ${formatNumber(values.temperature, 0)} K  ·  V = ${formatNumber(values.volume, 0)} L`;
    subtitle.textContent = `Faktor laju gambar √(T / 300 K) = ${formatFixed(calc.speedFactor, 2)}`;
    const kPa = calc.pressure / 1000;
    const share = Math.min(1, Math.max(0, Math.log10(kPa / GAUGE.minKPa) / GAUGE.decades));
    fill.setAttribute('width', (GAUGE.width * share).toFixed(1));
    pressureLabel.textContent = `Tekanan P = ${formatNumber(kPa, 1)} kPa`;
  }

  function makeReadout(): Readout {
    const kPa = calc.pressure / 1000;
    return {
      formulaHtml:
        'P = n R T / V<br>' +
        `P = (${formatFixed(values.moles, 1)} mol)(${formatFixed(GAS_CONSTANT, 3)} J/(mol·K))(${formatNumber(values.temperature, 0)} K) / (${formatFixed(calc.cubicMeters, 4)} m³) = <b>${formatNumber(kPa, 1)} kPa</b>`,
      items: [
        { label: 'Jumlah zat (n)', value: formatFixed(values.moles, 1), unit: 'mol' },
        { label: 'Suhu (T)', value: formatNumber(values.temperature, 0), unit: 'K' },
        { label: 'Volume (V)', value: formatNumber(values.volume, 0), unit: 'L' },
        { label: 'Volume dalam SI', value: formatFixed(calc.cubicMeters, 4), unit: 'm³' },
        { label: 'Tekanan (P)', value: formatNumber(kPa, 1), unit: 'kPa' },
        { label: 'Pemeriksaan P V / (n T), harus sama dengan R', value: formatFixed(calc.ratio, 3), unit: 'J/(mol·K)' },
        { label: 'Jumlah molekul sebenarnya (n × 6,022 × 10²³)', value: formatSci(values.moles * AVOGADRO_CONSTANT, 2), unit: 'molekul' },
        { label: 'Molekul yang digambar (hanya mewakili)', value: formatNumber(calc.drawn, 0), unit: 'buah' },
      ],
      note:
        'Tekanan berasal dari tumbukan molekul dengan dinding dan piston, bukan dari tolak-menolak antarmolekul. ' +
        'Naikkan T: molekul bergerak lebih cepat dan menumbuk lebih sering dan lebih keras, sehingga P naik. ' +
        'Kecilkan V: molekul lebih rapat dan menumbuk dinding lebih sering, sehingga P naik. ' +
        'Jumlah molekul yang tergambar hanya mewakili jumlah zat; molekul digambar dengan laju yang berbeda-beda karena laju molekul memang tersebar.',
    };
  }

  return {
    update(next: BoxValues): Readout {
      values = next;
      calc = computeBox(values);
      t = 0;
      layout();
      picture.redraw();
      readoutNow = makeReadout();
      return readoutNow;
    },
    tick(dt: number): Readout {
      t += dt;
      picture.redraw();
      return readoutNow;
    },
    reset(): void {
      t = 0;
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
