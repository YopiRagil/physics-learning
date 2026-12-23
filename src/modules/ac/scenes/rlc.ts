// Lanjut level: a series RLC circuit. A rotating phasor diagram (V_R along the current phasor, V_L 90 degrees ahead, V_C 90
// degrees behind, and the source voltage as their phasor sum), the resonance curve (peak current against frequency) with a
// marker at the present frequency and a dashed one at f0, and a small plot of v and i. A phasor is a drawing aid: its length
// is the peak value and its projection on the vertical axis is the instantaneous value; the angle stands for time, not for a
// direction in space. All numbers come from core/physics/ac.ts (steady state), never from integration.
import { currentAt, seriesRlc, voltageAt } from '../../../core/physics/ac';
import type { SeriesRlc } from '../../../core/physics/ac';
import { arc, around, createPicture3d } from '../../../core/picture3d';
import { subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { coil, drum, wire } from './solids';
import type { Box } from './view';
import { COLORS, PERIODS, addLegend, addText, advanceSweep, ampText, createCurve, createCursor, createPlot, createTimeAxis, mountSvg, ms, num, sample, signed, slowLine, slowNote } from './view';

export interface RlcValues {
  resistance: number;
  inductance: number; // mH
  capacitance: number; // uF
  frequency: number;
  vmax: number;
}

const CX = 96;
const CY = 100;
const RADIUS = 58; // px of the longest voltage phasor
const CURRENT_ARROW = 26; // px: the current phasor is in amperes, so its length is not on the voltage scale
const F_MAX = 300; // Hz, right end of the resonance plot (the top of the frequency slider)
const BOX_F: Box = { x: 252, y: 44, width: 138, height: 90 };
const BOX_W: Box = { x: 252, y: 194, width: 138, height: 56 };
const NEAR_RESONANCE_DEG = 0.5;

export function createScene(host: HTMLElement): Scene<RlcValues> {
  const { root, svg } = mountSvg(host, 'Diagram fasor berputar, kurva resonansi, dan grafik tegangan dan arus pada rangkaian RLC seri');
  const plotF = createPlot(svg, BOX_F, 3);
  const plotW = createPlot(svg, BOX_W, PERIODS);
  plotW.setRange(-1.15, 1.15);
  const axis = createTimeAxis(svg, plotW);
  const curveF = createCurve(svg, COLORS.power);
  const curveV = createCurve(svg, COLORS.voltage, true);
  const curveI = createCurve(svg, COLORS.current);
  const f0Line = svgEl('line', { class: 'ca-dash', stroke: 'var(--c-stage-text)', y1: BOX_F.y, y2: BOX_F.y + BOX_F.height });
  svg.append(f0Line);
  const cursorF = createCursor(svg, plotF, [COLORS.power]);
  const cursorW = createCursor(svg, plotW, [COLORS.voltage, COLORS.current]);

  addText(svg, 'ca-strong', 8, 14, 'Diagram fasor');
  const timeLabel = addText(svg, 'ca-strong', 392, 14, '', 'end');
  addText(svg, 'ca-muted', 8, 28, 'alat bantu, bukan vektor di ruang');
  const phiText = addText(svg, 'ca-strong', 8, 228, '');
  const phaseText = addText(svg, 'ca-muted', 8, 242, '');
  const legendItem = (x: number, y: number, color: string, base: string, sub?: string, tail = ''): void => {
    svg.append(svgEl('line', { x1: x, x2: x + 12, y1: y - 3.5, y2: y - 3.5, stroke: color, 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    const attrs = { class: 'ca-text ca-halo', x: x + 17, y };
    if (sub) svg.append(subLabel(base, sub, attrs, tail));
    else svg.append(svgEl('text', attrs, base));
  };
  legendItem(8, 258, COLORS.voltage, 'V sumber');
  legendItem(84, 258, COLORS.resistor, 'V', 'R');
  legendItem(132, 258, COLORS.inductor, 'V', 'L');
  legendItem(8, 272, COLORS.capacitor, 'V', 'C');
  legendItem(60, 272, COLORS.current, 'i (panjang tetap)');
  addText(svg, 'ca-muted', BOX_F.x, 38, 'I maks terhadap f (Hz)');
  addLegend(svg, BOX_W.x, BOX_W.y - 4, [{ text: 'v', color: COLORS.voltage }, { text: 'dan' }, { text: 'i', color: COLORS.current }, { text: 'terhadap t' }]);
  [0, 100, 200, 300].forEach((f, k) => {
    addText(svg, 'ca-muted', BOX_F.x + (BOX_F.width * k) / 3, BOX_F.y + BOX_F.height + 13, String(f), k === 0 ? 'start' : k === 3 ? 'end' : 'middle');
  });
  const f0Text = addText(svg, 'ca-muted', 392, 160, '', 'end');
  const fText = addText(svg, 'ca-muted', 392, 172, '', 'end');
  const slowText = addText(svg, 'ca-muted', 8, 290, '');

  let values!: RlcValues;
  let calc!: SeriesRlc;
  let u = 0;
  let started = false;

  // Phasors on a solid dial, turning counter-clockwise, and the series circuit below it. V_R, V_L and V_C have the colours of
  // their components. The current arrow is drawn last, so it stays visible on top of V_R.
  const picture = createPicture3d(svg, { cx: CX, cy: CY, scale: 1, yaw: 0.2, pitch: 0.15 }, (view) => {
    const theta = calc.omega * ((u * PERIODS) / values.frequency); // angle of the source voltage phasor
    const current = theta - calc.phi; // V_R and i share this angle
    const k = RADIUS / Math.max(values.vmax, calc.vr, calc.vl, calc.vc);
    const tip = (length: number, angle: number, z = 1): Vec3 => around([0, 0, z], length, angle);
    drum(view, [0, 0, -10], [0, 0, 0], RADIUS + 6, '#26364d', { bias: -200, parts: 40 });
    view.line(arc([0, 0, 1], RADIUS), '#94a3b8', 1, { dash: '3 4', bias: -100 });
    view.line([[-RADIUS - 5, 0, 1], [RADIUS + 5, 0, 1]], '#94a3b8', 1, { opacity: 0.5, bias: -100 });
    view.line([[0, -RADIUS - 5, 1], [0, RADIUS + 5, 1]], '#94a3b8', 1, { opacity: 0.5, bias: -100 });
    view.line([tip(calc.vr * k, current), tip(values.vmax * k, theta)], '#cbd5e1', 1.5, { dash: '5 3', bias: 5 });
    const phasor = (length: number, angle: number, color: string, thickness: number, bias: number) =>
      view.arrow([0, 0, 1], tip(length, angle), color, thickness, { bias });
    phasor(calc.vr * k, current, COLORS.resistor, 4, 20);
    phasor(calc.vl * k, current + Math.PI / 2, COLORS.inductor, 4, 21);
    phasor(calc.vc * k, current - Math.PI / 2, COLORS.capacitor, 4, 22);
    phasor(values.vmax * k, theta, COLORS.voltage, 5, 23);
    phasor(CURRENT_ARROW, current, COLORS.current, 2.5, 24);

    const [high, low] = [-82, -108];
    wire(view, [[-12, low, 0], [-70, low, 0], [-70, high, 0], [-54, high, 0]]);
    wire(view, [[-26, high, 0], [-14, high, 0]]);
    wire(view, [[18, high, 0], [40, high, 0]]);
    wire(view, [[48, high, 0], [70, high, 0], [70, low, 0], [12, low, 0]]);
    drum(view, [-54, high, 0], [-26, high, 0], 6, COLORS.resistor);
    coil(view, [-14, high, 0], [18, high, 0], 6.5, 6, COLORS.inductor, 2);
    for (const x of [40, 48]) view.box([x, high, 0], [2.5, 16, 16], COLORS.capacitor);
    view.box([0, low, 0], [26, 15, 16], '#334155');
    view.label([0, low, 8], 'ca-strong', '~', { dy: 4, fill: COLORS.voltage });
    for (const [x, name] of [[-40, 'R'], [2, 'L'], [44, 'C']] as const) view.label([x, high, 0], 'ca-muted', name, { dy: 17 });
  }, 'ca-halo', { yaw: 0.5, pitch: [0.1, 0.45] });

  const phiDegrees = (): number => (calc.phi * 180) / Math.PI;
  function phaseWord(): string {
    const deg = phiDegrees();
    if (Math.abs(deg) < NEAR_RESONANCE_DEG) return 'hampir sefase (dekat resonansi)';
    return deg > 0 ? 'tegangan mendahului arus' : 'arus mendahului tegangan';
  }

  function note(): string {
    const { vmax } = values;
    const deg = phiDegrees();
    const parts: string[] = [];
    if (!started) parts.push('Tekan Mulai untuk memutar fasor.');
    if (Math.abs(deg) < NEAR_RESONANCE_DEG) {
      parts.push(`X_L (${num(calc.xl)} Ω) hampir sama dengan X_C (${num(calc.xc)} Ω): rangkaian di sekitar resonansi, Z hampir sama dengan R dan arus hampir sefase dengan tegangan sumber.`);
    } else if (deg > 0) {
      parts.push(`X_L (${num(calc.xl)} Ω) lebih besar daripada X_C (${num(calc.xc)} Ω): rangkaian bersifat induktif, tegangan sumber mendahului arus sebesar ${num(deg)}°.`);
    } else {
      parts.push(`X_C (${num(calc.xc)} Ω) lebih besar daripada X_L (${num(calc.xl)} Ω): rangkaian bersifat kapasitif, arus mendahului tegangan sumber sebesar ${num(-deg)}°.`);
    }
    const over: string[] = [];
    if (calc.vl > vmax * 1.001) over.push(`V_L = ${num(calc.vl)} V`);
    if (calc.vc > vmax * 1.001) over.push(`V_C = ${num(calc.vc)} V`);
    if (over.length > 0) {
      parts.push(`Tegangan puncak ${over.join(' dan ')} lebih besar daripada tegangan sumber (${num(vmax)} V). Itu tidak melanggar apa pun: V_L dan V_C berlawanan fase (selisih 180°) sehingga saling mengurangi, dan yang dijumlahkan sebagai fasor hanya V_R dan selisih V_L − V_C: √(V_R² + (V_L − V_C)²) = ${num(vmax)} V.`);
    } else {
      parts.push(`Menjumlahkan tegangan puncak sebagai angka biasa salah: V_R + V_L + V_C = ${num(calc.vr + calc.vl + calc.vc)} V, padahal tegangan sumber ${num(vmax)} V. Yang benar adalah penjumlahan fasor (garis putus-putus abu-abu menunjukkan V_L + V_C, selisihnya).`);
    }
    if (calc.f0 > F_MAX) parts.push(`Frekuensi resonansi f₀ = ${num(calc.f0)} Hz berada di luar skala kurva (0 sampai ${F_MAX} Hz).`);
    parts.push(slowNote(values.frequency));
    return parts.join(' ');
  }

  function readout(): Readout {
    const { resistance, vmax, frequency } = values;
    const t = (u * PERIODS) / frequency;
    const deg = phiDegrees();
    return {
      formulaHtml:
        `Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) = √(${num(resistance)}² + (${num(calc.xl)} − ${num(calc.xc)})²) = <b>${num(calc.z)}</b> Ω<br>` +
        `I<sub>maks</sub> = V<sub>maks</sub> / Z = ${num(vmax)} V / ${num(calc.z)} Ω = <b>${ampText(calc.imax)}</b>,&nbsp; φ = atan((X<sub>L</sub> − X<sub>C</sub>) / R) = <b>${signed(deg)}°</b><br>` +
        `P = V<sub>rms</sub> I<sub>rms</sub> cos φ = I<sub>rms</sub>² R = <b>${num(calc.average)}</b> W,&nbsp; f<sub>0</sub> = 1 / (2π √(L C)) = ${num(calc.f0)} Hz`,
      items: [
        { label: 'Tegangan maksimum sumber (V maks)', value: num(vmax), unit: 'V' },
        { label: 'Frekuensi (f)', value: num(frequency), unit: 'Hz' },
        { label: 'Reaktansi induktif (X_L = 2π f L)', value: num(calc.xl), unit: 'Ω' },
        { label: 'Reaktansi kapasitif (X_C = 1 / (2π f C))', value: num(calc.xc), unit: 'Ω' },
        { label: 'Impedansi (Z)', value: num(calc.z), unit: 'Ω' },
        { label: 'Arus maksimum (I maks = V maks / Z)', value: ampText(calc.imax) },
        { label: 'Arus efektif (I rms)', value: ampText(calc.irms) },
        { label: 'Sudut fase (φ)', value: signed(deg), unit: '°' },
        { label: 'Hubungan fase', value: phaseWord() },
        { label: 'Faktor daya (cos φ = R / Z)', value: num(calc.powerFactor) },
        { label: 'Daya rata-rata (P = I rms² R)', value: num(calc.average), unit: 'W' },
        { label: 'Frekuensi resonansi (f₀)', value: num(calc.f0), unit: 'Hz' },
        { label: 'Faktor kualitas (Q = (1/R) √(L/C))', value: num(calc.q) },
        { label: 'Tegangan puncak pada R (V_R = I maks R)', value: num(calc.vr), unit: 'V' },
        { label: 'Tegangan puncak pada L (V_L = I maks X_L)', value: num(calc.vl), unit: 'V' },
        { label: 'Tegangan puncak pada C (V_C = I maks X_C)', value: num(calc.vc), unit: 'V' },
        { label: 'Waktu pada garis penunjuk (t)', value: ms(t), unit: 'ms' },
      ],
      note: note(),
    };
  }

  function draw(): void {
    const t = (u * PERIODS) / values.frequency;
    picture.redraw();
    cursorW.place(u, [voltageAt(1, calc.omega, t), currentAt(1, calc.omega, calc.phi, t)]);
    timeLabel.textContent = `t = ${ms(t)} ms`;
  }

  function layout(): void {
    const { resistance, inductance, capacitance, frequency, vmax } = values;
    const henry = inductance / 1000;
    const farad = capacitance * 1e-6;
    calc = seriesRlc(resistance, henry, farad, frequency, vmax);
    // Resonance curve: fine steps and the exact f0, because a narrow peak (large Q) would fall between coarse samples.
    const freqs = Array.from({ length: 601 }, (_, i) => (F_MAX * i) / 600);
    if (calc.f0 <= F_MAX) freqs.push(calc.f0);
    freqs.sort((a, b) => a - b);
    const points: [number, number][] = freqs.map((f) => [f / F_MAX, f > 0 ? seriesRlc(resistance, henry, farad, f, vmax).imax : 0]);
    const top = Math.max(...points.map((p) => p[1]));
    plotF.setRange(0, top * 1.08);
    plotF.label(top, ampText(top), 'left', true);
    plotF.label(0, '0', 'left');
    curveF.set(plotF, points);
    cursorF.place(frequency / F_MAX, [calc.imax]);
    const f0Visible = calc.f0 <= F_MAX;
    f0Line.setAttribute('visibility', f0Visible ? 'visible' : 'hidden');
    f0Line.setAttribute('x1', plotF.x(calc.f0 / F_MAX).toFixed(1));
    f0Line.setAttribute('x2', plotF.x(calc.f0 / F_MAX).toFixed(1));
    f0Text.textContent = f0Visible ? `f₀ = ${num(calc.f0)} Hz (garis putus-putus)` : `f₀ = ${num(calc.f0)} Hz (di luar skala)`;
    fText.textContent = `f = ${num(frequency)} Hz (titik kuning)`;
    const at = (uu: number): number => (uu * PERIODS) / frequency;
    curveV.set(plotW, sample((uu) => voltageAt(1, calc.omega, at(uu))));
    curveI.set(plotW, sample((uu) => currentAt(1, calc.omega, calc.phi, at(uu))));
    axis.setPeriod(1 / frequency);
    phiText.textContent = `φ = ${signed(phiDegrees())}°`;
    phaseText.textContent = phaseWord();
    slowText.textContent = slowLine(frequency);
  }

  return {
    update(next: RlcValues) {
      values = next;
      u = 0;
      layout();
      draw();
      return readout();
    },
    tick(dt: number) {
      started = true;
      u = advanceSweep(u, dt);
      draw();
      return readout();
    },
    reset() {
      u = 0;
      started = false;
      picture.resetView();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
