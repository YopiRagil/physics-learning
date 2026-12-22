// Lanjut level: a laser cavity. Top: the full mirror (R1 = 1), the rod of length L and the output mirror R2, with the output
// beam whose thickness grows with the output power (no beam at or below threshold). Bottom left: output power against pump rate
// (axis wide enough to show both the threshold and the 300 % pump), the threshold line and the chosen point. Bottom right:
// threshold gain g_th = alpha + ln(1/(R1 R2))/(2L), threshold inversion, threshold pump rate, pump rate, round-trip gain without
// saturation and actual (clamped at 1 above threshold), and the output power. Every number comes from core/physics/laser.ts.
// The 1064 nm beam is infrared and drawn dashed grey, never red. Played, light runs
// to and fro between the mirrors and part of it leaves through R2; below threshold the rod only glows in all directions.
import {
  outputCoupling,
  outputPower,
  photonEnergy,
  photonEnergyEv,
  referencePumpRate,
  rodVolume,
  roundTripGain,
  thresholdGain,
  thresholdInversionFraction,
  thresholdPumpParameter,
  thresholdPumpRate,
  INTERNAL_LOSS,
  ROD_RADIUS,
  type LaserMedium,
} from '../../../core/physics/laser';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, MEDIA_NOTE, fixed, laserColor, mediumOf, mountSvg, powerText, powerParts, px, photon, rich, sci, sig, sigOrSci, shortName, visibilityText, wavelengthNm } from './view';

export interface CavityValues {
  medium: string;
  /** Output mirror reflectivity R2, percent. */
  reflectivity: number;
  /** Rod length, cm. */
  length: number;
  /** Pump rate, percent of the reference threshold pump rate (R2 = 0,9, L = 0,1 m). */
  pump: number;
}

/** Largest pump on the slider, percent of the reference rate. */
const PUMP_MAX = 300;
const CHART = { x: 46, y: 140, width: 180, height: 104 };
/** Pace of the light on screen, px/s, and how long a spontaneous photon is shown, s (both illustrative). */
const LIGHT_SPEED = 70;
const PACKETS = 5;
const GLOW = 8;
const GLOW_TIME = 1.8;
const CAV = { x0: 40, axisY: 60, half: 28, pxPerCm: 12 };

/** Largest output power of a medium over the slider ranges (R2 50..99 %, L 5..20 cm, pump 300 %), for the beam thickness. */
const maxPower = new Map<string, number>();
function largestPower(m: LaserMedium): number {
  const cached = maxPower.get(m.id);
  if (cached !== undefined) return cached;
  const w = (referencePumpRate(m) * PUMP_MAX) / 100;
  let best = 0;
  for (let r = 50; r <= 99; r++) for (let l = 5; l <= 20; l++) best = Math.max(best, outputPower(m, w, r / 100, l / 100));
  maxPower.set(m.id, best);
  return best;
}

export function createScene(host: HTMLElement): Scene<CavityValues> {
  const { root, svg } = mountSvg(
    host,
    'Rongga laser dengan cermin pantul penuh, batang medium, dan cermin keluaran, berkas keluar yang tebalnya mengikuti daya, grafik daya keluar terhadap laju pompa dengan garis ambang, dan besaran ambang laser',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let values: CavityValues;
  let time: number = 0; // s since Mulai

  const render = (): Readout => {
    const m = mediumOf(values.medium);
    const four = m.levels === 4;
    const R2 = Math.round(values.reflectivity) / 100;
    const L = Math.round(values.length) / 100;
    const pumpPct = Math.round(values.pump);
    const ref = referencePumpRate(m);
    const W = (ref * pumpPct) / 100;
    const gth = thresholdGain(R2, L);
    const dth = thresholdInversionFraction(m, R2, L);
    const xth = thresholdPumpParameter(m, R2, L);
    const wth = thresholdPumpRate(m, R2, L);
    const g0 = roundTripGain(m, W, R2, L);
    const P = outputPower(m, W, R2, L);
    const above = P > 0;
    const atThreshold = !above && Math.abs(W - wth) <= 1e-9 * wth;
    const gActual = above ? 1 : g0;
    const coupling = outputCoupling(R2, L);
    const volume = rodVolume(L);
    const lc = laserColor(m);
    const reachable = Number.isFinite(wth);
    layer.replaceChildren();

    // ---- cavity
    rich(layer, 'ls-muted', 8, 13, `Rongga ${shortName(m)}: R_{1} = 100 %, R_{2} = ${values.reflectivity} %, L = ${values.length} cm`);
    const rodX0 = CAV.x0 + 12;
    const rodX1 = rodX0 + values.length * CAV.pxPerCm;
    const m2x = rodX1 + 8;
    const top = CAV.axisY - CAV.half;
    layer.append(svgEl('rect', { x: CAV.x0, y: top, width: 6, height: 2 * CAV.half, fill: COLORS.mirror }));
    layer.append(svgEl('rect', { x: px(m2x), y: top, width: 6, height: 2 * CAV.half, fill: COLORS.mirror, 'fill-opacity': px(0.25 + 0.7 * R2) }));
    layer.append(
      svgEl('rect', {
        x: px(rodX0),
        y: CAV.axisY - 12,
        width: px(rodX1 - rodX0),
        height: 24,
        rx: 3,
        fill: four ? COLORS.yagRod : COLORS.rubyRod,
        'fill-opacity': 0.45,
        stroke: four ? COLORS.yagRod : COLORS.rubyRod,
      }),
    );
    // light bouncing between the mirrors when lasing
    if (above) {
      const attrs: Record<string, string | number> = { x1: CAV.x0 + 6, x2: px(m2x), stroke: lc, 'stroke-width': 1.5, opacity: 0.8 };
      if (four) attrs['stroke-dasharray'] = '4 3';
      layer.append(svgEl('line', { ...attrs, y1: CAV.axisY - 4, y2: CAV.axisY - 4 }), svgEl('line', { ...attrs, y1: CAV.axisY + 4, y2: CAV.axisY + 4 }));
    }
    if (above) {
      const from = CAV.x0 + 8;
      const span = m2x - 2 - from;
      const size = 16;
      const way = span - size;
      for (let i = 0; i < PACKETS; i += 1) {
        const s = (time * LIGHT_SPEED + (2 * way * i) / PACKETS) % (2 * way);
        if (s < way) photon(layer, from + s, CAV.axisY - 4, size, 0, '#ffffff', 0, four);
        else photon(layer, from + size + (2 * way - s), CAV.axisY + 4, size, Math.PI, '#ffffff', 0, four);
      }
    } else {
      for (let i = 0; i < GLOW; i += 1) {
        const clock = time / GLOW_TIME + i / GLOW;
        const birth = Math.floor(clock) * GLOW + i;
        const age = clock % 1;
        const angle = birth * 2.4;
        const start = rodX0 + 6 + (rodX1 - rodX0 - 12) * ((birth * 0.618034) % 1);
        const g = svgEl('g', { opacity: px(Math.min(1, 4 * (1 - age))) });
        photon(g, start + Math.cos(angle) * age * 16, CAV.axisY + Math.sin(angle) * age * 16, 14, angle, lc, 0, four);
        layer.append(g);
      }
    }
    rich(layer, 'ls-small', CAV.x0 + 3, top + 2 * CAV.half + 12, 'R_{1}', 'middle');
    rich(layer, 'ls-small', m2x + 3, top + 2 * CAV.half + 12, 'R_{2}', 'middle');
    rich(layer, 'ls-small', (rodX0 + rodX1) / 2, top + 2 * CAV.half + 12, `L = ${values.length} cm`, 'middle');

    const beamX0 = m2x + 6;
    const beamX1 = 392;
    if (above) {
      const thickness = 2 + 12 * Math.sqrt(P / largestPower(m));
      const attrs: Record<string, string | number> = { x1: px(beamX0), x2: beamX1 - 8, y1: CAV.axisY, y2: CAV.axisY, stroke: lc, 'stroke-width': px(thickness) };
      if (four) attrs['stroke-dasharray'] = '6 3';
      layer.append(svgEl('line', attrs));
      layer.append(svgEl('line', { x1: px(beamX0), x2: beamX1 - 8, y1: CAV.axisY, y2: CAV.axisY, stroke: '#ffffff', 'stroke-width': px(Math.max(1, thickness / 3)), 'stroke-opacity': 0.55, 'stroke-dasharray': '9 15', 'stroke-dashoffset': px(-((time * LIGHT_SPEED) % 24)) }));
      layer.append(svgEl('polygon', { points: `${beamX1},${CAV.axisY} ${beamX1 - 9},${px(CAV.axisY - thickness / 2 - 4)} ${beamX1 - 9},${px(CAV.axisY + thickness / 2 + 4)}`, fill: lc }));
      rich(layer, 'ls-text', beamX1, 112, `berkas keluar: P = ${powerText(P)}`, 'end', four ? undefined : lc);
      if (four) rich(layer, 'ls-small', beamX1, 124, '1064 nm: inframerah, tidak tampak', 'end');
    } else {
      rich(layer, 'ls-text', beamX1, 112, atThreshold ? 'tepat di ambang: belum ada berkas' : 'tidak ada berkas: di bawah ambang', 'end', COLORS.loss);
    }

    // ---- chart of P against W
    const wMax = Math.max((ref * PUMP_MAX) / 100, reachable ? 1.25 * wth : 0);
    const pMax = outputPower(m, wMax, R2, L);
    const { x, y, width, height } = CHART;
    const bottom = y + height;
    const sx = (w: number) => x + (w / wMax) * width;
    const sy = (p: number) => bottom - (pMax > 0 ? (p / pMax) * height : 0);
    rich(layer, 'ls-muted', 8, 134, 'Daya keluar P terhadap laju pompa W');
    layer.append(svgEl('rect', { class: 'ls-frame', x, y, width, height }));
    rich(layer, 'ls-small', x - 3, y + 8, powerText(pMax), 'end');
    rich(layer, 'ls-small', x - 7, bottom + 3, '0', 'end');
    rich(layer, 'ls-small', x, bottom + 14, '0', 'middle');
    rich(layer, 'ls-small', x + width, bottom + 14, sig(wMax, 4), 'middle');
    rich(layer, 'ls-small', x + width / 2, bottom + 22, 'W (s⁻¹)', 'middle');
    if (reachable) {
      const tx = sx(wth);
      layer.append(svgEl('line', { class: 'ls-guide', x1: px(tx), x2: px(tx), y1: y, y2: bottom }));
      rich(layer, 'ls-small', tx - 3, y + 10, 'W_{th}', 'end');
      layer.append(svgEl('polyline', { class: 'ls-curve', stroke: COLORS.curve, points: `${px(x)},${px(bottom)} ${px(tx)},${px(bottom)} ${px(x + width)},${px(sy(pMax))}` }));
    }
    const ptX = sx(W);
    const ptY = sy(P);
    layer.append(svgEl('circle', { cx: px(ptX), cy: px(ptY), r: 4.5, fill: COLORS.point, stroke: '#0f172a', 'stroke-width': 1.5 }));

    // ---- numbers
    const nx = 238;
    const lines: [string, string?][] = [
      [`g_{th} = ${sig(gth, 4)} m⁻¹`],
      [`ΔN_{th}/N = ${sigOrSci(dth, 4)}`],
      [`W_{th} = ${sig(wth, 4)} s⁻¹`],
      [`W = ${sig(W, 4)} s⁻¹ (${pumpPct} %)`],
      [`G tanpa jenuh = ${sigOrSci(g0, 4)}`],
      [above ? 'G aktual = 1 (terkunci)' : `G aktual = ${sigOrSci(g0, 4)}`],
      [`P_{keluar} = ${powerText(P)}`, above ? COLORS.gain : COLORS.loss],
    ];
    lines.forEach(([text, color], i) => rich(layer, 'ls-text', nx, 146 + i * 15, text, 'start', color));

    const status = above
      ? 'Di atas ambang: g terkunci di g_{th}, kelebihan pompa menjadi berkas.'
      : atThreshold
        ? 'Tepat di ambang: penguatan satu putaran = 1, daya keluar masih 0.'
        : 'Di bawah ambang (W < W_{th}): rugi lebih besar dari penguatan, P = 0.';
    rich(layer, 'ls-small', 200, 284, status, 'middle', above ? undefined : COLORS.loss);
    rich(layer, 'ls-small', 200, 296, `Pompa 100 % = ambang rongga acuan (R_{2} = 90 %, L = 10 cm) = ${sig(ref, 4)} s⁻¹`, 'middle');

    const pParts = powerParts(P);
    const pFormula = above
      ? `P = (W − W<sub>th</sub>)(n − N<sub>2,th</sub>) V hν × ${sig(coupling, 4)} = <b>${powerText(P)}</b>`
      : `W = ${sig(W, 4)} s<sup>−1</sup> ${atThreshold ? '=' : '&lt;'} W<sub>th</sub>, jadi <b>P = 0 W</b>`;
    readout = {
      formulaHtml:
        `g<sub>th</sub> = α + ln(1/(R<sub>1</sub>R<sub>2</sub>))/(2L) = ${fixed(INTERNAL_LOSS, 0)} + ln(1/${fixed(R2, 2)})/(2 × ${fixed(L, 2)}) = <b>${sig(gth, 4)} m<sup>−1</sup></b>` +
        `<br>ΔN<sub>th</sub>/N = g<sub>th</sub>/(σ n) = <b>${sigOrSci(dth, 4)}</b>,  W<sub>th</sub> = x<sub>th</sub>/τ = <b>${sig(wth, 4)} s<sup>−1</sup></b>` +
        `<br>G<sub>0</sub> = R<sub>1</sub>R<sub>2</sub> exp(2(g − α)L) = <b>${sigOrSci(g0, 4)}</b>${above ? ' > 1 (aktual terkunci di 1)' : ''}` +
        `<br>${pFormula}`,
      items: [
        { label: 'Medium', value: m.name },
        { label: `Panjang gelombang laser (λ, ${visibilityText(m)})`, value: wavelengthNm(m), unit: 'nm' },
        { label: 'Energi foton laser (hν, joule)', value: sci(photonEnergy(m.wavelength), 4), unit: 'J' },
        { label: 'Energi foton laser (hν, elektronvolt)', value: sig(photonEnergyEv(m.wavelength), 4), unit: 'eV' },
        { label: 'Penguatan ambang (g_th)', value: sig(gth, 4), unit: 'm⁻¹' },
        { label: 'Inversi ambang (ΔN_th/N)', value: sigOrSci(dth, 4) },
        { label: 'Parameter pompa ambang (x_th)', value: sigOrSci(xth, 4) },
        { label: 'Laju pompa ambang (W_th)', value: sig(wth, 4), unit: 's⁻¹' },
        { label: `Laju pompa (W, ${pumpPct} % dari acuan)`, value: sig(W, 4), unit: 's⁻¹' },
        { label: 'Penguatan satu putaran tanpa jenuh (G₀)', value: sigOrSci(g0, 4) },
        { label: 'Penguatan satu putaran aktual', value: above ? '1 (terkunci)' : sigOrSci(gActual, 4) },
        { label: `Volume batang (jari-jari ${fixed(ROD_RADIUS * 1000, 0)} mm)`, value: sci(volume, 4), unit: 'm³' },
        { label: 'Bagian foton yang keluar lewat R₂', value: sig(coupling, 4) },
        { label: 'Daya keluar (P)', value: pParts.value, unit: pParts.unit },
      ],
      note:
        `${MEDIA_NOTE} Rugi dalam α = ${fixed(INTERNAL_LOSS, 0)} m⁻¹ (ilustratif), R₁ = 100 %. Model tunak dengan pompa dan medan seragam, tanpa efisiensi pompa dan tanpa lebar garis; koherensi berkas hanya disebut, tidak dimodelkan. ` +
        (four ? '' : 'Laser rubi nyata umumnya dioperasikan berdenyut; daya yang dihitung adalah daya sesaat model. ') +
        `Tebal berkas di gambar mengikuti akar daya relatif terhadap daya terbesar ${shortName(m)} pada rentang slider (${powerText(largestPower(m))}).`,
    };
    return readout;
  };

  return {
    update(next: CavityValues) {
      values = next;
      time = 0;
      return render();
    },
    tick(dt) {
      time = time + dt;
      return render();
    },
    reset() {
      time = 0;
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
