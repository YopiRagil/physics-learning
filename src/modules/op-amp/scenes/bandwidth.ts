// Lanjut level: the bandwidth limit of a non-inverting amplifier (Rg = 1 kOhm fixed, A = 1 + Rf / Rg) with a gain-bandwidth
// product of 1 MHz (illustrative). Single-pole response: fc = GBW / A, |A(f)| = A / sqrt(1 + (f / fc)^2), phase lag
// atan(f / fc). Formulas come from core/physics/op-amp.ts. The stage shows a Bode-style plot of the gain in dB against log
// frequency (the -3 dB point and the chosen frequency marked), then the amplifier as solid parts on a board beside a 0.1 V input
// sine and the smaller, lagging output.
import { GAIN_BANDWIDTH, SUPPLY_VOLTAGE, bandwidth, decibels, gainAtFrequency, nonInvertingGain, output, phaseLagDeg } from '../../../core/physics/op-amp';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard, type Spot } from './board';
import { COLORS, type Box, type Pt, clamp, dot, drawFrame, eng, engText, fixed, linear, mountSvg, pointsAttr, rich, sig3, yTicks } from './view';

export interface BandwidthValues {
  feedback: number; // kOhm
  frequency: number; // kHz
}

const GROUND_RESISTOR = 1e3; // ohm, fixed
const INPUT_AMPLITUDE = 0.1; // V, fixed
const BODE: Box = { x: 52, y: 12, width: 333, height: 92 };
const MIDDLE: Spot = [82, 208]; // the board turns about this point
const LOG_F0 = 2; // 100 Hz
const LOG_F1 = 7; // 10 MHz
const DB_MIN = -20;
const DB_MAX = 60;
const IN: Box = { x: 212, y: 162, width: 173, height: 32 };
const OUT: Box = { x: 212, y: 214, width: 173, height: 48 };
const SAMPLES = 240;
const F_LABELS = ['100 Hz', '1 kHz', '10 kHz', '100 kHz', '1 MHz', '10 MHz'];

export function createScene(host: HTMLElement): Scene<BandwidthValues> {
  const { root, svg } = mountSvg(host, 'Batas lebar pita op-amp: grafik penguatan dalam desibel terhadap frekuensi dengan titik −3 dB, serta gelombang masukan dan keluaran yang mengecil dan tertinggal fasenya');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown: BandwidthValues;
  const picture = createPicture3d(svg, { cx: MIDDLE[0], cy: MIDDLE[1], scale: 1, yaw: 0.15, pitch: 0.2 }, (view) => drawCircuit(view), 'oa-halo', { yaw: 0.3, pitch: [0.05, 0.4] });

  function drawCircuit(view: View3d): void {
    const board = createBoard(view, MIDDLE);
    board.slab(8, 138, 160, 272);
    const pins = board.opAmp(74, 184, 236, 118, SUPPLY_VOLTAGE, 92);
    const [nx, ny] = [46, pins.top[1]];
    board.wire([[nx, 162], [nx, 256]]);
    board.wire([[nx, ny], pins.top]);
    board.resistor([nx, 208], [nx, 246]);
    board.ground(nx, 256);
    board.wire([[nx, 162], [134, 162], [134, pins.out[1]]]);
    board.resistor([60, 162], [116, 162]);
    board.junction(nx, ny);
    board.wire([pins.out, [146, pins.out[1]]]);
    board.junction(134, pins.out[1]);
    board.terminal(148, pins.out[1]);
    board.wire([pins.bottom, [66, pins.bottom[1]], [66, 244]]);
    board.terminal(66, 246);
    board.label(88, 150, 'oa-text', `R_{f} = ${shown.feedback} kΩ`);
    board.label(37, 230, 'oa-text', 'R_{g}', 'end');
    board.label(74, 256, 'oa-text', 'v_{in}', 'start', COLORS.input);
    board.label(145, 230, 'oa-text', 'v_{out}', 'middle', COLORS.output);
  }

  function wave(box: Box, range: number, value: (phase: number) => number, cls: string, color: string): void {
    const px = linear(0, 1, box.x, box.x + box.width);
    const py = linear(-range, range, box.y + box.height, box.y);
    const points: Pt[] = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const u = i / SAMPLES;
      points.push([px(u), py(value(4 * Math.PI * u))]);
    }
    layer.append(svgEl('polyline', { class: cls, stroke: color, points: pointsAttr(points) }));
  }

  return {
    update(values: BandwidthValues) {
      const gain = nonInvertingGain(values.feedback * 1000, GROUND_RESISTOR);
      const f = values.frequency * 1e3;
      const fc = bandwidth(gain);
      const gf = gainAtFrequency(gain, f);
      const lag = phaseLagDeg(gain, f);
      const lagRad = (lag * Math.PI) / 180;
      const amplitude = output(gf, INPUT_AMPLITUDE).actual;
      const lowAmplitude = output(gain, INPUT_AMPLITUDE).actual;
      shown = values;
      picture.redraw();
      layer.replaceChildren();

      // Bode-style plot
      const px = (freq: number) => linear(LOG_F0, LOG_F1, BODE.x, BODE.x + BODE.width)(Math.log10(freq));
      const py = (db: number) => linear(DB_MIN, DB_MAX, BODE.y + BODE.height, BODE.y)(clamp(db, DB_MIN, DB_MAX));
      drawFrame(layer, BODE);
      yTicks(layer, BODE, [60, 40, 20, 0, -20].map((db) => ({ y: py(db), label: `${db < 0 ? '−' : ''}${Math.abs(db)} dB`, zero: db === 0 })));
      F_LABELS.forEach((label, i) => {
        const x = BODE.x + (BODE.width * i) / (LOG_F1 - LOG_F0);
        layer.append(svgEl('line', { class: 'oa-tick', x1: x.toFixed(1), x2: x.toFixed(1), y1: BODE.y, y2: BODE.y + BODE.height }));
        rich(layer, 'oa-muted', i === F_LABELS.length - 1 ? x + 2 : x, BODE.y + BODE.height + 12, label, i === F_LABELS.length - 1 ? 'end' : 'middle');
      });
      // the op-amp's own limit GBW / f (dashed), drawn from 60 dB down to the right edge
      const fTop = GAIN_BANDWIDTH / 10 ** (DB_MAX / 20);
      layer.append(svgEl('line', { class: 'oa-dash', stroke: COLORS.ghost, x1: px(fTop).toFixed(1), y1: py(DB_MAX).toFixed(1), x2: px(10 ** LOG_F1).toFixed(1), y2: py(20 * Math.log10(GAIN_BANDWIDTH / 10 ** LOG_F1)).toFixed(1) }));
      // label just above the dashed line (which falls to the right) near x = 330 (about 2 MHz)
      const fLabel = 10 ** (LOG_F0 + ((330 - BODE.x) / BODE.width) * (LOG_F1 - LOG_F0));
      rich(layer, 'oa-small', 330, py(20 * Math.log10(GAIN_BANDWIDTH / fLabel)) - 6, 'GBW / f', 'start', COLORS.ghost);
      // closed-loop gain curve
      const curve: Pt[] = [];
      for (let i = 0; i <= SAMPLES; i += 1) {
        const freq = 10 ** (LOG_F0 + ((LOG_F1 - LOG_F0) * i) / SAMPLES);
        curve.push([px(freq), py(decibels(gainAtFrequency(gain, freq)))]);
      }
      layer.append(svgEl('polyline', { class: 'oa-curve', stroke: COLORS.gain, points: pointsAttr(curve) }));
      // -3 dB point
      const xc = px(fc);
      layer.append(svgEl('line', { class: 'oa-guide', x1: xc.toFixed(1), x2: xc.toFixed(1), y1: BODE.y, y2: BODE.y + BODE.height }));
      dot(layer, xc, py(decibels(gainAtFrequency(gain, fc))), COLORS.gain, 4);
      const fcText = `f_{c} = ${engText(fc, 'Hz')} (−3 dB)`;
      if (xc < 270) rich(layer, 'oa-text', xc + 4, BODE.y + 11, fcText, 'start', COLORS.gain);
      else rich(layer, 'oa-text', xc - 4, BODE.y + 11, fcText, 'end', COLORS.gain);
      // chosen frequency
      const xf = px(f);
      // A label: under the flat part, or above it when it is low (so it stays clear of the 0 dB line); at the left edge,
      // or just right of the chosen-frequency line when that line would cross it
      const aText = `A = ${sig3(gain)} (${fixed(decibels(gain), 1)} dB)`;
      const aX = xf < BODE.x + 100 ? xf + 8 : BODE.x + 4;
      // pushed further down when it would run into the -3 dB dot (rough width of 5.3 px per character)
      const hitsCorner = aX + aText.length * 5.3 > xc - 6 && aX < xc + 6;
      const aY = py(decibels(gain)) + (decibels(gain) < 20 ? -5 : hitsCorner ? 24 : 12);
      rich(layer, 'oa-small', aX, aY, aText, 'start', COLORS.gain);
      layer.append(svgEl('line', { stroke: COLORS.output, 'stroke-width': 1.5, x1: xf.toFixed(1), x2: xf.toFixed(1), y1: BODE.y, y2: BODE.y + BODE.height }));
      dot(layer, xf, py(decibels(gf)), COLORS.output, 5);
      rich(layer, 'oa-text', clamp(xf, 100, 295), BODE.y + BODE.height + 26, `f = ${engText(f, 'Hz')}: |A| = ${sig3(gf)} (${fixed(decibels(gf), 1)} dB)`, 'middle', COLORS.output);

      // input sine
      const inRange = INPUT_AMPLITUDE * 1.25;
      rich(layer, 'oa-text', IN.x, IN.y - 5, `v_{in}: amplitudo ${engText(INPUT_AMPLITUDE, 'V')}`, 'start', COLORS.input);
      drawFrame(layer, IN);
      const inY = linear(-inRange, inRange, IN.y + IN.height, IN.y);
      yTicks(layer, IN, [
        { y: inY(INPUT_AMPLITUDE), label: engText(INPUT_AMPLITUDE, 'V') },
        { y: inY(0), label: '0', zero: true },
        { y: inY(-INPUT_AMPLITUDE), label: engText(-INPUT_AMPLITUDE, 'V') },
      ]);
      wave(IN, inRange, (p) => INPUT_AMPLITUDE * Math.sin(p), 'oa-curve', COLORS.input);

      // output sine: low-frequency output A v_in (dashed) and the actual smaller, lagging output
      const outRange = lowAmplitude * 1.2;
      rich(layer, 'oa-text', OUT.x + OUT.width, OUT.y - 5, `v_{out}: amplitudo ${engText(amplitude, 'V')}, tertinggal ${fixed(lag, 1)}°`, 'end', COLORS.output);
      drawFrame(layer, OUT);
      const outY = linear(-outRange, outRange, OUT.y + OUT.height, OUT.y);
      yTicks(layer, OUT, [
        { y: outY(lowAmplitude), label: engText(lowAmplitude, 'V') },
        { y: outY(0), label: '0', zero: true },
        { y: outY(-lowAmplitude), label: engText(-lowAmplitude, 'V') },
      ]);
      wave(OUT, outRange, (p) => lowAmplitude * Math.sin(p), 'oa-dash', COLORS.ghost);
      wave(OUT, outRange, (p) => amplitude * Math.sin(p - lagRad), 'oa-curve', COLORS.output);
      // peak markers: first input peak (phase 90 degrees) and the output peak that follows it
      const tx = linear(0, 4 * Math.PI, IN.x, IN.x + IN.width);
      const xIn = tx(Math.PI / 2);
      const xOut = tx(Math.PI / 2 + lagRad);
      layer.append(svgEl('line', { class: 'oa-guide', style: `stroke:${COLORS.input}`, x1: xIn.toFixed(1), x2: xIn.toFixed(1), y1: IN.y, y2: OUT.y + OUT.height }));
      if (lag >= 1) layer.append(svgEl('line', { class: 'oa-guide', style: `stroke:${COLORS.output}`, x1: xOut.toFixed(1), x2: xOut.toFixed(1), y1: OUT.y, y2: OUT.y + OUT.height }));
      rich(layer, 'oa-muted', OUT.x + OUT.width, OUT.y + OUT.height + 13, 'waktu (dua periode) →', 'end');
      rich(layer, 'oa-small', 200, 290, 'Respons satu kutub (disederhanakan). GBW 1 MHz dan R_{g} = 1 kΩ: nilai ilustratif.', 'middle');

      const ratio = f / fc;
      readout = {
        formulaHtml:
          `A = 1 + R<sub>f</sub> / R<sub>g</sub> = 1 + ${values.feedback} kΩ / 1 kΩ = <b>${sig3(gain)}</b> (${fixed(decibels(gain), 1)} dB), ` +
          `f<sub>c</sub> = GBW / A = 1 MHz / ${sig3(gain)} = <b>${engText(fc, 'Hz')}</b><br>` +
          `|A(f)| = A / √(1 + (f / f<sub>c</sub>)²) = ${sig3(gain)} / √(1 + ${sig3(ratio)}²) = <b>${sig3(gf)}</b> (${fixed(decibels(gf), 1)} dB), ` +
          `fase tertinggal arctan(f / f<sub>c</sub>) = <b>${fixed(lag, 1)}°</b><br>` +
          `amplitudo keluaran = |A(f)| × ${engText(INPUT_AMPLITUDE, 'V')} = <b>${engText(amplitude, 'V')}</b>`,
        items: [
          { label: 'Penguatan frekuensi rendah (A = 1 + R_f / R_g)', value: sig3(gain) },
          { label: 'A dalam desibel (20 log A)', value: fixed(decibels(gain), 1), unit: 'dB' },
          { label: 'Frekuensi −3 dB (f_c = GBW / A)', ...eng(fc, 'Hz') },
          { label: 'Frekuensi sinyal (f)', ...eng(f, 'Hz') },
          { label: 'Perbandingan f / f_c', value: sig3(ratio) },
          { label: 'Penguatan pada f (|A(f)|)', value: sig3(gf) },
          { label: '|A(f)| dalam desibel', value: fixed(decibels(gf), 1), unit: 'dB' },
          { label: 'Fase tertinggal (arctan f / f_c)', value: fixed(lag, 1), unit: '°' },
          { label: 'Amplitudo keluaran (masukan 100 mV)', ...eng(amplitude, 'V') },
        ],
        note:
          'Respons satu kutub adalah penyederhanaan: penguatan dianggap turun mulus dengan satu frekuensi sudut f_c. Hasil kali penguatan dan lebar pita (GBW) 1 MHz adalah nilai bulat ilustratif untuk op-amp serbaguna, bukan satu komponen tertentu. ' +
          'Fase tertinggal diukur terhadap keluaran pada frekuensi rendah. Laju perubahan keluaran (slew rate) tidak dimodelkan. Amplitudo keluaran di sini selalu kurang dari 10,1 V (A × 0,1 V untuk R_f = 100 kΩ), masih di bawah batas keluaran 10,5 V, jadi tidak terpotong.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      if (shown) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
