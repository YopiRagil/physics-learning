// Builds the Readout (live formula, result items and note) for the kick scene, per level.
import { formatFixed, formatNumber } from '../../../core/format.js';

const IDEAL_NOTE = 'Model ideal: tanpa hambatan udara, spin, atau angin. Bola sungguhan jatuh sedikit lebih dekat.';

/** "diperlambat 57×" / "dipercepat 4,6×", or '' when the playback runs at true speed. */
export function playbackLabel(plan) {
  if (Math.abs(plan.factor - 1) < 0.005) return '';
  if (plan.factor < 1) return `diperlambat ${formatNumber(1 / plan.factor, 1)}×`;
  return `dipercepat ${formatNumber(plan.factor, 1)}×`;
}

/**
 * model: { T, H, R, g, h0, bodyName, angle, v0, vx, vy }
 * state: { t, status, progress, done }  (t in physics seconds; status is a short sentence for the note;
 * progress is the position on the whole timeline, 0..1)
 */
export function buildReadout(level, model, plan, state) {
  const items = [
    { label: 'Waktu di udara', value: formatFixed(model.T, 2), unit: 's' },
    { label: 'Tinggi maksimum', value: formatFixed(model.H, 2), unit: 'm' },
    { label: 'Jangkauan', value: formatFixed(model.R, 2), unit: 'm' },
    { label: 'Waktu sekarang (t)', value: formatFixed(state.t, 2), unit: 's' },
  ];

  const formulaHtml =
    '<b>Horizontal:</b> kecepatan tetap, jadi jarak sama di setiap selang waktu.<br>' +
    '<b>Vertikal:</b> naik makin pelan sampai berhenti di puncak, lalu turun makin cepat.';

  const rescale = playbackLabel(plan);
  const scaleNote = rescale
    ? `Putaran ${rescale} agar nyaman dilihat; penunjuk waktu t tetap detik fisika yang sebenarnya.`
    : '';

  return {
    formulaHtml,
    items,
    note: [state.status, scaleNote, IDEAL_NOTE].filter(Boolean).join(' '),
    progress: state.progress,
    done: state.done,
  };
}
