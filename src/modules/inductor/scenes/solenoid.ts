// Dasar level: a long solenoid in 3D. The learner sets the number of turns, the length, the radius and the core;
// the screen shows L = mu0 mu_r N^2 A / length and the energy (1/2) L I^2 at an example current of 1 A (closed formulas in
// core/physics/inductor.ts). Length and radius are drawn to the same scale; one drawn loop stands for 25 turns.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { VACUUM_PERMEABILITY } from '../../../core/physics/constants';
import { inductorEnergy, solenoidInductance } from '../../../core/physics/inductor';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { coil, drum } from './solids';
import { COLORS, addText, eng, engText, mountSvg } from './view';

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
/** Below this length-to-radius ratio the long-solenoid formula is noticeably too large; the screen says so. */
const SHORT_RATIO = 10;

const CORE_STYLE: Record<string, { fill: string | null; name: string }> = {
  '1': { fill: null, name: 'udara' },
  '100': { fill: '#94a3b8', name: 'besi lunak contoh' },
  '1000': { fill: '#64748b', name: 'besi lunak contoh' },
};

export function createScene(host: HTMLElement): Scene<SolenoidValues> {
  const { root, svg } = mountSvg(host, 'Solenoid dengan inti, jumlah lilitan, panjang, jari-jari, dan induktansinya');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let current: SolenoidValues;

  const picture = createPicture3d(svg, { cx: 200, cy: 104, scale: 1, yaw: 0.25, pitch: 0.25 }, (view) => {
    const style = CORE_STYLE[current.core] ?? CORE_STYLE['1'];
    const half = (current.length * PX_PER_CM) / 2;
    const radius = current.radius * PX_PER_CM;
    const wrap = radius + 2; // the wire lies just outside the core
    if (style.fill) drum(view, [-half, 0, 0], [half, 0, 0], radius, style.fill);
    else {
      for (const x of [-half, half]) {
        const rim = Array.from({ length: 25 }, (_, i): Vec3 => [x, radius * Math.sin((Math.PI * i) / 12), radius * Math.cos((Math.PI * i) / 12)]);
        view.line(rim, '#94a3b8', 1, { dash: '3 3' });
      }
    }
    const loops = Math.max(1, Math.round(current.turns / TURNS_PER_LOOP));
    const [first, last] = coil(view, [-half, 0, 0], [half, 0, 0], wrap, loops, COLORS.coil, 1.6);
    view.line([[first[0] - 16, first[1] + 8, 0], first], COLORS.coil, 2);
    view.line([last, [last[0] + 16, last[1] + 8, 0]], COLORS.coil, 2);
    // radius on the right end and the length below the coil, both to the scale of the coil
    view.line([[half + 1, 0, 0], [half + 1, 0, radius]], '#f8fafc', 1.6, { bias: 200 });
    view.label([half + 1, 0, radius], 'in-text', 'r', { dx: 9, dy: 6 });
    const low = -wrap - 14;
    view.line([[-half, low, 0], [half, low, 0]], '#94a3b8', 1);
    for (const x of [-half, half]) view.line([[x, low - 4, 0], [x, low + 4, 0]], '#94a3b8', 1);
    view.label([0, low, 0], 'in-text', `ℓ = ${formatNumber(current.length, 0)} cm,  r = ${formatFixed(current.radius, 1)} cm`, { dy: 17 });
  }, 'in-halo', { yaw: 0.6, pitch: [0.1, 0.55] });

  function draw(values: SolenoidValues, mu: number, inductance: number, energy: number): void {
    current = values;
    picture.redraw();
    layer.replaceChildren();
    const style = CORE_STYLE[values.core] ?? CORE_STYLE['1'];
    addText(layer, 'in-text', 200, 22, `N = ${formatNumber(values.turns, 0)} lilitan, inti: ${style.name} (μr = ${formatNumber(mu, 0)})`, 'middle');
    addText(layer, 'in-big', 200, 205, `L = ${engText(inductance, 'H')}`, 'middle');
    addText(layer, 'in-text', 200, 224, `Energi pada I = 1 A (contoh): ½ L I² = ${engText(energy, 'J')}`, 'middle');
    if (values.length < SHORT_RATIO * values.radius) {
      addText(layer, 'in-muted', 200, 246, 'ℓ < 10 r: rumus solenoid panjang kurang tepat (L terlalu besar).', 'middle');
    }
    addText(layer, 'in-muted', 200, 270, 'Panjang dan jari-jari digambar dengan skala yang sama;', 'middle');
    addText(layer, 'in-muted', 200, 284, `satu lilitan pada gambar mewakili ${TURNS_PER_LOOP} lilitan.`, 'middle');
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
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
