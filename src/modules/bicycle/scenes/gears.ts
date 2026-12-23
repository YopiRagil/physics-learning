// Dasar level: chainring, chain and sprocket. Every turn of the pedals gives several turns of the wheel.
import { development, speedOf } from '../../../core/physics/bicycle';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  front: number;
  rear: number;
  cadence: number;
}

const PX = 0.72; // radius per tooth
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 150, scale: 1, yaw: 0.3, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Gir depan, rantai, gir belakang, dan roda sepeda yang berputar, serta grafik laju terhadap kayuhan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { front: 42, rear: 21, cadence: 60 };
  let time = 0;

  const draw = (): Readout => {
    const ratio = v.front / v.rear;
    const speed = speedOf(v.front, v.rear, v.cadence);

    kit.clear();
    const [fx, rx] = [52, -52];
    const [fr, rr] = [v.front * PX, v.rear * PX];
    const turn = (2 * Math.PI * v.cadence * time) / 60;
    const back = turn * ratio;
    const circle = (x: number, r: number, z: number, from = 0, to = 2 * Math.PI) => Array.from({ length: 37 }, (_, i): Vec3 => [x + r * Math.cos(from + ((to - from) * i) / 36), r * Math.sin(from + ((to - from) * i) / 36), z]);
    // back wheel behind the chain
    view.line(circle(rx, 48, -16), '#475569', 6, { bias: -200 });
    for (let i = 0; i < 6; i += 1) view.line([[rx, 0, -16], [rx + 45 * Math.cos(-back + (i * Math.PI) / 3), 45 * Math.sin(-back + (i * Math.PI) / 3), -16]], '#64748b', 1.2, { bias: -199 });
    view.ball([rx + 48 * Math.cos(-back), 48 * Math.sin(-back), -16], 4, '#4ade80', { bias: -190 });
    const gear = (x: number, r: number, teeth: number, angle: number, color: string) => {
      const n = 2 * teeth;
      view.face(Array.from({ length: n }, (_, i): Vec3 => [x + (r + (i % 2 === 0 ? 1.4 : -1.4)) * Math.cos(angle + (i * 2 * Math.PI) / n), (r + (i % 2 === 0 ? 1.4 : -1.4)) * Math.sin(angle + (i * 2 * Math.PI) / n), 0]), color, { bias: 0, stroke: '#0f172a' });
      view.face(circle(x, r * 0.62, 0.5), '#0f172a', { bias: 1 });
      for (let i = 0; i < 5; i += 1) view.line([[x, 0, 0.6], [x + r * 0.75 * Math.cos(angle + (i * 2 * Math.PI) / 5), r * 0.75 * Math.sin(angle + (i * 2 * Math.PI) / 5), 0.6]], color, 2.6, { bias: 2 });
    };
    gear(fx, fr, v.front, -turn, COLORS.front);
    gear(rx, rr, v.rear, -back, COLORS.rear);
    // chain: outer tangents and the two arcs, with links that move at the speed of the teeth
    const gap = fx - rx;
    const lean = Math.asin((fr - rr) / gap);
    const [ca, sa] = [Math.sin(lean), Math.cos(lean)];
    const straight = gap * Math.cos(lean);
    const [longFront, longRear] = [fr * (Math.PI + 2 * lean), rr * (Math.PI - 2 * lean)];
    const total = 2 * straight + longFront + longRear;
    const on = (way: number): Vec3 => {
      let s = ((way % total) + total) % total;
      if (s < straight) return [rx - rr * ca + ((fx - fr * ca - (rx - rr * ca)) * s) / straight, rr * sa + ((fr - rr) * sa * s) / straight, 2];
      s -= straight;
      if (s < longFront) {
        const a = Math.PI / 2 + lean - s / fr;
        return [fx + fr * Math.cos(a), fr * Math.sin(a), 2];
      }
      s -= longFront;
      if (s < straight) return [fx - fr * ca + ((rx - rr * ca - (fx - fr * ca)) * s) / straight, -fr * sa + ((fr - rr) * sa * s) / straight, 2];
      s -= straight;
      const a = -Math.PI / 2 - lean - s / rr;
      return [rx + rr * Math.cos(a), rr * Math.sin(a), 2];
    };
    const links = Math.round(total / 7);
    view.line(Array.from({ length: 100 }, (_, i) => on((i * total) / 99.001)), '#a16207', 3.2, { bias: 20 });
    for (let i = 0; i < links; i += 1) view.ball(on(turn * fr + (i * total) / links), 1.7, COLORS.chain, { bias: 25 });
    // crank and pedals
    for (const side of [0, Math.PI]) {
      const [px, py] = [fx + 34 * Math.cos(-turn + side), 34 * Math.sin(-turn + side)];
      const z = side === 0 ? 8 : -8;
      view.line([[fx, 0, z], [px, py, z]], '#e2e8f0', 4, { bias: side === 0 ? 60 : -60 });
      view.box([px, py, z * 1.8], [13, 3.5, 10], '#ef4444', { bias: side === 0 ? 65 : -65 });
    }
    view.label([fx, -Math.max(fr, 38), 0], 'k-text', `${formatNumber(v.front, 0)} gigi`, { dy: 18, fill: COLORS.front });
    view.label([rx, -52, 0], 'k-text', `${formatNumber(v.rear, 0)} gigi`, { dy: 18, fill: COLORS.rear });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, 60, 'putaran pedal per menit', 'laju (km/jam)');
    kit.line(X(0), Y(0), X(100), Y(speedOf(v.front, v.rear, 100) * 3.6), COLORS.good, 2.2);
    kit.circle(X(v.cadence), Y(speed * 3.6), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Laju ${formatFixed(speed * 3.6, 1)} km/jam`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, `rasio ${formatNumber(ratio, 2)}`, 'k-strong', 'end', COLORS.chain);
    kit.text(12, 34, `sekali kayuh maju ${formatFixed(development(v.front, v.rear), 1)} m`, 'k-text');
    kit.text(200, 272, ratio > 3 ? 'Gir berat: cepat, tetapi kayuhannya berat' : ratio < 1.3 ? 'Gir ringan: pelan, tetapi mudah dikayuh' : 'Gir sedang: cocok untuk jalan datar', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Titik hijau menandai putaran roda belakang.', 'k-muted', 'middle');
    return {
      formulaHtml: `putaran roda = gigi depan / gigi belakang = ${formatNumber(v.front, 0)} / ${formatNumber(v.rear, 0)} = <b>${formatNumber(ratio, 2)} kali</b> tiap kayuhan`,
      items: [
        { label: 'Putaran roda tiap kayuhan', value: formatNumber(ratio, 2), unit: 'kali' },
        { label: 'Jarak tiap kayuhan', value: formatFixed(development(v.front, v.rear), 2), unit: 'm' },
        { label: 'Laju sepeda', value: formatFixed(speed * 3.6, 1), unit: 'km/jam' },
      ],
      note: 'Keliling roda dianggap 2,1 m. Roda belakang digambar lebih kecil daripada perbandingan sebenarnya dengan gir.',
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
