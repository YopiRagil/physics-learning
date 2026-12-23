// Dasar level: a shout travels to a wall and comes back.
import { SOUND_AIR, echoTime } from '../../../core/physics/echo';
import { formatFixed } from '../../../core/format';
import { BEHIND, floor } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { drawFront } from './view';

const MOUTH = -156; // px, where the shout starts

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const camera: Camera = { cx: 200, cy: 206, scale: 1, yaw: 0.26, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Orang berteriak ke arah dinding dan gelombang bunyi memantul kembali', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.1, 0.7] });
  let distance = 100;
  let progress = 0.25;

  const draw = (): Readout => {
    const total = echoTime(distance, SOUND_AIR);
    const wall = -110 + (distance / 700) * 270;
    const going = progress < 0.5;
    const x = MOUTH + (wall - MOUTH) * (going ? progress * 2 : 2 - progress * 2);
    const heard = total >= 0.1 ? 'Gema terdengar terpisah' : 'Menyatu dengan suara asli (gaung)';
    kit.clear();
    floor(view, -186, 186, 0, 110, '#4d7c0f');
    view.line([[MOUTH, 0, 0], [wall, 0, 0]], '#d9f99d', 1, { dash: '4 4', bias: BEHIND / 2 });
    for (const z of [-5, 5]) view.box([MOUTH - 12, 14, z], [8, 28, 7], '#1e3a8a');
    view.box([MOUTH - 12, 43, 0], [11, 30, 20], '#facc15', { bias: 1 });
    view.ball([MOUTH - 12, 68, 0], 10, '#fcd9b6', { bias: 2 });
    view.box([wall + 7, 55, 0], [14, 110, 96], '#94a3b8');
    for (let i = 0; i < 3; i++) {
      const place = x + (going ? -i * 10 : i * 10);
      if (place > MOUTH && place < wall) drawFront(view, [place, 66, 0], going ? [1, 0, 0] : [-1, 0, 0], 28, going ? '#38bdf8' : '#f87171', 3 - i * 0.8);
    }
    view.paint(kit.layer);
    kit.text(200, 40, going ? 'bunyi pergi' : 'pantulan kembali', 'k-strong', 'middle');
    kit.text(200, 266, `Jarak ${distance} m, waktu pulang-pergi ${formatFixed(total, 2)} s`, 'k-strong', 'middle');
    kit.text(200, 286, heard, 'k-text', 'middle');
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
