// Menengah level: a clock held at rest at r = x r_s next to a clock far away. One animation second is one unit of far time; the
// near clock advances by the factor sqrt(1 - r_s/r). Hole, rail and clocks are solid. Both readings follow directly from the elapsed time (no integration).
import { formatFixed } from '../../../core/format';
import { timeDilation } from '../../../core/physics/blackhole';
import { animatedScene } from '../../../core/scene-kit';
import { arc } from '../../../core/picture3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, createStage, drawHole } from './view';

// World origin: (200, 178) on the stage, the height of the middle of both clocks.
const HOLE_X = -155;
const HOLE_Y = 118;
const RS_PX = 30; // px per Schwarzschild radius
const CLOCK_R = 42;
const THICK = 18; // px, half the depth of a clock
const UNITS_PER_TURN = 12;

export function createScene(host: HTMLElement): Scene<{ x: number }> {
  const camera: Camera = { cx: 200, cy: 178, scale: 1, yaw: 0, pitch: 0.2 };
  const stage = createStage(host, 'Lubang hitam dengan jam diam di dekatnya, dan perbandingan jam dekat dengan jam jauh', camera);
  const { view } = stage;

  /** Round clock standing upright, facing the viewer. */
  function clock(cx: number, title: string, reading: number, color: string): void {
    const rim = arc([cx, 0, 0], CLOCK_R + 4).slice(0, -1);
    view.prism(rim.map(([x, y]): [number, number] => [x, y]), 0, 2 * THICK, color);
    const hand = (angle: number, r: number): Vec3 => [cx + r * Math.sin(angle), r * Math.cos(angle), THICK];
    view.face(arc([cx, 0, THICK], CLOCK_R), '#0f172a', { bias: 50 });
    for (let i = 0; i < UNITS_PER_TURN; i++) {
      const a = (2 * Math.PI * i) / UNITS_PER_TURN;
      view.line([hand(a, i % 3 === 0 ? CLOCK_R - 9 : CLOCK_R - 5), hand(a, CLOCK_R - 1)], '#94a3b8', 1.5, { bias: 60 });
    }
    view.line([hand(0, 0), hand((2 * Math.PI * reading) / UNITS_PER_TURN, CLOCK_R - 12)], color, 3, { bias: 70 });
    view.ball([cx, 0, THICK], 3, color, { bias: 80 });
    view.label([cx, CLOCK_R + 4, 0], 'bh-strong', title, { dy: -9, fill: color });
    view.label([cx, -CLOCK_R - 4, 0], 'bh-strong', `${formatFixed(reading, 2)} satuan`, { dy: 18 });
  }

  const scene = animatedScene(stage, { x: 2 }, ({ x }, time) => {
    const factor = timeDilation(x);
    const near = time * factor;
    const dotX = HOLE_X + x * RS_PX;
    const f = formatFixed(factor, 4);
    const distance = formatFixed(x, 2);

    stage.clear();
    // a rail along the distance, marked in Schwarzschild radii from the centre of the hole
    view.box([HOLE_X + 5.5 * RS_PX, HOLE_Y - 9, 0], [11 * RS_PX, 4, 16], '#475569', { bias: -200 });
    for (const tick of [2, 4, 6, 8, 10]) {
      const x = HOLE_X + tick * RS_PX;
      view.line([[x, HOLE_Y - 7, -8], [x, HOLE_Y - 7, 8], [x, HOLE_Y - 11, 8]], '#cbd5e1', 1, { bias: -100 });
      view.label([x, HOLE_Y - 11, 8], 'bh-muted', `${tick} r_{s}`, { dy: 11 });
    }
    drawHole(view, camera, [HOLE_X, HOLE_Y, 0], RS_PX);
    view.label([HOLE_X, HOLE_Y - RS_PX, 0], 'bh-muted', 'cakrawala', { dy: 12, fill: COLORS.horizon });
    // the near clock, standing on the rail
    view.box([dotX, HOLE_Y - 5.5, 0], [6, 3, 10], '#94a3b8', { bias: 40 });
    view.ball([dotX, HOLE_Y, 0], 6, COLORS.near, { bias: 50 });
    view.line([[dotX, HOLE_Y + 6, 0], [dotX, HOLE_Y + 30, 0]], COLORS.near, 1, { bias: 50 });
    view.label([Math.max(dotX, -140), HOLE_Y + 30, 0], 'bh-text', `jam dekat: r = ${distance} r_{s}`, { dy: -6, anchor: dotX > 100 ? 'end' : dotX < -80 ? 'start' : 'middle', fill: COLORS.near });
    clock(-90, 'Jam dekat', near, COLORS.near);
    clock(90, 'Jam jauh', time, COLORS.far);
    view.paint(stage.layer);
    stage.label(390, 104, 'jam jauh: jauh di luar gambar →', 'bh-muted', 'end', COLORS.far);
    stage.label(200, 268, `Laju jam dekat = ${f} × laju jam jauh`, 'bh-text', 'middle');
    stage.label(200, 284, 'Satu putaran jarum = 12 satuan waktu', 'bh-muted', 'middle');

    const hint = time === 0 ? 'Tekan Mulai untuk menjalankan kedua jam. ' : '';
    return {
      formulaHtml:
        'Δt<sub>dekat</sub> = Δt<sub>jauh</sub> √(1 − r<sub>s</sub>/r)<br>' +
        `√(1 − 1/${distance}) = <b>${f}</b>`,
      items: [
        { label: 'Jarak jam dekat (r / rₛ)', value: distance },
        { label: 'Faktor waktu', value: f },
        { label: 'Jam jauh', value: formatFixed(time, 2), unit: 'satuan' },
        { label: 'Jam dekat', value: formatFixed(near, 2), unit: 'satuan' },
        { label: 'Selisih kedua jam', value: formatFixed(time - near, 2), unit: 'satuan' },
        { label: 'Waktu jauh untuk 1 satuan jam dekat', value: formatFixed(1 / factor, 3), unit: 'satuan' },
      ],
      note: `${hint}Satu detik animasi = satu satuan waktu jam jauh. Berlaku untuk jam yang ditahan diam, bukan yang jatuh bebas atau mengorbit.`,
    };
  });
  const orbit = attachOrbit(stage.svg, camera, () => void scene.tick(0), { yaw: 0.12, pitch: [0.1, 0.26] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
