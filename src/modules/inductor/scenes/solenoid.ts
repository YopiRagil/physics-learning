// Dasar level: a long solenoid seen from the side. The learner sets the number of turns, the length, the radius and the core;
// the screen shows L = mu0 mu_r N^2 A / length and the energy (1/2) L I^2 at an example current of 1 A (closed formulas in
// core/physics/inductor.ts). Length and radius are drawn to the same scale; one drawn loop stands for 25 turns.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { VACUUM_PERMEABILITY } from '../../../core/physics/constants';
import { inductorEnergy, solenoidInductance } from '../../../core/physics/inductor';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { addText, eng, engText, mountSvg } from './view';

export interface SolenoidValues {
  turns: number;
  length: number; // cm
  radius: number; // cm
  core: string; // relative permeability as text: '1' | '100' | '1000'
}

/** Example current for the energy readout, A. */
const EXAMPLE_CURRENT = 1;
const TURNS_PER_LOOP = 25;
const PX_PER_CM = 10;
const CENTER_X = 200;
const CENTER_Y = 112;
/** Below this length-to-radius ratio the long-solenoid formula is noticeably too large; the screen says so. */
const SHORT_RATIO = 10;

const CORE_STYLE: Record<string, { fill: string; opacity: number; name: string }> = {
  '1': { fill: 'none', opacity: 0, name: 'udara' },
  '100': { fill: '#94a3b8', opacity: 0.45, name: 'besi lunak contoh' },
  '1000': { fill: '#64748b', opacity: 0.85, name: 'besi lunak contoh' },
};

export function createScene(host: HTMLElement): Scene<SolenoidValues> {
  const { root, svg } = mountSvg(host, 'Solenoid dengan inti, jumlah lilitan, panjang, jari-jari, dan induktansinya');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  function draw(values: SolenoidValues, mu: number, inductance: number, energy: number): void {
    layer.replaceChildren();
    const style = CORE_STYLE[values.core] ?? CORE_STYLE['1'];
    const lengthPx = values.length * PX_PER_CM;
    const radiusPx = values.radius * PX_PER_CM;
    const x0 = CENTER_X - lengthPx / 2;
    const x1 = CENTER_X + lengthPx / 2;
    const wrap = radiusPx + 2; // the wire lies just outside the core
    const top = CENTER_Y - wrap;
    const bottom = CENTER_Y + wrap;

    // core
    layer.append(
      svgEl('rect', {
        x: x0, y: CENTER_Y - radiusPx, width: lengthPx, height: 2 * radiusPx,
        fill: style.fill, 'fill-opacity': style.opacity,
        stroke: '#94a3b8', 'stroke-width': 1, 'stroke-dasharray': mu === 1 ? '3 3' : 'none',
      }),
    );
    // helix: dim back strands first, then bright front strands
    const loops = Math.max(1, Math.round(values.turns / TURNS_PER_LOOP));
    const pitch = lengthPx / loops;
    for (let i = 0; i < loops; i += 1) {
      const x = x0 + i * pitch;
      layer.append(svgEl('line', { class: 'in-loop-back', x1: x + pitch / 2, y1: bottom, x2: x + pitch, y2: top }));
    }
    for (let i = 0; i < loops; i += 1) {
      const x = x0 + i * pitch;
      layer.append(svgEl('line', { class: 'in-loop-front', x1: x, y1: top, x2: x + pitch / 2, y2: bottom }));
    }
    // leads
    layer.append(
      svgEl('polyline', { class: 'in-wire', points: `${x0},${top} ${x0 - 14},${top}`, 'stroke-width': 2 }),
      svgEl('polyline', { class: 'in-wire', points: `${x1},${top} ${x1 + 14},${top}`, 'stroke-width': 2 }),
    );
    // radius marker at the right end
    layer.append(svgEl('line', { class: 'in-dim', x1: x1 + 6, y1: CENTER_Y, x2: x1 + 6, y2: CENTER_Y - radiusPx }));
    addText(layer, 'in-muted', x1 + 10, CENTER_Y + 11, 'r');
    // length dimension line under the coil
    const dimY = bottom + 14;
    layer.append(
      svgEl('line', { class: 'in-dim', x1: x0, y1: dimY, x2: x1, y2: dimY }),
      svgEl('line', { class: 'in-dim', x1: x0, y1: dimY - 4, x2: x0, y2: dimY + 4 }),
      svgEl('line', { class: 'in-dim', x1: x1, y1: dimY - 4, x2: x1, y2: dimY + 4 }),
    );
    addText(layer, 'in-text', CENTER_X, dimY + 15, `ℓ = ${formatNumber(values.length, 0)} cm,  r = ${formatFixed(values.radius, 1)} cm`, 'middle');
    addText(layer, 'in-text', CENTER_X, 22, `N = ${formatNumber(values.turns, 0)} lilitan, inti: ${style.name} (μr = ${formatNumber(mu, 0)})`, 'middle');
    addText(layer, 'in-big', CENTER_X, 205, `L = ${engText(inductance, 'H')}`, 'middle');
    addText(layer, 'in-text', CENTER_X, 224, `Energi pada I = 1 A (contoh): ½ L I² = ${engText(energy, 'J')}`, 'middle');
    if (values.length < SHORT_RATIO * values.radius) {
      addText(layer, 'in-muted', CENTER_X, 246, 'ℓ < 10 r: rumus solenoid panjang kurang tepat (L terlalu besar).', 'middle');
    }
    addText(layer, 'in-muted', CENTER_X, 270, 'Panjang dan jari-jari digambar dengan skala yang sama;', 'middle');
    addText(layer, 'in-muted', CENTER_X, 284, `satu lilitan pada gambar mewakili ${TURNS_PER_LOOP} lilitan.`, 'middle');
  }

  return {
    update(values: SolenoidValues) {
      const mu = Number(values.core);
      const area = Math.PI * (values.radius / 100) ** 2; // m^2
      const length = values.length / 100; // m
      const inductance = solenoidInductance(values.turns, area, length, mu);
      const energy = inductorEnergy(inductance, EXAMPLE_CURRENT);
      draw(values, mu, inductance, energy);
      const ratio = values.length / values.radius;
      let note =
        'Rumus L = μ₀ μr N² A / ℓ berlaku untuk solenoid panjang ideal (medan di dalam seragam). L hanya bergantung pada bentuk kumparan dan inti, tidak pada arus. Nilai μr inti besi di sini adalah nilai contoh yang dianggap tetap; inti nyata menjadi jenuh pada arus besar. Model menganggap inti mengisi seluruh jalur medan (seperti inti tertutup). Pada batang besi lurus, medan kembali lewat udara sehingga L naik jauh lebih kecil daripada μr kali.';
      if (values.length < SHORT_RATIO * values.radius) {
        note = `Kumparan ini pendek (ℓ hanya ${formatNumber(ratio, 1)} kali r), jadi L sebenarnya lebih kecil dari angka rumus. Bahkan pada ℓ = 10 r, rumus masih sekitar 8 % terlalu besar. ${note}`;
      }
      readout = {
        formulaHtml:
          `L = μ<sub>0</sub> μ<sub>r</sub> N² A / ℓ = ${formatSci(VACUUM_PERMEABILITY, 3)} N/A² × ${formatNumber(mu, 0)} × ${formatNumber(values.turns, 0)}² × ${formatSci(area, 3)} m² / ${formatFixed(length, 2)} m = <b>${engText(inductance, 'H')}</b><br>` +
          `U = ½ L I² (I = 1 A) = <b>${engText(energy, 'J')}</b>`,
        items: [
          { label: 'Jumlah lilitan (N)', value: formatNumber(values.turns, 0), unit: 'lilitan' },
          { label: 'Lilitan per meter (n = N / ℓ)', value: formatNumber(values.turns / length, 0), unit: 'lilitan/m' },
          { label: 'Luas penampang (A = π r²)', value: formatFixed(area * 1e4, 2), unit: 'cm²' },
          { label: 'Permeabilitas relatif inti (μr)', value: formatNumber(mu, 0) },
          { label: 'Induktansi (L)', ...eng(inductance, 'H') },
          { label: 'Energi pada I = 1 A (½ L I²)', ...eng(energy, 'J') },
          { label: 'Perbandingan panjang dan jari-jari (ℓ / r)', value: formatNumber(ratio, 1) },
        ],
        note,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
