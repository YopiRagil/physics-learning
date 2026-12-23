// Dasar level: the same magnet dropped through a plastic pipe and a metal pipe. Rings of current in the metal hold it back.
import { draggedFall, draggedTime, GRAVITY, MAGNET, METALS, pipeSpeed, type MetalKey } from '../../../core/physics/eddy-current';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  metal: MetalKey;
  wall: number; // mm
  length: number; // m
}

const TALL = 158; // px, drawn height of both pipes
const RADIUS = 21;
const PIPES = { plastic: -48, metal: 32 };
const GRAPH = { x: 262, y: 62, width: 122, height: 146 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 226, scale: 1, yaw: 0.2, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Magnet jatuh di dalam pipa plastik dan pipa logam, dengan cincin arus pusar di pipa logam', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { metal: 'copper', wall: 2, length: 0.5 };
  let time: number | null = null; // null: a still picture half-way down

  const ring = (x: number, y: number, radius: number): Vec3[] => Array.from({ length: 33 }, (_, i) => [x + radius * Math.cos((i * Math.PI) / 16), y, radius * Math.sin((i * Math.PI) / 16)]);

  const magnet = (x: number, fallen: number) => {
    const y = (TALL - 14) * (1 - fallen);
    view.cylinder([x, y, 0], 12, 7, COLORS.south, { bias: -20 });
    view.cylinder([x, y + 7, 0], 12, 7, COLORS.north, { bias: -19 });
    return y + 7;
  };

  const draw = (): Readout => {
    const metal = METALS[v.metal];
    const steady = pipeSpeed(metal.resistivity, v.wall / 1000);
    const slow = draggedTime(steady, v.length);
    const quick = Math.sqrt((2 * v.length) / GRAVITY);
    const now = time ?? slow / 2;
    const fallen = Math.min(1, draggedFall(steady, now) / v.length);
    const free = Math.min(1, (0.5 * GRAVITY * now * now) / v.length);
    const moving = fallen < 1 && now > 0;

    kit.clear();
    view.face([[-84, 0, -40], [68, 0, -40], [68, 0, 40], [-84, 0, 40]], '#1e293b', { bias: -600, stroke: '#475569' });
    magnet(PIPES.plastic, free);
    const middle = magnet(PIPES.metal, fallen);
    view.cylinder([PIPES.plastic, 0, 0], RADIUS, TALL, COLORS.plastic, { opacity: 0.25, bias: 60, top: 'none' });
    view.cylinder([PIPES.metal, 0, 0], RADIUS + v.wall, TALL, metal.color, { opacity: 0.42, bias: 60, top: 'none' });
    if (moving) {
      // currents run one way below the magnet and the other way above it
      for (const [offset, color, way] of [[-22, COLORS.eddy, 1], [-13, COLORS.eddy, 1], [13, COLORS.eddyBack, -1], [22, COLORS.eddyBack, -1]] as const) {
        const y = middle + offset;
        if (y < 2 || y > TALL) continue;
        const r = RADIUS + v.wall;
        view.line(ring(PIPES.metal, y, r), color, Math.abs(offset) < 20 ? 2.6 : 1.4, { bias: 90, opacity: 0.9 });
        for (const k of [0, 1, 2]) {
          const a = way * now * 3 + (k * 2 * Math.PI) / 3;
          view.ball([PIPES.metal + r * Math.cos(a), y, r * Math.sin(a)], 2.4, color, { bias: 95 });
        }
      }
    }
    view.label([PIPES.plastic, 0, 0], 'k-text', 'plastik', { dy: 26, fill: COLORS.plastic });
    view.label([PIPES.metal, 0, 0], 'k-text', metal.name.toLowerCase(), { dy: 26, fill: metal.color });
    view.paint(kit.layer);

    const span = niceMax(slow);
    const { X, Y } = axes(kit, GRAPH, span, v.length * 100, 'waktu (s)', 'jarak jatuh (cm)');
    const until = Math.min(now, slow);
    const curve = (f: (t: number) => number, end: number) => `M ${Array.from({ length: 41 }, (_, i) => (end * i) / 40).map((t) => `${X(t).toFixed(1)} ${Y(100 * Math.min(v.length, f(t))).toFixed(1)}`).join(' L ')}`;
    kit.path(curve((t) => 0.5 * GRAVITY * t * t, Math.min(now, quick)), COLORS.plastic, 2);
    kit.path(curve((t) => draggedFall(steady, t), until), metal.color, 2.4);
    kit.circle(X(until), Y(100 * v.length * fallen), 4, '#ffffff', '#0f172a');

    kit.text(12, 18, `Pipa ${formatNumber(100 * v.length, 0)} cm`, 'k-strong');
    kit.text(388, 18, `t = ${formatFixed(now, 2)} s`, 'k-text', 'end');
    kit.text(200, 272, `Pipa logam ${formatFixed(slow, 1)} s, pipa plastik ${formatFixed(quick, 2)} s`, 'k-strong', 'middle');
    kit.text(200, 288, 'Cincin kuning dan hijau: arus pusar. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `Laju tetap saat gaya magnet = berat: v = <b>${formatFixed(100 * steady, 1)} cm/s</b>`,
      items: [
        { label: `Waktu jatuh di pipa ${metal.name.toLowerCase()}`, value: formatFixed(slow, 2), unit: 's' },
        { label: 'Waktu jatuh di pipa plastik', value: formatFixed(quick, 2), unit: 's' },
        { label: 'Lebih lambat', value: formatFixed(slow / quick, 1), unit: 'kali' },
        { label: 'Energi yang menjadi panas di pipa', value: formatFixed(1000 * (MAGNET.mass * GRAVITY * v.length - 0.5 * MAGNET.mass * steady ** 2), 1), unit: 'mJ' },
      ],
      note: 'Magnet neodimium 6 g (garis tengah 12,7 mm, tinggi 6,35 mm) di pipa berjari-jari dalam 7,85 mm, tanpa gesekan dan hambatan udara. Garis tengah pipa di gambar tidak berskala dengan panjangnya.',
      done: time !== null && time >= slow,
    };
  };

  const end = () => draggedTime(pipeSpeed(METALS[v.metal].resistivity, v.wall / 1000), v.length);
  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      if (time === null || time >= end()) time = 0;
      time = Math.min(end(), time + dt);
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
