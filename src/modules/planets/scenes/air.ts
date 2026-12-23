// Menengah level: size and density set the escape speed; temperature sets how fast gases move; together they decide the atmosphere.
import { build, GASES, HOLD, thermalSpeed, WORLDS } from '../../../core/physics/planets';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  radius: number; // Earth radii
  density: number; // g/cm^3
  temperature: number; // K
}


export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 142, scale: 1, yaw: 0.2, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Planet buatan sendiri dengan gas yang tertahan atau lepas, dan grafik laju lepas terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { radius: 1, density: 5.5, temperature: 287 };
  let time = 0;

  const draw = (): Readout => {
    const world = build(v.radius, v.density);
    const kept = GASES.filter((gas) => world.escape > HOLD * thermalSpeed(gas.mass, v.temperature));

    kit.clear();
    const R = 20 + 14 * Math.log10(v.radius * 10);
    const heat = Math.min(1, v.temperature / 800);
    view.ball([0, 0, 0], R, v.radius > 3 ? COLORS.jupiter : heat > 0.7 ? '#f97316' : heat < 0.25 ? '#93c5fd' : '#65a30d', { bias: 0 });
    GASES.forEach((gas, g) => {
      const held = kept.includes(gas);
      const pace = thermalSpeed(gas.mass, v.temperature);
      for (let i = 0; i < 9; i += 1) {
        const id = g * 9 + i;
        const long = id * 2.39996 + (held ? time * 0.25 * pace : 0);
        const lat = Math.asin(((id * 0.7549) % 1) * 1.8 - 0.9);
        const flow = (id * 0.5698 + time * 0.12 * Math.sqrt(pace)) % 1;
        const r = held ? R + 5 + 7 * ((id * 0.6711) % 1) : R + 4 + flow * (92 - R);
        view.ball([r * Math.cos(lat) * Math.cos(long), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(long)], 2.6, gas.color, { bias: 5, opacity: held ? 1 : 1 - 0.8 * flow });
      }
    });
    view.paint(kit.layer);

    const X = (t: number) => 276 + (t / 800) * 108;
    const Y = (speed: number) => 196 - ((Math.log10(Math.max(0.6, Math.min(150, speed))) + 0.22) / 2.4) * 130;
    kit.text(250, 54, 'laju lepas (km/s)', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (const speed of [1, 10, 100]) kit.text(271, Y(speed) + 3.5, String(speed), 'k-muted', 'end');
    for (const t of [400, 800]) kit.text(X(t), 210, String(t), 'k-muted', 'middle');
    kit.text(330, 224, 'suhu (K)', 'k-muted', 'middle');
    for (const gas of GASES) kit.path(`M ${Array.from({ length: 40 }, (_, i) => 20 + i * 20).map((t) => `${X(t).toFixed(1)} ${Y(HOLD * thermalSpeed(gas.mass, t)).toFixed(1)}`).join(' L ')}`, gas.color, 1.4);
    for (const id of ['earth', 'mars', 'moon', 'jupiter', 'venus']) kit.circle(X(WORLDS[id].temperature), Y(WORLDS[id].escape), 2.4, WORLDS[id].color);
    kit.circle(X(v.temperature), Y(world.escape), 5, '#ffffff', '#0f172a');
    GASES.forEach((gas, i) => kit.text(270 + i * 26, 240, gas.name, 'k-text', 'middle', gas.color));

    kit.text(12, 18, `Laju lepas ${formatNumber(world.escape, 1)} km/s`, 'k-strong');
    kit.text(388, 18, `gravitasi ${formatNumber(world.gravity, 1)} m/s²`, 'k-strong', 'end');
    kit.text(12, 34, `massa ${formatNumber(world.mass, world.mass < 1 ? 3 : 1)} kali Bumi`, 'k-text');
    kit.text(200, 256, kept.length ? `Tertahan: ${kept.map((gas) => gas.name).join(', ')}` : 'Tidak ada gas yang tertahan', 'k-text', 'middle');
    kit.text(200, 272, kept.length === GASES.length ? 'Cukup besar dan dingin: semua gas tertahan' : kept.length === 0 ? 'Terlalu kecil atau panas: planet tanpa udara' : 'Gas ringan lepas, gas berat tertahan', 'k-strong', 'middle', kept.length ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Titik di atas garis suatu gas: gas itu tertahan.', 'k-muted', 'middle');
    return {
      formulaHtml: `v<sub>lepas</sub> = √(2 G M / R) = <b>${formatNumber(world.escape, 1)} km/s</b>; syarat: v<sub>lepas</sub> &gt; 6 √(3 k T / m)`,
      items: [
        { label: 'Laju molekul H₂', value: formatNumber(thermalSpeed(2.016, v.temperature), 2), unit: 'km/s' },
        { label: 'Laju molekul N₂', value: formatNumber(thermalSpeed(28.014, v.temperature), 2), unit: 'km/s' },
        { label: 'Jari-jari', value: formatNumber(v.radius * 6371, 0), unit: 'km' },
      ],
      note: 'Angka 6 adalah patokan kasar untuk gas yang bertahan miliaran tahun. Lapisan udara teratas biasanya jauh lebih panas daripada permukaan, dan angin matahari juga mengikis udara. Karena itu helium lepas dari Bumi, walaupun patokan ini menyebutnya tertahan.',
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
