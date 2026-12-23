// Lanjut level: thermal radiation of a grey body of area 1 m² in surroundings at 300 K (Stefan-Boltzmann and Wien). Static
// scene in 3D: the body with its outgoing and incoming radiation, emitted and absorbed power as solid bars on a log scale (stated on
// screen, power spans many powers of ten), and a wavelength bar on a log scale (approximate colors in the visible part) with a marker
// at the Wien peak.
import { formatFixed, formatNumber } from '../../../core/format';
import { visibleColor } from '../../../core/physics/em';
import { STEFAN_BOLTZMANN, WIEN_CONSTANT, netRadiatedPower, radiatedPower, wienPeak } from '../../../core/physics/heat-transfer';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, lightHex, mountSvg, sig4, superscript, toHex, wavelengthText } from './view';

const AREA = 1; // m², fixed
const SURROUNDINGS = 300; // K, fixed
// Picture in px around the middle of the stage; y = 0 is at screen height 150.
const POWER_AXIS = { x0: -78, x1: 172, minExp: 1, maxExp: 8 };
const BARS = { emit: 90, absorb: 57, height: 13, depth: 12 };
const STRIP = { x0: -170, x1: 170, y: -30, height: 20, depth: 26, minExp: -7, maxExp: -4 }; // wavelength 100 nm to 100 µm
const VISIBLE = { from: 380, to: 750, step: 10 }; // nm
const BODY = { at: [-140, 72, 0] as Vec3, radius: 19 };
const DIRECTIONS: Vec3[] = [[0.75, 0.55, 0.36], [-0.7, 0.62, 0.36], [0, -1, 0], [0, 1, 0], [-0.95, -0.3, 0], [0.8, -0.55, 0.25]];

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

  const netLabel = svgEl('text', { class: 'ht-text', x: 10, y: 128 });
  const regionLabel = svgEl('text', { class: 'ht-text', x: 10, y: 240 });
  const formula = svgEl('text', { class: 'ht-text', x: 200, y: 290, 'text-anchor': 'middle' });
  svg.append(
    svgEl('text', { class: 'ht-muted', x: 10, y: 14 }, `Benda abu-abu ${AREA} m² di lingkungan ${SURROUNDINGS} K`),
    svgEl('text', { class: 'ht-muted', x: 10, y: 28 }, 'Daya radiasi dalam watt, skala log: tiap garis 10 kali lipat'),
    netLabel,
    svgEl('text', { class: 'ht-muted', x: 10, y: 141 }, 'Panjang gelombang puncak (hukum Wien), skala log'),
    regionLabel,
    svgEl('text', { class: 'ht-muted', x: 10, y: 256 }, 'Warna pita hanya perkiraan. Benda memancar di banyak panjang'),
    svgEl('text', { class: 'ht-muted', x: 10, y: 269 }, 'gelombang sekaligus; garis putih hanya menandai puncaknya.'),
    formula,
  );

  /** The body with arrows for the emitted (red) and the absorbed (blue) radiation; a darker body has a higher emissivity. */
  function drawBody(view: View3d, emissivity: number): void {
    const grey = 215 - 165 * emissivity;
    view.ball(BODY.at, BODY.radius, toHex([grey, grey, grey]));
    DIRECTIONS.forEach((direction, i) => {
      const along = (r: number): Vec3 => [BODY.at[0] + direction[0] * r, BODY.at[1] + direction[1] * r, BODY.at[2] + direction[2] * r];
      const [near, far] = [along(BODY.radius + 2), along(BODY.radius + 17)];
      if (i % 2 === 0) view.arrow(near, far, COLORS.hot, 2.5);
      else view.arrow(far, near, COLORS.cold, 2.5);
    });
  }

  function drawPowers(view: View3d, emitted: number, absorbed: number): void {
    const back = -BARS.depth / 2;
    const [bottom, top] = [BARS.absorb - BARS.height / 2 - 3, BARS.emit + BARS.height / 2 + 3];
    for (let e = POWER_AXIS.minExp; e <= POWER_AXIS.maxExp; e += 1) {
      const x = powerX(10 ** e);
      view.line([[x, bottom, back], [x, top, back]], '#94a3b8', 0.7, { opacity: 0.5, bias: -100 });
      view.label([x, bottom, back], 'ht-muted', `10${superscript(e)}`, { dy: 13 });
    }
    for (const [y, watt, name, color] of [[BARS.emit, emitted, 'Dipancarkan', COLORS.hot], [BARS.absorb, absorbed, 'Diserap (300 K)', COLORS.cold]] as const) {
      const width = powerX(watt) - POWER_AXIS.x0;
      view.box([POWER_AXIS.x0 + width / 2, y, 0], [width, BARS.height, BARS.depth], color);
      view.label([POWER_AXIS.x0, y + BARS.height / 2, back], 'ht-text', `${name}: ${sig4(watt)} W`, { dy: -3, anchor: 'start' });
    }
  }

  /** Wavelength bar: ultraviolet and infrared dark, the visible part with approximate colors, and a marker at the peak. */
  function drawSpectrum(view: View3d, peak: number): void {
    const { y, height, depth } = STRIP;
    const [top, bottom, front] = [y + height / 2, y - height / 2, depth / 2];
    const [violet, red] = [lambdaX(VISIBLE.from * 1e-9), lambdaX(VISIBLE.to * 1e-9)];
    view.box([(STRIP.x0 + violet) / 2, y, 0], [violet - STRIP.x0, height, depth], '#3b2170');
    view.box([(red + STRIP.x1) / 2, y, 0], [STRIP.x1 - red, height, depth], '#641a1e');
    for (let nm = VISIBLE.from; nm < VISIBLE.to; nm += VISIBLE.step) {
      const [x0, x1] = [lambdaX(nm * 1e-9), lambdaX((nm + VISIBLE.step) * 1e-9)];
      const color = lightHex(nm + VISIBLE.step / 2);
      view.face([[x0, bottom, front], [x1, bottom, front], [x1, top, front], [x0, top, front]], color, { bias: 10 });
      view.face([[x0, top, -front], [x1, top, -front], [x1, top, front], [x0, top, front]], shade(color, 0.8), { bias: 10 });
    }
    const names: [number, number, string][] = [[(STRIP.x0 + violet) / 2, 12, 'ultraungu'], [(violet + red) / 2, 24, 'tampak'], [(red + STRIP.x1) / 2 + 50, 12, 'inframerah']];
    for (const [x, dy, text] of names) view.label([x, bottom, front], 'ht-muted', text, { dy });
    for (const [meters, text] of [[1e-7, '100 nm'], [1e-6, '1 µm'], [1e-5, '10 µm'], [1e-4, '100 µm']] as const) {
      const x = lambdaX(meters);
      view.line([[x, bottom, front], [x, bottom - 4, front]], '#94a3b8', 1.2, { bias: 20 });
      view.label([x, bottom, front], 'ht-muted', text, { dy: 32, anchor: x <= STRIP.x0 ? 'start' : x >= STRIP.x1 ? 'end' : 'middle' });
    }
    const x = lambdaX(peak);
    view.line([[x, bottom, front], [x, top, front], [x, top, -front]], '#f8fafc', 2, { bias: 60 });
    view.prism([[x - 5, top + 9], [x + 5, top + 9], [x, top]], 0, 6, '#f8fafc', { bias: 80 });
    const { value, unit } = wavelengthText(peak);
    view.label([x, top + 9, 0], 'ht-strong', `λmaks = ${value} ${unit}`, { dy: -4 });
  }

  const picture = createPicture3d(svg, { cx: 200, cy: 150, scale: 1, yaw: 0, pitch: 0.3 }, (view) => {
    const r = computeRadiation(values);
    drawBody(view, values.emissivity);
    drawPowers(view, r.emitted, r.absorbed);
    drawSpectrum(view, r.peak);
  }, 'ht-halo', { yaw: 0.12, pitch: [0.18, 0.35] });

  let values: RadiationValues;
  let readout: Readout;

  function update(next: RadiationValues): Readout {
    values = next;
    const { temperature, emissivity } = values;
    const r = computeRadiation(values);
    const peak = wavelengthText(r.peak);
    const peakNm = r.peak * 1e9;

    picture.redraw();
    netLabel.textContent = `Daya bersih ke lingkungan: ${sig4(r.net)} W`;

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
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
