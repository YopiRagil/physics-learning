// Dasar level: an electron in an infinitely deep box of width L. Left, in 3D: the first five energy levels as shelves
// in a trough, drawn to scale in width and with the energies relative to E_5. Right: psi_n and |psi_n|^2 of the selected level, with the flat classical density.
// Static scene; every number comes from core/physics/tunneling.ts.
import {
  boxEnergyEv,
  boxNodes,
  boxProbability,
  boxWavefunction,
  boxWavelengthNm,
  transitionWavelengthNm,
} from '../../../core/physics/tunneling';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fixed, line, mountSvg, pointList, px, rich, sig4 } from './view';

export interface BoxValues {
  width: number;
  n: number;
}

const LEVELS = 5;
// energy panel, world origin in the middle of the floor of the trough
const PX_PER_NM = 62;
const E5_HEIGHT = 172;
const DEPTH = 46;
const WALL = 5; // px, wall thickness
const LABEL_X = 73;
// wave panels
const X0 = 244;
const X1 = 388;
const PSI_CY = 86;
const PSI_AMP = 38;
const DENS_BASE = 246;
const DENS_AMP = 76;
const SAMPLES = 160;

export function createScene(host: HTMLElement): Scene<BoxValues> {
  const { root, svg } = mountSvg(
    host,
    'Elektron dalam kotak: lima tingkat energi di kiri, fungsi gelombang dan rapat peluang tingkat terpilih di kanan',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let values!: BoxValues;

  const picture = createPicture3d(svg, { cx: 75, cy: 242, scale: 1, yaw: 0.16, pitch: 0.16 }, (view) => {
    const { width: L, n } = values;
    const half = (L * PX_PER_NM) / 2;
    const height = E5_HEIGHT + 20;
    const front = DEPTH / 2;
    const y = (level: number) => (E5_HEIGHT * boxEnergyEv(level, L)) / boxEnergyEv(LEVELS, L);
    view.box([0, -WALL / 2, 0], [2 * half + 2 * WALL, WALL, DEPTH], COLORS.level, { bias: -500 });
    view.box([-half - WALL / 2, height / 2, 0], [WALL, height, DEPTH], COLORS.level, { bias: -400 });
    for (let level = 1; level <= LEVELS; level++) {
      const on = level === n;
      const color = on ? COLORS.energy : COLORS.level;
      // the upper face of a shelf lies at the energy of the level
      view.box([0, y(level) - 1, 0], [2 * half, 2, DEPTH - 6], on ? COLORS.energy : '#64748b', { bias: level });
      view.line([[half + WALL, y(level), front], [LABEL_X - 4, y(level), front]], color, 0.8, { dash: '1 3', bias: 200 });
      view.label([LABEL_X, y(level), front], on ? 'tn-strong' : 'tn-muted', `E_{${level}} = ${sig4(boxEnergyEv(level, L))} eV`, { dy: 4, anchor: 'start', fill: on ? COLORS.energy : undefined });
    }
    view.box([half + WALL / 2, height / 2, 0], [WALL, height, DEPTH], COLORS.level, { opacity: 0.45, bias: 100 });
    if (n > 1) view.arrow([0, y(n) - 2, front], [0, y(n - 1) + 1, front], COLORS.photon, 2, { bias: 300 });
    view.label([0, 0, front], 'tn-text', `L = ${fixed(L, 1)} nm`, { dy: 24 });
  }, 'tn-halo', { yaw: 0.35, pitch: [0.08, 0.35] });

  function drawWaves(L: number, n: number): void {
    const x = (nm: number) => X0 + ((X1 - X0) * nm) / L;
    const peak = boxWavefunction(1, L, L / 2); // sqrt(2 / L), the amplitude of every level
    const psi: [number, number][] = [];
    const density: [number, number][] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const nm = (L * i) / SAMPLES;
      const value = boxWavefunction(n, L, nm) / peak;
      psi.push([x(nm), PSI_CY - PSI_AMP * value]);
      density.push([x(nm), DENS_BASE - DENS_AMP * value * value]);
    }

    rich(layer, 'tn-strong', X0, 16, `Gelombang ψ_{${n}}`, 'start', COLORS.wave);
    line(layer, X0, PSI_CY, X1, PSI_CY, { class: 'tn-axis' });
    for (const wall of [X0, X1]) {
      line(layer, wall, PSI_CY - 48, wall, PSI_CY + 48, { stroke: COLORS.wall, 'stroke-width': 2 });
      line(layer, wall, DENS_BASE - 84, wall, DENS_BASE, { stroke: COLORS.wall, 'stroke-width': 2 });
    }
    layer.append(svgEl('polyline', { class: 'tn-curve', points: pointList(psi), stroke: COLORS.wave }));
    for (let node = 1; node <= boxNodes(n); node++) {
      layer.append(svgEl('circle', { cx: px(x((node * L) / n)), cy: PSI_CY, r: 3.5, fill: COLORS.energy }));
    }

    rich(layer, 'tn-strong', X0, 153, `Rapat peluang |ψ_{${n}}|²`, 'start', COLORS.probability);
    const middle = density.filter((_, i) => i >= SAMPLES / 4 && i <= (3 * SAMPLES) / 4);
    layer.append(
      svgEl('polygon', {
        points: pointList([[x(L / 4), DENS_BASE], ...middle, [x((3 * L) / 4), DENS_BASE]]),
        fill: COLORS.probability,
        opacity: 0.35,
      }),
    );
    line(layer, X0, DENS_BASE, X1, DENS_BASE, { class: 'tn-axis' });
    // the classical density 1 / L is half of the peak 2 / L
    line(layer, X0, DENS_BASE - DENS_AMP / 2, X1, DENS_BASE - DENS_AMP / 2, { class: 'tn-guide' });
    layer.append(svgEl('polyline', { class: 'tn-curve', points: pointList(density), stroke: COLORS.probability }));
    rich(layer, 'tn-small', X0, DENS_BASE + 14, '0', 'middle');
    rich(layer, 'tn-small', (X0 + X1) / 2, DENS_BASE + 14, 'L/2', 'middle');
    rich(layer, 'tn-small', X1, DENS_BASE + 14, 'L', 'middle');
    rich(layer, 'tn-muted', X1 + 4, 279, 'garis putus: klasik (rata)', 'end');
    rich(layer, 'tn-muted', X1 + 4, 293, `separuh tengah: ${fixed(boxProbability(n, L, L / 4, (3 * L) / 4), 4)}`, 'end');
  }

  function readout(): Readout {
    const { width: L, n } = values;
    const energy = boxEnergyEv(n, L);
    return {
      formulaHtml:
        'E<sub>n</sub> = n² h² / (8 m L²) = n² E<sub>1</sub><br>' +
        `E<sub>${n}</sub> = ${n}² × ${sig4(boxEnergyEv(1, L))} eV = <b>${sig4(energy)}</b> eV`,
      items: [
        { label: 'Energi tingkat terpilih (Eₙ)', value: sig4(energy), unit: 'eV' },
        { label: 'Energi tingkat dasar (E₁)', value: sig4(boxEnergyEv(1, L)), unit: 'eV' },
        { label: 'Jumlah simpul di dalam kotak (n − 1)', value: boxNodes(n) },
        { label: 'Panjang gelombang elektron (λ = 2L/n)', value: sig4(boxWavelengthNm(n, L)), unit: 'nm' },
        { label: 'Peluang di separuh tengah (L/4 sampai 3L/4)', value: fixed(boxProbability(n, L, L / 4, (3 * L) / 4), 4) },
        { label: 'Peluang klasik di separuh tengah', value: '0,5' },
        n > 1
          ? { label: `Foton saat turun dari n = ${n} ke n = ${n - 1}`, value: sig4(transitionWavelengthNm(n, n - 1, L)), unit: 'nm' }
          : { label: 'Foton saat turun satu tingkat', value: 'tidak ada tingkat lebih rendah' },
      ],
      note:
        (n > 1 ? 'Titik kuning adalah simpul, tempat ψ selalu nol. Panah jingga menunjukkan elektron turun satu tingkat sambil memancarkan foton. ' : 'Tingkat dasar tidak punya simpul di dalam kotak, dan energinya tidak nol. ') +
        'Lebar kotak di kiri digambar sesuai skala; tinggi garis energi dibandingkan terhadap E₅, jadi bacalah angkanya. Model: dinding tak hingga tinggi, satu dimensi.',
    };
  }

  function draw(): void {
    picture.redraw();
    layer.replaceChildren();
    rich(layer, 'tn-strong', 10, 16, 'Tingkat energi');
    drawWaves(values.width, values.n);
  }

  return {
    update(next: BoxValues): Readout {
      values = next;
      draw();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
