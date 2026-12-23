// Lanjut level: an electron wave coming from the left meets a rectangular barrier. Top: potential as a solid step and the energy
// line. Middle, on the same 3D camera: the real
// part of psi(x) exp(-i omega t) of the stationary scattering state (incident amplitude 1), with +-|psi| as a dashed envelope.
// omega is a drawing-only frequency. When |t| < 0.2 the wave right of the barrier is magnified by 5, 10, 20, 50, ... (printed on the
// stage) and stays no taller than the incident amplitude 1. Bottom: reflected and transmitted fractions. psi is sampled once per slider change; a frame only rotates its phase.
import {
  barrierWave,
  decayConstant,
  reflection,
  transmission,
  transmissionApprox,
  wavenumber,
} from '../../../core/physics/tunneling';
import { formatNumber } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, ReadoutItem, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, fixed, mountSvg, probability, px, ribbon, rich, sci4 } from './view';

export interface BarrierValues {
  energy: number;
  height: number;
  width: number;
}

interface Sample {
  x: number; // px in the picture
  re: number;
  im: number;
}

const X0 = 36;
const X1 = 388;
const NM_LEFT = -1.8;
const NM_RIGHT = 2.2;
const PX_PER_NM = (X1 - X0) / (NM_RIGHT - NM_LEFT);
const CX = (X0 + X1) / 2;
// World origin of the picture: the middle of the axis of the wave.
const E_BASE = 79; // height of 0 eV
const DEPTH = 44;
const BAND = 7; // px, half the depth of the wave
const PX_PER_EV = 7;
const WAVE_CY = 181; // y of the wave axis on the stage
const WAVE_PX = 26; // px per unit of amplitude (smaller only when |psi| inside the barrier would leave the panel)
const WAVE_HALF = 52;
const STEP_NM = 0.045;
const DRAW_PERIOD_S = 2.5; // chosen for readability, not the real period
const SMALL_AMPLITUDE = 0.2;
const THICK_KAPPA_A = 2; // the thick-barrier estimate is shown above this value of kappa a (error below 4%)

/** Position along the picture, px from its middle. */
const sx = (nm: number): number => X0 - CX + (nm - NM_LEFT) * PX_PER_NM;

/** Largest 1-2-5 step that keeps a small transmitted amplitude at or below the incident amplitude 1; 1 when it needs no help. */
export function magnification(amplitude: number): number {
  if (amplitude >= SMALL_AMPLITUDE) return 1;
  const decade = 10 ** Math.floor(Math.log10(1 / amplitude));
  return ([5, 2].find((step) => amplitude * step * decade <= 1) ?? 1) * decade;
}

function magnificationText(factor: number): string {
  return `×${formatNumber(factor, 0)}`;
}

/** T in everyday words, e.g. "sekitar 1 dari 54 elektron" or, from 0.1 up, "sekitar 76 dari 100 elektron". */
function inWords(T: number): string {
  if (T >= 0.995) return 'hampir semua elektron';
  if (T >= 0.1) return `sekitar ${fixed(T * 100, 0)} dari 100 elektron`;
  const each = 1 / T;
  return `sekitar 1 dari ${each >= 1e6 ? sci4(each) : formatNumber(each, 0)} elektron`;
}

export function createScene(host: HTMLElement): Scene<BarrierValues> {
  const { root, svg } = mountSvg(
    host,
    'Gelombang elektron datang dari kiri ke penghalang potensial; sebagian dipantulkan dan sebagian diteruskan ke kanan',
  );
  const front = svgEl('g');
  svg.append(front);

  let values!: BarrierValues;
  let T = 0;
  let R = 0;
  let factor = 1;
  let unitPx = WAVE_PX;
  let phase = 0;
  let left: Sample[] = [];
  let inside: Sample[] = [];
  let right: Sample[] = [];
  let current!: Readout;

  /** Samples psi between two positions (nm), always including both ends. */
  function sample(psi: (nm: number) => { re: number; im: number }, from: number, to: number, scale = 1): Sample[] {
    const count = Math.max(6, Math.round((to - from) / STEP_NM));
    return Array.from({ length: count + 1 }, (_, i) => {
      const nm = from + ((to - from) * i) / count;
      const value = psi(nm);
      return { x: sx(nm), re: value.re * scale, im: value.im * scale };
    });
  }

  const picture = createPicture3d(svg, { cx: CX, cy: WAVE_CY, scale: 1, yaw: 0.1, pitch: 0.16 }, (view) => {
    const { energy: E, height: V, width: a } = values;
    const [x0, x1] = [X0 - CX, X1 - CX];
    const [xa, xb] = [sx(0), sx(a)];
    const eY = (ev: number) => E_BASE + ev * PX_PER_EV;
    const near = DEPTH / 2;

    // energy panel
    view.box([0, E_BASE - 2, 0], [x1 - x0, 4, DEPTH], '#475569', { bias: -500 });
    view.box([(xa + xb) / 2, E_BASE + (V * PX_PER_EV) / 2, 0], [xb - xa, V * PX_PER_EV, DEPTH], COLORS.barrier, { opacity: 0.75, bias: -400 });
    view.line([[x0, eY(E), 0], [x1, eY(E), 0]], COLORS.energy, 2, { dash: '6 3', bias: -300 });
    for (const tick of [0, 5, 10]) view.label([x0, eY(tick), 0], 'tn-small', tick === 10 ? '10 eV' : String(tick), { dx: -6, dy: 3.5, anchor: 'end' });

    // wave panel: the wave runs through the clear barrier
    view.box([(xa + xb) / 2, 0, 0], [xb - xa, 2 * WAVE_HALF, DEPTH], COLORS.barrier, { opacity: 0.3, bias: -600 });
    view.line([[x0, 0, 0], [x1, 0, 0]], '#94a3b8', 1, { opacity: 0.6, bias: -590 });
    const tickStep = unitPx < 14 ? 2 : 1;
    const lastTick = Math.floor(WAVE_HALF / unitPx / tickStep) * tickStep;
    for (let tick = -lastTick; tick <= lastTick; tick += tickStep) {
      view.line([[x0 - 4, tick * unitPx, 0], [x0, tick * unitPx, 0]], '#94a3b8', 1);
      view.label([x0, tick * unitPx, 0], 'tn-small', fixed(tick, 0), { dx: -6, dy: 3.5, anchor: 'end' });
    }
    // Re[psi exp(-i phase)] = re cos(phase) + im sin(phase)
    const [c, s] = [Math.cos(phase), Math.sin(phase)];
    ([[left, COLORS.wave], [inside, COLORS.forbidden], [right, COLORS.transmitted]] as const).forEach(([part, color]) => {
      for (const sign of [-1, 1]) {
        const envelope = part.map((p): Vec3 => [p.x, sign * unitPx * Math.hypot(p.re, p.im), BAND]);
        view.line(envelope, '#94a3b8', 1, { dash: '2 3', opacity: 0.8, bias: 200 });
      }
      ribbon(view, part.map((p) => [p.x, unitPx * (p.re * c + p.im * s)]), -BAND, BAND, color);
    });
    const below = -WAVE_HALF;
    view.label([sx(-1), below, near], 'tn-small', '−1 nm', { dy: 10 });
    view.label([xa, below, near], 'tn-small', '0', { dx: -2, dy: 10, anchor: 'end' });
    view.label([xb, below, near], 'tn-text', `a = ${fixed(a, 2)} nm`, { dy: 10, anchor: 'start', fill: COLORS.barrier });
  }, 'tn-halo', { yaw: 0.15, pitch: [0.08, 0.28] });

  /** Texts and the bar of the reflected and transmitted fractions; they do not turn. */
  function drawFlat(): void {
    front.replaceChildren();
    const { energy: E, height: V } = values;
    rich(front, 'tn-strong', X0, 14, `E = ${fixed(E, 1)} eV`, 'start', COLORS.energy);
    rich(front, 'tn-strong', X0 + 84, 14, `V_{0} = ${fixed(V, 1)} eV`, 'start', COLORS.barrier);
    rich(front, 'tn-text', X1, 14, E < V ? 'E < V_{0}: terowongan' : E > V ? 'E > V_{0}: lewat di atas' : 'E = V_{0}: tepat di puncak', 'end');
    rich(front, 'tn-text', X0, 122, 'datang + pantul', 'start', COLORS.wave);
    rich(front, 'tn-text', X1, 122, factor > 1 ? `amplitudo diperbesar ${magnificationText(factor)}` : 'diteruskan', 'end', COLORS.transmitted);
    const split = X0 + (X1 - X0) * R;
    front.append(
      svgEl('rect', { x: X0, y: 262, width: px(split - X0), height: 10, fill: COLORS.wave, opacity: 0.8 }),
      svgEl('rect', { x: px(split), y: 262, width: px(X1 - split), height: 10, fill: COLORS.transmitted }),
      svgEl('rect', { x: X0, y: 262, width: X1 - X0, height: 10, fill: 'none', stroke: COLORS.wall, 'stroke-width': 0.8 }),
    );
    rich(front, 'tn-text', X0, 288, `dipantulkan R: ${probability(R)}`, 'start', COLORS.wave);
    rich(front, 'tn-text', X1, 288, `menembus T: ${probability(T)}`, 'end', COLORS.transmitted);
  }

  function buildReadout(): Readout {
    const { energy: E, height: V, width: a } = values;
    const below = E < V;
    const kappa = below ? decayConstant(E, V) : 0;
    const items: ReadoutItem[] = [
      { label: 'Peluang menembus (T)', value: probability(T) },
      { label: 'Peluang dipantulkan (R = 1 − T)', value: probability(R) },
      { label: 'Yang menembus', value: inWords(T) },
    ];
    let formula: string;
    let note: string;
    if (below) {
      items.push(
        { label: 'Tetapan peluruhan (κ)', value: fixed(kappa, 3), unit: 'nm⁻¹' },
        { label: 'Jarak tembus (1/κ)', value: fixed(1 / kappa, 3), unit: 'nm' },
        { label: 'Hasil kali κa', value: fixed(kappa * a, 3) },
        kappa * a > THICK_KAPPA_A
          ? { label: 'T hampiran penghalang tebal', value: probability(transmissionApprox(E, V, a)) }
          : { label: 'T hampiran penghalang tebal', value: 'tidak berlaku (κa tidak lebih dari 2)' },
      );
      formula = `T = [1 + V<sub>0</sub>² sinh²(κa) / (4E(V<sub>0</sub> − E))]<sup>−1</sup>`;
      note = 'Energi elektron lebih kecil dari tinggi penghalang, tetapi gelombangnya hanya meluruh di dalam penghalang, tidak langsung nol. ';
    } else if (E > V) {
      const q = wavenumber(E - V);
      items.push(
        { label: 'Bilangan gelombang di atas penghalang (q)', value: fixed(q, 3), unit: 'nm⁻¹' },
        { label: 'Hasil kali qa', value: fixed(q * a, 3) },
      );
      formula = `T = [1 + V<sub>0</sub>² sin²(qa) / (4E(E − V<sub>0</sub>))]<sup>−1</sup>`;
      note = 'Energi elektron cukup untuk melewati penghalang, tetapi sebagian gelombang umumnya tetap dipantulkan. Pantulan hilang bila qa kelipatan π. ';
    } else {
      items.push({ label: 'Tetapan peluruhan (κ)', value: fixed(0, 0), unit: 'nm⁻¹' });
      formula = `T = [1 + m V<sub>0</sub> a² / (2ħ²)]<sup>−1</sup>`;
      note = 'Energi elektron tepat sama dengan tinggi penghalang, batas antara rumus sinh dan rumus sin. ';
    }
    if (factor > 1) note += `Amplitudo gelombang di kanan diperbesar ${magnificationText(factor)} supaya terlihat, jadi tampak terputus di tepi penghalang; gelombang sebenarnya bersambung. `;
    note += 'Yang digambar adalah bagian riil ψ, dengan frekuensi gambar yang dipilih agar enak dilihat, bukan frekuensi nyata. Garis titik-titik adalah ±|ψ|.';
    return { formulaHtml: `${formula}<br>T = <b>${probability(T)}</b>`, items, note };
  }

  return {
    update(next: BarrierValues): Readout {
      // The phase is deliberately not reset, so the wave keeps moving smoothly while a slider is dragged; reset() sets it to 0.
      values = next;
      const { energy: E, height: V, width: a } = next;
      T = transmission(E, V, a);
      R = reflection(E, V, a);
      const psi = barrierWave(E, V, a);
      const end = psi(NM_RIGHT);
      factor = magnification(Math.hypot(end.re, end.im));
      left = sample(psi, NM_LEFT, 0);
      inside = sample(psi, 0, a);
      // start a hair to the right of the edge so the first sample already belongs to the transmitted wave
      right = sample(psi, a + 1e-9, NM_RIGHT, factor);
      const peak = Math.max(...[...left, ...inside, ...right].map((s) => Math.hypot(s.re, s.im)));
      unitPx = Math.min(WAVE_PX, WAVE_HALF / peak);
      drawFlat();
      picture.redraw();
      current = buildReadout();
      return current;
    },
    tick(dt: number): Readout {
      phase = (phase + (2 * Math.PI * dt) / DRAW_PERIOD_S) % (2 * Math.PI);
      picture.redraw();
      return current;
    },
    reset(): void {
      phase = 0;
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
