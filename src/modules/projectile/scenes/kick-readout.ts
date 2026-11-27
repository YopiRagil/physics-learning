// Builds the Readout (live formula, result items and note) for the kick scene, per level.
// Note: Unicode has no subscript y (the look-alike is Greek gamma), so formulas use <sub> tags.
import { formatFixed, formatNumber } from '../../../core/format';
import type { Level, Readout, ReadoutItem } from '../../../core/types';
import type { PlaybackPlan } from '../timing';
import { requireLanjut } from './kick-model';
import type { KickModel, KickReadoutState, LanjutKickModel } from './kick-model';

/** The level-specific part of the readout; buildReadout adds the status, scale and ideal-model notes. */
interface ReadoutPart {
  formulaHtml: string;
  items: ReadoutItem[];
  extraNote: string;
}

function idealNote(bodyName: string): string {
  if (bodyName === 'Bulan') {
    return 'Model ideal: tanpa putaran bola (spin). Bulan hampir tanpa udara, jadi tidak ada hambatan udara dan hasilnya mendekati kenyataan.';
  }
  return 'Model ideal: tanpa hambatan udara, spin, atau angin. Tendangan sungguhan jatuh lebih dekat, bisa jauh lebih dekat pada kecepatan tinggi.';
}

/** "diperlambat 57×" / "dipercepat 4,6×" at the base speed (1×), or '' when the flight already fits 2-8 s. */
export function playbackLabel(plan: PlaybackPlan): string {
  if (Math.abs(plan.factor - 1) < 0.005) return '';
  if (plan.factor < 1) return `diperlambat ${formatNumber(1 / plan.factor, 1)}×`;
  return `dipercepat ${formatNumber(plan.factor, 1)}×`;
}

/** Short text under the timer. It names the speed it refers to, because the learner can pick another speed. */
export function playbackViewNote(plan: PlaybackPlan): string {
  const label = playbackLabel(plan);
  return label ? `pada 1×: ${label}` : '';
}

const f2 = (value: number): string => formatFixed(value, 2);

function dasarReadout(model: KickModel, state: KickReadoutState): ReadoutPart {
  return {
    formulaHtml:
      '<b>Horizontal:</b> kecepatan tetap, jadi jarak sama di setiap selang waktu.<br>' +
      '<b>Vertikal:</b> naik makin pelan sampai berhenti di puncak, lalu turun makin cepat.',
    items: [
      { label: 'Waktu di udara', value: f2(model.T), unit: 's' },
      { label: 'Tinggi maksimum', value: f2(model.H), unit: 'm' },
      { label: 'Jangkauan', value: f2(model.R), unit: 'm' },
      { label: 'Waktu sekarang (t)', value: f2(state.t), unit: 's' },
    ],
    extraNote: '',
  };
}

/** Components, x(t), y(t), T, H and R with the live numbers. Valid for a kick from the ground (h0 = 0). */
function menengahReadout(model: KickModel, state: KickReadoutState): ReadoutPart {
  const sub = (s: string): string => `<sub>${s}</sub>`;
  const formulaHtml =
    `v${sub('0x')} = v${sub('0')} cos θ = <b>${f2(model.vx)}</b> m/s &nbsp;·&nbsp; ` +
    `v${sub('0y')} = v${sub('0')} sin θ = <b>${f2(model.vy)}</b> m/s<br>` +
    `x(t) = v${sub('0x')} · t &nbsp;·&nbsp; y(t) = v${sub('0y')} · t − ½ g t²<br>` +
    `T = 2 v${sub('0y')} / g = <b>${f2(model.T)}</b> s &nbsp;·&nbsp; ` +
    `H = v${sub('0y')}² / (2g) = <b>${f2(model.H)}</b> m &nbsp;·&nbsp; ` +
    `R = v${sub('0x')} · T = <b>${f2(model.R)}</b> m`;

  const longest = (model.v0 * model.v0) / model.g; // range at 45 degrees from the ground
  const complement = 90 - model.angle;
  const complementNote =
    complement === model.angle
      ? 'Sudut ini memberi jangkauan terjauh.'
      : `Sudut pelengkap ${formatNumber(complement, 0)}° memberi jangkauan yang sama dengan ${formatNumber(model.angle, 0)}°.`;
  const extraNote =
    `Di ${model.bodyName} dengan kecepatan ini, jangkauan terjauh adalah ${f2(longest)} m pada 45°. ${complementNote}`;

  return {
    formulaHtml,
    items: [
      { label: 'Benda langit', value: model.bodyName, unit: '' },
      { label: 'Percepatan gravitasi (g)', value: f2(model.g), unit: 'm/s²' },
      { label: 'Kecepatan awal horizontal (v₀ₓ)', value: f2(model.vx), unit: 'm/s' },
      { label: 'Kecepatan awal vertikal (v₀y)', value: f2(model.vy), unit: 'm/s' },
      { label: 'Waktu di udara', value: f2(model.T), unit: 's' },
      { label: 'Tinggi maksimum', value: f2(model.H), unit: 'm' },
      { label: 'Jangkauan', value: f2(model.R), unit: 'm' },
      { label: 'Waktu sekarang (t)', value: f2(state.t), unit: 's' },
      { label: 'Kecepatan horizontal sekarang (vₓ)', value: f2(state.now.vx), unit: 'm/s' },
      { label: 'Kecepatan vertikal sekarang (vy)', value: f2(state.now.vy), unit: 'm/s' },
    ],
    extraNote,
  };
}

/** General case with a starting height h0: path equation, landing, and the longest-range angle. */
function lanjutReadout(model: LanjutKickModel, state: KickReadoutState): ReadoutPart {
  const sub = (s: string): string => `<sub>${s}</sub>`;
  const theta = (model.angle * Math.PI) / 180;
  const tan = Math.tan(theta);
  const k = model.g / (2 * model.v0 * model.v0 * Math.cos(theta) ** 2);
  const formulaHtml =
    `T = (v${sub('0y')} + √(v${sub('0y')}² + 2 g h${sub('0')})) / g = <b>${f2(model.T)}</b> s &nbsp;·&nbsp; ` +
    `H = h${sub('0')} + v${sub('0y')}² / (2g) = <b>${f2(model.H)}</b> m &nbsp;·&nbsp; ` +
    `R = v${sub('0x')} · T = <b>${f2(model.R)}</b> m<br>` +
    `y(x) = h${sub('0')} + x tan θ − g x² / (2 v${sub('0')}² cos² θ) = ` +
    `<b>${f2(model.h0)} + ${formatFixed(tan, 3)}·x − ${formatFixed(k, 4)}·x²</b> (m)<br>` +
    `v${sub('mendarat')} = √(v${sub('0')}² + 2 g h${sub('0')}) = <b>${f2(model.landing.speed)}</b> m/s &nbsp;·&nbsp; ` +
    `sudut mendarat = arctan(|v${sub('y')}| / v${sub('x')}) = <b>${f2(model.landing.angleBelowHorizontal)}</b>°<br>` +
    `θ${sub('opt')} = arctan( v${sub('0')} / √(v${sub('0')}² + 2 g h${sub('0')}) ) = <b>${f2(model.thetaOpt)}</b>° ` +
    `&nbsp;→&nbsp; R${sub('maks')} = <b>${f2(model.Ropt)}</b> m`;

  const shortfall = Math.max(0, model.Ropt - model.R);
  const nearOptimal = Math.abs(model.angle - model.thetaOpt) < 0.5;
  const extraNote =
    `Garis putus-putus samar di panggung adalah lintasan pada θopt = ${f2(model.thetaOpt)}°, sudut dengan jangkauan terjauh. ` +
    (nearOptimal
      ? 'Sudut yang kamu pilih hampir sama dengan sudut itu.'
      : `Dengan ${formatNumber(model.angle, 0)}°, jangkauan kurang ${f2(shortfall)} m dari yang terjauh.`) +
    (model.h0 > 0 ? ' Karena ada ketinggian awal, sudut terjauh lebih kecil dari 45°.' : '');

  return {
    formulaHtml,
    items: [
      { label: 'Benda langit', value: model.bodyName, unit: '' },
      { label: 'Percepatan gravitasi (g)', value: f2(model.g), unit: 'm/s²' },
      { label: 'Ketinggian awal (h₀)', value: f2(model.h0), unit: 'm' },
      { label: 'Waktu di udara', value: f2(model.T), unit: 's' },
      { label: 'Tinggi maksimum (di atas tanah)', value: f2(model.H), unit: 'm' },
      { label: 'Jangkauan', value: f2(model.R), unit: 'm' },
      { label: 'Kecepatan mendarat', value: f2(model.landing.speed), unit: 'm/s' },
      { label: 'Sudut mendarat (di bawah horizontal)', value: f2(model.landing.angleBelowHorizontal), unit: '°' },
      { label: 'Sudut jangkauan terjauh (θopt)', value: f2(model.thetaOpt), unit: '°' },
      { label: 'Jangkauan pada θopt', value: f2(model.Ropt), unit: 'm' },
      { label: 'Kurang dari jangkauan terjauh', value: f2(shortfall), unit: 'm' },
      { label: 'Waktu sekarang (t)', value: f2(state.t), unit: 's' },
      { label: 'Kecepatan horizontal sekarang (vₓ)', value: f2(state.now.vx), unit: 'm/s' },
      { label: 'Kecepatan vertikal sekarang (vy)', value: f2(state.now.vy), unit: 'm/s' },
    ],
    extraNote,
  };
}

/**
 * model: { T, H, R, g, h0, bodyName, angle, v0, vx, vy } plus, for Lanjut: landing, thetaOpt, Ropt
 * state: { t, now, status, progress, done }  (t in physics seconds; now = stateAt(t); status is a short
 * sentence for the note; progress is the position on the whole timeline, 0..1)
 */
export function buildReadout(level: Level, model: KickModel, plan: PlaybackPlan, state: KickReadoutState): Readout {
  const part: ReadoutPart =
    level === 'dasar'
      ? dasarReadout(model, state)
      : level === 'menengah'
        ? menengahReadout(model, state)
        : lanjutReadout(requireLanjut(model), state);

  const rescale = playbackLabel(plan);
  const scaleNote = rescale
    ? `Pada kecepatan putar 1×, putaran ${rescale} agar nyaman dilihat; penunjuk waktu t tetap detik fisika yang sebenarnya.`
    : '';

  return {
    formulaHtml: part.formulaHtml,
    items: part.items,
    note: [state.status, part.extraNote, scaleNote, idealNote(model.bodyName)].filter(Boolean).join(' '),
    progress: state.progress,
    done: state.done,
  };
}
