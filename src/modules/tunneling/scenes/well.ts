// Menengah level: an electron in a well of finite depth V0. The well is a solid trough; all bound levels are shelves on a vertical scale from 0 to V0; the wave
// function of the selected level sits on its energy line and leaks into the walls (pink area). The dashed pink lines are one
// penetration depth 1/kappa away from the walls. Static scene; every number comes from core/physics/tunneling.ts.
import { boxEnergyEv, wellStates, wellWavefunction, type WellState } from '../../../core/physics/tunneling';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, fixed, mountSvg, ribbon, rich, sig4 } from './view';

export interface WellValues {
  depth: number;
  width: number;
  state: number;
}

// World origin: the bottom of the well, in its middle.
const EDGE = 164; // px from the middle to either end of the drawing
const HALF_NM = 1.6; // the drawing shows x from -1.6 nm to 1.6 nm around the centre of the well
const PX_PER_NM = EDGE / HALF_NM;
const TOP = 150; // height of V0
const DEPTH = 56;
const PSI_PX = 29;
const STEPS = 82;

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


  const x = (nm: number): number => nm * PX_PER_NM;
  const picture = createPicture3d(svg, { cx: 200, cy: 221, scale: 1, yaw: 0.12, pitch: 0.2 }, (view) => {
    const { depth, width: L } = values;
    const right = x(L / 2);
    const y = (ev: number) => (TOP * ev) / depth;
    const yE = y(shown.energyEv);
    const front = DEPTH / 2;

    // walls: the region where V = V0, clear enough to show the wave inside them
    view.box([0, -4, 0], [2 * EDGE, 8, DEPTH], '#64748b', { bias: -900 });
    for (const sign of [-1, 1]) view.box([(sign * (right + EDGE)) / 2, TOP / 2, 0], [EDGE - right, TOP, DEPTH], COLORS.level, { opacity: 0.35, bias: -800 });
    for (const s of states) {
      if (s !== shown) view.box([0, y(s.energyEv) - 1, 0], [2 * right, 2, DEPTH - 4], '#64748b', { bias: -700 + s.n });
    }
    // one penetration depth outside each wall
    const reach = L / 2 + shown.depthNm;
    if (reach < HALF_NM) {
      for (const sign of [-1, 1]) {
        const at = x(sign * reach);
        view.line([[at, 0, front], [at, TOP, front], [at, TOP, -front]], COLORS.forbidden, 1.2, { dash: '4 3', bias: -500 });
      }
    }
    view.box([0, yE - 1, 0], [2 * right, 2, DEPTH - 4], COLORS.energy, { opacity: 0.55, bias: -400 });
    view.line([[-EDGE, yE, 0], [EDGE, yE, 0]], COLORS.energy, 1, { dash: '3 3', opacity: 0.8, bias: -390 });

    // wave function, drawn around the energy line with its own vertical scale
    const samples: [number, number][] = [];
    let peak = 0;
    for (let i = 0; i <= STEPS; i++) {
      const nm = -HALF_NM + (2 * HALF_NM * i) / STEPS;
      const psi = wellWavefunction(shown, L, nm);
      samples.push([nm, psi]);
    }
    for (let i = 0; i <= 400; i++) peak = Math.max(peak, Math.abs(wellWavefunction(shown, L, (HALF_NM * i) / 400)));
    const toPoint = ([nm, psi]: [number, number]): [number, number] => [x(nm), yE + (PSI_PX * psi) / peak];
    const edge = (nm: number): [number, number] => [nm, wellWavefunction(shown, L, nm)];
    const tailLeft = [...samples.filter(([nm]) => nm < -L / 2), edge(-L / 2)].map(toPoint);
    const tailRight = [edge(L / 2), ...samples.filter(([nm]) => nm > L / 2)].map(toPoint);
    for (const tail of [tailLeft, tailRight]) {
      const outline: Vec3[] = [[tail[0][0], yE, 8], ...tail.map(([px, py]): Vec3 => [px, py, 8]), [tail[tail.length - 1][0], yE, 8]];
      view.face(outline, COLORS.forbidden, { opacity: 0.55, bias: 100 });
    }
    ribbon(view, samples.map(toPoint), -8, 8, COLORS.wave);

    view.label([-EDGE, TOP, front], 'tn-text', 'V_{0}', { dx: -5, dy: 4, anchor: 'end' });
    view.label([-EDGE, 0, front], 'tn-text', '0', { dx: -5, dy: 4, anchor: 'end' });
    view.label([EDGE, yE, 0], 'tn-strong', `E_{${shown.n}}`, { dx: 5, dy: 4, anchor: 'start', fill: COLORS.energy });
    const under: Vec3[] = [[-right, -20, front], [right, -20, front]];
    view.line(under, COLORS.wall, 1.2);
    for (const [at] of under) view.line([[at, -16, front], [at, -24, front]], COLORS.wall, 1.2);
    view.label([0, -20, front], 'tn-text', `L = ${fixed(L, 1)} nm,  V_{0} = ${fixed(depth, 0)} eV`, { dy: 17 });
  }, 'tn-halo', { yaw: 0.35, pitch: [0.08, 0.35] });

  function draw(): void {
    picture.redraw();
    layer.replaceChildren();
    const { state } = values;
    rich(layer, 'tn-strong', 10, 16, `Tingkat ${shown.n} dari ${states.length} (${parityName(shown)})`);
    rich(layer, 'tn-strong', 390, 16, `E_{${shown.n}} = ${sig4(shown.energyEv)} eV`, 'end', COLORS.energy);
    if (state > states.length) {
      rich(layer, 'tn-muted', 10, 31, `hanya ${states.length} tingkat terikat, tampil tingkat terakhir`);
    }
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
    reset(): void {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
