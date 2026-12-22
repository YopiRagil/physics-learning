// Lanjut level: a half-wave rectifier fed by a 50 Hz sine source, with an optional filter capacitor across the load resistor.
// The diode is modelled as a constant 0.7 V drop. halfWaveRectifier() in core/physics/diode.ts simulates the circuit until it
// settles and returns one period of samples; this scene draws two copies of that period (decimated for drawing) and shows the
// numbers it returns. Played, a cursor runs through the two periods in slow motion while charges move in the circuit: through the diode
// only while it conducts, and out of the capacitor while it does not. The small-ripple estimate I / (f C) is shown only while it is below 20 percent of V max.
import { formatFixed, formatNumber } from '../../../core/format';
import { halfWaveRectifier } from '../../../core/physics/diode';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, type Box, type Pt, addText, drawAcSource, drawCapacitorV, drawDiode, drawFrame, drawResistorV, drawWire, eng, linear, mountSvg, pointsAttr, xTicks, yTicks } from './view';

export interface RectifierValues {
  peak: number; // V
  capacitance: string; // microfarad, from a choice slider
  load: number; // ohm
}

const DROP = 0.7; // V, constant forward drop of the diode model
const FREQUENCY = 50; // Hz
/** The estimate I / (f C) is shown only while it is below this fraction of V max. */
const ESTIMATE_LIMIT = 0.2;
const PERIODS_SHOWN = 2;
const PERIOD_TIME = 5; // s on screen for one period of 20 ms
const CHARGE_GAP = 14; // px between charges
const CIRCUIT = { top: 24, bottom: 80, source: 30, capacitor: 150, load: 200 };
const DECIMATE = 10;
const PLOT: Box = { x: 52, y: 104, width: 330, height: 140 };

/** Volts with about three significant digits and fixed decimals, e.g. 9,30 / 0,714 / 15,1. */
function volts(value: number): string {
  const a = Math.abs(value);
  if (a < 1e-9) return '0';
  const digits = a >= 10 ? 1 : a >= 1 ? 2 : 3;
  return formatFixed(value, digits).replace('-', '−');
}

export function createScene(host: HTMLElement): Scene<RectifierValues> {
  const { root, svg } = mountSvg(host, 'Penyearah setengah gelombang dengan kapasitor penyaring: rangkaian serta bentuk gelombang tegangan sumber dan tegangan keluaran');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let values: RectifierValues;
  let time: number | null = null; // s since Mulai; null shows the finished picture

  function drawCircuit(peak: number, microfarad: number, load: number): void {
    const { top, bottom, source: srcX, capacitor: capX, load: loadX } = CIRCUIT;
    const mid = (top + bottom) / 2;
    drawWire(layer, [[srcX, mid - 12], [srcX, top], [62, top]]);
    drawDiode(layer, 62, capX, top, 100);
    drawWire(layer, [[capX, top], [loadX, top], [loadX, top + 10]]);
    drawResistorV(layer, loadX, top + 10, bottom - 10);
    drawWire(layer, [[loadX, bottom - 10], [loadX, bottom], [srcX, bottom], [srcX, mid + 12]]);
    drawAcSource(layer, srcX, mid);
    if (microfarad > 0) {
      drawWire(layer, [[capX, top], [capX, mid - 4]]);
      drawWire(layer, [[capX, mid + 4], [capX, bottom]]);
      drawCapacitorV(layer, capX, mid);
      addText(layer, 'dd-text', capX - 14, mid + 4, `${formatNumber(microfarad, 0)} μF`, 'end');
    } else {
      addText(layer, 'dd-muted', capX - 6, mid + 4, 'tanpa C', 'end');
    }
    addText(layer, 'dd-text', loadX + 10, mid + 4, `${formatNumber(load, 0)} Ω`);
    if (time === null) addText(layer, 'dd-text', srcX - 12, bottom + 12, `sumber: puncak ${formatNumber(peak, 0)} V, 50 Hz`); // under the loop, clear of the capacitor wire
    addText(layer, 'dd-muted', 100, top - 11, 'dioda (0,7 V)', 'middle');
  }

  /** Charges along a path; `moved` is the way they have gone so far, px. */
  function drawCharges(path: Pt[], moved: number, color: string): void {
    let left = moved % CHARGE_GAP;
    for (let i = 1; i < path.length; i += 1) {
      const [[x0, y0], [x1, y1]] = [path[i - 1], path[i]];
      const length = Math.hypot(x1 - x0, y1 - y0);
      for (; left < length; left += CHARGE_GAP) {
        layer.append(svgEl('circle', { cx: (x0 + ((x1 - x0) * left) / length).toFixed(1), cy: (y0 + ((y1 - y0) * left) / length).toFixed(1), r: 2.6, fill: color, stroke: '#0f172a', 'stroke-width': 0.8 }));
      }
      left -= length;
    }
  }

  /** The running moment: cursor and points on the plot, charges in the circuit and what the diode is doing. */
  function drawMoment(seconds: number, peak: number, microfarad: number, samples: { time: number; source: number; output: number }[]): void {
    const { top, bottom, source, capacitor, load } = CIRCUIT;
    const phase = (seconds / PERIOD_TIME) % PERIODS_SHOWN; // periods
    const sample = samples[Math.min(samples.length - 1, Math.floor((phase % 1) * samples.length))];
    const x = PLOT.x + (phase / PERIODS_SHOWN) * PLOT.width;
    const py = linear(-peak * 1.08, peak * 1.08, PLOT.y + PLOT.height, PLOT.y);
    const conducts = sample.source - DROP > 0 && sample.source - DROP >= sample.output - 1e-9;
    layer.append(
      svgEl('line', { x1: x.toFixed(1), x2: x.toFixed(1), y1: PLOT.y, y2: PLOT.y + PLOT.height, stroke: '#ffffff', 'stroke-width': 1.2 }),
      svgEl('circle', { class: 'dd-dot', cx: x.toFixed(1), cy: py(sample.source).toFixed(1), r: 4, fill: COLORS.source }),
      svgEl('circle', { class: 'dd-dot', cx: x.toFixed(1), cy: py(sample.output).toFixed(1), r: 4, fill: COLORS.output }),
    );
    const moved = seconds * 26;
    const back: Pt[] = [[load, top], [load, bottom], [source, bottom]];
    if (conducts) {
      drawCharges([[source, bottom], [source, top], [load, top], [load, bottom], [source, bottom]], moved, COLORS.average);
      if (microfarad > 0) drawCharges([[capacitor, top], [capacitor, bottom]], moved, COLORS.average);
    } else if (microfarad > 0 && sample.output > 0.02) {
      drawCharges([[capacitor, bottom], [capacitor, top], ...back.slice(0, 2), [capacitor, bottom]], moved, COLORS.output);
    }
    addText(layer, 'dd-strong', 70, 97, conducts ? 'dioda menghantar' : microfarad > 0 ? 'dioda menutup, kapasitor mengisi beban' : 'dioda menutup, tidak ada arus');
  }

  function drawPlot(peak: number, samples: { time: number; source: number; output: number }[], average: number): void {
    const period = 1 / FREQUENCY;
    const span = PERIODS_SHOWN * period;
    const px = linear(0, span, PLOT.x, PLOT.x + PLOT.width);
    const top = peak * 1.08;
    const py = linear(-top, top, PLOT.y + PLOT.height, PLOT.y);
    drawFrame(layer, PLOT);
    yTicks(layer, PLOT, [
      { y: py(-peak), label: `−${formatNumber(peak, 0)} V` },
      { y: py(0), label: '0', zero: true },
      { y: py(peak), label: `${formatNumber(peak, 0)} V` },
    ]);
    xTicks(layer, PLOT, [0, 10, 20, 30, 40].map((ms) => ({ x: px(ms / 1000), label: ms === 40 ? '40 ms' : String(ms) })));
    addText(layer, 'dd-muted', PLOT.x + PLOT.width / 2, PLOT.y + PLOT.height + 25, 'waktu (dua periode dalam keadaan tunak)', 'middle');

    const source: Pt[] = [];
    const output: Pt[] = [];
    for (let k = 0; k < PERIODS_SHOWN; k += 1) {
      for (let i = 0; i < samples.length; i += DECIMATE) {
        const s = samples[i];
        source.push([px(k * period + s.time), py(s.source)]);
        output.push([px(k * period + s.time), py(s.output)]);
      }
    }
    // close the window with the first sample one full period later (steady state repeats every period)
    source.push([px(span), py(samples[0].source)]);
    output.push([px(span), py(samples[0].output)]);
    layer.append(
      svgEl('polyline', { class: 'dd-curve', stroke: COLORS.source, 'stroke-width': 1.6, opacity: 0.8, points: pointsAttr(source) }),
      svgEl('line', { class: 'dd-dash', stroke: COLORS.average, x1: PLOT.x, x2: PLOT.x + PLOT.width, y1: py(average), y2: py(average) }),
      svgEl('polyline', { class: 'dd-curve', stroke: COLORS.output, points: pointsAttr(output) }),
    );
    // legend under the plot
    const ly = 286;
    const items: [string, string, boolean][] = [
      [COLORS.source, 'sumber', false],
      [COLORS.output, 'keluaran (beban)', false],
      [COLORS.average, 'rata-rata keluaran', true],
    ];
    let lx = 40;
    for (const [color, text, dashed] of items) {
      layer.append(svgEl('line', { class: dashed ? 'dd-dash' : 'dd-curve', stroke: color, x1: lx, x2: lx + 16, y1: ly - 4, y2: ly - 4 }));
      addText(layer, 'dd-text', lx + 21, ly, text);
      lx += text.length * 6 + 44;
    }
  }

  // the simulation takes some milliseconds: run it again only when a slider changed
  let solved: { key: string; result: ReturnType<typeof halfWaveRectifier> } | null = null;
  function solve(peak: number, load: number, microfarad: number) {
    const key = `${peak}|${load}|${microfarad}`;
    if (solved?.key !== key) solved = { key, result: halfWaveRectifier(peak, DROP, FREQUENCY, load, microfarad * 1e-6) };
    return solved.result;
  }

  const render = (): Readout => {
    const peak = values.peak;
    const microfarad = Number(values.capacitance);
    const load = values.load;
    const result = solve(peak, load, microfarad);
    const estimateApplies = microfarad > 0 && result.rippleEstimate < ESTIMATE_LIMIT * result.outputMax;
    layer.replaceChildren();
    drawCircuit(peak, microfarad, load);
    drawPlot(peak, result.samples, result.average);
    if (time !== null) drawMoment(time, peak, microfarad, result.samples);
    // key numbers on the right of the circuit
    addText(layer, 'dd-strong', 264, 30, `V maks = ${volts(result.outputMax)} V`);
    addText(layer, 'dd-text', 264, 47, `V min = ${volts(result.outputMin)} V`);
    addText(layer, 'dd-text', 264, 64, `riak = ${volts(result.ripple)} V`);
    addText(layer, 'dd-text', 264, 81, `rata-rata = ${volts(result.average)} V`);

    const tau = load * microfarad * 1e-6;
    let estimateItem: { label: string; value: string; unit?: string };
    let estimateHtml: string;
    if (microfarad === 0) {
      estimateItem = { label: 'Perkiraan riak I / (f C)', value: 'tidak berlaku (tanpa kapasitor)' };
      estimateHtml = 'Tanpa kapasitor, keluaran turun ke 0 V setiap setengah periode negatif.';
    } else if (estimateApplies) {
      estimateItem = { label: 'Perkiraan riak I / (f C), I = V maks / R', value: volts(result.rippleEstimate), unit: 'V' };
      estimateHtml = `Perkiraan riak kecil: ΔV ≈ V<sub>maks</sub> / (R f C) = ${volts(result.outputMax)} V / (${formatNumber(load, 0)} Ω × 50 Hz × ${formatNumber(microfarad, 0)} μF) = <b>${volts(result.rippleEstimate)} V</b> (simulasi: ${volts(result.ripple)} V)`;
    } else {
      estimateItem = { label: 'Perkiraan riak I / (f C)', value: 'tidak berlaku (riak tidak kecil)' };
      estimateHtml = `Perkiraan ΔV ≈ V<sub>maks</sub> / (R f C) = ${volts(result.rippleEstimate)} V tidak berlaku: hasilnya tidak jauh lebih kecil dari V<sub>maks</sub> (batas di sini 20 persen).`;
    }
    readout = {
      formulaHtml:
        `V<sub>maks</sub> = V<sub>puncak</sub> − 0,7 V = ${formatNumber(peak, 0)} V − 0,7 V = <b>${volts(result.outputMax)} V</b>, riak = V<sub>maks</sub> − V<sub>min</sub> = <b>${volts(result.ripple)} V</b><br>` +
        estimateHtml,
      items: [
        { label: 'Tegangan keluaran tertinggi (V maks)', value: volts(result.outputMax), unit: 'V' },
        { label: 'Tegangan keluaran terendah (V min)', value: volts(result.outputMin), unit: 'V' },
        { label: 'Riak puncak ke puncak (V maks − V min)', value: volts(result.ripple), unit: 'V' },
        { label: 'Tegangan keluaran rata-rata', value: volts(result.average), unit: 'V' },
        { label: 'Arus beban rata-rata (V rata-rata / R)', ...eng(result.average / load, 'A') },
        estimateItem,
        { label: 'Konstanta waktu R C (periode sumber 20 ms)', ...(microfarad > 0 ? eng(tau, 's') : { value: '0', unit: 's' }) },
      ],
      note:
        'Model: dioda dengan penurunan tegangan tetap 0,7 V (sebuah pendekatan), sumber sinus 50 Hz, kapasitor dan resistor ideal, angka diambil dari keadaan tunak. ' +
        'Saat dioda menghantar, sumber mengisi kapasitor; saat dioda tertutup, kapasitor melepas muatan lewat beban sehingga tegangan turun secara eksponensial.',
    };
    return readout;
  };

  return {
    update(next: RectifierValues) {
      values = next;
      time = null;
      return render();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return render();
    },
    reset() {
      time = null;
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
