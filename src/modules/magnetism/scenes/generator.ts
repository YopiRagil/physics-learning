// Menengah level: a square coil rotating in a uniform magnetic field (a simple generator). The angle between the field and
// the coil's normal is theta = omega t, so the flux linkage is N B A cos(theta) and the EMF is -d(N Phi)/dt = N B A omega sin(theta).
// The graphs show a fixed 4 s window; the cursor sweeps across it and wraps. The graph scales follow the peak values.
import { generator } from '../../../core/physics/magnetism';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const AREA = 0.02; // m^2, fixed
const WINDOW_S = 4;
const LOOP = { cx: 105, cy: 92, half: 40 };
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

  // Field lines (to the right), the coil seen edge-on, and the coil's normal.
  const fieldGroup = svgEl('g');
  for (let i = 0; i < 5; i += 1) {
    const y = 44 + i * 26;
    fieldGroup.append(
      svgEl('line', { x1: 20, y1: y, x2: 176, y2: y, stroke: 'var(--c-stage-muted)', 'stroke-width': 1, opacity: 0.55 }),
      svgEl('polygon', { points: arrowPoints(168, y, 190, y, 1), fill: 'var(--c-stage-muted)', opacity: 0.7 }),
    );
  }
  const loop = svgEl('line', { stroke: COLORS.loop, 'stroke-width': 5, 'stroke-linecap': 'round' });
  const loopEnds = [svgEl('circle', { r: 4.5, fill: COLORS.loop, stroke: '#0b1220', 'stroke-width': 1 }), svgEl('circle', { r: 4.5, fill: COLORS.loop, stroke: '#0b1220', 'stroke-width': 1 })];
  const normal = svgEl('polygon', { fill: COLORS.force });
  const normalLabel = svgEl('text', { class: 'mg-strong mg-halo', 'text-anchor': 'middle' }, 'n');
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
    svgEl('text', { class: 'mg-muted', x: 10, y: 18 }, 'Kumparan berputar dalam medan magnet B (→), tampak dari samping'),
    fieldGroup,
    loop, ...loopEnds,
    svgEl('circle', { cx: LOOP.cx, cy: LOOP.cy, r: 3, fill: 'var(--c-stage-text)' }),
    normal, normalLabel,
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
    // The normal makes angle theta with the field (+x). Screen y is flipped. The coil lies perpendicular to the normal.
    const nx = Math.cos(theta);
    const ny = -Math.sin(theta);
    const lx = -ny; // perpendicular to the normal, in screen coordinates
    const ly = nx;
    const x1 = LOOP.cx + lx * LOOP.half;
    const y1 = LOOP.cy + ly * LOOP.half;
    const x2 = LOOP.cx - lx * LOOP.half;
    const y2 = LOOP.cy - ly * LOOP.half;
    loop.setAttribute('x1', x1.toFixed(1));
    loop.setAttribute('y1', y1.toFixed(1));
    loop.setAttribute('x2', x2.toFixed(1));
    loop.setAttribute('y2', y2.toFixed(1));
    loopEnds[0].setAttribute('cx', x1.toFixed(1));
    loopEnds[0].setAttribute('cy', y1.toFixed(1));
    loopEnds[1].setAttribute('cx', x2.toFixed(1));
    loopEnds[1].setAttribute('cy', y2.toFixed(1));
    normal.setAttribute('points', arrowPoints(LOOP.cx, LOOP.cy, LOOP.cx + nx * 34, LOOP.cy + ny * 34, 3));
    normalLabel.setAttribute('x', (LOOP.cx + nx * 46).toFixed(1));
    normalLabel.setAttribute('y', (LOOP.cy + ny * 46 + 4).toFixed(1));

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
      if (calc) drawMotion();
    },
    destroy() {
      root.remove();
    },
  };
}
