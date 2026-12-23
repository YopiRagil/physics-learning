// Menengah level: why a balloon stops rising. The lift falls with height until it equals the load.
import { airAbove, ceiling, climb, hotAirLift, kelvin, type RiseSample } from '../../../core/physics/balloon';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, hotAirBalloon, niceMax, ruler, stage } from './view';

interface Values {
  inside: number; // degrees C
  mass: number;
  ground: number; // degrees C
}

const VOLUME = 2800;
const PLAY = 10; // s on screen for the whole climb
const TALL = 118;
const GRAPH = { x: 268, y: 66, width: 116, height: 136 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 238, scale: 1, yaw: 0.35, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Balon udara naik sampai ketinggian tertinggi, dan grafik daya angkat terhadap ketinggian', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { inside: 90, mass: 600, ground: 15 };
  let run: RiseSample[] = [];
  let top = 0;
  let played = 0; // s on screen

  const draw = (): Readout => {
    const last = run[run.length - 1];
    const now = run[Math.min(run.length - 1, Math.round((played / PLAY) * (run.length - 1)))];
    const lift = (h: number) => hotAirLift(VOLUME, airAbove(h, kelvin(v.ground)), kelvin(v.inside));
    const here = airAbove(now.height, kelvin(v.ground));
    const kmMax = niceMax(Math.max(2, top / 1000));
    const y = (now.height / 1000 / kmMax) * TALL;

    kit.clear();
    view.face([[-80, 0, -46], [80, 0, -46], [80, 0, 46], [-80, 0, 46]], COLORS.ground, { bias: -600 });
    ruler(view, -66, TALL, kmMax, 'km', (value) => formatNumber(value, 1));
    if (top > 0) {
      const line = (top / 1000 / kmMax) * TALL;
      view.line([[-66, line, 0], [70, line, 0]], COLORS.lift, 1.2, { dash: '5 4', bias: -70 });
    }
    // clouds, only to show the motion
    for (const [cx, cy, cz] of [[-34, 0.32, -30], [46, 0.55, -26], [-20, 0.8, -34]]) {
      for (const [dx, r] of [[-8, 5], [0, 7], [8, 5]]) view.ball([cx + dx, cy * TALL, cz], r, '#64748b', { opacity: 0.45, bias: -90 });
    }
    hotAirBalloon(view, [10, y, 0], 21, played > 0 && played < PLAY);
    view.paint(kit.layer);

    const yMax = niceMax(Math.max(lift(0), v.mass) * 1.05);
    const { X, Y } = axes(kit, GRAPH, kmMax, yMax, 'ketinggian (km)', 'daya angkat (kg)');
    const curve = Array.from({ length: 61 }, (_, i) => (kmMax * i) / 60).map((km) => `${X(km).toFixed(1)} ${Y(Math.max(0, lift(1000 * km))).toFixed(1)}`);
    kit.path(`M ${curve.join(' L ')}`, COLORS.lift, 2.2);
    kit.line(X(0), Y(v.mass), X(kmMax), Y(v.mass), COLORS.load, 1.6, '5 4');
    kit.text(X(kmMax), Y(v.mass) + 13, `beban ${formatNumber(v.mass, 0)}`, 'k-text', 'end', COLORS.load);
    kit.circle(X(now.height / 1000), Y(lift(now.height)), 4, '#ffffff', '#0f172a');

    kit.text(12, 18, `Tinggi ${formatNumber(now.height, 0)} m, naik ${formatFixed(now.speed, 1)} m/s`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.time / 60, 0)} menit`, 'k-text', 'end');
    kit.text(12, 34, `udara luar ${formatNumber(here.temperature - 273.15, 0)} °C, ${formatFixed(here.density, 3)} kg/m³`, 'k-text');
    kit.text(200, 272, top > 0 ? `Berhenti naik di sekitar ${formatNumber(top, 0)} m` : 'Daya angkat kurang dari beban: tidak terbang', 'k-strong', 'middle', top > 0 ? COLORS.lift : COLORS.load);
    kit.text(200, 288, 'Garis hijau putus-putus: ketinggian tertinggi. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `V (p / R) (1/T<sub>luar</sub> − 1/T<sub>dalam</sub>) = m pada ketinggian <b>${formatNumber(top, 0)} m</b>`,
      items: [
        { label: 'Daya angkat di tanah', value: formatNumber(lift(0), 0), unit: 'kg' },
        { label: 'Ketinggian tertinggi', value: top > 0 ? formatNumber(top, 0) : 'tidak terbang', unit: top > 0 ? 'm' : '' },
        { label: 'Waktu sampai 99% ketinggian itu', value: top > 0 ? formatNumber(last.time / 60, 0) : '–', unit: top > 0 ? 'menit' : '' },
        { label: 'Kelajuan naik terbesar', value: formatFixed(Math.max(...run.map((p) => p.speed)), 1), unit: 'm/s' },
      ],
      note: `Volume tetap ${formatNumber(VOLUME, 0)} m³, suhu dalam dijaga tetap, dan suhu luar turun 6,5 °C tiap kilometer. Ini batas fisika model; penerbangan sungguhan jauh lebih rendah karena bahan bakar, oksigen, suhu, dan aturan.`,
      done: played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      top = ceiling(VOLUME, kelvin(v.inside), v.mass, kelvin(v.ground));
      run = climb(VOLUME, kelvin(v.inside), v.mass, kelvin(v.ground));
      played = 0;
      return draw();
    },
    tick(dt) {
      if (played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
