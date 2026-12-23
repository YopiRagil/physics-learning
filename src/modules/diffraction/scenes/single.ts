// Dasar level: single-slit diffraction of monochromatic light on a screen 2.0 m away. The top drawing is schematic (the real
// angles are far too small to see); the bottom graph is the relative intensity (sin beta / beta)^2 against the true position
// on the screen, on a fixed scale of -30 mm to +30 mm so a narrower slit visibly gives a wider pattern. Static scene; the set-up can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import { centralWidth, singleSlitIntensity, singleSlitMinimum } from '../../../core/physics/diffraction';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { colorName, lightCss, mountSvg } from './view';

export const SCREEN_DISTANCE = 2.0; // m

const RANGE_MM = 30; // half range of the screen shown, mm
// World px of the set-up, y up from the optical axis. Schematic: +-46 px = +-30 mm on the screen.
const SKETCH = { laserX: -84, slitX: -30, screenX: 78, midY: 69, half: 46, depth: 26 };
const GRAPH = { x0: 30, x1: 370, top: 164, base: 232 };
const INFO_X = 214;
const COLUMN = 2; // px per strip column

const graphX = (mm: number): number => (GRAPH.x0 + GRAPH.x1) / 2 + (mm / RANGE_MM) * ((GRAPH.x1 - GRAPH.x0) / 2);

export interface SingleValues {
  /** wavelength, nm */
  wavelength: number;
  /** slit width, mm */
  slit: number;
}

/** Pure physics for this scene (SI units in, display-friendly units out). */
export function computeSingle({ wavelength, slit }: SingleValues) {
  const lambda = wavelength * 1e-9;
  const a = slit * 1e-3;
  const theta1 = singleSlitMinimum(lambda, a, 1);
  const width = centralWidth(lambda, a, SCREEN_DISTANCE);
  /** relative intensity at a screen position y (mm) */
  const intensityAt = (mm: number): number => singleSlitIntensity(lambda, a, Math.atan((mm * 1e-3) / SCREEN_DISTANCE));
  // dark fringes inside the shown range: y_m = L tan(theta_m)
  const minima: number[] = [];
  for (let m = 1; m < 200; m += 1) {
    const theta = singleSlitMinimum(lambda, a, m);
    if (Number.isNaN(theta)) break;
    const mm = SCREEN_DISTANCE * Math.tan(theta) * 1e3;
    if (mm > RANGE_MM) break;
    minima.push(mm);
  }
  return { sinTheta1: lambda / a, theta1, theta1Deg: (theta1 * 180) / Math.PI, widthMm: width * 1e3, y1Mm: (width * 1e3) / 2, minima, intensityAt };
}

export function createScene(host: HTMLElement): Scene<SingleValues> {
  const { root, svg } = mountSvg(host, 'Difraksi celah tunggal: cahaya melewati celah sempit lalu menyebar ke layar, dengan grafik intensitas di layar');
  svg.append(svgEl('text', { class: 'df-muted', x: 10, y: 14 }, 'Susunan (tidak berskala)'));

  // schematic: laser, wall with a slit, fan of the central bright fringe, screen with the pattern
  const picture = createPicture3d(svg, { cx: 102, cy: SKETCH.midY, scale: 1, yaw: 0.3, pitch: 0.16 }, (view) => {
    const { laserX, slitX, screenX, half, depth } = SKETCH;
    const { wavelength, slit } = values;
    const r = computeSingle(values);
    const color = lightCss(wavelength);
    const gap = (3 + slit * 16) / 2; // half the drawn slit; it grows with a (not to scale)
    view.box([(laserX + screenX) / 2, -half - 3, 0], [screenX - laserX + 34, 5, 62], '#334155', { bias: -1000 });
    for (const x of [laserX, slitX, screenX]) view.box([x, -half - 1, 0], [10, 3, 40], '#475569', { bias: -900 });
    view.box([laserX, 0, 0], [28, 14, 14], '#94a3b8');
    view.line([[laserX, -half, 0], [laserX, -7, 0]], '#94a3b8', 3, { bias: -100 });
    view.line([[laserX + 14, 0, 0], [slitX - 2, 0, 0]], color, 3);
    for (const side of [1, -1]) view.box([slitX, (side * (half + gap)) / 2, 0], [5, half - gap, 2 * depth], '#64748b');

    const spread = r.y1Mm * (half / RANGE_MM);
    const fan = (z: number): Vec3[] => [[slitX + 3, -gap, z], [screenX - 3, -spread, z], [screenX - 3, spread, z], [slitX + 3, gap, z]];
    for (const z of [-10, 0, 10]) view.face(fan(z), color, { opacity: 0.16, bias: 10, stroke: 'none' });
    for (const side of [1, -1]) view.line([[slitX + 3, side * gap, 10], [screenX - 3, side * spread, 10]], color, 0.8, { opacity: 0.6, bias: 12 });

    // the screen: brightness exaggerated (I^0.4) so the weak side fringes stay visible
    view.box([screenX, 0, 0], [4, 2 * half, 2 * depth], '#1e293b', { bias: -200 });
    const front = screenX - 2.2;
    for (let y = -half; y < half - 1e-9; y += COLUMN) {
      const mm = ((y + COLUMN / 2) / half) * RANGE_MM;
      const strength = r.intensityAt(mm) ** 0.4;
      if (strength > 0.02) view.face([[front, y, -depth + 3], [front, y, depth - 3], [front, y + COLUMN, depth - 3], [front, y + COLUMN, -depth + 3]], color, { opacity: Number(strength.toFixed(3)), bias: -100, stroke: 'none' });
    }
    view.label([slitX, -26, depth], 'df-muted', 'celah a', { dx: -5, anchor: 'end' });
    view.label([screenX, -half, depth], 'df-muted', 'layar', { dx: 4, dy: 14 });
  }, 'df-halo', { yaw: 0.28, pitch: [0.05, 0.24] });

  const infoLines = [0, 1, 2, 3, 4, 5, 6].map((i) => svgEl('text', { class: i === 6 ? 'df-strong' : 'df-text', x: INFO_X, y: 30 + i * 16 }));
  svg.append(...infoLines);

  // screen pattern strip and intensity graph (true positions, -30 mm to +30 mm)
  svg.append(svgEl('text', { class: 'df-muted', x: GRAPH.x0, y: 147 }, 'Pola di layar dan intensitas relatif I / I₀'));
  const strip = svgEl('g');
  const stripCells: SVGRectElement[] = [];
  for (let x = GRAPH.x0; x < GRAPH.x1; x += COLUMN) {
    const cell = svgEl('rect', { x, y: 151, width: COLUMN + 0.3, height: 8 });
    stripCells.push(cell);
    strip.append(cell);
  }
  const axes = svgEl('g');
  axes.append(
    svgEl('line', { class: 'df-axis', x1: GRAPH.x0, x2: GRAPH.x1, y1: GRAPH.base, y2: GRAPH.base }),
    svgEl('line', { class: 'df-axis', x1: GRAPH.x0, x2: GRAPH.x0, y1: GRAPH.top, y2: GRAPH.base }),
    svgEl('text', { class: 'df-muted', x: GRAPH.x0 - 4, y: GRAPH.top + 4, 'text-anchor': 'end' }, '1'),
    svgEl('text', { class: 'df-muted', x: GRAPH.x0 - 4, y: GRAPH.base + 3, 'text-anchor': 'end' }, '0'),
  );
  for (let mm = -RANGE_MM; mm <= RANGE_MM; mm += 10) {
    const x = graphX(mm);
    axes.append(
      svgEl('line', { class: 'df-axis', x1: x, x2: x, y1: GRAPH.base, y2: GRAPH.base + 4 }),
      svgEl('text', { class: 'df-muted', x, y: GRAPH.base + 14, 'text-anchor': 'middle' }, formatNumber(mm, 0).replace('-', '−')),
    );
  }
  axes.append(svgEl('text', { class: 'df-muted', x: 200, y: GRAPH.base + 27, 'text-anchor': 'middle' }, 'posisi di layar dari pusat (mm)'));
  const minimaMarks = svgEl('g');
  const curve = svgEl('polyline', { class: 'df-curve' });
  svg.append(strip, axes, minimaMarks, curve);
  svg.append(
    svgEl('text', { class: 'df-muted', x: 10, y: 280 }, 'Garis putus-putus: minimum pertama. Kecerahan strip dipertegas'),
    svgEl('text', { class: 'df-muted', x: 10, y: 294 }, 'agar pita samping terlihat; warna hanya perkiraan.'),
  );

  let readout: Readout;
  let values: SingleValues;

  function describe(): Readout {
    const { wavelength, slit } = values;
    const r = computeSingle(values);
    const color = lightCss(wavelength);
    const name = colorName(wavelength);

    // brightness exaggerated (I^0.4) so the weak side fringes stay visible
    stripCells.forEach((cell, i) => {
      const x = GRAPH.x0 + (i + 0.5) * COLUMN;
      const mm = ((x - (GRAPH.x0 + GRAPH.x1) / 2) / ((GRAPH.x1 - GRAPH.x0) / 2)) * RANGE_MM;
      cell.setAttribute('fill', color);
      cell.setAttribute('opacity', (r.intensityAt(mm) ** 0.4).toFixed(3));
    });

    const points: string[] = [];
    for (let x = GRAPH.x0; x <= GRAPH.x1 + 1e-9; x += 0.5) {
      const mm = ((x - (GRAPH.x0 + GRAPH.x1) / 2) / ((GRAPH.x1 - GRAPH.x0) / 2)) * RANGE_MM;
      points.push(`${x.toFixed(1)},${(GRAPH.base - r.intensityAt(mm) * (GRAPH.base - GRAPH.top)).toFixed(1)}`);
    }
    curve.setAttribute('points', points.join(' '));
    curve.setAttribute('stroke', color);

    minimaMarks.replaceChildren();
    r.minima.forEach((mm, i) => {
      for (const sign of [-1, 1]) {
        const x = graphX(sign * mm).toFixed(1);
        minimaMarks.append(i === 0
          ? svgEl('line', { class: 'df-dash', x1: x, x2: x, y1: GRAPH.top, y2: GRAPH.base })
          : svgEl('line', { class: 'df-axis', x1: x, x2: x, y1: GRAPH.base - 4, y2: GRAPH.base }));
      }
    });

    const lines = [
      `λ = ${formatNumber(wavelength, 0)} nm (${name})`,
      `a = ${formatFixed(slit, 2)} mm`,
      `L = ${formatFixed(SCREEN_DISTANCE, 1)} m (celah ke layar)`,
      `sin θ₁ = λ / a = ${formatFixed(r.sinTheta1, 5)}`,
      `θ₁ = ${formatFixed(r.theta1, 5)} rad = ${formatFixed(r.theta1Deg, 3)}°`,
      'Lebar pita terang pusat:',
      `2L tan θ₁ = ${formatFixed(r.widthMm, 1)} mm`,
    ];
    infoLines.forEach((line, i) => { line.textContent = lines[i]; });

    return {
      formulaHtml:
        'sin θ<sub>1</sub> = λ / a,   lebar pita pusat = 2 L tan θ<sub>1</sub> ≈ 2 λ L / a<br>' +
        `sin θ<sub>1</sub> = ${formatNumber(wavelength, 0)} nm / ${formatFixed(slit, 2)} mm = <b>${formatFixed(r.sinTheta1, 5)}</b> → θ<sub>1</sub> = ${formatFixed(r.theta1Deg, 3)}° → ` +
        `lebar = 2 × ${formatFixed(SCREEN_DISTANCE, 1)} m × tan θ<sub>1</sub> = <b>${formatFixed(r.widthMm, 1)}</b> mm`,
      items: [
        { label: 'Panjang gelombang (λ)', value: formatNumber(wavelength, 0), unit: 'nm' },
        { label: 'Lebar celah (a)', value: formatFixed(slit, 2), unit: 'mm' },
        { label: 'Jarak celah ke layar (L)', value: formatFixed(SCREEN_DISTANCE, 1), unit: 'm' },
        { label: 'sin θ₁ = λ / a', value: formatFixed(r.sinTheta1, 5) },
        { label: 'Sudut minimum pertama (θ₁)', value: formatFixed(r.theta1, 5), unit: 'rad' },
        { label: 'θ₁ dalam derajat', value: formatFixed(r.theta1Deg, 3), unit: '°' },
        { label: 'Jarak minimum pertama dari pusat (y₁)', value: formatFixed(r.y1Mm, 2), unit: 'mm' },
        { label: 'Lebar pita terang pusat (2y₁)', value: formatFixed(r.widthMm, 1), unit: 'mm' },
        { label: 'Warna (perkiraan)', value: name },
      ],
      note:
        `Cahaya ${formatNumber(wavelength, 0)} nm melewati celah ${formatFixed(slit, 2)} mm. Pita terang pusat selebar ${formatFixed(r.widthMm, 1)} mm, dibatasi minimum pertama di ±${formatFixed(r.y1Mm, 2)} mm. ` +
        'Celah yang lebih sempit atau panjang gelombang yang lebih panjang membuat pola lebih lebar. Model: cahaya satu warna, layar jauh (pola Fraunhofer); gambar atas tidak berskala.',
      done: true,
    };
  }

  return {
    update(next) {
      values = next;
      readout = describe();
      picture.redraw();
      return readout;
    },
    tick: () => readout,
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
