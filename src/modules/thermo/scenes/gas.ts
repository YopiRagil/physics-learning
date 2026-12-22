// Lanjut level: an ideal gas in a cylinder goes through one quasi-static process (isothermal, isobaric, isochoric or adiabatic).
// The piston, the P-V diagram and the energy bars all follow gasProcess().stateAt(s) exactly; s runs from 0 to 1 over DURATION
// screen seconds. W is the work done BY the gas and dU = Q - W.
import { GAS_CONSTANT, gasProcess } from '../../../core/physics/thermo';
import type { GasKind, GasProcess, GasProcessKind, GasState } from '../../../core/physics/thermo';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg, temperatureColor } from './view';

const DURATION = 5; // screen seconds for the whole process
const CYL = { x0: 24, x1: 104, bottom: 196, top: 70 };
const GRAPH = { x0: 218, x1: 388, top: 62, bottom: 190 };
const SAMPLES = 60;
const BARS = { zero: 200, max: 150, rows: [246, 265, 284] };
const PARTICLES = 12;

export interface GasValues {
  /** 'isothermal' | 'isobaric' | 'isochoric' | 'adiabatic' */
  process: string;
  /** 'monatomic' | 'diatomic' */
  gas: string;
  moles: number;
  /** Starting temperature, K. */
  temperature: number;
  /** Starting volume, liters. */
  volume: number;
  ratio: number;
}

const PROCESS_NAMES: Record<GasProcessKind, string> = { isothermal: 'isotermal', isobaric: 'isobarik', isochoric: 'isokhorik', adiabatic: 'adiabatik' };
const PROCESS_NOTES: Record<GasProcessKind, string> = {
  isothermal: 'suhu tetap, ΔU = 0',
  isobaric: 'tekanan tetap',
  isochoric: 'volume tetap, piston dikunci',
  adiabatic: 'tanpa kalor (Q = 0)',
};
const GAS_NAMES: Record<GasKind, string> = { monatomic: 'monoatomik', diatomic: 'diatomik' };

/** Pure physics for this scene: moles in mol, temperature in K, volume in liters. */
export function computeGas({ process, gas, moles, temperature, volume, ratio }: GasValues): GasProcess {
  return gasProcess({ process: process as GasProcessKind, gas: gas as GasKind, n: moles, T1: temperature, V1: volume / 1000, ratio });
}

export function createScene(host: HTMLElement): Scene<GasValues> {
  const { root, svg } = mountSvg(host, 'Gas ideal dalam silinder dengan piston, diagram tekanan terhadap volume, dan batang usaha, energi dalam, dan kalor');

  const gasRect = svgEl('rect', { x: CYL.x0 + 2, width: CYL.x1 - CYL.x0 - 4 });
  const piston = svgEl('rect', { x: CYL.x0 + 2, width: CYL.x1 - CYL.x0 - 4, height: 7, fill: '#64748b', stroke: 'var(--c-stage-text)', 'stroke-width': 1 });
  const rod = svgEl('line', { x1: (CYL.x0 + CYL.x1) / 2, x2: (CYL.x0 + CYL.x1) / 2, stroke: 'var(--c-stage-text)', 'stroke-width': 3 });
  const weight = svgEl('rect', { x: (CYL.x0 + CYL.x1) / 2 - 16, width: 32, height: 12, rx: 2, fill: '#475569', visibility: 'hidden' });
  const particles = Array.from({ length: PARTICLES }, () => svgEl('circle', { r: 2.4, fill: '#f8fafc', opacity: 0.85 }));
  const heatArrow = svgEl('polygon', { fill: COLORS.heat });
  const heatLabel = svgEl('text', { class: 'th-strong', x: 76, y: 216 });
  const titleLabel = svgEl('text', { class: 'th-strong', x: 10, y: 16 });
  const noteLabel = svgEl('text', { class: 'th-muted', x: 10, y: 30 });
  const tempText = svgEl('text', { class: 'th-strong', x: 390, y: 16, 'text-anchor': 'end' });
  const pressText = svgEl('text', { class: 'th-text', x: 390, y: 30, 'text-anchor': 'end' });
  const volText = svgEl('text', { class: 'th-text', x: 390, y: 44, 'text-anchor': 'end' });
  const isotherm = svgEl('polyline', { fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
  const fullPath = svgEl('polyline', { fill: 'none', stroke: COLORS.hot, 'stroke-width': 2.5, opacity: 0.3 });
  const area = svgEl('polygon', { fill: COLORS.work, opacity: 0.35 });
  const nowPath = svgEl('polyline', { fill: 'none', stroke: COLORS.hot, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
  const dot = svgEl('circle', { r: 5, fill: '#facc15', stroke: '#0b1220', 'stroke-width': 1.5 });
  const ticks = svgEl('g');
  const barLayer = svgEl('g');
  const barDefs = [
    { key: 'work' as const, color: COLORS.work },
    { key: 'deltaU' as const, color: COLORS.energy },
    { key: 'heat' as const, color: COLORS.heat },
  ].map((def, i) => ({
    ...def,
    label: svgEl('text', { class: 'th-strong', x: 10, y: BARS.rows[i] }),
    rect: svgEl('rect', { y: BARS.rows[i] + 5, height: 6, fill: def.color }),
  }));
  barLayer.append(...barDefs.flatMap((d) => [d.label, d.rect]));

  svg.append(
    titleLabel, noteLabel, tempText, pressText, volText,
    gasRect, ...particles, piston, rod, weight,
    svgEl('path', { class: 'th-glass', d: `M ${CYL.x0} ${CYL.top} L ${CYL.x0} ${CYL.bottom} L ${CYL.x1} ${CYL.bottom} L ${CYL.x1} ${CYL.top}` }),
    heatArrow, heatLabel,
    svgEl('line', { class: 'th-axis', x1: GRAPH.x0, y1: GRAPH.top - 6, x2: GRAPH.x0, y2: GRAPH.bottom }),
    svgEl('line', { class: 'th-axis', x1: GRAPH.x0, y1: GRAPH.bottom, x2: GRAPH.x1 + 4, y2: GRAPH.bottom }),
    svgEl('text', { class: 'th-muted', x: GRAPH.x0 + 4, y: GRAPH.top - 10 }, 'P (kPa)'),
    svgEl('text', { class: 'th-muted', x: GRAPH.x1, y: GRAPH.bottom + 24, 'text-anchor': 'end' }, 'V (L)'),
    isotherm, area, fullPath, nowPath, ticks, dot,
    svgEl('line', { class: 'th-axis', x1: BARS.zero, y1: 236, x2: BARS.zero, y2: 294 }),
    barLayer,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: GasValues;
  let calc!: GasProcess;
  let kind: GasProcessKind = 'isothermal';
  let vLo = 0;
  let vHi = 1;
  let pHi = 1;
  let barScale = 0;
  let pxPerLiter = 1.5; // piston travel scale, chosen so that the largest volume of the process nearly fills the cylinder
  let t = 0;
  let phase = 0; // accumulated particle phase, so the speed can follow the temperature
  let done = false;

  const xOf = (volume: number): number => GRAPH.x0 + ((volume * 1000 - vLo) / (vHi - vLo)) * (GRAPH.x1 - GRAPH.x0);
  const yOf = (pressure: number): number => GRAPH.bottom - (pressure / 1000 / pHi) * (GRAPH.bottom - GRAPH.top);
  const pathPoints = (upto: number): string => {
    const count = Math.max(1, Math.round(SAMPLES * upto));
    return Array.from({ length: count + 1 }, (_, i) => {
      const st = calc.stateAt((i / count) * upto);
      return `${xOf(st.V).toFixed(1)},${yOf(st.P).toFixed(1)}`;
    }).join(' ');
  };

  function drawStatic(): void {
    kind = values.process as GasProcessKind;
    const s0 = calc.start;
    const s1 = calc.end;
    // Axis ranges: V from 0.6 of the smallest to 1.15 of the largest volume (liters); P from 0 to 1.15 of the largest pressure (kPa).
    vLo = Math.min(s0.V, s1.V) * 1000 * 0.6;
    vHi = Math.max(s0.V, s1.V) * 1000 * 1.15;
    let pMax = 0;
    for (let i = 0; i <= SAMPLES; i += 1) pMax = Math.max(pMax, calc.stateAt(i / SAMPLES).P);
    pHi = (pMax / 1000) * 1.15;
    pxPerLiter = (CYL.bottom - CYL.top - 12) / (Math.max(s0.V, s1.V) * 1000);
    fullPath.setAttribute('points', pathPoints(1));
    // The isotherm through the starting state, for comparison (a straight line for an isothermal process is not drawn twice).
    const iso: string[] = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const v = (vLo + ((vHi - vLo) * i) / SAMPLES) / 1000;
      const p = (values.moles * GAS_CONSTANT * s0.T) / v;
      if (p / 1000 <= pHi) iso.push(`${xOf(v).toFixed(1)},${yOf(p).toFixed(1)}`);
    }
    isotherm.setAttribute('points', kind === 'isothermal' ? '' : iso.join(' '));
    ticks.replaceChildren();
    const mark = (st: GasState, other?: GasState): void => {
      const x = xOf(st.V);
      const y = yOf(st.P);
      ticks.append(
        svgEl('line', { class: 'th-dim', x1: GRAPH.x0, y1: y.toFixed(1), x2: x.toFixed(1), y2: y.toFixed(1) }),
        svgEl('line', { class: 'th-dim', x1: x.toFixed(1), y1: y.toFixed(1), x2: x.toFixed(1), y2: GRAPH.bottom }),
      );
      // At constant pressure or volume both states share a tick: write its number once.
      if (!other || Math.abs(yOf(other.P) - y) > 0.5) {
        ticks.append(svgEl('text', { class: 'th-muted', x: GRAPH.x0 - 4, y: (y + 4).toFixed(1), 'text-anchor': 'end' }, formatNumber(st.P / 1000, 0)));
      }
      if (!other || Math.abs(xOf(other.V) - x) > 0.5) {
        ticks.append(svgEl('text', { class: 'th-muted', x: x.toFixed(1), y: GRAPH.bottom + 12, 'text-anchor': 'middle' }, formatNumber(st.V * 1000, 0)));
      }
    };
    mark(s0);
    if (Math.abs(s1.V - s0.V) > 1e-12 || Math.abs(s1.P - s0.P) > 1e-6) mark(s1, s0);
    const maxAbs = Math.max(Math.abs(s1.work), Math.abs(s1.deltaU), Math.abs(s1.heat));
    barScale = maxAbs > 0 ? BARS.max / maxAbs : 0;
    titleLabel.textContent = `Gas ${GAS_NAMES[values.gas as GasKind]}: proses ${PROCESS_NAMES[kind]}`;
    noteLabel.textContent = PROCESS_NOTES[kind];
    weight.setAttribute('visibility', kind === 'isobaric' ? 'visible' : 'hidden');
  }

  function draw(dt = 0): void {
    const s = Math.min(1, t / DURATION);
    const st = calc.stateAt(s);
    const pistonBottom = CYL.bottom - st.V * 1000 * pxPerLiter;
    gasRect.setAttribute('y', pistonBottom.toFixed(1));
    gasRect.setAttribute('height', (CYL.bottom - pistonBottom).toFixed(1));
    const lo = Math.min(calc.start.T, calc.end.T);
    const hi = Math.max(calc.start.T, calc.end.T);
    gasRect.setAttribute('fill', hi - lo < 1 ? '#a78bfa' : temperatureColor(st.T, lo, hi));
    gasRect.setAttribute('opacity', '0.55');
    piston.setAttribute('y', (pistonBottom - 7).toFixed(1));
    const cx = (CYL.x0 + CYL.x1) / 2;
    const rodTop = Math.max(52, pistonBottom - 7 - (kind === 'isobaric' ? 30 : 26));
    rod.setAttribute('y1', rodTop.toFixed(1));
    rod.setAttribute('y2', (pistonBottom - 7).toFixed(1));
    weight.setAttribute('y', (rodTop - 12).toFixed(1));
    weight.setAttribute('x', String(cx - 16));
    phase += dt * 6 * Math.sqrt(st.T / calc.start.T);
    const w = CYL.x1 - CYL.x0 - 12;
    const h = Math.max(4, CYL.bottom - pistonBottom - 8);
    particles.forEach((p, k) => {
      const px = CYL.x0 + 6 + w * (0.5 + 0.5 * Math.sin(phase * (1 + 0.13 * k) + k * 2.1));
      const py = pistonBottom + 4 + h * (0.5 + 0.5 * Math.sin(phase * (0.9 + 0.11 * k) + k * 1.3));
      p.setAttribute('cx', px.toFixed(1));
      p.setAttribute('cy', py.toFixed(1));
    });
    if (st.heat > 1e-9 * Math.max(1, Math.abs(calc.end.heat))) {
      heatArrow.setAttribute('points', arrowPoints(cx, 226, cx, 202, 7));
      heatArrow.setAttribute('fill', COLORS.heat);
      heatLabel.textContent = 'Q masuk';
    } else if (st.heat < -1e-9 * Math.max(1, Math.abs(calc.end.heat))) {
      heatArrow.setAttribute('points', arrowPoints(cx, 202, cx, 226, 7));
      heatArrow.setAttribute('fill', '#38bdf8');
      heatLabel.textContent = 'Q keluar';
    } else {
      heatArrow.setAttribute('points', '');
      heatLabel.textContent = kind === 'adiabatic' ? 'Q = 0' : '';
    }
    heatLabel.setAttribute('x', String(cx + 14));
    tempText.textContent = `T = ${formatFixed(st.T, 1)} K`;
    pressText.textContent = `P = ${formatFixed(st.P / 1000, 1)} kPa`;
    volText.textContent = `V = ${formatFixed(st.V * 1000, 1)} L`;
    nowPath.setAttribute('points', pathPoints(Math.max(s, 1e-6)));
    dot.setAttribute('cx', xOf(st.V).toFixed(1));
    dot.setAttribute('cy', yOf(st.P).toFixed(1));
    if (kind === 'isochoric' || s <= 0) {
      area.setAttribute('points', '');
    } else {
      const pts = [`${xOf(calc.start.V).toFixed(1)},${GRAPH.bottom}`];
      const count = Math.max(1, Math.round(SAMPLES * s));
      for (let i = 0; i <= count; i += 1) {
        const q = calc.stateAt((i / count) * s);
        pts.push(`${xOf(q.V).toFixed(1)},${yOf(q.P).toFixed(1)}`);
      }
      pts.push(`${xOf(st.V).toFixed(1)},${GRAPH.bottom}`);
      area.setAttribute('points', pts.join(' '));
    }
    const names = { work: 'W (usaha oleh gas)', deltaU: 'ΔU (energi dalam)', heat: 'Q (kalor masuk)' };
    for (const bar of barDefs) {
      const value = st[bar.key];
      const x = BARS.zero + Math.min(0, value * barScale);
      bar.rect.setAttribute('x', x.toFixed(1));
      bar.rect.setAttribute('width', Math.abs(value * barScale).toFixed(1));
      const text = formatFixed(value / 1000, 2);
      bar.label.textContent = `${names[bar.key]} = ${text.startsWith('-') ? `−${text.slice(1)}` : text} kJ`;
    }
  }

  function readout(): Readout {
    done = t >= DURATION;
    const f = (v: number, d = 2): string => formatFixed(v, d);
    const kJ = (v: number): string => f(v / 1000, 2);
    const a = calc.start;
    const b = calc.end;
    const n = values.moles;
    let formulaHtml: string;
    switch (kind) {
      case 'isothermal':
        formulaHtml = `T tetap → ΔU = 0,   Q = W = n R T ln(V<sub>2</sub>/V<sub>1</sub>)<br>W = ${f(n, 1)}·8,314·${f(a.T, 0)}·ln(${f(values.ratio, 1)}) = <b>${kJ(b.work)}</b> kJ`;
        break;
      case 'isobaric':
        formulaHtml = `P tetap → W = P (V<sub>2</sub> − V<sub>1</sub>),   Q = n C<sub>p</sub> ΔT,   ΔU = n C<sub>v</sub> ΔT<br>W = <b>${kJ(b.work)}</b> kJ,   Q = ${f(n, 1)}·${f(calc.Cp, 2)}·${f(b.T - a.T, 1)} = <b>${kJ(b.heat)}</b> kJ`;
        break;
      case 'isochoric':
        formulaHtml = `V tetap → W = 0,   Q = ΔU = n C<sub>v</sub> ΔT<br>Q = ${f(n, 1)}·${f(calc.Cv, 2)}·${f(b.T - a.T, 1)} = <b>${kJ(b.heat)}</b> kJ`;
        break;
      default:
        formulaHtml = `Q = 0 → W = −ΔU = (P<sub>1</sub>V<sub>1</sub> − P<sub>2</sub>V<sub>2</sub>) / (γ − 1),   P V<sup>γ</sup> = tetap,   T V<sup>γ−1</sup> = tetap<br>γ = ${f(calc.gamma, 3)},   T<sub>2</sub> = ${f(b.T, 1)} K,   W = <b>${kJ(b.work)}</b> kJ`;
    }
    const signed = (v: number): string => (v < 0 && kJ(v).startsWith('-') ? `(${kJ(v)})` : kJ(v));
    formulaHtml += `<br>ΔU = Q − W: ${kJ(b.deltaU)} = ${signed(b.heat)} − ${signed(b.work)} kJ`;
    let note = 'Hukum pertama termodinamika: kalor yang masuk menjadi energi dalam dan usaha yang dilakukan gas (ΔU = Q − W). W bernilai positif bila gas memuai (gas melakukan usaha) dan negatif bila gas dimampatkan (usaha dilakukan pada gas).';
    if (kind === 'isothermal') note += ' Pada proses isotermal suhu tetap sehingga energi dalam tidak berubah, dan semua kalor yang masuk menjadi usaha.';
    if (kind === 'isobaric') note += ' Pada tekanan tetap kalor yang masuk sebagian menaikkan energi dalam dan sebagian menjadi usaha, jadi C_p lebih besar daripada C_v.';
    if (kind === 'isochoric') note += ' Pada volume tetap gas tidak melakukan usaha, jadi seluruh kalor menjadi perubahan energi dalam.';
    if (kind === 'adiabatic') note += ' Pada proses adiabatik tidak ada kalor yang masuk atau keluar, tetapi suhu tetap berubah: gas yang memuai mendingin karena usahanya diambil dari energi dalamnya. Garis putus abu-abu adalah isoterm; adiabat lebih curam daripada isoterm.';
    if (kind !== 'adiabatic' && kind !== 'isothermal') note += ' Garis putus abu-abu adalah isoterm melalui keadaan awal, sebagai pembanding.';
    if (values.ratio === 1) note += ' Dengan rasio 1,0 tidak ada perubahan, jadi semua besaran perubahan bernilai nol.';
    if (t === 0) note = `Tekan Mulai untuk menjalankan proses. ${note}`;
    return {
      formulaHtml,
      items: [
        { label: 'Proses', value: PROCESS_NAMES[kind], unit: '' },
        { label: 'Jenis gas', value: GAS_NAMES[values.gas as GasKind], unit: '' },
        { label: 'Jumlah gas (n)', value: f(n, 1), unit: 'mol' },
        { label: 'Kalor jenis molar C_v / C_p', value: `${f(calc.Cv, 2)} / ${f(calc.Cp, 2)}`, unit: 'J/(mol·K)' },
        { label: 'Perbandingan γ = C_p / C_v', value: f(calc.gamma, 3), unit: '' },
        { label: values.process === 'isochoric' ? 'Rasio r = P₂ / P₁' : 'Rasio r = V₂ / V₁', value: f(values.ratio, 1), unit: '' },
        { label: 'Keadaan awal: tekanan / volume / suhu', value: `${f(a.P / 1000, 1)} / ${f(a.V * 1000, 1)} / ${f(a.T, 1)}`, unit: 'kPa / L / K' },
        { label: 'Keadaan akhir: tekanan / volume / suhu', value: `${f(b.P / 1000, 1)} / ${f(b.V * 1000, 1)} / ${f(b.T, 1)}`, unit: 'kPa / L / K' },
        { label: 'Usaha oleh gas (W)', value: kJ(b.work), unit: 'kJ' },
        { label: 'Perubahan energi dalam (ΔU = n C_v ΔT)', value: kJ(b.deltaU), unit: 'kJ' },
        { label: 'Kalor yang masuk (Q = ΔU + W)', value: kJ(b.heat), unit: 'kJ' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: GasValues) {
      values = next;
      calc = computeGas(values);
      t = 0;
      phase = 0;
      done = false;
      drawStatic();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t = Math.min(DURATION, t + dt);
        draw(dt);
      }
      return readout();
    },
    reset() {
      t = 0;
      phase = 0;
      done = false;
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
