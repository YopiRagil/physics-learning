// Menengah level: the flash is seen at once, the sound arrives later.
import { SOUND_SPEED, thunderDelay } from '../../../core/physics/lightning';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drawBolt, drawCloud } from './draw';

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const kit = createKit(host, 'Kilat di kejauhan dan gelombang bunyi guntur yang merambat menuju pengamat');
  let distance = 2;
  let share = 1;

  const draw = (): Readout => {
    const delay = thunderDelay(distance * 1000);
    const source = 330 - (distance / 10) * 260;
    kit.clear();
    drawCloud(kit, source, 60);
    drawBolt(kit, source, 100, 230);
    kit.line(0, 230, 400, 230, '#a3e635', 2);
    kit.circle(355, 190, 10, '#facc15');
    kit.line(355, 200, 355, 230, '#facc15', 4);
    const radius = share * (355 - source);
    kit.path(`M ${source} ${190 - radius} A ${radius} ${radius} 0 0 1 ${source} ${190 + radius}`, '#38bdf8', 2);
    kit.text(200, 262, share >= 1 ? `Guntur terdengar setelah ${formatFixed(delay, 1)} s` : `Bunyi dalam perjalanan: ${formatFixed(share * delay, 1)} s`, 'k-strong', 'middle');
    kit.text(200, 284, `Jarak ${formatFixed(distance, 1)} km`, 'k-text', 'middle');
    return {
      formulaHtml: `d = v × t = ${SOUND_SPEED} × ${formatFixed(delay, 1)} = <b>${formatFixed(distance, 1)} km</b>`,
      items: [
        { label: 'Jarak petir', value: formatFixed(distance, 1), unit: 'km' },
        { label: 'Selang kilat ke guntur', value: formatFixed(delay, 1), unit: 's' },
      ],
      note: 'Cahaya tiba hampir seketika. Aturan praktis: sekitar 3 detik untuk 1 km. Waktu animasi dipersingkat.',
      done: share >= 1,
    };
  };

  return {
    update(values) {
      distance = values.distance;
      share = 1;
      return draw();
    },
    tick(dt) {
      if (share >= 1) share = 0;
      share = Math.min(1, share + dt / 4);
      return draw();
    },
    reset() {
      share = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
