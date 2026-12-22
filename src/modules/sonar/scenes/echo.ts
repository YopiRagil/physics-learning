// Dasar level: a shout travels to a wall and comes back.
import { SOUND_AIR, echoTime } from '../../../core/physics/echo';
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const kit = createKit(host, 'Orang berteriak ke arah dinding dan gelombang bunyi memantul kembali');
  let distance = 100;
  let progress = 0.25;

  const draw = (): Readout => {
    const total = echoTime(distance, SOUND_AIR);
    const wall = 90 + (distance / 700) * 280;
    const going = progress < 0.5;
    const x = 50 + (wall - 50) * (going ? progress * 2 : 2 - progress * 2);
    const heard = total >= 0.1 ? 'Gema terdengar terpisah' : 'Menyatu dengan suara asli (gaung)';
    kit.clear();
    kit.line(10, 220, 390, 220, '#a3e635', 2);
    kit.circle(40, 170, 10, '#facc15');
    kit.line(40, 180, 40, 220, '#facc15', 4);
    kit.rect(wall, 100, 14, 120, '#94a3b8');
    for (let i = 0; i < 3; i++) {
      const cx = x + (going ? -i * 10 : i * 10);
      kit.path(`M ${cx} 140 Q ${cx + (going ? 14 : -14)} 170 ${cx} 200`, going ? '#38bdf8' : '#f87171', 3 - i * 0.8);
    }
    kit.text(200, 60, going ? 'bunyi pergi' : 'pantulan kembali', 'k-strong', 'middle');
    kit.text(200, 250, `Jarak ${distance} m, waktu pulang-pergi ${formatFixed(total, 2)} s`, 'k-strong', 'middle');
    kit.text(200, 272, heard, 'k-text', 'middle');
    return {
      formulaHtml: `t = 2d / v = 2 × ${distance} / ${SOUND_AIR} = <b>${formatFixed(total, 2)} s</b>`,
      items: [
        { label: 'Waktu pantul', value: formatFixed(total, 2), unit: 's' },
        { label: 'Yang terdengar', value: heard },
      ],
      note: 'Bunyi menempuh jarak dua kali: pergi dan kembali. Animasi diperlambat.',
    };
  };

  return {
    update(values) {
      distance = values.distance;
      return draw();
    },
    tick(dt) {
      progress = (progress + dt / 3) % 1;
      return draw();
    },
    reset() {
      progress = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
