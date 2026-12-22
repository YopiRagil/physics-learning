// Menengah level: an electron in a well of finite depth V0. All bound levels are drawn on a vertical scale from 0 to V0; the wave
// function of the selected level sits on its energy line and leaks into the walls (pink area). The dashed pink lines are one
// penetration depth 1/kappa away from the walls. Static scene; every number comes from core/physics/tunneling.ts.
import { boxEnergyEv, wellStates, wellWavefunction, type WellState } from '../../../core/physics/tunneling';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fixed, line, mountSvg, pointList, px, rich, sig4 } from './view';

export interface WellValues {
  depth: number;
  width: number;
  state: number;
}

const X0 = 34;
const X1 = 366;
const HALF_NM = 1.6; // the drawing shows x from -1.6 nm to 1.6 nm around the centre of the well
const CX = (X0 + X1) / 2;
const PX_PER_NM = (X1 - X0) / (2 * HALF_NM);
const TOP = 68; // y of V0
const FLOOR = 222; // y of the bottom of the well
const PSI_PX = 29;
const STEPS = 332;

const parityName = (state: WellState): string => (state.parity === 'even' ? 'genap' : 'ganjil');

export function createScene(host: HTMLElement): Scene<WellValues> {
  const { root, svg } = mountSvg(
    host,
    'Sumur potensial hingga dengan semua tingkat terikat dan fungsi gelombang tingkat terpilih yang menembus dinding sumur',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let values!: WellValues;
  let states: WellState[] = [];
  let shown!: WellState;

  const x = (nm: number): number => CX + nm * PX_PER_NM;

  function draw(): void {
    layer.replaceChildren();
    const { depth, width: L, state } = values;
    const left = x(-L / 2);
    const right = x(L / 2);
    const y = (ev: number) => FLOOR - ((FLOOR - TOP) * ev) / depth;
    const yE = y(shown.energyEv);

    // walls: the region where V = V0
    layer.append(
      svgEl('rect', { x: X0, y: TOP, width: px(left - X0), height: FLOOR - TOP, fill: COLORS.level, opacity: 0.16 }),
      svgEl('rect', { x: px(right), y: TOP, width: px(X1 - right), height: FLOOR - TOP, fill: COLORS.level, opacity: 0.16 }),
    );
    for (const s of states) {
      if (s !== shown) line(layer, left, y(s.energyEv), right, y(s.energyEv), { stroke: COLORS.level, 'stroke-width': 1.3 });
    }
    layer.append(
      svgEl('polyline', { class: 'tn-wall', points: pointList([[X0, TOP], [left, TOP], [left, FLOOR], [right, FLOOR], [right, TOP], [X1, TOP]]) }),
    );
    // one penetration depth outside each wall
    const reach = L / 2 + shown.depthNm;
    if (reach < HALF_NM) {
      for (const sign of [-1, 1]) {
        line(layer, x(sign * reach), TOP, x(sign * reach), FLOOR, { stroke: COLORS.forbidden, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
      }
    }
    line(layer, X0, yE, X1, yE, { stroke: COLORS.energy, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.8 });
    line(layer, left, yE, right, yE, { stroke: COLORS.energy, 'stroke-width': 2.2 });

    // wave function, drawn around the energy line with its own vertical scale
    const samples: [number, number][] = [];
    let peak = 0;
    for (let i = 0; i <= STEPS; i++) {
      const nm = -HALF_NM + (2 * HALF_NM * i) / STEPS;
      const psi = wellWavefunction(shown, L, nm);
      peak = Math.max(peak, Math.abs(psi));
      samples.push([nm, psi]);
    }
    const toPoint = ([nm, psi]: [number, number]): [number, number] => [x(nm), yE - (PSI_PX * psi) / peak];
    const edge = (nm: number): [number, number] => [nm, wellWavefunction(shown, L, nm)];
    const tailLeft = [...samples.filter(([nm]) => nm < -L / 2), edge(-L / 2)].map(toPoint);
    const tailRight = [edge(L / 2), ...samples.filter(([nm]) => nm > L / 2)].map(toPoint);
    for (const tail of [tailLeft, tailRight]) {
      layer.append(
        svgEl('polygon', {
          points: pointList([[tail[0][0], yE], ...tail, [tail[tail.length - 1][0], yE]]),
          fill: COLORS.forbidden,
          opacity: 0.55,
        }),
      );
    }
    layer.append(svgEl('polyline', { class: 'tn-curve', points: pointList(samples.map(toPoint)), stroke: COLORS.wave }));

    rich(layer, 'tn-strong', 10, 16, `Tingkat ${shown.n} dari ${states.length} (${parityName(shown)})`);
    rich(layer, 'tn-strong', 390, 16, `E_{${shown.n}} = ${sig4(shown.energyEv)} eV`, 'end', COLORS.energy);
    if (state > states.length) {
      rich(layer, 'tn-muted', 10, 31, `hanya ${states.length} tingkat terikat, tampil tingkat terakhir`);
    }
    rich(layer, 'tn-text', X0 - 5, TOP + 4, 'V_{0}', 'end');
    rich(layer, 'tn-text', X0 - 5, FLOOR + 4, '0', 'end');
    rich(layer, 'tn-strong', X1 + 5, yE + 4, `E_{${shown.n}}`, 'start', COLORS.energy);
    line(layer, left, 259, right, 259, { stroke: COLORS.wall, 'stroke-width': 1.2 });
    line(layer, left, 255, left, 263, { stroke: COLORS.wall, 'stroke-width': 1.2 });
    line(layer, right, 255, right, 263, { stroke: COLORS.wall, 'stroke-width': 1.2 });
    rich(layer, 'tn-text', CX, 275, `L = ${fixed(L, 1)} nm,  V_{0} = ${fixed(depth, 0)} eV`, 'middle');
    rich(layer, 'tn-text', 10, 293, `jarak tembus 1/κ = ${fixed(shown.depthNm, 3)} nm`, 'start', COLORS.forbidden);
    rich(layer, 'tn-text', 390, 293, `peluang di luar = ${fixed(shown.outside, 4)}`, 'end', COLORS.forbidden);
  }

  function readout(): Readout {
    const { depth, width: L, state } = values;
    const count = states.length;
    const clamped = state > count ? `Hanya ${count} tingkat terikat pada pengaturan ini, jadi yang tampil adalah tingkat terakhir (tingkat ${count}). ` : '';
    const far = L / 2 + shown.depthNm >= HALF_NM ? 'Jarak tembusnya melewati tepi gambar, jadi garis putus merah muda tidak tampil dan ekor gelombangnya masih berlanjut di luar gambar. ' : '';
    return {
      formulaHtml:
        'κ = √(2m(V<sub>0</sub> − E)) / ħ, &nbsp; jarak tembus = 1/κ<br>' +
        `V<sub>0</sub> − E<sub>${shown.n}</sub> = ${fixed(depth, 0)} eV − ${sig4(shown.energyEv)} eV → 1/κ = <b>${fixed(shown.depthNm, 3)}</b> nm`,
      items: [
        { label: 'Jumlah tingkat terikat (N)', value: count },
        { label: 'Tingkat yang tampil', value: shown.n },
        { label: 'Energi tingkat yang tampil (E)', value: sig4(shown.energyEv), unit: 'eV' },
        { label: 'Energi tingkat dasar (E₁)', value: sig4(states[0].energyEv), unit: 'eV' },
        { label: 'E₁ bila dinding tak hingga tinggi', value: sig4(boxEnergyEv(1, L)), unit: 'eV' },
        { label: 'Paritas', value: parityName(shown) },
        { label: 'Tetapan peluruhan (κ)', value: fixed(shown.kappa, 3), unit: 'nm⁻¹' },
        { label: 'Jarak tembus (1/κ)', value: fixed(shown.depthNm, 3), unit: 'nm' },
        { label: 'Peluang di luar sumur', value: fixed(shown.outside, 4) },
      ],
      note:
        `${clamped}${far}Daerah merah muda adalah bagian gelombang yang masuk ke dinding, tempat yang terlarang menurut fisika klasik karena E lebih kecil dari V₀. ` +
        'Tinggi gelombang memakai skala sendiri dan digambar di sekitar garis energinya. Skala tegak energi selalu dari 0 sampai V₀.',
    };
  }

  return {
    update(next: WellValues): Readout {
      values = next;
      states = wellStates(next.depth, next.width);
      shown = states[Math.min(next.state, states.length) - 1];
      draw();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
