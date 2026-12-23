// Menengah level: a ship maps the sea floor with echo pulses.
import { SOUND_SEA, echoTime } from '../../../core/physics/echo';
import { formatFixed } from '../../../core/format';
import { BEHIND } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';
import { drawFront } from './view';

/** Invented sea floor profile, depth in m at position 0..100. */
const depthAt = (p: number): number => 900 + 350 * Math.sin(p / 11) + 180 * Math.sin(p / 4.3);
/** World px of a position 0..100 and of a depth in m; the sea surface is y = 0. */
const X = (p: number): number => (p - 50) * 3.3;
const Y = (d: number): number => -d * 0.13;
const BOTTOM = -196;
const HALF = 34; // half depth of the block of sea, px

export function createScene(host: HTMLElement): Scene<{ position: number }> {
  const camera: Camera = { cx: 200, cy: 74, scale: 1, yaw: 0.2, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kapal memancarkan bunyi ke dasar laut dan menerima pantulannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.1, 0.38] });
  let position = 30;
  let pulse = 0.3;

  const draw = (): Readout => {
    const depth = depthAt(position);
    const time = echoTime(depth, SOUND_SEA);
    const x = X(position);
    const going = pulse < 0.5;
    const y = Y(depth) * (going ? pulse * 2 : 2 - pulse * 2);
    kit.clear();
    // the sea floor: a strip of rock for every step along the way, and the cut in front of it
    const ridge = Array.from({ length: 51 }, (_, i): [number, number] => [X(i * 2), Y(depthAt(i * 2))]);
    for (let i = 1; i < ridge.length; i++) {
      const [[x0, y0], [x1, y1]] = [ridge[i - 1], ridge[i]];
      const light = 0.95 - 0.3 * Math.tanh((y1 - y0) / (x1 - x0));
      view.face([[x0, y0, HALF], [x1, y1, HALF], [x1, y1, -HALF], [x0, y0, -HALF]], shade('#a16207', light), { bias: BEHIND });
    }
    const cut = (z: number): Vec3[] => [...ridge.map(([px, py]): Vec3 => [px, py, z]), [X(100), BOTTOM, z], [X(0), BOTTOM, z]];
    view.face(cut(HALF), '#713f12', { bias: BEHIND / 2, stroke: '#a16207' });
    for (const side of [0, 100]) {
      // the end of the block that faces the viewer
      if ((side === 0) !== camera.yaw > 0) continue;
      view.face([[X(side), Y(depthAt(side)), HALF], [X(side), Y(depthAt(side)), -HALF], [X(side), BOTTOM, -HALF], [X(side), BOTTOM, HALF]], '#5b330f', { bias: BEHIND / 2 });
      view.face([[X(side), 0, HALF], [X(side), 0, -HALF], [X(side), Y(depthAt(side)), -HALF], [X(side), Y(depthAt(side)), HALF]], '#38bdf8', { opacity: 0.14, bias: 400 });
    }
    view.face([[X(0), 0, HALF], [X(100), 0, HALF], [X(100), 0, -HALF], [X(0), 0, -HALF]], '#38bdf8', { opacity: 0.4, bias: BEHIND / 3 });
    view.face([...ridge.map(([px, py]): Vec3 => [px, py, HALF]), [X(100), 0, HALF], [X(0), 0, HALF]], '#38bdf8', { opacity: 0.14, bias: 400 });

    view.prism([[x - 18, -7], [x + 18, -7], [x + 27, 6], [x - 27, 6]], 0, 20, '#cbd5e1', { bias: 500 });
    view.box([x - 6, 12, 0], [18, 12, 13], '#f8fafc', { bias: 501 });
    view.cylinder([x - 6, 18, 0], 3, 8, '#ef4444', { bias: 502 });
    view.line([[x, -7, 0], [x, Y(depth), 0]], '#f8fafc', 1, { dash: '3 4', bias: 450 });
    drawFront(view, [x, y, 0], [0, going ? -1 : 1, 0], 16, going ? '#38bdf8' : '#f87171', 3, 460);
    view.paint(kit.layer);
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
