// Builds the Readout (live formula, result items and note) for the kick scene, per level.
// Note: Unicode has no subscript y (the look-alike is Greek gamma), so formulas use <sub> tags.
import { formatFixed, formatNumber } from '../../../core/format.js';

const IDEAL_NOTE = 'Model ideal: tanpa hambatan udara, spin, atau angin. Bola sungguhan jatuh sedikit lebih dekat.';

/** "diperlambat 57×" / "dipercepat 4,6×", or '' when the playback runs at true speed. */
export function playbackLabel(plan) {
  if (Math.abs(plan.factor - 1) < 0.005) return '';
  if (plan.factor < 1) return `diperlambat ${formatNumber(1 / plan.factor, 1)}×`;
  return `dipercepat ${formatNumber(plan.factor, 1)}×`;
}

const f2 = (value) => formatFixed(value, 2);

function dasarReadout(model, state) {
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
function menengahReadout(model, state) {
  const sub = (s) => `<sub>${s}</sub>`;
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

/**
 * model: { T, H, R, g, h0, bodyName, angle, v0, vx, vy }
 * state: { t, now, status, progress, done }  (t in physics seconds; now = stateAt(t); status is a short
 * sentence for the note; progress is the position on the whole timeline, 0..1)
 */
export function buildReadout(level, model, plan, state) {
  const part = level === 'dasar' ? dasarReadout(model, state) : menengahReadout(model, state);

  const rescale = playbackLabel(plan);
  const scaleNote = rescale
    ? `Putaran ${rescale} agar nyaman dilihat; penunjuk waktu t tetap detik fisika yang sebenarnya.`
    : '';

  return {
    formulaHtml: part.formulaHtml,
    items: part.items,
    note: [state.status, part.extraNote, scaleNote, IDEAL_NOTE].filter(Boolean).join(' '),
    progress: state.progress,
    done: state.done,
  };
}
