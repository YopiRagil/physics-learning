// Dasar level: the photoelectric effect. Photons of energy E = h f hit a metal with work function phi. If E > phi the
// metal emits electrons with Ek max = E - phi, otherwise nothing, however bright the light. Intensity only changes the
// number of photons (and electrons). Static scene: it redraws when a slider changes.
import { ELEMENTARY_CHARGE, METALS, PLANCK_CONSTANT } from '../../../core/physics/constants';
import { photoelectric } from '../../../core/physics/quantum';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg, photonColor } from './view';

// Slider ranges (keep in sync with the manifest): wavelength 200 to 700 nm, intensity 20 to 100 % in steps of 20.
const PLATE = { x: 300, y: 40, width: 26, height: 100 };
const PHOTON_X0 = 130;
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

/** Points of a sine wave from x0 to x1 around height y, for drawing a photon as a short wave. */
function wavePoints(x0: number, x1: number, y: number, amplitude = 4, period = 16): string {
  const points: string[] = [];
  for (let x = x0; x <= x1 + 1e-9; x += 2) points.push(`${x.toFixed(1)},${(y + amplitude * Math.sin(((x - x0) / period) * 2 * Math.PI)).toFixed(1)}`);
  return points.join(' ');
}

export function createScene(host: HTMLElement): Scene<PhotoelectricValues> {
  const { root, svg } = mountSvg(host, 'Cahaya menyinari pelat logam dan melepaskan elektron, dengan grafik energi kinetik terhadap frekuensi');

  const plate = svgEl('rect', { x: PLATE.x, y: PLATE.y, width: PLATE.width, height: PLATE.height, fill: '#64748b' });
  const metalLabel = svgEl('text', { class: 'qm-strong', x: PLATE.x + PLATE.width / 2, y: PLATE.y + PLATE.height + 16, 'text-anchor': 'middle' });
  const photonLayer = svgEl('g');
  const electronLayer = svgEl('g');
  const energyLabel = svgEl('text', { class: 'qm-strong', x: 10, y: 34 });
  const noEmission = svgEl('text', { class: 'qm-strong', x: 200, y: 118, 'text-anchor': 'middle', fill: COLORS.warn });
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
    plate,
    metalLabel,
    photonLayer,
    electronLayer,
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

  function draw(): void {
    const color = photonColor(values.wavelength);
    metalLabel.textContent = calc.material.name;
    energyLabel.textContent = `Foton: λ = ${formatNumber(values.wavelength, 0)} nm, E = h f = ${formatFixed(calc.photonEv, 2)} eV`;

    // Photons: wavy lines from the left toward the upper half of the plate.
    photonLayer.replaceChildren();
    for (let i = 0; i < calc.photons; i += 1) {
      const y = PLATE.y + 14 + ((i + 0.5) * 38) / calc.photons;
      photonLayer.append(
        svgEl('polyline', { points: wavePoints(PHOTON_X0, PLATE.x - 4, y), fill: 'none', stroke: color.css, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: arrowPoints(PLATE.x - 14, y, PLATE.x - 2, y, 2), fill: color.css }),
      );
    }

    // Electrons: arrows leaving the lower half of the plate to the left, length growing with the speed (sqrt of Ek).
    electronLayer.replaceChildren();
    noEmission.textContent = '';
    if (calc.emitted) {
      const length = 14 + 46 * Math.sqrt(calc.maxKineticEv / KE_FOR_LONGEST_ARROW);
      for (let i = 0; i < calc.photons; i += 1) {
        const y = PLATE.y + 60 + ((i + 0.5) * 36) / calc.photons;
        electronLayer.append(
          svgEl('polygon', { points: arrowPoints(PLATE.x - 2, y, PLATE.x - 2 - length, y, 2.5), fill: COLORS.electron }),
          svgEl('circle', { cx: PLATE.x - 2 - length - 7, cy: y, r: 3.5, fill: COLORS.electron, stroke: '#78350f', 'stroke-width': 1 }),
        );
      }
      electronLayer.append(svgEl('text', { class: 'qm-muted', x: PLATE.x - 2 - length - 16, y: PLATE.y + 58, 'text-anchor': 'end' }, 'elektron'));
      bookkeeping.textContent = `E − φ = ${formatFixed(calc.photonEv, 2)} − ${formatFixed(calc.material.workFunction, 2)} = ${formatFixed(calc.maxKineticEv, 2)} eV`;
    } else {
      noEmission.textContent = 'Tidak ada elektron terlepas';
      bookkeeping.textContent = `E = ${formatFixed(calc.photonEv, 2)} eV < φ = ${formatFixed(calc.material.workFunction, 2)} eV`;
    }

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
      ? `Foton berenergi ${formatFixed(calc.photonEv, 2)} eV: sebesar ${formatFixed(calc.material.workFunction, 2)} eV dipakai untuk melepaskan elektron dari logam, sisanya menjadi energi kinetik. Menaikkan intensitas menambah jumlah foton dan elektron (lebih banyak panah), tetapi energi tiap elektron tidak berubah. Dalam gambar tiap foton dianggap melepas satu elektron.${notVisible}`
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
      done: true,
    };
  }

  return {
    update(next: PhotoelectricValues) {
      values = next;
      calc = computePhotoelectric(values);
      draw();
      return readout();
    },
    tick() {
      return readout();
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
