// Lanjut level: Young's double slit with single-slit diffraction (far field). Intensity on the screen:
// I / I0 = cos^2(pi d sin(theta) / lambda) * (sin(alpha) / alpha)^2. Played, wavefronts run
// through the slits in the sketch and a probe scans the screen: its path difference d sin(theta) decides between bright and dark.
// The colors are approximations of the wavelength's color.
import { doubleSlitIntensity, slitGeometry, type SlitGeometry, type SlitParams } from '../../../core/physics/waves';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { lightRgb, mountSvg } from './view';

const WINDOW_MM = 30; // half width of the screen window, mm
const PLOT = { x0: 40, x1: 380, base: 226, height: 62 };
const STRIP = { y: 234, height: 20 };
const MIN_SAMPLES = 340;
const SAMPLES_PER_FRINGE = 24; // enough points per fringe that the narrowest fringes are not aliased
const MAX_SAMPLES = 2400;
/** Sketch: slit heights, wall and screen, px; the screen shows -30..30 mm over 2 * SKETCH.reach px. */
const SKETCH = { slits: [68, 84], middle: 76, wall: 106, screen: 330, reach: 28, top: 22, bottom: 108 };
const WAVE_SPEED = 22; // px/s, illustrative
const SCAN_PERIOD = 24; // s for the probe to scan the whole screen and return

let gradientCounter = 0;

/** Slider values of this level (keys are the slider ids in the manifest). */
export interface DoubleSlitValues {
  wavelength: number;
  separation: number;
  width: number;
  distance: number;
}

export interface DoubleSlitCalc extends SlitGeometry {
  slits: SlitParams;
}

/** Pure physics for this scene: wavelength nm, separation mm, width mm, distance m. */
export function computeDoubleSlit({ wavelength, separation, width, distance }: DoubleSlitValues): DoubleSlitCalc {
  const slits = { wavelength: wavelength * 1e-9, separation: separation * 1e-3, width: width * 1e-3, distance };
  return { slits, ...slitGeometry(slits) };
}

/**
 * Bright orders (inside the screen window) that fall exactly on a diffraction minimum: order n is missing when
 * n = k d / a for some whole number k. Returns [] when there are none inside the window.
 */
export function missingOrders(ratio: number, spacingMm: number): number[] {
  for (let k = 1; k <= 10; k += 1) {
    const n = k * ratio;
    if (Math.abs(n - Math.round(n)) < 1e-9 && Math.round(n) >= 1) {
      const first = Math.round(n);
      const orders: number[] = [];
      for (let m = first; m * spacingMm <= WINDOW_MM + 1e-9; m += first) orders.push(m);
      return orders;
    }
  }
  return [];
}

export function createScene(host: HTMLElement): Scene<DoubleSlitValues> {
  const { root, svg } = mountSvg(host, 'Pola terang dan gelap dari celah ganda: grafik intensitas dan pita warna di layar');

  const defs = svgEl('defs');
  const gradientId = `ds-gradient-${(gradientCounter += 1)}`;
  const gradient = svgEl('linearGradient', { id: gradientId, x1: 0, x2: 1, y1: 0, y2: 0 });
  defs.append(gradient);
  const fill = svgEl('polygon', { 'fill-opacity': 0.35 });
  const curve = svgEl('polyline', { fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  const envelope = svgEl('polyline', { fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1, 'stroke-dasharray': '4 3' });
  const spacingBracket = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 2 });
  const spacingLabel = svgEl('text', { class: 'wv-strong', 'text-anchor': 'middle' });

  const ticks = svgEl('g');
  for (const mm of [-30, -20, -10, 0, 10, 20, 30]) {
    const x = PLOT.x0 + ((mm + WINDOW_MM) / (2 * WINDOW_MM)) * (PLOT.x1 - PLOT.x0);
    ticks.append(
      svgEl('line', { class: 'wv-tick', x1: x, y1: STRIP.y + STRIP.height, x2: x, y2: STRIP.y + STRIP.height + 5 }),
      svgEl('text', { class: 'wv-muted', x, y: STRIP.y + STRIP.height + 17, 'text-anchor': 'middle' }, mm === 0 ? '0 mm' : `${mm > 0 ? '+' : ''}${mm}`),
    );
  }

  // Schematic (not to scale): wavefronts, a wall with two slits, the screen.
  const schematic = svgEl('g');
  const clipId = `${gradientId}-clip`;
  const clip = svgEl('clipPath', { id: clipId });
  clip.append(svgEl('rect', { x: SKETCH.wall, y: SKETCH.top, width: SKETCH.screen - SKETCH.wall, height: SKETCH.bottom - SKETCH.top }));
  defs.append(clip);
  const incoming = svgEl('g');
  const outgoing = svgEl('g', { 'clip-path': `url(#${clipId})` });
  const probeLayer = svgEl('g');
  const probeDot = svgEl('circle', { r: 4.5, fill: '#ffffff', stroke: '#0f172a', 'stroke-width': 1.5 });
  const probeText = svgEl('text', { class: 'wv-strong', x: 10, y: 131 });
  const probeState = svgEl('text', { class: 'wv-muted', x: 10, y: 145 });
  schematic.append(incoming, outgoing);
  schematic.append(
    svgEl('rect', { class: 'wv-wall', x: 100, y: 22, width: 6, height: 44 }),
    svgEl('rect', { class: 'wv-wall', x: 100, y: 70, width: 6, height: 12 }),
    svgEl('rect', { class: 'wv-wall', x: 100, y: 86, width: 6, height: 22 }),
    svgEl('rect', { class: 'wv-wall', x: 330, y: 22, width: 6, height: 86 }),
    svgEl('line', { class: 'wv-dim', x1: 92, y1: 68, x2: 92, y2: 84 }),
    svgEl('text', { class: 'wv-strong', x: 88, y: 79, 'text-anchor': 'end' }, 'd'),
    svgEl('line', { class: 'wv-dim', x1: 106, y1: 118, x2: 330, y2: 118 }),
    svgEl('text', { class: 'wv-strong', x: 218, y: 131, 'text-anchor': 'middle' }, 'L'),
    svgEl('text', { class: 'wv-muted', x: 103, y: 18, 'text-anchor': 'middle' }, 'dua celah'),
    svgEl('text', { class: 'wv-muted', x: 333, y: 18, 'text-anchor': 'middle' }, 'layar'),
  );

  svg.append(
    defs,
    schematic,
    svgEl('text', { class: 'wv-muted', x: 390, y: 131, 'text-anchor': 'end' }, 'Skema tidak berskala'),
    svgEl('text', { class: 'wv-strong', x: PLOT.x0, y: PLOT.base - PLOT.height - 6 }, 'I / I₀'),
    fill,
    envelope,
    curve,
    svgEl('line', { class: 'wv-axis', x1: PLOT.x0, y1: PLOT.base, x2: PLOT.x1, y2: PLOT.base }),
    svgEl('rect', { x: PLOT.x0, y: STRIP.y, width: PLOT.x1 - PLOT.x0, height: STRIP.height, fill: `url(#${gradientId})` }),
    ticks,
    spacingBracket,
    spacingLabel,
    probeLayer,
    probeDot,
    probeText,
    probeState,
    svgEl('text', { class: 'wv-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Warna perkiraan. Cahaya monokromatik, layar jauh.'),
  );

  // Both are set by the first update() call, before any draw or readout runs.
  let values!: DoubleSlitValues;
  let calc!: DoubleSlitCalc;
  let time = 0; // s since Mulai

  const xAt = (mm: number): number => PLOT.x0 + ((mm + WINDOW_MM) / (2 * WINDOW_MM)) * (PLOT.x1 - PLOT.x0);

  function draw(): void {
    const [r, g, b] = lightRgb(values.wavelength);
    const color = `rgb(${r},${g},${b})`;
    const points: string[] = [];
    const envelopePoints: string[] = [];
    const stops: SVGStopElement[] = [];
    const spacingForSampling = (calc.fringeSpacing * 1000) || 1;
    const SAMPLES = Math.min(MAX_SAMPLES, Math.max(MIN_SAMPLES, Math.ceil(((2 * WINDOW_MM) / spacingForSampling) * SAMPLES_PER_FRINGE)));
    for (let i = 0; i <= SAMPLES; i += 1) {
      const mm = -WINDOW_MM + (i / SAMPLES) * 2 * WINDOW_MM;
      const intensity = doubleSlitIntensity(calc.slits, mm * 1e-3);
      const sinTheta = (mm * 1e-3) / Math.hypot(mm * 1e-3, calc.slits.distance);
      const alpha = (Math.PI * calc.slits.width * sinTheta) / calc.slits.wavelength;
      const envelopeValue = Math.abs(alpha) < 1e-12 ? 1 : (Math.sin(alpha) / alpha) ** 2;
      const x = PLOT.x0 + (i / SAMPLES) * (PLOT.x1 - PLOT.x0);
      points.push(`${x.toFixed(1)},${(PLOT.base - intensity * PLOT.height).toFixed(1)}`);
      envelopePoints.push(`${x.toFixed(1)},${(PLOT.base - envelopeValue * PLOT.height).toFixed(1)}`);
      stops.push(svgEl('stop', { offset: `${(i / SAMPLES) * 100}%`, 'stop-color': `rgb(${Math.round(r * intensity)},${Math.round(g * intensity)},${Math.round(b * intensity)})` }));
    }
    curve.setAttribute('points', points.join(' '));
    curve.setAttribute('stroke', color);
    envelope.setAttribute('points', envelopePoints.join(' '));
    fill.setAttribute('points', `${PLOT.x0},${PLOT.base} ${points.join(' ')} ${PLOT.x1},${PLOT.base}`);
    fill.setAttribute('fill', color);
    gradient.replaceChildren(...stops);

    const spacingMm = calc.fringeSpacing * 1000;
    const x0 = xAt(0);
    const x1 = xAt(spacingMm);
    const inside = spacingMm <= WINDOW_MM;
    spacingBracket.style.display = inside ? '' : 'none';
    spacingLabel.style.display = inside ? '' : 'none';
    spacingBracket.setAttribute('x1', String(x0));
    spacingBracket.setAttribute('x2', String(x1));
    spacingBracket.setAttribute('y1', String(PLOT.base - PLOT.height - 8));
    spacingBracket.setAttribute('y2', String(PLOT.base - PLOT.height - 8));
    spacingLabel.setAttribute('x', String((x0 + x1) / 2));
    spacingLabel.setAttribute('y', String(PLOT.base - PLOT.height - 14));
    spacingLabel.textContent = `${formatFixed(spacingMm, 1)} mm`;
  }

  function drawMoving(): void {
    const [r, g, b] = lightRgb(values.wavelength);
    const color = `rgb(${r},${g},${b})`;
    const { slits, middle, wall, screen, reach, top, bottom } = SKETCH;
    const gap = values.wavelength / 40; // px between wavefronts, in the ratio of the wavelengths
    const shift = (time * WAVE_SPEED) % gap;
    incoming.replaceChildren();
    for (let x = 16 + shift; x < wall - 6; x += gap) incoming.append(svgEl('line', { x1: x.toFixed(1), x2: x.toFixed(1), y1: top + 6, y2: bottom - 4, stroke: color, 'stroke-width': 1.2, opacity: 0.7 }));
    outgoing.replaceChildren();
    for (const slit of slits) {
      for (let radius = shift; radius < screen - wall + 10; radius += gap) {
        if (radius > 0.5) outgoing.append(svgEl('circle', { cx: wall, cy: slit, r: radius.toFixed(1), fill: 'none', stroke: color, 'stroke-width': 1.1, opacity: (0.75 - radius / 420).toFixed(2) }));
      }
    }

    // the probe goes 0 -> +30 -> -30 -> 0 mm at constant speed
    const mm = (2 * WINDOW_MM * Math.asin(Math.sin((2 * Math.PI * time) / SCAN_PERIOD))) / Math.PI;
    const y = middle - (mm / WINDOW_MM) * reach;
    const metres = mm * 1e-3;
    const waves = (calc.slits.separation * Math.abs(metres)) / Math.hypot(metres, calc.slits.distance) / calc.slits.wavelength;
    const intensity = doubleSlitIntensity(calc.slits, metres);
    probeLayer.replaceChildren(
      ...slits.map((slit) => svgEl('line', { x1: wall, y1: slit, x2: screen, y2: y.toFixed(1), stroke: '#ffffff', 'stroke-width': 1.3 })),
      svgEl('circle', { cx: screen, cy: y.toFixed(1), r: 4, fill: color, 'fill-opacity': (0.1 + 0.9 * intensity).toFixed(2), stroke: '#ffffff', 'stroke-width': 1.3 }),
    );
    probeDot.setAttribute('cx', xAt(mm).toFixed(1));
    probeDot.setAttribute('cy', (PLOT.base - intensity * PLOT.height).toFixed(1));
    const off = Math.abs(waves - Math.round(waves)); // 0: whole number of wavelengths, 0.5: half
    probeText.textContent = `beda lintasan = ${formatFixed(waves, 2)} λ`;
    probeState.textContent = off < 0.15 ? (intensity < 0.05 ? 'sefase, tetapi redup oleh difraksi' : 'sefase: terang') : off > 0.35 ? 'berlawanan fase: gelap' : 'di antara terang dan gelap';
  }

  function readout(): Readout {
    const f1 = (n: number): string => formatFixed(n, 1);
    const missing = missingOrders(calc.ratio, calc.fringeSpacing * 1000);
    return {
      formulaHtml:
        'Δy = λ L / d<br>' +
        `Δy = (${formatNumber(values.wavelength, 0)} nm · ${formatNumber(values.distance, 1)} m) / ${formatFixed(values.separation, 2)} mm = <b>${f1(calc.fringeSpacing * 1000)}</b> mm`,
      items: [
        { label: 'Jarak antar pita terang (Δy = λ L / d)', value: f1(calc.fringeSpacing * 1000), unit: 'mm' },
        { label: 'Minimum difraksi pertama (y = λ L / a)', value: f1(calc.firstMinimum * 1000), unit: 'mm' },
        { label: 'Lebar pita terang pusat difraksi (2 λ L / a)', value: f1(calc.centralWidth * 1000), unit: 'mm' },
        { label: 'Perbandingan d / a', value: formatFixed(calc.ratio, 2), unit: '' },
        { label: 'Panjang gelombang (λ)', value: formatNumber(values.wavelength, 0), unit: 'nm' },
        { label: 'Jarak antar celah (d)', value: formatFixed(values.separation, 2), unit: 'mm' },
        { label: 'Lebar celah (a)', value: formatFixed(values.width, 2), unit: 'mm' },
      ],
      note: `Pola akhir adalah hasil kali dua hal: interferensi dua celah (pita rapat, jaraknya λ L / d) dan difraksi tiap celah (garis putus, yang menentukan seberapa terang tiap pita).${missing.length ? ` Karena d / a = ${formatFixed(calc.ratio, 2)}, pita terang ke-${missing.slice(0, 3).join(', ke-')}${missing.length > 3 ? ' dan seterusnya' : ''} jatuh tepat di minimum difraksi sehingga hilang.` : ''} Layar hanya menampilkan ±${WINDOW_MM} mm.`,
    };
  }

  return {
    update(next: DoubleSlitValues): Readout {
      values = next;
      calc = computeDoubleSlit(values);
      time = 0;
      draw();
      drawMoving();
      return readout();
    },
    tick(dt): Readout {
      time += dt;
      drawMoving();
      return readout();
    },
    reset(): void {
      time = 0;
      if (values) drawMoving();
    },
    destroy(): void {
      root.remove();
    },
  };
}
