// Dasar level: message signal (from a microphone), carrier (from an oscillator), and the modulated wave (AM or FM) that goes to
// the antenna, each as a ribbon beside the thing it belongs to.
import { arc } from '../../../core/picture3d';
import type { Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { ribbon, signal, turnableScene } from './wave';

const [X0, X1] = [-118, 176]; // px, both ends of the ribbons from the middle of the picture
const DEVICE_X = -156;
const DEPTH = 16;
const ROWS = { message: 98, carrier: 20, output: -84 }; // px, heights of the three signals

function drawDevices(view: View3d): void {
  const x = DEVICE_X;
  // microphone
  view.cylinder([x, ROWS.message - 26, 0], 9, 3, '#64748b');
  view.cylinder([x, ROWS.message - 23, 0], 2.5, 16, '#94a3b8');
  view.cylinder([x, ROWS.message - 8, 0], 6, 14, '#475569');
  view.ball([x, ROWS.message + 13, 0], 9.5, '#cbd5e1', { bias: 5 });
  // oscillator
  view.box([x, ROWS.carrier, 0], [34, 30, 24], '#475569');
  view.line(Array.from({ length: 17 }, (_, i) => [x - 12 + i * 1.5, ROWS.carrier + 7 * Math.sin((i / 8) * Math.PI), 12.5]), '#e2e8f0', 1.8, { bias: 30 });
  // antenna mast
  const foot = ROWS.output - 40;
  view.box([x, foot, 0], [30, 6, 24], '#64748b');
  view.cylinder([x, foot + 3, 0], 2.2, 66, '#cbd5e1');
  view.ball([x, foot + 71, 0], 3.5, '#f87171');
  for (const radius of [9, 17]) view.line(arc([x, foot + 71, 0], radius, 0, 2 * Math.PI, 'level'), '#38bdf8', 1.4, { opacity: 0.8 });
}

export function createScene(host: HTMLElement): Scene<{ type: string; message: number }> {
  return turnableScene(host, 'Sinyal pesan dari mikrofon, gelombang pembawa dari osilator, dan gelombang termodulasi menuju antena', { cx: 200, cy: 148, scale: 1, yaw: 0.12, pitch: 0.3 }, (view, kit, { type, message }, time) => {
    const am = type === 'am';
    const msg = (u: number) => Math.sin(2 * Math.PI * (message * u - time * 0.3));
    const carrier = 2 * Math.PI * 30;
    const out = am
      ? (u: number) => ((1 + 0.7 * msg(u)) / 1.7) * Math.sin(carrier * u - time * 8)
      : (u: number) => Math.sin(carrier * u - time * 8 - (10 / message) * Math.cos(2 * Math.PI * (message * u - time * 0.3)));
    drawDevices(view);
    ribbon(view, signal(X0, X1, ROWS.message, DEPTH / 2, 20, msg), DEPTH, '#4ade80', 2);
    ribbon(view, signal(X0, X1, ROWS.carrier, DEPTH / 2, 18, (u) => Math.sin(carrier * u - time * 8)), DEPTH, '#94a3b8');
    ribbon(view, signal(X0, X1, ROWS.output, DEPTH / 2, 36, out), DEPTH, '#38bdf8');
    view.label([X0, ROWS.message + 32, 0], 'k-muted', 'Sinyal pesan (suara)', { anchor: 'start' });
    view.label([X0, ROWS.carrier + 30, 0], 'k-muted', 'Gelombang pembawa', { anchor: 'start' });
    view.label([X0, ROWS.output + 49, 0], 'k-strong', am ? 'AM: amplitudo mengikuti pesan' : 'FM: frekuensi mengikuti pesan', { anchor: 'start' });
    view.paint(kit.layer);
    return {
      formulaHtml: am ? '<b>AM</b>: amplitudo pembawa diubah, frekuensinya tetap' : '<b>FM</b>: frekuensi pembawa diubah, amplitudonya tetap',
      items: [{ label: 'Jenis modulasi', value: am ? 'Amplitudo (AM)' : 'Frekuensi (FM)' }],
      note: 'Frekuensi pembawa asli jauh lebih tinggi daripada yang digambar.',
    };
  }, { yaw: 0.3, pitch: [0.1, 0.45] });
}
