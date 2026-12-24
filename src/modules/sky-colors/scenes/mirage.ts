// Lanjut level: hot air above a road bends light upward, so the road shows a piece of sky.
import { mirage, traceRay } from '../../../core/physics/sky';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, niceMax, stage } from './view';

interface Values {
  hotter: number; // K
  eye: number; // m
  car: number; // m
}

const AIR = 33; // °C
const LAMP = 0.7; // m, headlights

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 196, scale: 1, yaw: 0.16, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Jalan panas, mata pengamat, mobil yang jauh, dan cahaya yang membelok ke atas di dekat aspal', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { hotter: 20, eye: 1.5, car: 500 };
  let time = 0;
  let known = '';
  let twin: [number, number][] | null = null;
  let sky: [number, number][] | null = null;

  const draw = (): Readout => {
    const hot = mirage(AIR, v.hotter, v.eye);
    const key = `${v.hotter} ${v.eye} ${v.car}`;
    if (key !== known) {
      known = key;
      // the ray that dips towards the road and rises to the headlights of the car
      const end = (angle: number) => { const path = traceRay(hot.index, v.eye, angle, v.car, 60); return path.length > 60 ? path[60][1] : -1; };
      let [low, high] = [v.eye / v.car, hot.limit * 0.9999];
      twin = null;
      if (high > low && end(high) > LAMP) {
        for (let i = 0; i < 18; i += 1) { const mid = (low + high) / 2; if (end(mid) > LAMP) high = mid; else low = mid; }
        twin = traceRay(hot.index, v.eye, high, v.car, 60);
      }
      sky = hot.limit > 0 ? traceRay(hot.index, v.eye, hot.limit * 0.97, v.car * 1.2, 60) : null;
    }

    kit.clear();
    const span = niceMax(v.car * 1.15);
    const px = (metres: number) => -90 + (metres / span) * 180;
    const up = (metres: number) => metres * 26;
    view.face([[-94, 0, -26], [94, 0, -26], [94, 0, 26], [-94, 0, 26]], COLORS.road, { bias: -500 });
    for (let i = 0; i < 9; i += 1) view.face([[-88 + i * 21, 0.3, -1], [-78 + i * 21, 0.3, -1], [-78 + i * 21, 0.3, 1], [-88 + i * 21, 0.3, 1]], '#e2e8f0', { bias: -450 });
    if (v.hotter > 0) for (let k = 0; k < 3; k += 1) view.face([[-94, 1 + k * 1.6, 0], [94, 1 + k * 1.6, 0], [94, 2.6 + k * 1.6, 0], [-94, 2.6 + k * 1.6, 0]], '#ef4444', { opacity: (0.4 - k * 0.12) * Math.min(1, v.hotter / 25 + 0.2), bias: -300 });
    const to3 = (path: [number, number][]) => path.filter(([x, y]) => px(x) <= 94 && y <= 4.2).map(([x, y]): Vec3 => [px(x), up(y), 0]);
    if (sky) view.line(to3(sky), '#7dd3fc', 1.8, { bias: 20 });
    if (twin) view.line(to3(twin), COLORS.ray, 2.2, { bias: 30 });
    view.line([[px(0), up(v.eye), 0], [px(v.car), up(LAMP), 0]], '#f8fafc', 1.2, { dash: '4 3', bias: 25 });
    const flow = (path: [number, number][] | null, color: string) => {
      if (!path) return;
      for (let i = 0; i < 4; i += 1) {
        const [x, y] = path[Math.floor((path.length - 1) * (1 - ((time * 0.35 + i / 4) % 1)))];
        if (px(x) <= 94 && y <= 4.2) view.ball([px(x), up(y), 0], 2.3, color, { bias: 60 });
      }
    };
    flow(sky, '#7dd3fc');
    flow(twin, COLORS.ray);
    view.ball([px(0), up(v.eye), 0], 5, '#fcd9b6', { bias: 70 });
    view.line([[px(0), 0, 0], [px(0), up(v.eye) - 5, 0]], '#f97316', 4, { bias: 40 });
    const c = px(v.car);
    view.box([c + 8, up(0.6), 0], [18, up(0.75), 18], COLORS.car, { bias: 80 });
    view.box([c + 9, up(1.15), 0], [10, up(0.5), 15], '#7f1d1d', { bias: 90 });
    view.label([c + 6, 0, 26], 'k-text', `mobil ${formatNumber(v.car, 0)} m`, { dy: 14 });
    if (hot.start < span) view.label([px(hot.start), 0, 26], 'k-text', `${formatNumber(hot.start, 0)} m`, { dy: Math.abs(px(hot.start) - c) < 70 ? 28 : 14, fill: '#7dd3fc' });
    view.paint(kit.layer);

    // what the eye sees, in angles below the horizon
    const [x0, y0, w, h] = [270, 76, 114, 130];
    const mid = y0 + h * 0.42;
    const scale = Math.min(11000, (h * 0.52) / Math.max(hot.limit * 1.25, (v.eye + 1.5) / v.car)); // px per rad
    kit.text(x0 + w / 2, 66, 'yang terlihat (diperbesar)', 'k-muted', 'middle');
    kit.rect(x0, y0, w, mid - y0, '#7dd3fc', 'none', 0);
    kit.rect(x0, mid, w, y0 + h - mid, '#a16207', 'none', 0);
    const low = y0 + h - mid;
    const half = (down: number) => Math.min(w / 2, (3.5 / v.eye) * down);
    const edge = Math.min(low, (w / 2) * (v.eye / 3.5));
    kit.path(`M ${x0 + w / 2} ${mid} L ${x0 + w / 2 - half(low)} ${mid + edge} V ${y0 + h} H ${x0 + w / 2 + half(low)} V ${mid + edge} Z`, 'none', 0, COLORS.road);
    const pool = Math.min(low, hot.limit * scale);
    if (pool > 0.5) kit.path(`M ${x0 + w / 2} ${mid} L ${x0 + w / 2 - half(pool)} ${mid + pool} H ${x0 + w / 2 + half(pool)} Z`, 'none', 0, '#7dd3fc');
    const unit = scale / v.car; // px per metre at the car
    const base = mid + v.eye * unit;
    const wide = 1.8 * unit;
    const cx = x0 + w / 2 - wide / 2;
    kit.rect(cx, base - 1.4 * unit, wide, 1.4 * unit, COLORS.car, 'none', Math.min(3, unit * 0.3));
    kit.rect(cx + wide * 0.15, base - 1.3 * unit, wide * 0.7, 0.45 * unit, '#1e293b', 'none', 1);
    const seen = Math.min(1.4 * unit, mid + pool - base);
    if (seen > 0) kit.rect(cx, base, wide, seen, '#b91c1ccc', 'none', Math.min(3, unit * 0.3));
    kit.rect(x0, y0, w, h, 'none', '#f8fafc', 0);
    kit.text(x0 + w / 2, 222, 'langit di atas aspal', 'k-muted', 'middle');

    kit.text(12, 18, v.hotter > 0 ? `Aspal ${formatNumber(v.hotter, 0)} °C lebih panas dari udara` : 'Aspal sama panas dengan udara', 'k-strong');
    kit.text(12, 34, `mata ${formatNumber(v.eye, 1)} m di atas jalan`, 'k-text');
    kit.text(200, 272, twin ? 'Mobil tampak terbalik di "genangan" yang tidak ada' : hot.start < v.car ? 'Ada "genangan" langit di depan mobil' : hot.start < Infinity ? 'Mobilnya terlalu dekat: fatamorgana mulai lebih jauh' : 'Tanpa beda suhu, cahayanya tidak membelok', 'k-strong', 'middle', hot.start < v.car ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Tinggi digambar jauh lebih besar daripada jarak.', 'k-muted', 'middle');
    return {
      formulaHtml: hot.limit > 0 ? `θ = √(2 Δn / n) = <b>${formatNumber((hot.limit * 180) / Math.PI, 2)}°</b>, jarak = ${formatNumber(v.eye, 1)} m / ${formatNumber(hot.limit, 5)} = <b>${formatNumber(hot.start, 0)} m</b>` : 'Δn = 0, jadi cahaya tidak membelok',
      items: [
        { label: 'Genangan mulai pada jarak', value: hot.start < Infinity ? formatNumber(hot.start, 0) : 'tidak ada', unit: hot.start < Infinity ? 'm' : '' },
        { label: 'Beda indeks bias (× 10⁻⁵)', value: formatNumber((hot.index(v.eye) - hot.index(0)) * 1e5, 2), unit: '' },
      ],
      note: 'Udara 33 °C. Suhu turun cepat dalam lapisan tipis di atas aspal; tebalnya 10 cm adalah contoh. Jarak genangan dihitung seolah cahaya membelok tepat di aspal, dan angin diabaikan.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
