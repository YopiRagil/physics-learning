// Lanjut level: thermal radiation of a grey body of area 1 m² in surroundings at 300 K (Stefan-Boltzmann and Wien). Static
// scene: emitted and absorbed power as bars on a log scale (stated on screen, power spans many powers of ten), and a
// wavelength strip on a log scale (approximate colors in the visible part) with a marker at the Wien peak.
import { formatFixed, formatNumber } from '../../../core/format';
import { visibleColor } from '../../../core/physics/em';
import { STEFAN_BOLTZMANN, WIEN_CONSTANT, netRadiatedPower, radiatedPower, wienPeak } from '../../../core/physics/heat-transfer';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, lightCss, mountSvg, px, superscript, wavelengthText } from './view';

const AREA = 1; // m², fixed
const SURROUNDINGS = 300; // K, fixed
const POWER_AXIS = { x0: 104, x1: 370, minExp: 1, maxExp: 8 };
const BARS = { emit: 42, absorb: 66, h: 15 };
const STRIP = { x0: 30, x1: 370, y: 162, h: 22, minExp: -7, maxExp: -4 }; // wavelength 100 nm to 100 µm

export interface RadiationValues {
  /** Body temperature, K. */
  temperature: number;
  /** Emissivity, 0.1 to 1. */
  emissivity: number;
}

/** Pure physics for this scene (core/physics/heat-transfer.ts). */
export function computeRadiation({ temperature, emissivity }: RadiationValues) {
  const peak = wienPeak(temperature);
  return {
    emitted: radiatedPower(emissivity, AREA, temperature),
    absorbed: radiatedPower(emissivity, AREA, SURROUNDINGS),
    net: netRadiatedPower(emissivity, AREA, temperature, SURROUNDINGS),
    peak,
    color: visibleColor(peak),
  };
}

/** Four significant figures; scientific notation from 100 000 W. E.g. 459.3, 45.93, 893.1, 6.417 × 10⁷, 0. */
export function sig4(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs >= 1e5) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    return `${formatFixed(Number(mantissa), 3)} × 10${superscript(Number(exponent))}`;
  }
  return formatFixed(value, Math.max(0, 3 - Math.floor(Math.log10(abs)))).replace('-', '−');
}

function regionText(color: string | null, peakNm: number): string {
  if (color) return `cahaya tampak (${color})`;
  return peakNm < 380 ? 'ultraungu' : 'inframerah';
}

export function createScene(host: HTMLElement): Scene<RadiationValues> {
  const { root, svg } = mountSvg(host, 'Daya radiasi benda pada skala log dan panjang gelombang puncak pada pita spektrum');

  const powerX = (watt: number): number => {
    const e = Math.min(POWER_AXIS.maxExp, Math.max(POWER_AXIS.minExp, Math.log10(watt)));
    return POWER_AXIS.x0 + ((e - POWER_AXIS.minExp) / (POWER_AXIS.maxExp - POWER_AXIS.minExp)) * (POWER_AXIS.x1 - POWER_AXIS.x0);
  };
  const lambdaX = (meters: number): number => {
    const e = Math.min(STRIP.maxExp, Math.max(STRIP.minExp, Math.log10(meters)));
    return STRIP.x0 + ((e - STRIP.minExp) / (STRIP.maxExp - STRIP.minExp)) * (STRIP.x1 - STRIP.x0);
  };

  svg.append(
    svgEl('text', { class: 'ht-muted', x: 10, y: 14 }, `Benda abu-abu ${AREA} m² di lingkungan ${SURROUNDINGS} K`),
    svgEl('text', { class: 'ht-muted', x: 10, y: 30 }, 'Daya radiasi dalam watt, skala log: tiap garis 10 kali lipat'),
    svgEl('text', { class: 'ht-text', x: 8, y: BARS.emit + 11 }, 'Dipancarkan'),
    svgEl('text', { class: 'ht-text', x: 8, y: BARS.absorb + 11 }, 'Diserap (300 K)'),
  );
  for (let e = POWER_AXIS.minExp; e <= POWER_AXIS.maxExp; e++) {
    const x = powerX(10 ** e);
    svg.append(
      svgEl('line', { class: 'ht-grid', x1: x, x2: x, y1: BARS.emit - 4, y2: BARS.absorb + BARS.h + 4 }),
      svgEl('text', { class: 'ht-muted', x, y: BARS.absorb + BARS.h + 15, 'text-anchor': 'middle' }, `10${superscript(e)}`),
    );
  }
  const emitBar = svgEl('rect', { x: POWER_AXIS.x0, y: BARS.emit, height: BARS.h, fill: COLORS.hot });
  const absorbBar = svgEl('rect', { x: POWER_AXIS.x0, y: BARS.absorb, height: BARS.h, fill: COLORS.cold });
  const emitLabel = svgEl('text', { class: 'ht-strong ht-halo', y: BARS.emit + 11.5 });
  const absorbLabel = svgEl('text', { class: 'ht-strong ht-halo', y: BARS.absorb + 11.5 });
  const netLabel = svgEl('text', { class: 'ht-text', x: 10, y: 124 });
  svg.append(emitBar, absorbBar, emitLabel, absorbLabel, netLabel);

  // Wavelength strip: ultraviolet and infrared shaded, visible part with approximate colors.
  svg.append(
    svgEl('text', { class: 'ht-muted', x: 10, y: 138 }, 'Panjang gelombang puncak (hukum Wien), skala log'),
    svgEl('rect', { x: STRIP.x0, y: STRIP.y, width: lambdaX(380e-9) - STRIP.x0, height: STRIP.h, fill: '#7c3aed', opacity: 0.35 }),
    svgEl('rect', { x: px(lambdaX(750e-9)), y: STRIP.y, width: px(STRIP.x1 - lambdaX(750e-9)), height: STRIP.h, fill: '#991b1b', opacity: 0.45 }),
  );
  for (let nm = 380; nm < 750; nm += 5) {
    const x0 = lambdaX(nm * 1e-9);
    const x1 = lambdaX((nm + 5) * 1e-9);
    svg.append(svgEl('rect', { x: px(x0), y: STRIP.y, width: px(x1 - x0 + 0.4), height: STRIP.h, fill: lightCss(nm + 2.5) }));
  }
  svg.append(
    svgEl('rect', { class: 'ht-frame', x: STRIP.x0, y: STRIP.y, width: STRIP.x1 - STRIP.x0, height: STRIP.h }),
    svgEl('text', { class: 'ht-muted', x: px((STRIP.x0 + lambdaX(380e-9)) / 2), y: STRIP.y + STRIP.h + 12, 'text-anchor': 'middle' }, 'ultraungu'),
    svgEl('text', { class: 'ht-muted', x: px((lambdaX(380e-9) + lambdaX(750e-9)) / 2), y: STRIP.y + STRIP.h + 24, 'text-anchor': 'middle' }, 'tampak'),
    svgEl('text', { class: 'ht-muted', x: px((lambdaX(750e-9) + STRIP.x1) / 2 + 50), y: STRIP.y + STRIP.h + 12, 'text-anchor': 'middle' }, 'inframerah'),
  );
  for (const [meters, text] of [[1e-7, '100 nm'], [1e-6, '1 µm'], [1e-5, '10 µm'], [1e-4, '100 µm']] as const) {
    const x = lambdaX(meters);
    svg.append(
      svgEl('line', { class: 'ht-axis', x1: x, x2: x, y1: STRIP.y + STRIP.h, y2: STRIP.y + STRIP.h + 4 }),
      svgEl('text', { class: 'ht-muted', x, y: STRIP.y + STRIP.h + 36, 'text-anchor': x <= STRIP.x0 ? 'start' : x >= STRIP.x1 ? 'end' : 'middle' }, text),
    );
  }
  const marker = svgEl('line', { y1: STRIP.y - 6, y2: STRIP.y + STRIP.h + 2, stroke: '#f8fafc', 'stroke-width': 2 });
  const markerHead = svgEl('polygon', { fill: '#f8fafc', stroke: '#0f172a', 'stroke-width': 0.6 });
  const markerLabel = svgEl('text', { class: 'ht-strong ht-halo', y: STRIP.y - 9, 'text-anchor': 'middle' });
  const regionLabel = svgEl('text', { class: 'ht-text', x: 10, y: 240 });
  const formula = svgEl('text', { class: 'ht-text', x: 200, y: 290, 'text-anchor': 'middle' });
  svg.append(
    marker, markerHead, markerLabel, regionLabel,
    svgEl('text', { class: 'ht-muted', x: 10, y: 256 }, 'Warna pita hanya perkiraan. Benda memancar di banyak panjang'),
    svgEl('text', { class: 'ht-muted', x: 10, y: 269 }, 'gelombang sekaligus; garis putih hanya menandai puncaknya.'),
    formula,
  );

  let readout: Readout;

  function update(values: RadiationValues): Readout {
    const { temperature, emissivity } = values;
    const r = computeRadiation(values);
    const peak = wavelengthText(r.peak);
    const peakNm = r.peak * 1e9;

    const setBar = (bar: SVGRectElement, label: SVGTextElement, watt: number) => {
      const x = powerX(watt);
      bar.setAttribute('width', px(x - POWER_AXIS.x0));
      const inside = x > 290;
      label.setAttribute('x', px(inside ? x - 4 : x + 4));
      label.setAttribute('text-anchor', inside ? 'end' : 'start');
      label.textContent = `${sig4(watt)} W`;
    };
    setBar(emitBar, emitLabel, r.emitted);
    setBar(absorbBar, absorbLabel, r.absorbed);
    netLabel.textContent = `Daya bersih ke lingkungan: ${sig4(r.net)} W`;

    const x = lambdaX(r.peak);
    marker.setAttribute('x1', px(x));
    marker.setAttribute('x2', px(x));
    markerHead.setAttribute('points', `${px(x - 5)},${STRIP.y - 6} ${px(x + 5)},${STRIP.y - 6} ${px(x)},${STRIP.y + 1}`);
    markerLabel.setAttribute('x', px(Math.min(320, Math.max(80, x))));
    markerLabel.textContent = `λmaks = ${peak.value} ${peak.unit}`;
    regionLabel.textContent = `Puncak di ${regionText(r.color, peakNm)}.`;
    formula.textContent = `P = εσAT⁴ = ${formatFixed(emissivity, 1)} × σ × ${AREA} m² × (${formatFixed(temperature, 0)} K)⁴ = ${sig4(r.emitted)} W`;

    readout = {
      formulaHtml:
        `P = ε σ A T<sup>4</sup> = ${formatFixed(emissivity, 1)} × σ × ${AREA} m² × (${formatFixed(temperature, 0)} K)<sup>4</sup> = <b>${sig4(r.emitted)} W</b><br>` +
        `P<sub>bersih</sub> = ε σ A (T<sup>4</sup> − T<sub>s</sub><sup>4</sup>) = ${sig4(r.emitted)} W − ${sig4(r.absorbed)} W = <b>${sig4(r.net)} W</b><br>` +
        `λ<sub>maks</sub> = b / T = b / ${formatFixed(temperature, 0)} K = <b>${peak.value} ${peak.unit}</b>`,
      items: [
        { label: 'Suhu benda (T)', value: formatFixed(temperature, 0), unit: 'K' },
        { label: 'Suhu benda dalam Celsius (T − 273,15)', value: formatFixed(temperature - 273.15, 2), unit: '°C' },
        { label: 'Emisivitas (ε)', value: formatFixed(emissivity, 1) },
        { label: 'Luas permukaan (A, tetap)', value: String(AREA), unit: 'm²' },
        { label: 'Suhu lingkungan (Ts, tetap)', value: String(SURROUNDINGS), unit: 'K' },
        { label: 'Daya dipancarkan (P = εσAT⁴)', value: sig4(r.emitted), unit: 'W' },
        { label: 'Daya diserap dari lingkungan (εσATs⁴)', value: sig4(r.absorbed), unit: 'W' },
        { label: 'Daya bersih ke lingkungan', value: sig4(r.net), unit: 'W' },
        { label: 'Panjang gelombang puncak (λmaks = b/T)', value: peak.value, unit: peak.unit },
        { label: 'Daerah puncak', value: regionText(r.color, peakNm) },
      ],
      note:
        `Benda abu-abu: emisivitas ε sama untuk semua panjang gelombang, dan benda menyerap radiasi lingkungan dengan ε yang sama. Bar daya memakai skala log karena daya sebanding dengan T⁴: dari 300 K ke 6.000 K daya naik 160.000 kali. Warna pita spektrum hanya perkiraan. σ = ${formatNumber(STEFAN_BOLTZMANN * 1e8, 9)} × 10⁻⁸ W/(m²·K⁴) dan b = ${formatNumber(WIEN_CONSTANT * 1e3, 9)} × 10⁻³ m·K (CODATA 2018).`,
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
