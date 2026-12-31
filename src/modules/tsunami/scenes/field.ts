// Lanjut level: free dip and rake, the whole sea surface from the numerical model, and a tide gauge at the coast.
import { MESH, seaOf, simulate, type Simulation } from '../../../core/physics/tsunami';
import { quakeEnergy } from '../../../core/physics/seismic';
import { stage } from '../../../core/stage3d';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, project, type Camera, type Vec3 } from '../../../core/view3d';
import { drawCoast, LAND } from './coast';
import { mix } from './mix';
import { CAUTION, COLORS, createPlayer, duration, EXAMPLE_SLOPE, frameAt, LAND_NOTE, meters, phases, results } from './shared';

interface Values {
  magnitude: number;
  distance: number;
  focus: number;
  ocean: number;
  dip: number;
  rake: number;
}

const WIDE = 238;
const BACK = 130;
const TALL = 26;
/** Mesh columns next to the coast where the picture changes from the scale of the open sea to the scale of the land. */
const SHORE = 9;
/** Height in px of a water level in m at the shoreline and on land. */
const shorePx = (level: number): number => Math.max(-7, Math.min(20, level * 3.5));
const BOX = { x: 44, y: 206, width: 340, height: 58 };

/** Part of the picture for the sea and the town, between the title and the graph. */
const ROOM = { left: 14, right: 386, top: 28, bottom: 199 };
/** Corners around everything drawn in 3D: the sea with its waves, then the ground and the roofs of the town. */
const CORNERS: Vec3[] = [-BACK / 2, BACK / 2].flatMap((z): Vec3[] => [
  [-WIDE / 2, 16, z],
  [-WIDE / 2, -16, z],
  [WIDE / 2 + LAND, 38, z],
  [WIDE / 2 + LAND, -10, z],
]);

/** Move and scale the camera so sea and town fit in ROOM from every direction. */
function fit(camera: Camera): void {
  const points = CORNERS.map((corner) => project({ ...camera, cx: 0, cy: 0, scale: 1 }, corner));
  const [left, right] = [Math.min(...points.map((p) => p.x)), Math.max(...points.map((p) => p.x))];
  const [top, bottom] = [Math.min(...points.map((p) => p.y)), Math.max(...points.map((p) => p.y))];
  camera.scale = Math.min(1.1, (ROOM.right - ROOM.left) / (right - left), (ROOM.bottom - ROOM.top) / (bottom - top));
  camera.cx = (ROOM.left + ROOM.right - camera.scale * (left + right)) / 2;
  camera.cy = (ROOM.top + ROOM.bottom - camera.scale * (top + bottom)) / 2;
}

const slipName = (rake: number): string => {
  const [across, up] = [Math.abs(Math.cos((rake * Math.PI) / 180)), Math.sin((rake * Math.PI) / 180)];
  if (Math.abs(up) < 0.26) return 'mendatar';
  const name = up > 0 ? 'naik' : 'turun';
  return across < 0.26 ? name : `miring, ${name}`;
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 168, cy: 118, scale: 1, yaw: 0.35, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Permukaan laut hasil simulasi numerik dan catatan tinggi air di pantai', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.3, 1.1] });
  const player = createPlayer(0.42);
  let v: Values = { magnitude: 8.5, distance: 200, focus: 20, ocean: 4000, dip: 15, rake: 90 };
  let sim: Simulation;
  let most = 1;

  const compute = () => {
    sim = simulate({ magnitude: v.magnitude, focus: v.focus, dip: v.dip, rake: v.rake }, seaOf(v.distance, v.ocean, EXAMPLE_SLOPE));
    // scale of the picture: the largest movement over deep water, so the growth near the coast stays visible
    most = 1e-9;
    for (const frame of sim.mesh) for (let k = 0; k < (MESH.x - 4) * MESH.s; k += 1) most = Math.max(most, Math.abs(frame[k]));
  };
  compute();

  const draw = (): Readout => {
    const { grow, time } = phases(player.progress, sim.duration);
    const frame = frameAt(sim.mesh, time, sim.duration);
    const { source, sea, quake } = sim;
    const { fault } = source;
    const level = (i: number, j: number) => Math.max(-1.6, Math.min(1.6, (frame(i * MESH.s + j) * grow) / most));
    // near the coast the surface runs into the water on land without a step
    const heightAt = (i: number, j: number): number => {
      const near = Math.max(0, 1 - (MESH.x - 1 - i) / SHORE);
      const blend = near * near * (3 - 2 * near);
      return level(i, j) * TALL * (1 - blend) + shorePx(frame(i * MESH.s + j) * grow) * blend;
    };
    const P = (i: number, j: number): Vec3 => [(i / (MESH.x - 1) - 0.5) * WIDE, heightAt(i, j), (j / (MESH.s - 1) - 0.5) * BACK];
    fit(camera);
    kit.clear();
    for (let i = 0; i < MESH.x - 1; i += 1) {
      for (let j = 0; j < MESH.s - 1; j += 1) {
        const h = (level(i, j) + level(i + 1, j + 1)) / 2;
        const fill = h >= 0 ? mix('#0284c7', '#bae6fd', Math.min(1, h)) : mix('#0284c7', '#1e1b4b', -h);
        view.face([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill, { opacity: 0.95 });
      }
    }
    const edge = WIDE / 2;
    const half = BACK / 2;
    const land = frameAt(sim.landMesh, time, sim.duration);
    const flood = Array.from({ length: MESH.s }, (_, j) => ({ z: (j / (MESH.s - 1) - 0.5) * BACK, front: grow < 1 ? 0 : land(2 * j), depth: shorePx(land(2 * j + 1)) }));
    drawCoast(view, { x: edge, half, floor: -10, order: -42, flood });
    // outline of the fault seen from above, cut off at the coast
    const X = (x: number) => ((Math.min(sim.end, x) - sim.left) / (sim.end - sim.left) - 0.5) * WIDE;
    const Z = (s: number) => (s / sim.half) * half;
    const [a, b, w] = [X(fault.top.x), X(fault.bottom.x), Z(fault.length / 2)];
    view.line([[a, 0, -w], [a, 0, w], [b, 0, w], [b, 0, -w], [a, 0, -w]], COLORS.fault, 1.4, { dash: '4 3', bias: 200 });
    view.ball([X(0), 0, 0], 3.5, COLORS.focus, { bias: 210 });
    view.paint(kit.layer);
    kit.text(12, 18, grow < 1 ? 'Dasar laut bergeser' : `${duration(time)} setelah gempa`, 'k-strong', 'start', COLORS.focus);
    kit.text(388, 18, `geser ${slipName(v.rake)}`, 'k-text', 'end');

    // tide gauge
    const top = Math.max(sim.crest.height, -sim.trough.height, 1e-6) * 1.05;
    const T = (t: number) => BOX.x + (t / sim.duration) * BOX.width;
    const Y = (y: number) => BOX.y + BOX.height * (0.5 - y / (2 * top));
    const path = (n: number) => sim.gauge.slice(0, n).map((y, i) => `${i ? 'L' : 'M'} ${T((sim.duration * i) / (sim.gauge.length - 1)).toFixed(1)} ${Y(y * (i || grow >= 1 ? 1 : grow)).toFixed(1)}`).join(' ');
    kit.rect(BOX.x, BOX.y, BOX.width, BOX.height, '#0f172a', '#334155');
    kit.line(BOX.x, Y(0), BOX.x + BOX.width, Y(0), '#64748b', 1);
    kit.path(path(sim.gauge.length), '#475569', 1.2);
    kit.path(path(Math.max(1, Math.round((time / sim.duration) * (sim.gauge.length - 1)) + 1)), COLORS.surface, 2);
    kit.line(T(time), BOX.y, T(time), BOX.y + BOX.height, COLORS.focus, 1);
    kit.text(BOX.x - 4, BOX.y + 9, `${meters(top / 1.05)}`.replace('kurang dari ', '<'), 'k-muted', 'end');
    kit.text(BOX.x - 4, Y(0) + 4, '0 m', 'k-muted', 'end');
    kit.text(BOX.x, BOX.y + BOX.height + 13, '0', 'k-muted', 'middle');
    kit.text(BOX.x + BOX.width / 2, BOX.y + BOX.height + 13, 'tinggi air di pantai terhadap waktu', 'k-muted', 'middle');
    kit.text(BOX.x + BOX.width, BOX.y + BOX.height + 13, duration(sim.duration), 'k-muted', 'end');
    kit.text(200, 294, `Puncak ${meters(sim.crest.height)} m setelah ${duration(sim.crest.time)}`, 'k-strong', 'middle', sim.crest.height >= 0.5 ? COLORS.warn : undefined);

    const rake = (v.rake * Math.PI) / 180;
    const along = fault.slip * Math.cos(rake);
    const updip = fault.slip * Math.sin(rake);
    return {
      formulaHtml: `D<sub>kemiringan</sub> = D sin λ = ${formatFixed(fault.slip, 1)} × sin(${formatNumber(v.rake, 0)}°) = <b>${formatFixed(updip, 1)} m</b>, D<sub>mendatar</sub> = D cos λ = <b>${formatFixed(along, 1)} m</b>`,
      items: [
        ...results(sim),
        { label: 'Air surut paling rendah; setelah', value: `${meters(-sim.trough.height)} m; ${duration(sim.trough.time)}` },
        { label: 'Permukaan laut awal, naik; turun', value: `${meters(source.up)}; ${meters(-source.down)}`, unit: 'm' },
        { label: 'Panjang × lebar patahan', value: `${formatNumber(fault.length, 0)} × ${formatNumber(fault.width, 0)}`, unit: 'km' },
        { label: 'Tepi atas patahan di bawah dasar laut', value: formatNumber(fault.top.depth, 0), unit: 'km' },
        { label: 'Energi tsunami; dibanding energi gelombang gempa', value: `${formatSci(sim.energy, 1)} J; ${formatNumber((100 * sim.energy) / quakeEnergy(quake.magnitude), 2)}%` },
      ],
      note: `${LAND_NOTE} Garis putus merah: patahan dilihat dari atas. Skala tinggi di laut lepas menyesuaikan sendiri, sedangkan di pantai dan darat tetap; ukuran sebenarnya ada di grafik. Laut ${formatNumber(sea.ocean, 0)} m, lereng ${formatNumber(EXAMPLE_SLOPE, 0)} km terakhir. ${CAUTION}`,
      progress: player.progress,
      done: player.done,
    };
  };

  return {
    update(values) {
      v = values;
      compute();
      player.rest();
      return draw();
    },
    tick(dt) {
      player.tick(dt);
      return draw();
    },
    seek(fraction) {
      player.seek(fraction);
      return draw();
    },
    startStory() {
      player.seek(0);
      return draw();
    },
    reset() {
      player.rest();
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
