// Lanjut level: a half-wave rectifier fed by a 50 Hz sine source, with an optional filter capacitor across the load resistor.
// The diode is modelled as a constant 0.7 V drop. halfWaveRectifier() in core/physics/diode.ts simulates the circuit until it
// settles and returns one period of samples; this scene draws two copies of that period (decimated for drawing) and shows the
// numbers it returns. Played, a cursor runs through the two periods in slow motion while charges move in the circuit: through the diode
// only while it conducts, and out of the capacitor while it does not. The small-ripple estimate I / (f C) is shown only while it is below 20 percent of V max.
import { formatFixed, formatNumber } from '../../../core/format';
import { halfWaveRectifier } from '../../../core/physics/diode';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { createBoard, type Spot } from './board';
import { COLORS, type Box, type Pt, addText, drawFrame, eng, linear, mountSvg, pointsAttr, xTicks, yTicks } from './view';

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
const CIRCUIT = { top: 26, bottom: 78, source: 30, capacitor: 150, load: 200 };
const MIDDLE: Spot = [132, 46]; // the board turns about this point
const DECIMATE = 10;
const PLOT: Box = { x: 52, y: 108, width: 330, height: 136 };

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

  type Sample = { time: number; source: number; output: number };
  let sample: Sample | null = null; // the running moment
  const picture = createPicture3d(svg, { cx: MIDDLE[0], cy: MIDDLE[1], scale: 1, yaw: 0.12, pitch: 0.25 }, (view) => drawCircuit(view), 'dd-halo', { yaw: 0.22, pitch: [0.05, 0.35] });

  /** Current through the diode at this moment? */
  const conducts = (s: Sample) => s.source - DROP > 0 && s.source - DROP >= s.output - 1e-9;

  function drawCircuit(view: View3d): void {
    const { top, bottom, source: srcX, capacitor: capX, load: loadX } = CIRCUIT;
    const mid = (top + bottom) / 2;
    const microfarad = Number(values.capacitance);
    const board = createBoard(view, MIDDLE);
    board.slab(8, 2, 256, 89);
    board.wire([[srcX, mid], [srcX, top], [loadX, top], [loadX, top + 6]]);
    board.wire([[loadX, bottom - 6], [loadX, bottom], [srcX, bottom], [srcX, mid]]);
    board.diode(100, top);
    board.resistor([loadX, top + 2], [loadX, bottom - 2]);
    board.acSource(srcX, mid);
    if (microfarad > 0) {
      board.wire([[capX, top], [capX, mid - 4]]);
      board.wire([[capX, mid + 4], [capX, bottom]]);
      board.capacitor(capX, mid);
      board.label(capX - 14, mid + 4, 'dd-text', `${formatNumber(microfarad, 0)} μF`, 'end');
    } else {
      board.label(capX - 6, mid + 4, 'dd-text', 'tanpa C', 'end');
    }
    board.label(loadX + 10, mid + 4, 'dd-text', `${formatNumber(values.load, 0)} Ω`, 'start');
    board.label(100, top - 13, 'dd-text', 'dioda (0,7 V)');
    if (!sample || time === null) return;
    const moved = time * 26;
    const charges = (path: Spot[], color: string) => drawCharges(view, path.map(([x, y]) => board.at(x, y)), moved, color);
    if (conducts(sample)) {
      charges([[srcX, bottom], [srcX, top], [loadX, top], [loadX, bottom], [srcX, bottom]], COLORS.average);
      if (microfarad > 0) charges([[capX, top], [capX, bottom]], COLORS.average);
    } else if (microfarad > 0 && sample.output > 0.02) {
      charges([[capX, bottom], [capX, top], [loadX, top], [loadX, bottom], [capX, bottom]], COLORS.output);
    }
  }

  /** Charges along a path; `moved` is the way they have gone so far, px. */
  function drawCharges(view: View3d, path: Vec3[], moved: number, color: string): void {
    let left = moved % CHARGE_GAP;
    for (let i = 1; i < path.length; i += 1) {
      const [from, to] = [path[i - 1], path[i]];
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      for (; left < length; left += CHARGE_GAP) {
        view.ball([from[0] + ((to[0] - from[0]) * left) / length, from[1] + ((to[1] - from[1]) * left) / length, from[2]], 2.8, color, { bias: 150 });
      }
      left -= length;
    }
  }

  /** The running moment: cursor and points on the plot and what the diode is doing. */
  function drawMoment(seconds: number, peak: number, microfarad: number, samples: Sample[]): void {
    const phase = (seconds / PERIOD_TIME) % PERIODS_SHOWN; // periods
    sample = samples[Math.min(samples.length - 1, Math.floor((phase % 1) * samples.length))];
    const x = PLOT.x + (phase / PERIODS_SHOWN) * PLOT.width;
    const py = linear(-peak * 1.08, peak * 1.08, PLOT.y + PLOT.height, PLOT.y);
    layer.append(
      svgEl('line', { x1: x.toFixed(1), x2: x.toFixed(1), y1: PLOT.y, y2: PLOT.y + PLOT.height, stroke: '#ffffff', 'stroke-width': 1.2 }),
      svgEl('circle', { class: 'dd-dot', cx: x.toFixed(1), cy: py(sample.source).toFixed(1), r: 4, fill: COLORS.source }),
      svgEl('circle', { class: 'dd-dot', cx: x.toFixed(1), cy: py(sample.output).toFixed(1), r: 4, fill: COLORS.output }),
    );
    addText(layer, 'dd-strong', 18, 100, conducts(sample) ? 'dioda menghantar' : microfarad > 0 ? 'dioda menutup, kapasitor mengisi beban' : 'dioda menutup, tidak ada arus');
  }

  function drawPlot(peak: number, samples: Sample[], average: number): void {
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
    drawPlot(peak, result.samples, result.average);
    if (time !== null) drawMoment(time, peak, microfarad, result.samples);
    else addText(layer, 'dd-text', 18, 100, `sumber: puncak ${formatNumber(peak, 0)} V, 50 Hz`);
    picture.redraw();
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
      picture.resetView();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
