// Menengah level: riding uphill. A light gear lowers the force on the pedals but needs more turns.
import { BIKE, CRANK, development, GRAVITY, pedalForce, roadForce } from '../../../core/physics/bicycle';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { bike } from '../../../core/figures3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  gear: 'light' | 'middle' | 'heavy';
  slope: number; // percent
  mass: number; // kg, rider
}

const GEARS = { light: { name: 'Gir ringan 28/34', front: 28, rear: 34 }, middle: { name: 'Gir sedang 34/20', front: 34, rear: 20 }, heavy: { name: 'Gir berat 48/14', front: 48, rear: 14 } } as const;
const STEEP = 15;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 176, scale: 1, yaw: 0.2, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Sepeda menanjak di lereng dengan gaya-gayanya, serta grafik gaya kayuh terhadap kemiringan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gear: 'middle', slope: 8, mass: 55 };
  let time = 0;

  const draw = (): Readout => {
    const gear = GEARS[v.gear];
    const angle = Math.atan(v.slope / 100);
    const all = v.mass + BIKE;
    const road = roadForce(all, Math.sin(angle));
    const pedal = pedalForce(road, gear.front, gear.rear);
    const own = v.mass * GRAVITY;

    kit.clear();
    const turn = time * 3.4; // the same rhythm of the legs in every gear
    const way = (turn / (2 * Math.PI)) * development(gear.front, gear.rear);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const on = (x: number, up: number, z: number): Vec3 => [x * c - up * s, x * s + up * c, z];
    view.face([on(-106, 0, -30), on(106, 0, -30), on(106, 0, 30), on(-106, 0, 30)], '#475569', { bias: -300 });
    view.face([on(-106, 0, 30), on(106, 0, 30), [106, -46, 30], [-106, -46, 30]], '#4d7c0f', { bias: -280 });
    for (let i = 0; i < 7; i += 1) {
      const x = 104 - ((way * 24 + i * 30) % 208);
      view.line([on(x, 0.4, 0), on(Math.max(-104, x - 13), 0.4, 0)], '#f1f5f9', 2, { bias: -270 });
    }
    for (let i = 0; i < 3; i += 1) {
      const x = 100 - ((way * 24 + i * 70) % 200);
      view.line([on(x, 0, -26), on(x, 20, -26)], '#78350f', 3, { bias: -200 });
      view.ball(on(x, 27, -26), 9, '#16a34a', { bias: -199 });
    }
    bike(view, [0, 0, 0], 17, (way / 2.1) * 2 * Math.PI, turn, angle, 50);
    const down = 34;
    view.arrow([-4, 44, 12], [-4, 44 - down, 12], COLORS.chain, 5, { bias: 300 });
    const back = Math.min(46, road * 0.32);
    if (back > 4) view.arrow(on(-46, 14, 12), on(-46 - back, 14, 12), COLORS.climb, 5, { bias: 300 });
    view.paint(kit.layer);

    const force = (percent: number, g: { front: number; rear: number }) => pedalForce(roadForce(all, Math.sin(Math.atan(percent / 100))), g.front, g.rear);
    const { X, Y } = axes(kit, GRAPH, STEEP, niceMax(force(STEEP, GEARS.heavy)), 'kemiringan (%)', 'gaya kayuh (N)');
    const graph = X; // same scale for the three gears
    for (const [key, g] of Object.entries(GEARS)) kit.path(`M ${[0, 5, 10, 15].map((p) => `${graph(p).toFixed(1)} ${Y(force(p, g)).toFixed(1)}`).join(' L ')}`, key === v.gear ? COLORS.good : '#475569', key === v.gear ? 2.4 : 1.4);
    kit.line(X(0), Y(own), X(STEEP), Y(own), COLORS.bad, 1.2, '4 4');
    kit.text(X(0) + 4, Y(own) - 5, 'berat badan', 'k-muted', 'start', COLORS.bad);
    kit.circle(X(v.slope), Y(pedal), 4.5, '#ffffff', '#0f172a');

    const share = pedal / own;
    kit.text(12, 18, `Gaya kayuh ${formatFixed(pedal, 0)} N`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, gear.name, 'k-strong', 'end', COLORS.front);
    kit.text(12, 34, `tanjakan ${formatNumber(v.slope, 0)}%, naik 10 m = ${v.slope > 0 ? formatFixed((10 / s) / development(gear.front, gear.rear), 0) : '—'} kayuhan`, 'k-text');
    kit.text(200, 272, share > 0.6 ? 'Terlalu berat: ganti ke gir yang lebih ringan' : share > 0.25 ? 'Berat, hanya kuat sebentar' : 'Ringan, bisa dikayuh lama', 'k-strong', 'middle', share > 0.6 ? COLORS.bad : share > 0.25 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: berat. Merah muda: gaya yang menahan ke belakang.', 'k-muted', 'middle');
    return {
      formulaHtml: `F<sub>kayuh</sub> = F<sub>jalan</sub> × jarak roda / jarak pedal / 0,97 = ${formatFixed(road, 0)} × ${formatFixed(development(gear.front, gear.rear), 2)} / ${formatFixed(2 * Math.PI * CRANK, 2)} / 0,97 = <b>${formatFixed(pedal, 0)} N</b>`,
      items: [
        { label: 'Gaya yang harus dilawan di jalan', value: formatFixed(road, 0), unit: 'N' },
        { label: 'Gaya kayuh rata-rata', value: formatFixed(pedal, 0), unit: 'N' },
        { label: 'Dibanding berat badan', value: formatFixed(100 * share, 0), unit: '%' },
        { label: 'Jarak tiap kayuhan', value: formatFixed(development(gear.front, gear.rear), 2), unit: 'm' },
      ],
      note: 'Sepeda contoh 12 kg dengan engkol 17 cm. Hambatan udara diabaikan karena menanjak itu pelan. Gaya kayuh adalah rata-rata searah putaran; di saat terberat gayanya lebih besar. Batas ringan dan berat hanya contoh.',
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
