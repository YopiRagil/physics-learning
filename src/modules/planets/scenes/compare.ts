// Dasar level: sizes, gravity and jumps on nine worlds.
import { person } from '../../../core/figures3d';
import { GIANTS, leap, WORLDS } from '../../../core/physics/planets';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  world: string;
  mass: number; // kg
}


export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 218, scale: 1, yaw: 0.2, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Planet pilihan di samping Bumi, orang yang melompat, dan diagram batang gravitasi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { world: 'mars', mass: 50 };
  let time = 0;

  const draw = (): Readout => {
    const own = WORLDS[v.world];
    const earth = WORLDS.earth;
    const giant = GIANTS.includes(v.world);
    const jump = leap(own.gravity);
    const home = leap(earth.gravity);

    kit.clear();
    const big = Math.max(own.radius, earth.radius);
    const size = (radius: number) => Math.max(1.2, (38 * radius) / big);
    const [a, b] = [size(own.radius), size(earth.radius)];
    view.ball([-54, 118, 0], a, own.color, { bias: 0 });
    if (v.world === 'saturn') for (const r of [1.25, 1.4, 1.55]) view.line(Array.from({ length: 61 }, (_, i): Vec3 => [-54 + a * r * Math.cos((i * Math.PI) / 30), 118 + 0.35 * a * r * Math.sin((i * Math.PI) / 30), a * r * 0.9 * Math.sin((i * Math.PI) / 30)]), '#fde68a', 2.4, { opacity: 0.8, bias: 0 });
    view.ball([44, 118, 0], b, earth.color, { bias: 0 });
    view.label([-54, 118 - a, 0], 'k-strong', own.name, { dy: 18, fill: own.color });
    view.label([44, 118 - b, 0], 'k-strong', 'Bumi', { dy: 18, fill: earth.color });
    // two jumpers, 20 px per metre
    const beat = time % (Math.max(jump.time, home.time) + 0.9);
    const up = (gravity: number, whole: number) => (beat > 0.4 && beat < 0.4 + whole ? 2.8 * (beat - 0.4) - (gravity * (beat - 0.4) ** 2) / 2 : 0);
    view.box([-54, -4, 0], [80, 6, 60], own.color, { bias: -200 });
    view.box([44, -4, 0], [80, 6, 60], earth.color, { bias: -200 });
    person(view, [-54, 20 * up(own.gravity, jump.time), 0], 34, COLORS.person, 1, 1, 20);
    person(view, [44, 20 * up(earth.gravity, home.time), 0], 34, COLORS.person, 1, 1, 20);
    for (const [x, height] of [[-76, jump.height], [22, home.height]]) view.line([[x, -1, 0], [x, 20 * height, 0]], '#ffffff', 2, { bias: 10 });
    view.paint(kit.layer);

    const list = Object.entries(WORLDS);
    const Y = (g: number) => 196 - (g / 25) * 130;
    kit.text(256, 54, 'gravitasi (m/s²)', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (const g of [10, 20]) kit.text(271, Y(g) + 3.5, String(g), 'k-muted', 'end');
    list.forEach(([id, world], i) => {
      const x = 284 + i * 11.6;
      kit.line(x, 196, x, Y(world.gravity), world.color, id === v.world ? 9 : 5);
      if (id === v.world) kit.text(Math.min(362, Math.max(300, x)), 210, world.name, 'k-text', 'middle', world.color);
    });

    kit.text(12, 18, `Beratmu ${formatNumber(v.mass * own.gravity, 0)} N`, 'k-strong', 'start', COLORS.person);
    kit.text(388, 18, `di Bumi ${formatNumber(v.mass * earth.gravity, 0)} N`, 'k-strong', 'end', earth.color);
    kit.text(12, 34, `lompat ${formatNumber(jump.height, 2)} m, melayang ${formatNumber(jump.time, 1)} s`, 'k-text');
    const ratio = own.gravity / earth.gravity;
    kit.text(200, 272, v.world === 'earth' ? 'Bumi: pembanding untuk semua planet lain' : `Di ${own.name}, beratmu ${formatNumber(ratio, 2)} kali berat di Bumi`, 'k-strong', 'middle', ratio > 1.05 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, giant ? 'Planet ini tidak punya tanah: angkanya di puncak awan.' : 'Massamu sama di mana pun; yang berubah beratnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `W = m g = ${formatNumber(v.mass, 0)} × ${formatNumber(own.gravity, 2)} = <b>${formatNumber(v.mass * own.gravity, 0)} N</b>`,
      items: [
        { label: 'Garis tengah', value: formatNumber(own.radius / earth.radius, 2), unit: 'kali Bumi' },
        { label: 'Satu putaran', value: own.day > 100 ? formatNumber(own.day / 24, 1) : formatNumber(own.day, 1), unit: own.day > 100 ? 'hari Bumi' : 'jam' },
        { label: 'Massa jenis', value: formatNumber(own.density, 2), unit: 'g/cm³' },
      ],
      note: 'Kedua bola digambar dengan perbandingan ukuran yang benar. Lompatan memakai laju awal yang sama, 2,8 m/s, dan tanpa hambatan udara.',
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
