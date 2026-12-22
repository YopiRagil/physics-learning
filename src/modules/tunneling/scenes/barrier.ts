// Lanjut level: an electron wave coming from the left meets a rectangular barrier. Top: potential and energy line. Middle: the real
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
import { svgEl } from '../../../core/svg';
import type { Readout, ReadoutItem, Scene } from '../../../core/types';
import { COLORS, fixed, line, mountSvg, pointList, probability, px, rich, sci4 } from './view';

export interface BarrierValues {
  energy: number;
  height: number;
  width: number;
}

interface Sample {
  x: number; // px
  re: number;
  im: number;
}

const X0 = 36;
const X1 = 388;
const NM_LEFT = -1.8;
const NM_RIGHT = 2.2;
const PX_PER_NM = (X1 - X0) / (NM_RIGHT - NM_LEFT);
const E_BASE = 100; // y of 0 eV
const PX_PER_EV = 7;
const WAVE_CY = 180;
const WAVE_PX = 26; // px per unit of amplitude (smaller only when |psi| inside the barrier would leave the panel)
const WAVE_HALF = 55;
const STEP_NM = 0.01;
const DRAW_PERIOD_S = 2.5; // chosen for readability, not the real period
const SMALL_AMPLITUDE = 0.2;
const THICK_KAPPA_A = 2; // the thick-barrier estimate is shown above this value of kappa a (error below 4%)

const sx = (nm: number): number => X0 + (nm - NM_LEFT) * PX_PER_NM;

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
  const back = svgEl('g');
  const waveIn = svgEl('polyline', { class: 'tn-curve', stroke: COLORS.wave });
  const waveBarrier = svgEl('polyline', { class: 'tn-curve', stroke: COLORS.forbidden });
  const waveOut = svgEl('polyline', { class: 'tn-curve', stroke: COLORS.transmitted });
  const front = svgEl('g');
  svg.append(back, waveIn, waveBarrier, waveOut, front);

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
    const count = Math.max(8, Math.round((to - from) / STEP_NM));
    return Array.from({ length: count + 1 }, (_, i) => {
      const nm = from + ((to - from) * i) / count;
      const value = psi(nm);
      return { x: sx(nm), re: value.re * scale, im: value.im * scale };
    });
  }

  function drawStatic(): void {
    back.replaceChildren();
    front.replaceChildren();
    const { energy: E, height: V, width: a } = values;
    const xa = sx(0);
    const xb = sx(a);
    const eY = (ev: number) => E_BASE - ev * PX_PER_EV;

    // energy panel
    back.append(svgEl('rect', { x: px(xa), y: px(eY(V)), width: px(xb - xa), height: px(V * PX_PER_EV), fill: COLORS.barrier, opacity: 0.35 }));
    back.append(
      svgEl('polyline', { fill: 'none', stroke: COLORS.barrier, 'stroke-width': 2, points: pointList([[X0, E_BASE], [xa, E_BASE], [xa, eY(V)], [xb, eY(V)], [xb, E_BASE], [X1, E_BASE]]) }),
    );
    line(back, X0, eY(E), X1, eY(E), { stroke: COLORS.energy, 'stroke-width': 2, 'stroke-dasharray': '6 3' });
    for (const tick of [0, 5, 10]) {
      line(back, X0 - 4, eY(tick), X0, eY(tick), { class: 'tn-axis' });
      rich(back, 'tn-small', X0 - 6, eY(tick) + 3.5, tick === 10 ? '10 eV' : String(tick), 'end');
    }
    rich(front, 'tn-strong', X0, 16, `E = ${fixed(E, 1)} eV`, 'start', COLORS.energy);
    rich(front, 'tn-strong', X0 + 84, 16, `V_{0} = ${fixed(V, 1)} eV`, 'start', COLORS.barrier);
    rich(front, 'tn-text', X1, 16, E < V ? 'E < V_{0}: terowongan' : E > V ? 'E > V_{0}: lewat di atas' : 'E = V_{0}: tepat di puncak', 'end');

    // wave panel
    back.append(svgEl('rect', { x: px(xa), y: WAVE_CY - WAVE_HALF, width: px(xb - xa), height: 2 * WAVE_HALF, fill: COLORS.barrier, opacity: 0.22 }));
    line(back, X0, WAVE_CY, X1, WAVE_CY, { class: 'tn-axis' });
    const tickStep = unitPx < 14 ? 2 : 1;
    const lastTick = Math.floor(WAVE_HALF / unitPx / tickStep) * tickStep;
    for (let tick = -lastTick; tick <= lastTick; tick += tickStep) {
      line(back, X0 - 4, WAVE_CY - tick * unitPx, X0, WAVE_CY - tick * unitPx, { class: 'tn-axis' });
      rich(back, 'tn-small', X0 - 6, WAVE_CY - tick * unitPx + 3.5, fixed(tick, 0), 'end');
    }
    for (const part of [left, inside, right]) {
      for (const sign of [-1, 1]) {
        back.append(svgEl('polyline', { class: 'tn-envelope', points: pointList(part.map((s) => [s.x, WAVE_CY - sign * unitPx * Math.hypot(s.re, s.im)])) }));
      }
    }
    rich(front, 'tn-text', X0, 118, 'datang + pantul', 'start', COLORS.wave);
    rich(front, 'tn-text', X1, 118, factor > 1 ? `amplitudo diperbesar ${magnificationText(factor)}` : 'diteruskan', 'end', COLORS.transmitted);
    rich(front, 'tn-small', sx(-1), 248, '−1 nm', 'middle');
    rich(front, 'tn-small', xa - 2, 248, '0', 'end');
    rich(front, 'tn-text', xb, 248, `a = ${fixed(a, 2)} nm`, 'start', COLORS.barrier);

    // reflected and transmitted fractions
    const split = X0 + (X1 - X0) * R;
    back.append(
      svgEl('rect', { x: X0, y: 259, width: px(split - X0), height: 10, fill: COLORS.wave, opacity: 0.8 }),
      svgEl('rect', { x: px(split), y: 259, width: px(X1 - split), height: 10, fill: COLORS.transmitted }),
      svgEl('rect', { x: X0, y: 259, width: X1 - X0, height: 10, fill: 'none', stroke: COLORS.wall, 'stroke-width': 0.8 }),
    );
    rich(front, 'tn-text', X0, 285, `dipantulkan R: ${probability(R)}`, 'start', COLORS.wave);
    rich(front, 'tn-text', X1, 285, `menembus T: ${probability(T)}`, 'end', COLORS.transmitted);
  }

  /** Re[psi exp(-i phase)] = re cos(phase) + im sin(phase). */
  function drawWave(): void {
    const c = Math.cos(phase);
    const s = Math.sin(phase);
    const points = (part: Sample[]) => pointList(part.map((p) => [p.x, WAVE_CY - unitPx * (p.re * c + p.im * s)]));
    waveIn.setAttribute('points', points(left));
    waveBarrier.setAttribute('points', points(inside));
    waveOut.setAttribute('points', points(right));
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
      drawStatic();
      drawWave();
      current = buildReadout();
      return current;
    },
    tick(dt: number): Readout {
      phase = (phase + (2 * Math.PI * dt) / DRAW_PERIOD_S) % (2 * Math.PI);
      drawWave();
      return current;
    },
    reset(): void {
      phase = 0;
      if (current) drawWave();
    },
    destroy(): void {
      root.remove();
    },
  };
}
