// Dasar level: n mol of an ideal gas in a box closed by a movable piston. The piston position follows the volume slider,
// the number of drawn molecules represents the amount (12 per mol) and their drawn speed scales with sqrt(T). Positions
// come from a closed formula (straight flight folded back by the walls, a triangle wave), not from integration, and the
// start positions and directions are a fixed seeded sequence, so the same slider values always give the same picture.
// The pressure P = n R T / V comes from core/physics/gas.ts.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { idealPressure } from '../../../core/physics/gas';
import { AVOGADRO_CONSTANT } from '../../../core/physics/constants';
import { GAS_CONSTANT } from '../../../core/physics/thermo';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { mountSvg } from './view';

const BOX = { x: 24, y: 50, height: 140 };
const PX_PER_LITER = 6; // box width in px per liter, so the drawn area is proportional to the volume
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

  const bottom = BOX.y + BOX.height;
  const gasFill = svgEl('rect', { x: BOX.x, y: BOX.y, height: BOX.height, fill: '#38bdf8', opacity: 0.08 });
  const molecules = POOL.map(() => svgEl('circle', { r: MOLECULE_R, fill: '#7dd3fc', visibility: 'hidden' }));
  const walls = svgEl('path', { class: 'gs-wall' });
  const piston = svgEl('rect', { y: BOX.y - 4, width: 8, height: BOX.height + 8, fill: '#94a3b8', stroke: 'var(--c-stage-text)', 'stroke-width': 1.5 });
  const rod = svgEl('line', { class: 'gs-wall', y1: BOX.y + BOX.height / 2, y2: BOX.y + BOX.height / 2 });
  const handle = svgEl('rect', { y: BOX.y + BOX.height / 2 - 10, width: 8, height: 20, rx: 2, fill: '#94a3b8', stroke: 'var(--c-stage-text)', 'stroke-width': 1.5 });
  const dimension = svgEl('path', { class: 'gs-axis' });
  const dimensionLabel = svgEl('text', { class: 'gs-muted', y: bottom + 24, 'text-anchor': 'middle' });
  const title = svgEl('text', { class: 'gs-strong', x: 10, y: 16 });
  const subtitle = svgEl('text', { class: 'gs-muted', x: 10, y: 34 });
  const pressureLabel = svgEl('text', { class: 'gs-strong', x: GAUGE.x, y: GAUGE.y - 6 });
  const fill = svgEl('rect', { x: GAUGE.x, y: GAUGE.y, height: GAUGE.height, fill: '#fb923c' });
  svg.append(
    title, subtitle, gasFill, ...molecules, walls, piston, rod, handle, dimension, dimensionLabel, pressureLabel,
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

  let values: BoxValues;
  let calc: ReturnType<typeof computeBox>;
  let readoutNow: Readout;
  let width = 0; // px
  let t = 0; // s of screen time

  function layout(): void {
    width = values.volume * PX_PER_LITER;
    const right = BOX.x + width;
    gasFill.setAttribute('width', String(width));
    walls.setAttribute('d', `M ${right} ${BOX.y} L ${BOX.x} ${BOX.y} L ${BOX.x} ${bottom} L ${right} ${bottom}`);
    piston.setAttribute('x', String(right));
    rod.setAttribute('x1', String(right + 8));
    rod.setAttribute('x2', String(right + 36));
    handle.setAttribute('x', String(right + 36));
    dimension.setAttribute('d', `M ${BOX.x} ${bottom + 8} L ${BOX.x} ${bottom + 14} L ${right} ${bottom + 14} L ${right} ${bottom + 8}`);
    dimensionLabel.setAttribute('x', String(BOX.x + width / 2));
    dimensionLabel.textContent = `V = ${formatNumber(values.volume, 0)} L`;
    title.textContent = `n = ${formatFixed(values.moles, 1)} mol  ·  T = ${formatNumber(values.temperature, 0)} K  ·  V = ${formatNumber(values.volume, 0)} L`;
    subtitle.textContent = `Faktor laju gambar √(T / 300 K) = ${formatFixed(calc.speedFactor, 2)}`;
    const kPa = calc.pressure / 1000;
    const share = Math.min(1, Math.max(0, Math.log10(kPa / GAUGE.minKPa) / GAUGE.decades));
    fill.setAttribute('width', (GAUGE.width * share).toFixed(1));
    pressureLabel.textContent = `Tekanan P = ${formatNumber(kPa, 1)} kPa`;
  }

  function draw(): void {
    const lengthX = width - 2 * MOLECULE_R;
    const lengthY = BOX.height - 2 * MOLECULE_R;
    molecules.forEach((circle, i) => {
      const shown = i < calc.drawn;
      circle.setAttribute('visibility', shown ? 'visible' : 'hidden');
      if (!shown) return;
      const m = POOL[i];
      const speed = SPEED_SCALE * calc.speedFactor * m.factor;
      const x = BOX.x + MOLECULE_R + fold(m.u * lengthX + speed * Math.cos(m.angle) * t, lengthX);
      const y = BOX.y + MOLECULE_R + fold(m.v * lengthY + speed * Math.sin(m.angle) * t, lengthY);
      circle.setAttribute('cx', x.toFixed(1));
      circle.setAttribute('cy', y.toFixed(1));
    });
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
      draw();
      readoutNow = makeReadout();
      return readoutNow;
    },
    tick(dt: number): Readout {
      t += dt;
      draw();
      return readoutNow;
    },
    reset(): void {
      t = 0;
      if (values) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
