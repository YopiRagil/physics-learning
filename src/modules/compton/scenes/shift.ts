// Dasar level: wavelength shift of a photon scattered by an electron. Top: the collision, with wave periods in the ratio of the two
// wavelengths. Bottom: two wavelength bars on one axis that starts at zero, drawn to scale (the shift of visible light is too small
// to see and is reported in words, never exaggerated). Numbers come from core/physics/compton.ts. Played, the photon
// flies in, hits the electron, and the longer wave appears only after the collision.
import { lightRgb } from '../../../core/color';
import {
  COMPTON_WAVELENGTH,
  photonEnergy,
  photonWavelength,
  recoilAngle,
  relativeShift,
  scatteredEnergy,
  scatteredWavelength,
  toEv,
  wavelengthShift,
} from '../../../core/physics/compton';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, HIT, LIFT_FROM, RUN, MODEL_NOTE, type CollisionDrawing, cosText, drawCollision, fixed, fromKev, line, mountSvg, ratio, rect, rich } from './view';

export interface ShiftValues {
  /** "visible", "xray" or "gamma". */
  source: string;
  /** Scattering angle, degrees. */
  angle: number;
}

interface Source {
  name: string;
  /** Wavelength, m. */
  wavelength: number;
  /** Unit of the wavelengths, its size in m, decimals shown. */
  unit: string;
  unitSize: number;
  digits: number;
  /** Unit of the photon energies, its size in eV, decimals shown. */
  energyUnit: string;
  energySize: number;
  energyDigits: number;
  /** End and tick step of the wavelength axis, in `unit`. */
  axisMax: number;
  axisStep: number;
  /** Drawn period of the incident wave, px. */
  period: number;
}

const GREEN_NM = 550;
const SOURCES: Record<string, Source> = {
  visible: { name: 'Cahaya hijau', wavelength: GREEN_NM * 1e-9, unit: 'nm', unitSize: 1e-9, digits: 6, energyUnit: 'eV', energySize: 1, energyDigits: 6, axisMax: 600, axisStep: 100, period: 12 },
  xray: { name: 'Sinar-X', wavelength: 71.1e-12, unit: 'pm', unitSize: 1e-12, digits: 4, energyUnit: 'keV', energySize: 1000, energyDigits: 4, axisMax: 80, axisStep: 20, period: 12 },
  gamma: { name: 'Sinar gamma', wavelength: photonWavelength(fromKev(662)), unit: 'pm', unitSize: 1e-12, digits: 4, energyUnit: 'keV', energySize: 1000, energyDigits: 3, axisMax: 8, axisStep: 2, period: 7 },
};

const BAR = { x0: 134, x1: 384, yIn: 208, yOut: 226, height: 12, axisY: 244 };

export function createScene(host: HTMLElement): Scene<ShiftValues> {
  const { root, svg } = mountSvg(
    host,
    'Foton datang dari kiri mengenai elektron, foton hambur menyimpang dengan sudut theta dan elektron terpental, disertai dua batang panjang gelombang pada sumbu yang sama',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let collision: CollisionDrawing;
  const picture = createPicture3d(svg, { cx: 142, cy: 121, scale: 1, yaw: 0.16, pitch: 0.2 }, (view) => drawCollision(view, collision), 'cp-halo', { yaw: 0.35, pitch: [0.1, 0.35] });
  let readout: Readout;
  let values: ShiftValues;
  let time: number | null = null; // s since Mulai; null shows the finished picture

  const render = (): Readout => {
    const visible = values.source === 'visible';
    const s = SOURCES[values.source] ?? SOURCES.xray;
    const theta = values.angle;
    const none = theta === 0;
    const energy = photonEnergy(s.wavelength);
    const shift = wavelengthShift(theta);
    const out = scatteredWavelength(s.wavelength, theta);
    const rel = relativeShift(s.wavelength, theta);
    const lambda = fixed(s.wavelength / s.unitSize, s.digits);
    const lambdaOut = fixed(out / s.unitSize, s.digits);
    const shiftPm = none ? '0' : fixed(shift * 1e12, 4);
    const energyIn = fixed(toEv(energy) / s.energySize, s.energyDigits);
    const energyOut = fixed(toEv(scatteredEnergy(energy, theta)) / s.energySize, s.energyDigits);
    const green = `#${lightRgb(GREEN_NM).map((part) => part.toString(16).padStart(2, '0')).join('')}`;
    const colorIn = visible ? green : COLORS.photonIn;
    const colorOut = visible ? green : COLORS.photonOut;

    const moment = time === null ? 1 : Math.min(1, time / RUN);
    layer.replaceChildren();
    // what is only known after the collision
    const after = svgEl('g', { opacity: moment < HIT && !none ? 0.12 : 1 });
    layer.append(after);

    // ---- collision
    collision = {
      photonLength: 80,
      electronLength: 46,
      periodIn: s.period,
      periodOut: (s.period * out) / s.wavelength,
      colorIn,
      colorOut,
      theta,
      phi: recoilAngle(energy, theta),
      labelIn: 'foton datang',
      labelOut: 'foton hambur',
      labelElectron: 'elektron',
      noRecoil: 'tidak ada hamburan, elektron tetap diam',
      showPhi: false,
      moment,
    };
    picture.redraw();
    rich(layer, 'cp-strong', 392, 16, s.name, 'end', colorIn);
    rich(layer, 'cp-strong', 392, 32, `θ = ${theta}°`, 'end', COLORS.angle);
    rich(layer, 'cp-text', 392, 146, `E = ${energyIn} ${s.energyUnit}`, 'end');
    rich(after, 'cp-text', 392, 161, `E' = ${energyOut} ${s.energyUnit}`, 'end');
    rich(after, 'cp-text', 392, 176, `Δλ/λ = ${ratio(rel)}`, 'end', COLORS.shift);

    // ---- wavelength bars, both from zero on one axis
    const xOf = (v: number) => BAR.x0 + (v / s.axisMax) * (BAR.x1 - BAR.x0);
    const xIn = xOf(s.wavelength / s.unitSize);
    const xOut = xOf(out / s.unitSize);
    rich(layer, 'cp-muted', 8, 199, 'Panjang gelombang pada sumbu yang sama');
    rich(layer, 'cp-text', 8, BAR.yIn + 10, `λ = ${lambda} ${s.unit}`);
    rich(after, 'cp-text', 8, BAR.yOut + 10, `λ' = ${lambdaOut} ${s.unit}`);
    rect(layer, BAR.x0, BAR.yIn, xIn - BAR.x0, BAR.height, colorIn);
    rect(after, BAR.x0, BAR.yOut, xIn - BAR.x0, BAR.height, colorOut);
    rect(after, xIn, BAR.yOut, xOut - xIn, BAR.height, COLORS.shift);
    line(layer, 'cp-axis', BAR.x0, BAR.axisY, BAR.x1, BAR.axisY);
    for (let v = 0; v <= s.axisMax; v += s.axisStep) {
      line(layer, 'cp-axis', xOf(v), BAR.axisY, xOf(v), BAR.axisY + 4);
      rich(layer, 'cp-muted', xOf(v), BAR.axisY + 14, String(v), 'middle');
    }
    rich(layer, 'cp-muted', 8, BAR.axisY + 14, `sumbu dalam ${s.unit}`);
    const shiftLine = none
      ? 'Δλ = 0: panjang gelombang tidak berubah.'
      : xOut - xIn < 1
        ? `Δλ = ${shiftPm} pm: terlalu kecil untuk terlihat pada batang ini.`
        : `Δλ = ${shiftPm} pm (bagian merah muda), digambar sesuai skala.`;
    rich(after, 'cp-text', 8, 276, shiftLine, 'start', COLORS.shift);
    rich(layer, 'cp-muted', 8, 292, "Jarak antarpuncak gelombang di gambar mengikuti perbandingan λ dan λ'.");

    const comptonPm = fixed(COMPTON_WAVELENGTH * 1e12, 4);
    const effect = none
      ? 'Pada θ = 0° foton berjalan lurus: tidak ada hamburan, dan elektron tetap diam. '
      : visible
        ? "Pergeseran relatifnya hanya beberapa per sejuta atau kurang, jadi λ dan λ' tampak sama. Pergeseran Δλ sendiri sama besar dengan pada sinar-X dan sinar gamma untuk sudut yang sama. "
        : "Foton hambur mempunyai panjang gelombang lebih besar dan energi lebih kecil. Selisih energinya diterima elektron. ";
    readout = {
      formulaHtml:
        `Δλ = λ<sub>C</sub> (1 − cos θ) = ${comptonPm} pm × (1 − ${cosText(theta)}) = <b>${shiftPm} pm</b>` +
        `<br>λ' = λ + Δλ = <b>${lambdaOut} ${s.unit}</b>`,
      items: [
        { label: 'Sudut hamburan (θ)', value: String(theta), unit: '°' },
        { label: 'Panjang gelombang foton datang (λ)', value: lambda, unit: s.unit },
        { label: 'Pergeseran panjang gelombang (Δλ)', value: shiftPm, unit: 'pm' },
        { label: "Panjang gelombang foton hambur (λ')", value: lambdaOut, unit: s.unit },
        { label: 'Pergeseran relatif (Δλ/λ)', value: ratio(rel) },
        { label: 'Energi foton datang (E)', value: energyIn, unit: s.energyUnit },
        { label: "Energi foton hambur (E')", value: energyOut, unit: s.energyUnit },
      ],
      note: `${effect}${!none && energyIn === energyOut ? 'Selisih energinya terlalu kecil untuk tampak pada angka ini. ' : ''}${theta >= LIFT_FROM ? 'Foton hambur digeser sedikit ke atas supaya tidak menutupi foton datang. ' : ''}${visible ? '' : 'Warna sinar pada gambar hanya penanda, karena sinar ini tidak tampak oleh mata. '}Skala gelombang berbeda untuk tiap sumber, dan panjang panah elektron tidak menunjukkan lajunya. ${MODEL_NOTE}`,
      done: time !== null && moment === 1,
    };
    return readout;
  };

  return {
    update(next: ShiftValues) {
      values = next;
      time = null;
      return render();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return render();
    },
    reset() {
      time = null;
      picture.resetView();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
