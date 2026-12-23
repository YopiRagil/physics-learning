// Lanjut level: a laser cavity in 3D. Top: the round full mirror (R1 = 1), the rod of length L and the output mirror R2, with the output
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
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, MEDIA_NOTE, bar, fixed, laserColor, mediumOf, mountSvg, powerText, powerParts, px, photon, rich, sci, sig, sigOrSci, shortName, visibilityText, wavelengthNm } from './view';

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
const CAV = { x0: 40, half: 25, pxPerCm: 12 };
const MIDDLE = 216; // stage x about which the cavity turns
const BEAM_END = 392;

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
  let shown: { four: boolean; R2: number; above: boolean; color: string; beam: number };
  const picture = createPicture3d(svg, { cx: MIDDLE, cy: 58, scale: 1, yaw: 0.2, pitch: 0.22 }, (view) => drawCavity(view), 'ls-halo', { yaw: 0.15, pitch: [0.05, 0.32] });

  function drawCavity(view: View3d): void {
    const { four, R2, above, color, beam } = shown;
    const at = (x: number, y = 0, z = 0): Vec3 => [x - MIDDLE, y, z];
    const rodX0 = CAV.x0 + 12;
    const rodX1 = rodX0 + values.length * CAV.pxPerCm;
    const m2x = rodX1 + 8;
    bar(view, at(CAV.x0), at(CAV.x0 + 6), CAV.half, COLORS.mirror, { bias: -400 });
    bar(view, at(rodX0), at(rodX1), 12, four ? COLORS.yagRod : COLORS.rubyRod, { opacity: 0.5 });
    bar(view, at(m2x), at(m2x + 6), CAV.half, COLORS.mirror, { opacity: 0.25 + 0.7 * R2, bias: 400 });
    if (above) {
      // light bouncing between the mirrors
      for (const y of [-4, 4]) view.line([at(CAV.x0 + 6, y), at(m2x, y)], color, 1.5, { opacity: 0.8, bias: 100, ...(four ? { dash: '4 3' } : {}) });
      const from = CAV.x0 + 8;
      const size = 16;
      const way = m2x - 2 - from - size;
      for (let i = 0; i < PACKETS; i += 1) {
        const s = (time * LIGHT_SPEED + (2 * way * i) / PACKETS) % (2 * way);
        if (s < way) photon(view, at(from + s, 4), size, 0, '#ffffff', { dashed: four });
        else photon(view, at(from + size + (2 * way - s), -4), size, Math.PI, '#ffffff', { dashed: four });
      }
      // the output beam, white marks run along it
      const [start, end] = [at(m2x + 6), at(BEAM_END - 9)];
      view.line([start, end], color, beam, { bias: 500, ...(four ? { dash: '6 8' } : {}) });
      const marks = (time * LIGHT_SPEED) % 24;
      for (let x = m2x + 8 + marks; x < BEAM_END - 18; x += 24) view.line([at(x), at(x + 9)], '#ffffff', Math.max(1, beam / 3), { bias: 501, opacity: 0.55 });
      const wing = beam / 2 + 4;
      view.face([at(BEAM_END), at(BEAM_END - 9, wing), at(BEAM_END - 9, -wing)], color, { bias: 502 });
    } else {
      // spontaneous photons leave the rod in all directions
      for (let i = 0; i < GLOW; i += 1) {
        const clock = time / GLOW_TIME + i / GLOW;
        const birth = Math.floor(clock) * GLOW + i;
        const age = clock % 1;
        const angle = birth * 2.4;
        const x = rodX0 + 6 + (rodX1 - rodX0 - 12) * ((birth * 0.618034) % 1);
        photon(view, at(x + Math.cos(angle) * age * 16, Math.sin(angle) * age * 16, 26 * age * Math.sin(birth * 1.7)), 14, angle, color, { dashed: four, opacity: Math.min(1, 4 * (1 - age)) });
      }
    }
    const under = -CAV.half - 1;
    view.label(at(CAV.x0 + 3, under), 'ls-small', 'R_{1}', { dy: 13 });
    view.label(at(m2x + 3, under), 'ls-small', 'R_{2}', { dy: 13 });
    view.label(at((rodX0 + rodX1) / 2, under), 'ls-small', `L = ${values.length} cm`, { dy: 13 });
  }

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
    shown = { four, R2, above, color: lc, beam: 2 + 12 * Math.sqrt(P / largestPower(m)) };
    picture.redraw();
    if (above) {
      rich(layer, 'ls-text', BEAM_END, 113, `berkas keluar: P = ${powerText(P)}`, 'end', four ? undefined : lc);
      if (four) rich(layer, 'ls-small', BEAM_END, 125, '1064 nm: inframerah, tidak tampak', 'end');
    } else {
      rich(layer, 'ls-text', BEAM_END, 113, atThreshold ? 'tepat di ambang: belum ada berkas' : 'tidak ada berkas: di bawah ambang', 'end', COLORS.loss);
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
      picture.resetView();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
