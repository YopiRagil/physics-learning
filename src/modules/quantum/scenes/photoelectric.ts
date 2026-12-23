// Dasar level: the photoelectric effect. Photons of energy E = h f hit a metal with work function phi. If E > phi the
// metal emits electrons with Ek max = E - phi, otherwise nothing, however bright the light. Intensity only changes the
// number of photons (and electrons). Animated: every photon travels at the same pace and frees at most
// one electron where it hits; the electrons leave with a pace proportional to their greatest speed (sqrt of Ek max). Light,
// plate and electrons are drawn in 3D above the flat graph.
import { ELEMENTARY_CHARGE, METALS, PLANCK_CONSTANT } from '../../../core/physics/constants';
import { photoelectric } from '../../../core/physics/quantum';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg, photonColor } from './view';

// Slider ranges (keep in sync with the manifest): wavelength 200 to 700 nm, intensity 20 to 100 % in steps of 20.
// World origin of the picture: the middle of the plate height, at the middle of the stage.
const PLATE = { x: 95, width: 24, height: 96, depth: 64 }; // x is the lit side
const PHOTON_PACE = 150; // px/s on screen
const PHOTON_LENGTH = 44;
const ELECTRON_PACE = 95; // px/s for the fastest electrons on the sliders
const PERIOD = 2.6; // s between two photons in the same lane
const EXIT_SLOPE = 0.34; // the electrons leave slightly downward, so they do not cover the photons
const FAR_LEFT = -176;
const KE_FOR_LONGEST_ARROW = 4.1; // eV, about the largest Ek max the sliders allow (cesium at 200 nm)
const GRAPH = { x0: 60, x1: 380, yTop: 204, yBottom: 262 };
const F_MIN = 4; // x axis, units of 1e14 Hz
const F_MAX = 15;
const KE_AXIS_MAX = 4.5; // eV

const xOfF = (f14: number): number => GRAPH.x0 + ((f14 - F_MIN) / (F_MAX - F_MIN)) * (GRAPH.x1 - GRAPH.x0);
const yOfKe = (ev: number): number => GRAPH.yBottom - (ev / KE_AXIS_MAX) * (GRAPH.yBottom - GRAPH.yTop);

export interface PhotoelectricValues {
  metal: string;
  wavelength: number;
  intensity: number;
}

type Metal = (typeof METALS)[keyof typeof METALS];

export type PhotoelectricResult = ReturnType<typeof photoelectric> & { material: Metal; photons: number };

/** Pure physics for this scene. metal is a key of METALS, wavelength in nm, intensity in % (20 to 100). */
export function computePhotoelectric({ metal, wavelength, intensity }: PhotoelectricValues): PhotoelectricResult {
  // The slider value is an arbitrary string, so the lookup may miss (checked right below).
  const material = (METALS as Record<string, Metal | undefined>)[metal];
  if (!material) throw new RangeError(`unknown metal "${metal}"`);
  const photons = Math.max(1, Math.round(intensity / 20)); // one drawn photon per 20 % of intensity: 1 to 5
  return { material, photons, ...photoelectric({ wavelength: wavelength * 1e-9, workFunctionEv: material.workFunction }) };
}

/** Points of a sine wave from x0 to x1 around height y at depth z, for drawing a photon as a short wave. */
function wavePoints(x0: number, x1: number, y: number, z: number, amplitude = 4, period = 16): Vec3[] {
  const points: Vec3[] = [];
  for (let x = x0; x <= x1 + 1e-9; x += 2) points.push([x, y - amplitude * Math.sin(((x - x0) / period) * 2 * Math.PI), z]);
  return points;
}

export function createScene(host: HTMLElement): Scene<PhotoelectricValues> {
  const { root, svg } = mountSvg(host, 'Cahaya menyinari pelat logam dan melepaskan elektron, dengan grafik energi kinetik terhadap frekuensi');

  const energyLabel = svgEl('text', { class: 'qm-strong', x: 10, y: 34 });
  const noEmission = svgEl('text', { class: 'qm-strong qm-halo', x: 130, y: 154, 'text-anchor': 'middle', fill: COLORS.warn });
  noEmission.style.fill = COLORS.warn;
  const bookkeeping = svgEl('text', { class: 'qm-text', x: 200, y: 174, 'text-anchor': 'middle' });

  const line = svgEl('polyline', { fill: 'none', stroke: COLORS.curve, 'stroke-width': 2 });
  const thresholdLine = svgEl('line', { class: 'qm-dim' });
  const thresholdLabel = svgEl('text', { class: 'qm-muted', 'text-anchor': 'middle' });
  const marker = svgEl('circle', { r: 5, stroke: '#78350f', 'stroke-width': 1.2 });

  const ticks = svgEl('g');
  for (const f of [4, 6, 8, 10, 12, 14]) {
    ticks.append(
      svgEl('line', { class: 'qm-tick', x1: xOfF(f), y1: GRAPH.yBottom, x2: xOfF(f), y2: GRAPH.yBottom + 4 }),
      svgEl('text', { class: 'qm-muted', x: xOfF(f), y: GRAPH.yBottom + 15, 'text-anchor': 'middle' }, String(f)),
    );
  }
  for (const ev of [0, 2, 4]) {
    ticks.append(svgEl('text', { class: 'qm-muted', x: GRAPH.x0 - 6, y: yOfKe(ev) + 3.5, 'text-anchor': 'end' }, String(ev)));
  }

  svg.append(
    svgEl('text', { class: 'qm-muted', x: 10, y: 18 }, 'Cahaya menyinari pelat logam'),
    energyLabel,
    noEmission,
    bookkeeping,
    svgEl('text', { class: 'qm-muted', x: GRAPH.x0, y: GRAPH.yTop - 12 }, 'Energi kinetik maksimum terhadap frekuensi'),
    svgEl('line', { class: 'qm-axis', x1: GRAPH.x0, y1: GRAPH.yBottom, x2: GRAPH.x1, y2: GRAPH.yBottom }),
    svgEl('line', { class: 'qm-axis', x1: GRAPH.x0, y1: GRAPH.yTop - 4, x2: GRAPH.x0, y2: GRAPH.yBottom }),
    ticks,
    svgEl('text', { class: 'qm-muted', x: (GRAPH.x0 + GRAPH.x1) / 2, y: GRAPH.yBottom + 28, 'text-anchor': 'middle' }, 'f (× 10¹⁴ Hz)'),
    svgEl('text', { class: 'qm-muted', x: 10, y: GRAPH.yTop + 4 }, 'Ek (eV)'),
    thresholdLine,
    thresholdLabel,
    line,
    marker,
  );

  let values: PhotoelectricValues;
  let calc: PhotoelectricResult;
  let time = 0;

  const picture = createPicture3d(svg, { cx: 200, cy: 92, scale: 1, yaw: 0.2, pitch: 0.22 }, (view) => {
    view.box([PLATE.x + PLATE.width / 2, 0, 0], [PLATE.width, PLATE.height, PLATE.depth], '#94a3b8');
    view.box([PLATE.x + PLATE.width / 2, -PLATE.height / 2 - 3, 0], [PLATE.width + 26, 6, PLATE.depth + 14], '#475569', { bias: -200 });
    view.label([PLATE.x + PLATE.width + 10, 0, 0], 'qm-strong', calc.material.name, { dx: 14, dy: 4, anchor: 'start' });
    // Photons and electrons at the present time; the lanes are staggered over one period.
    const color = photonColor(values.wavelength).css;
    const flight = (PLATE.x - FAR_LEFT) / PHOTON_PACE; // s from the left edge to the plate
    const pace = calc.emitted ? ELECTRON_PACE * Math.sqrt(calc.maxKineticEv / KE_FOR_LONGEST_ARROW) : 0;
    let labelled = false;
    for (let i = 0; i < calc.photons; i += 1) {
      const y = 38 - 58 * (calc.photons === 1 ? 0.5 : i / (calc.photons - 1));
      const z = calc.photons === 1 ? 0 : (((i * 2) % 5) - 2) * 11;
      // the lanes hit the plate one after the other; two periods back is enough to follow an electron across the picture
      const phase = ((i * 2) % 5) / 5;
      for (let back = 0; back < 3; back += 1) {
        const age = ((time / PERIOD + phase) % 1) * PERIOD + back * PERIOD;
        const head = FAR_LEFT + age * PHOTON_PACE;
        if (head <= PLATE.x) {
          const tail = Math.max(FAR_LEFT, head - PHOTON_LENGTH);
          if (head - 10 > tail) view.line(wavePoints(tail, head - 10, y, z), color, 2.2, { bias: 100 });
          view.arrow([head - 11, y, z], [head, y, z], color, 2, { bias: 100 });
          continue;
        }
        const since = age - flight;
        if (since < 0.18) view.face(Array.from({ length: 16 }, (_, k): Vec3 => [PLATE.x - 0.5, y + 7 * Math.sin((k * Math.PI) / 8), z + 7 * Math.cos((k * Math.PI) / 8)]), color, { opacity: 0.6, bias: 90 });
        if (!calc.emitted) continue;
        const along = pace * since;
        const x = PLATE.x - 6 - along;
        const ey = y - along * EXIT_SLOPE;
        if (x < FAR_LEFT || ey < -PLATE.height / 2 - 6) continue;
        view.line([[x, ey, z], [Math.min(PLATE.x, x + 14), ey + 14 * EXIT_SLOPE, z]], COLORS.electron, 1.5, { opacity: 0.6, bias: 110 });
        view.ball([x, ey, z], 4, COLORS.electron, { bias: 120 });
        if (!labelled) {
          view.label([x, ey, z], 'qm-muted', 'elektron', { dx: -7, dy: 11, anchor: 'end' });
          labelled = true;
        }
      }
    }
  }, 'qm-halo', { yaw: 0.35, pitch: [0.1, 0.4] });

  function draw(): void {
    energyLabel.textContent = `Foton: λ = ${formatNumber(values.wavelength, 0)} nm, E = h f = ${formatFixed(calc.photonEv, 2)} eV`;

    noEmission.textContent = '';
    if (calc.emitted) {
      bookkeeping.textContent = `E − φ = ${formatFixed(calc.photonEv, 2)} − ${formatFixed(calc.material.workFunction, 2)} = ${formatFixed(calc.maxKineticEv, 2)} eV`;
    } else {
      noEmission.textContent = 'Tidak ada elektron terlepas';
      bookkeeping.textContent = `E = ${formatFixed(calc.photonEv, 2)} eV < φ = ${formatFixed(calc.material.workFunction, 2)} eV`;
    }
    picture.redraw();

    // Graph: Ek max = h f - phi, starting at the threshold frequency.
    const f0 = calc.thresholdFrequency / 1e14;
    const slopeEvPer14 = (PLANCK_CONSTANT / ELEMENTARY_CHARGE) * 1e14; // h / e in eV per 1e14 Hz
    const fEnd = Math.min(F_MAX, (KE_AXIS_MAX + calc.material.workFunction) / slopeEvPer14);
    line.setAttribute('points', `${xOfF(f0).toFixed(1)},${yOfKe(0).toFixed(1)} ${xOfF(fEnd).toFixed(1)},${yOfKe(slopeEvPer14 * fEnd - calc.material.workFunction).toFixed(1)}`);
    thresholdLine.setAttribute('x1', String(xOfF(f0)));
    thresholdLine.setAttribute('x2', String(xOfF(f0)));
    thresholdLine.setAttribute('y1', String(GRAPH.yBottom));
    thresholdLine.setAttribute('y2', String(yOfKe(2.2)));
    thresholdLabel.setAttribute('x', String(xOfF(f0)));
    thresholdLabel.setAttribute('y', String(yOfKe(2.2) - 4));
    thresholdLabel.textContent = `f₀ = ${formatFixed(f0, 2)}`;
    const f = calc.frequency / 1e14;
    marker.setAttribute('cx', xOfF(f).toFixed(1));
    marker.setAttribute('cy', yOfKe(calc.maxKineticEv).toFixed(1));
    marker.setAttribute('fill', calc.emitted ? COLORS.electron : COLORS.warn);
  }

  function readout(): Readout {
    const sci = (v: number): string => formatSci(v, 2);
    const notVisible = values.wavelength < 380 ? ' Panjang gelombang ini ultraungu (tidak tampak); warnanya hanya penanda.' : '';
    const note = calc.emitted
      ? `Foton berenergi ${formatFixed(calc.photonEv, 2)} eV: sebesar ${formatFixed(calc.material.workFunction, 2)} eV dipakai untuk melepaskan elektron dari logam, sisanya menjadi energi kinetik. Menaikkan intensitas menambah jumlah foton dan elektron (lebih banyak butiran), tetapi energi tiap elektron tidak berubah. Dalam gambar tiap foton dianggap melepas satu elektron berkecepatan maksimum; tempo geraknya hanya skema.${notVisible}`
      : `Energi satu foton lebih kecil daripada fungsi kerja logam, jadi tidak ada elektron yang terlepas, seterang apa pun cahayanya. Perkecil panjang gelombang di bawah ${formatFixed(calc.thresholdWavelength * 1e9, 0)} nm (naikkan frekuensi di atas f₀).${notVisible}`;
    return {
      formulaHtml:
        'E = h f = h c / λ,   E<sub>k maks</sub> = h f − φ<br>' +
        (calc.emitted
          ? `${formatFixed(calc.photonEv, 2)} eV − ${formatFixed(calc.material.workFunction, 2)} eV = <b>${formatFixed(calc.maxKineticEv, 2)}</b> eV`
          : `E = ${formatFixed(calc.photonEv, 2)} eV < φ = ${formatFixed(calc.material.workFunction, 2)} eV → <b>tidak ada elektron</b>`),
      items: [
        { label: 'Logam', value: calc.material.name, unit: '' },
        { label: 'Panjang gelombang (λ)', value: formatNumber(values.wavelength, 0), unit: 'nm' },
        { label: 'Frekuensi (f = c / λ)', value: formatFixed(calc.frequency / 1e14, 2), unit: '× 10¹⁴ Hz' },
        { label: 'Energi satu foton (h f)', value: formatFixed(calc.photonEv, 2), unit: 'eV' },
        { label: 'Fungsi kerja (φ)', value: formatFixed(calc.material.workFunction, 2), unit: 'eV' },
        { label: 'Energi kinetik maksimum', value: formatFixed(calc.maxKineticEv, 2), unit: 'eV' },
        { label: 'Potensial penghenti (V₀ = Ek maks / e)', value: formatFixed(calc.stoppingPotential, 2), unit: 'V' },
        { label: 'Kecepatan maksimum elektron', value: calc.emitted ? sci(calc.maxSpeed) : '0', unit: 'm/s' },
        { label: 'Frekuensi ambang (f₀ = φ / h)', value: formatFixed(calc.thresholdFrequency / 1e14, 2), unit: '× 10¹⁴ Hz' },
        { label: 'Panjang gelombang ambang (λ₀)', value: formatNumber(calc.thresholdWavelength * 1e9, 0), unit: 'nm' },
        { label: 'Intensitas cahaya', value: formatNumber(values.intensity, 0), unit: '%' },
      ],
      note,
    };
  }

  return {
    update(next: PhotoelectricValues) {
      values = next;
      calc = computePhotoelectric(values);
      draw();
      return readout();
    },
    tick(dt) {
      time += dt;
      picture.redraw();
      return readout();
    },
    reset() {
      time = 0;
      picture.resetView();
      if (calc) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
