// Dasar level: the refrigerant goes round compressor, condenser, expansion valve and evaporator: solid
// parts on one pipe, with the evaporator inside the cold cabinet.
import { BEHIND } from '../../../core/picture3d';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

const PARTS = [
  { name: 'Kompresor', note: 'gas dimampatkan, menjadi panas', color: '#f97316' },
  { name: 'Kondensor', note: 'melepas kalor ke ruangan, mengembun', color: '#ef4444' },
  { name: 'Katup ekspansi', note: 'tekanan turun, menjadi sangat dingin', color: '#38bdf8' },
  { name: 'Evaporator', note: 'menyerap kalor dari makanan, menguap', color: '#60a5fa' },
];

type Point = [number, number];

// Picture in px around the middle of the loop.
const SIDE = 125; // the vertical pipes run at x = -SIDE and x = SIDE
const COIL = { y: 76, half: 17, reach: 72, columns: 9 };

/** Coil from x = from to x = -from at height y: vertical runs joined by short bends. */
function coil(from: number, y: number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < COIL.columns; i += 1) {
    const x = Math.sign(from) * COIL.reach * (1 - (2 * i) / (COIL.columns - 1));
    const up = i % 2 === 0 ? 1 : -1;
    points.push([x, y - up * COIL.half], [x, y + up * COIL.half]);
  }
  return [[from, y], [points[0][0], y], ...points.slice(1, -1), [points[points.length - 1][0], y], [-from, y]];
}

/** The pipe of each part in the direction of flow, in the order of PARTS. */
const PIPES: Point[][] = [
  [[SIDE, -COIL.y], [SIDE, COIL.y]],
  coil(SIDE, COIL.y),
  [[-SIDE, COIL.y], [-SIDE, -COIL.y]],
  coil(-SIDE, -COIL.y),
];

/** Point at a fraction of the length of a pipe. */
function along(pipe: Point[], fraction: number): Vec3 {
  const lengths = pipe.slice(1).map(([x, y], i) => Math.hypot(x - pipe[i][0], y - pipe[i][1]));
  let rest = fraction * lengths.reduce((sum, length) => sum + length, 0);
  let i = 0;
  while (i < lengths.length - 1 && rest > lengths[i]) rest -= lengths[i++];
  const f = Math.min(1, rest / lengths[i]);
  return [pipe[i][0] + (pipe[i + 1][0] - pipe[i][0]) * f, pipe[i][1] + (pipe[i + 1][1] - pipe[i][1]) * f, 0];
}

export function createScene(host: HTMLElement): Scene<{ focus: string }> {
  const camera: Camera = { cx: 200, cy: 141, scale: 1, yaw: 0.2, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Siklus zat pendingin di dalam kulkas: kompresor, kondensor, katup ekspansi, dan evaporator pada satu pipa', camera);
  const scene = animatedScene(kit, { focus: '0' }, ({ focus }, time) => {
    const chosen = Number(focus);
    kit.clear();
    const paint = (part: number) => (part === chosen ? PARTS[part].color : '#64748b');

    // cold cabinet around the evaporator, open grid of wires behind the condenser
    view.box([0, -COIL.y, 0], [190, 56, 60], '#1d4ed8', { bias: BEHIND / 2, opacity: chosen === 3 ? 0.6 : 0.32 });
    view.box([0, COIL.y, -9], [168, 44, 3], paint(1), { bias: -200, opacity: 0.55 });
    PIPES.forEach((pipe, part) => {
      const path = pipe.map(([x, y]): Vec3 => [x, y, 0]);
      view.line(path, '#334155', 8, { bias: -100 });
      view.line(path, part === chosen ? '#facc15' : '#94a3b8', 3, { bias: -99 });
    });
    for (let i = 0; i < 24; i++) {
      const d = (time * 90 + (i * 880) / 24) % 880;
      const [part, fraction] = d < 260 ? [1, d / 260] : d < 440 ? [2, (d - 260) / 180] : d < 700 ? [3, (d - 440) / 260] : [0, (d - 700) / 180];
      view.ball(along(PIPES[part], fraction), 4.5, PARTS[part].color, { bias: -50 });
    }
    // compressor pot and expansion valve sit on the pipe
    view.cylinder([SIDE, -28, 0], 27, 50, paint(0), { bias: 100 });
    view.cylinder([SIDE, -33, 0], 31, 5, '#334155', { bias: 60 });
    view.prism([[-SIDE - 15, 16], [-SIDE + 15, 16], [-SIDE, 0]], 0, 22, paint(2), { bias: 100 });
    view.prism([[-SIDE - 15, -16], [-SIDE + 15, -16], [-SIDE, 0]], 0, 22, paint(2), { bias: 99 });
    for (const x of [-54, 0, 54]) {
      view.arrow([x, COIL.y + 23, 0], [x, COIL.y + 37, 0], '#f87171', 3);
      view.arrow([x + 9, -COIL.y - 30, 34], [x + 9, -COIL.y - 16, 34], '#93c5fd', 3, { bias: 100 });
    }
    const spots: [Vec3, number, 'start' | 'middle' | 'end'][] = [[[SIDE - 34, 0, 0], 0, 'end'], [[0, COIL.y - 22, 0], 14, 'middle'], [[-SIDE + 22, 0, 0], 0, 'start'], [[0, -COIL.y + 28, 0], -14, 'middle']];
    spots.forEach(([at, dy, anchor], i) =>
      view.label(at, i === chosen ? 'k-strong' : 'k-text', PARTS[i].name, { dy: dy + 4, anchor, fill: i === chosen ? '#facc15' : undefined }));
    view.paint(kit.layer);
    kit.text(200, 16, 'kalor keluar ke ruangan ↑', 'k-muted', 'middle');
    kit.text(200, 268, 'kalor masuk dari isi kulkas ↑', 'k-muted', 'middle');
    kit.text(200, 290, `${PARTS[chosen].name}: ${PARTS[chosen].note}`, 'k-strong', 'middle');
    return {
      formulaHtml: `<b>${PARTS[chosen].name}</b>: ${PARTS[chosen].note}`,
      items: [{ label: 'Bagian yang disorot', value: PARTS[chosen].name }],
      note: 'Kulkas tidak "membuat dingin": ia memindahkan kalor dari dalam ke luar dengan bantuan kerja kompresor.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { yaw: 0.2, pitch: [0.1, 0.28] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
