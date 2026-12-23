// Menengah level: a square coil rotating in a uniform magnetic field (a simple generator). The angle between the field and
// the coil's normal is theta = omega t, so the flux linkage is N B A cos(theta) and the EMF is -d(N Phi)/dt = N B A omega sin(theta).
// The graphs show a fixed 4 s window; the cursor sweeps across it and wraps. The graph scales follow the peak values.
import { generator } from '../../../core/physics/magnetism';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, drum, mountSvg } from './view';

const AREA = 0.02; // m^2, fixed
const WINDOW_S = 4;
const LOOP = { half: 34, long: 28 }; // px, half the coil's sides across and along the axis
const PLOT = { x0: 44, x1: 380, flux: { yc: 198, amp: 18 }, emf: { yc: 256, amp: 18 } };

const xOfT = (t: number): number => PLOT.x0 + (t / WINDOW_S) * (PLOT.x1 - PLOT.x0);

export interface GeneratorValues {
  field: number;
  turns: number;
  frequency: number;
}

export type GeneratorResult = ReturnType<typeof generator> & { omega: number };

/** Pure physics for this scene: field in T, turns, frequency in Hz. */
export function computeGenerator({ field, turns, frequency }: GeneratorValues): GeneratorResult {
  const omega = 2 * Math.PI * frequency;
  return { omega, ...generator({ turns, field, area: AREA, angularFrequency: omega }) };
}

function curvePoints(fn: (t: number) => number, yc: number, amp: number, peak: number): string {
  const points: string[] = [];
  for (let i = 0; i <= 240; i += 1) {
    const t = (i / 240) * WINDOW_S;
    points.push(`${xOfT(t).toFixed(1)},${(yc - (fn(t) / peak) * amp).toFixed(1)}`);
  }
  return points.join(' ');
}

export function createScene(host: HTMLElement): Scene<GeneratorValues> {
  const { root, svg } = mountSvg(host, 'Kumparan berputar dalam medan magnet dengan grafik fluks dan GGL terhadap waktu');

  // The axis lies along z, B points to +x (from N to S) and the normal turns counter-clockwise from +x seen from the front.
  const picture = createPicture3d(svg, { cx: 104, cy: 94, scale: 1, yaw: 0.28, pitch: 0.25 }, (view) => {
    const theta = calc.omega * t;
    const [c, s] = [Math.cos(theta), Math.sin(theta)];
    const { half, long } = LOOP;
    view.box([-72, 0, 0], [16, 80, 56], '#ef4444', { bias: -300 });
    view.box([72, 0, 0], [16, 80, 56], '#3b82f6', { bias: -300 });
    view.label([-72, 0, 28], 'mg-strong', 'N', { dy: 4, fill: '#fff' });
    view.label([72, 0, 28], 'mg-strong', 'S', { dy: 4, fill: '#fff' });
    for (const y of [-28, 0, 28]) for (const z of [-20, 20]) view.arrow([-62, y, z], [62, y, z], COLORS.field, 1.2, { opacity: 0.55 });
    view.label([48, 28, -20], 'mg-strong', 'B', { dy: -6, fill: '#cbd5e1' });
    drum(view, [0, 0, -long - 12], [0, 0, long + 24], 2.5, '#cbd5e1');
    // coil side at `sign` times the direction across both the normal and the axis
    const side = (sign: number, z: number): Vec3 => [-sign * half * s, sign * half * c, z];
    view.face([side(1, long), side(1, -long), side(-1, -long), side(-1, long)], COLORS.loop, { opacity: 0.18 });
    for (const sign of [1, -1]) drum(view, side(sign, -long), side(sign, long), 3, COLORS.loop);
    for (const z of [-long, long]) view.line([side(1, z), side(-1, z)], COLORS.loop, 5);
    // slip rings with their brushes lead the alternating voltage out
    for (const z of [long + 11, long + 20]) {
      drum(view, [0, 0, z - 2.5], [0, 0, z + 2.5], 6.5, '#fbbf24', { bias: 20 });
      view.box([0, -9, z], [5, 5, 4], '#64748b', { bias: 25 });
    }
    view.arrow([0, 0, 0], [34 * c, 34 * s, 0], COLORS.force, 3, { bias: 60 });
    view.label([44 * c, 44 * s, 0], 'mg-strong', 'n', { dy: 4, fill: COLORS.force });
  }, 'mg-halo', { yaw: 0.6, pitch: [0.1, 0.6] });
  const thetaText = svgEl('text', { class: 'mg-strong', x: 215, y: 52 });
  const fluxText = svgEl('text', { class: 'mg-text', x: 215, y: 76 });
  const emfText = svgEl('text', { class: 'mg-text', x: 215, y: 100 });
  const peakText = svgEl('text', { class: 'mg-muted', x: 215, y: 124 });

  const fluxCurve = svgEl('polyline', { fill: 'none', stroke: COLORS.flux, 'stroke-width': 2 });
  const emfCurve = svgEl('polyline', { fill: 'none', stroke: COLORS.emf, 'stroke-width': 2 });
  const cursor = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 1, opacity: 0.7, y1: 176, y2: 276 });
  const fluxDot = svgEl('circle', { r: 4, fill: COLORS.flux, stroke: '#0b1220', 'stroke-width': 1 });
  const emfDot = svgEl('circle', { r: 4, fill: COLORS.emf, stroke: '#0b1220', 'stroke-width': 1 });
  const fluxPeakTop = svgEl('text', { class: 'mg-muted', x: PLOT.x0 - 4, y: PLOT.flux.yc - PLOT.flux.amp + 4, 'text-anchor': 'end' });
  const fluxPeakBottom = svgEl('text', { class: 'mg-muted', x: PLOT.x0 - 4, y: PLOT.flux.yc + PLOT.flux.amp + 4, 'text-anchor': 'end' });
  const emfPeakTop = svgEl('text', { class: 'mg-muted', x: PLOT.x0 - 4, y: PLOT.emf.yc - PLOT.emf.amp + 4, 'text-anchor': 'end' });
  const emfPeakBottom = svgEl('text', { class: 'mg-muted', x: PLOT.x0 - 4, y: PLOT.emf.yc + PLOT.emf.amp + 4, 'text-anchor': 'end' });

  const ticks = svgEl('g');
  for (let s = 0; s <= WINDOW_S; s += 1) {
    ticks.append(
      svgEl('line', { class: 'mg-tick', x1: xOfT(s), y1: PLOT.emf.yc + PLOT.emf.amp + 2, x2: xOfT(s), y2: PLOT.emf.yc + PLOT.emf.amp + 6 }),
      svgEl('text', { class: 'mg-muted', x: xOfT(s), y: PLOT.emf.yc + PLOT.emf.amp + 17, 'text-anchor': 'middle' }, String(s)),
    );
  }

  svg.append(
    svgEl('text', { class: 'mg-muted', x: 10, y: 18 }, 'Kumparan berputar dalam medan magnet B, dari N ke S'),
    thetaText, fluxText, emfText, peakText,
    svgEl('text', { class: 'mg-muted', x: PLOT.x0, y: 171 }, 'Fluks gandeng N Φ (Wb)'),
    svgEl('line', { class: 'mg-axis', x1: PLOT.x0, y1: PLOT.flux.yc, x2: PLOT.x1, y2: PLOT.flux.yc }),
    svgEl('text', { class: 'mg-muted', x: PLOT.x0, y: 229 }, 'GGL induksi ε (V)'),
    svgEl('line', { class: 'mg-axis', x1: PLOT.x0, y1: PLOT.emf.yc, x2: PLOT.x1, y2: PLOT.emf.yc }),
    fluxCurve, emfCurve,
    ticks,
    svgEl('text', { class: 'mg-muted', x: PLOT.x0 - 12, y: PLOT.emf.yc + PLOT.emf.amp + 17, 'text-anchor': 'end' }, 't (s)'),
    fluxPeakTop, fluxPeakBottom, emfPeakTop, emfPeakBottom,
    cursor, fluxDot, emfDot,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: GeneratorValues;
  let calc!: GeneratorResult;
  let t = 0;

  function drawStatic(): void {
    fluxCurve.setAttribute('points', curvePoints(calc.fluxLinkage, PLOT.flux.yc, PLOT.flux.amp, calc.peakFlux));
    emfCurve.setAttribute('points', curvePoints(calc.emf, PLOT.emf.yc, PLOT.emf.amp, calc.peakEmf));
    fluxPeakTop.textContent = `+${formatFixed(calc.peakFlux, 2)}`;
    fluxPeakBottom.textContent = `−${formatFixed(calc.peakFlux, 2)}`;
    emfPeakTop.textContent = `+${formatFixed(calc.peakEmf, 2)}`;
    emfPeakBottom.textContent = `−${formatFixed(calc.peakEmf, 2)}`;
    peakText.textContent = `ε maks = ${formatFixed(calc.peakEmf, 2)} V,  ε ef = ${formatFixed(calc.rmsEmf, 2)} V`;
  }

  function drawMotion(): void {
    const theta = calc.omega * t;
    const degrees = (((theta * 180) / Math.PI) % 360 + 360) % 360;
    picture.redraw();
    const tw = t % WINDOW_S;
    const flux = calc.fluxLinkage(t);
    const emf = calc.emf(t);
    cursor.setAttribute('x1', xOfT(tw).toFixed(1));
    cursor.setAttribute('x2', xOfT(tw).toFixed(1));
    fluxDot.setAttribute('cx', xOfT(tw).toFixed(1));
    fluxDot.setAttribute('cy', (PLOT.flux.yc - (flux / calc.peakFlux) * PLOT.flux.amp).toFixed(1));
    emfDot.setAttribute('cx', xOfT(tw).toFixed(1));
    emfDot.setAttribute('cy', (PLOT.emf.yc - (emf / calc.peakEmf) * PLOT.emf.amp).toFixed(1));
    thetaText.textContent = `θ = ${formatFixed(degrees, 0)}°`;
    fluxText.textContent = `N Φ = ${formatFixed(flux, 2)} Wb`;
    emfText.textContent = `ε = ${formatFixed(emf, 2)} V`;
  }

  function readout(): Readout {
    const flux = calc.fluxLinkage(t);
    const emf = calc.emf(t);
    const peak = Math.abs(flux) > 0.97 * calc.peakFlux ? 'Besar fluks sedang paling besar (kumparan tegak lurus medan), tetapi GGL hampir nol karena fluks hampir tidak berubah. '
      : Math.abs(emf) > 0.97 * calc.peakEmf ? 'GGL sedang paling besar (kumparan sejajar medan): fluks nol, tetapi berubah paling cepat. '
        : '';
    return {
      formulaHtml:
        'N Φ = N B A cos ωt,   ε = −d(N Φ)/dt = N B A ω sin ωt<br>' +
        `ε<sub>maks</sub> = ${formatNumber(values.turns, 0)} · ${formatFixed(values.field, 1)} T · ${formatFixed(AREA, 3)} m² · ${formatFixed(calc.omega, 2)} rad/s = <b>${formatFixed(calc.peakEmf, 2)}</b> V`,
      items: [
        { label: 'Medan magnet (B)', value: formatFixed(values.field, 1), unit: 'T' },
        { label: 'Jumlah lilitan (N)', value: formatNumber(values.turns, 0), unit: '' },
        { label: 'Luas kumparan (A, tetap)', value: formatFixed(AREA, 3), unit: 'm²' },
        { label: 'Frekuensi putar (f)', value: formatFixed(values.frequency, 2), unit: 'Hz' },
        { label: 'Periode (T = 1 / f)', value: formatFixed(calc.period, 2), unit: 's' },
        { label: 'Frekuensi sudut (ω = 2π f)', value: formatFixed(calc.omega, 2), unit: 'rad/s' },
        { label: 'Fluks gandeng maksimum (N B A)', value: formatFixed(calc.peakFlux, 2), unit: 'Wb' },
        { label: 'GGL maksimum (N B A ω)', value: formatFixed(calc.peakEmf, 2), unit: 'V' },
        { label: 'GGL efektif (ε maks / √2)', value: formatFixed(calc.rmsEmf, 2), unit: 'V' },
        { label: 'GGL sekarang (ε)', value: formatFixed(emf, 2), unit: 'V' },
      ],
      note: `${peak}GGL timbul karena fluks berubah, bukan karena fluks besar. Tanda minus (hukum Lenz) berarti arus induksi melawan perubahan fluks. Kumparan diputar pelan (0,5 sampai 2 putaran per detik) agar terlihat; listrik PLN berayun 50 kali per detik (50 Hz), dan grafik memakai skala sesuai nilai puncak.`,
    };
  }

  return {
    update(next: GeneratorValues) {
      const previous: GeneratorResult | undefined = calc;
      values = next;
      calc = computeGenerator(values);
      // Keep the coil angle when the frequency changes (omega t stays the same) so the coil does not jump.
      if (previous) t = (t * previous.omega) / calc.omega;
      drawStatic();
      drawMotion();
      return readout();
    },
    tick(dt: number) {
      t += dt;
      drawMotion();
      return readout();
    },
    reset() {
      t = 0;
      picture.resetView();
      if (calc) drawMotion();
    },
    destroy() {
      root.remove();
    },
  };
}
