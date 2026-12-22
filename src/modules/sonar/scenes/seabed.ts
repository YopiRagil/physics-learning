// Menengah level: a ship maps the sea floor with echo pulses.
import { SOUND_SEA, echoTime } from '../../../core/physics/echo';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

/** Invented sea floor profile, depth in m at position 0..100. */
const depthAt = (p: number): number => 900 + 350 * Math.sin(p / 11) + 180 * Math.sin(p / 4.3);
const X = (p: number): number => 30 + p * 3.4;
const Y = (d: number): number => 60 + d * 0.14;

export function createScene(host: HTMLElement): Scene<{ position: number }> {
  const kit = createKit(host, 'Kapal memancarkan bunyi ke dasar laut dan menerima pantulannya');
  let position = 30;
  let pulse = 0.3;

  const draw = (): Readout => {
    const depth = depthAt(position);
    const time = echoTime(depth, SOUND_SEA);
    const x = X(position);
    let floor = `M ${X(0)} 300 `;
    for (let p = 0; p <= 100; p++) floor += `L ${X(p)} ${Y(depthAt(p)).toFixed(1)} `;
    const going = pulse < 0.5;
    const y = 60 + (Y(depth) - 60) * (going ? pulse * 2 : 2 - pulse * 2);
    kit.clear();
    kit.rect(0, 60, 400, 240, 'rgba(56,189,248,0.18)', 'none', 0);
    kit.path(`${floor}L ${X(100)} 300 Z`, '#a16207', 1.5, '#713f12');
    kit.path(`M ${x - 26} 48 L ${x + 26} 48 L ${x + 18} 62 L ${x - 18} 62 Z`, '#e2e8f0', 1.5, '#cbd5e1');
    kit.line(x, 62, x, Y(depth), '#f8fafc', 0.8, '3 4');
    kit.path(`M ${x - 16} ${y} Q ${x} ${y + (going ? 10 : -10)} ${x + 16} ${y}`, going ? '#38bdf8' : '#f87171', 3);
    kit.text(200, 24, `waktu pantul ${formatFixed(time, 2)} s, kedalaman ${formatFixed(depth, 0)} m`, 'k-strong', 'middle');
    return {
      formulaHtml: `kedalaman = v × t / 2 = ${SOUND_SEA} × ${formatFixed(time, 2)} / 2 = <b>${formatFixed(depth, 0)} m</b>`,
      items: [
        { label: 'Waktu pulang-pergi', value: formatFixed(time, 3), unit: 's' },
        { label: 'Kedalaman', value: formatFixed(depth, 0), unit: 'm' },
      ],
      note: 'Cepat rambat di air laut dianggap tetap 1500 m/s. Dasar laut di sini rekaan.',
    };
  };

  return {
    update(values) {
      position = values.position;
      return draw();
    },
    tick(dt) {
      pulse = (pulse + dt / 2.5) % 1;
      return draw();
    },
    reset() {
      pulse = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
