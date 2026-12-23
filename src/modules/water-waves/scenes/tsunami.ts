// Dasar level: a tsunami crosses a deep ocean and climbs the slope to the coast. It slows down, gets shorter and grows.
import { greenHeight, longWaveSpeed, SEA, seaDepth, tsunamiTime } from '../../../core/physics/water-waves';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  ocean: number;
  height: number;
  period: number; // minutes
}

const LENGTH = SEA.flat + SEA.slope;
const WIDE = 330; // px for LENGTH
const DEEP = 88; // px for 6000 m
const DEPTH = 34; // px, half width of the strip
const TALL = 7; // px per metre of wave height
const PLAY = 12;
const STEPS = 150;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 192, cy: 138, scale: 1, yaw: 0.16, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Tsunami bergerak dari laut dalam ke pantai: makin dangkal, makin lambat dan makin tinggi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { ocean: 4000, height: 0.5, period: 20 };
  let played: number | null = null; // s on screen; null: a still picture on the way

  const X = (x: number) => (x / LENGTH - 0.5) * WIDE;
  const bed = (x: number) => (-seaDepth(x, v.ocean) / 6000) * DEEP;

  const draw = (): Readout => {
    const arrival = tsunamiTime(LENGTH, v.ocean);
    const time = ((played ?? 0.5 * PLAY) / PLAY) * arrival;
    const period = v.period * 60;
    // crest position: the inverse of tsunamiTime
    let low = 0;
    let high = LENGTH;
    for (let i = 0; i < 50; i += 1) {
      const mid = (low + high) / 2;
      if (tsunamiTime(mid, v.ocean) < time) low = mid;
      else high = mid;
    }
    const crest = high;
    const depth = seaDepth(crest, v.ocean);
    const speed = longWaveSpeed(depth);
    const height = greenHeight(v.height, v.ocean, depth);
    const level = (x: number) => {
      const u = (time - tsunamiTime(x, v.ocean)) / period;
      return Math.abs(u) < 0.5 ? greenHeight(v.height, v.ocean, seaDepth(x, v.ocean)) * Math.cos(Math.PI * u) ** 2 : 0;
    };

    kit.clear();
    const xs = Array.from({ length: STEPS + 1 }, (_, i) => (LENGTH * i) / STEPS);
    const front = (f: (x: number) => number, z: number): Vec3[] => xs.map((x) => [X(x), f(x), z]);
    const surface = (x: number) => level(x) * TALL;
    const floor = -DEEP - 8;
    // ground body, water body and the moving surface
    view.face([...front(bed, DEPTH), [X(LENGTH), floor, DEPTH], [X(0), floor, DEPTH]], COLORS.bed, { bias: 40 });
    view.face([...front(surface, DEPTH), ...front(bed, DEPTH).reverse()], COLORS.water, { bias: 41, opacity: 0.8 });
    for (let i = 0; i < STEPS; i += 1) {
      const [a, b] = [surface(xs[i]), surface(xs[i + 1])];
      const tilt = Math.max(-1, Math.min(1, (b - a) / 3));
      const shade = tilt > 0.02 ? '#0ea5e9' : tilt < -0.02 ? '#7dd3fc' : COLORS.surface;
      view.face([[X(xs[i]), a, -DEPTH], [X(xs[i + 1]), b, -DEPTH], [X(xs[i + 1]), b, DEPTH], [X(xs[i]), a, DEPTH]], shade, { opacity: 0.85 });
    }
    // beach
    view.face([[X(LENGTH), 0, -DEPTH], [X(LENGTH) + 22, 9, -DEPTH], [X(LENGTH) + 22, 9, DEPTH], [X(LENGTH), 0, DEPTH]], COLORS.sand, { bias: 42 });
    view.face([[X(LENGTH), 0, DEPTH], [X(LENGTH) + 22, 9, DEPTH], [X(LENGTH) + 22, floor, DEPTH], [X(LENGTH), floor, DEPTH]], COLORS.bed, { bias: 43 });
    // greatest height along the way
    view.line(front((x) => greenHeight(v.height, v.ocean, seaDepth(x, v.ocean)) * TALL, DEPTH), COLORS.orbit, 1.3, { dash: '4 3', bias: 80 });
    view.label([X(0), bed(0) / 2, DEPTH], 'k-text', `${formatNumber(v.ocean, 0)} m`, { dx: 34, dy: 4 });
    view.label([X(LENGTH) + 4, -26, DEPTH], 'k-text', 'pantai');
    view.label([X(crest), height * TALL, 0], 'k-strong', `${formatFixed(height, 1)} m`, { dy: -14, fill: COLORS.orbit });
    view.paint(kit.layer);

    kit.text(12, 18, `Kelajuan ${formatNumber(speed * 3.6, 0)} km/jam`, 'k-strong', 'start', COLORS.surface);
    kit.text(388, 18, `t = ${formatNumber(time / 60, 0)} menit`, 'k-text', 'end');
    kit.text(12, 34, `laut di sini ${formatNumber(depth, 0)} m, panjang gelombang ${formatNumber((speed * period) / 1000, 0)} km`, 'k-text');
    const coast = greenHeight(v.height, v.ocean, SEA.shore);
    kit.text(200, 272, `Dari ${formatNumber(v.height, 1)} m di laut dalam menjadi ${formatFixed(coast, 1)} m di air sedalam 10 m`, 'k-strong', 'middle');
    kit.text(200, 288, 'Garis kuning: tinggi puncak. Tinggi dilebihkan. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = √(g h) = √(9,81 × ${formatNumber(depth, 0)}) = <b>${formatNumber(speed, 1)} m/s</b>`,
      items: [
        { label: 'Kelajuan di laut dalam', value: formatNumber(longWaveSpeed(v.ocean) * 3.6, 0), unit: 'km/jam' },
        { label: 'Kelajuan di air sedalam 10 m', value: formatNumber(longWaveSpeed(SEA.shore) * 3.6, 0), unit: 'km/jam' },
        { label: 'Panjang gelombang di laut dalam; di air 10 m', value: `${formatNumber((longWaveSpeed(v.ocean) * period) / 1000, 0)}; ${formatNumber((longWaveSpeed(SEA.shore) * period) / 1000, 1)}`, unit: 'km' },
        { label: 'Waktu tempuh 500 km', value: formatNumber(arrival / 60, 0), unit: 'menit' },
        { label: 'Tinggi di air sedalam 10 m', value: formatFixed(coast, 2), unit: 'm' },
      ],
      note: 'Contoh laut: 300 km dasar rata, lalu lereng 200 km sampai air sedalam 10 m. Hanya satu puncak yang digambar. Lebih dekat ke pantai rumus ini tidak berlaku lagi, dan tinggi limpasan di darat bisa jauh berbeda. Ini model belajar, bukan peringatan dini; ikuti selalu informasi BMKG.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
