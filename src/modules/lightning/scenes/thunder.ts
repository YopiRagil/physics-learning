// Menengah level: the flash is seen at once, the sound arrives later.
import { SOUND_SPEED, thunderDelay } from '../../../core/physics/lightning';
import { formatFixed } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { drawBolt, drawCloud, drawGround } from './draw';

// World px, y up from the ground; 10 km is 260 px along x.
const LISTENER = 155;
const EAR = 41;
const FRONT = 72; // px, half the height of the drawn piece of the wavefront

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const camera: Camera = { cx: 200, cy: 216, scale: 1, yaw: 0.14, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kilat di kejauhan dan gelombang bunyi guntur yang merambat menuju pengamat', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.08, 0.45] });
  let distance = 2;
  let share = 1;

  const draw = (): Readout => {
    const delay = thunderDelay(distance * 1000);
    const source = LISTENER - 25 - (distance / 10) * 260;
    kit.clear();
    drawGround(view, 372, 120);
    drawCloud(view, camera, [source, 148, 0]);
    drawBolt(view, [source, 104, 0], [source, 0, 0]);
    view.cylinder([LISTENER, 0, 0], 6, 32, '#facc15', { bias: 20 });
    view.ball([LISTENER, EAR, 0], 9, '#facc15', { bias: 24 });
    drawFront(source, share * (LISTENER - source));
    view.paint(kit.layer);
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

  /** The part of the round sound front that faces the listener, as a net of arcs around the flash at ear height. */
  function drawFront(source: number, radius: number): void {
    if (radius < 2) return;
    const reach = Math.min(1, Math.asin(Math.min(1, FRONT / radius)));
    const point = (up: number, side: number): Vec3 => [source + radius * Math.cos(up) * Math.cos(side), Math.max(0, EAR + radius * Math.sin(up)), radius * Math.cos(up) * Math.sin(side)];
    const steps = Array.from({ length: 13 }, (_, i) => -1 + i / 6);
    for (const k of [-1, -0.5, 0, 0.5, 1]) {
      const look = { opacity: k === 0 ? 1 : 0.55 };
      view.line(steps.map((s) => point(s * reach, k * reach)), '#38bdf8', k === 0 ? 2.2 : 1.3, look);
      view.line(steps.map((s) => point(k * reach, s * reach)), '#38bdf8', k === 0 ? 2.2 : 1.3, look);
    }
  }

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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
