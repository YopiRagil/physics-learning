// Lanjut level: evaporation from the leaves pulls a water column up a tree; capillary rise alone is far too small.
import { capillaryRise, poreFor, treePull } from '../../../core/physics/body-pressure';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  height: number; // m
  radius: number; // micrometres
  speed: number; // m per hour
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 230, scale: 1, yaw: 0.4, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Pohon dengan air naik dari akar ke daun, dan grafik tarikan yang dibutuhkan terhadap tinggi pohon', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { height: 30, radius: 50, speed: 5 };
  let time = 0;

  const draw = (): Readout => {
    const pullAt = (height: number) => treePull(height, v.radius * 1e-6, v.speed / 3600);
    const pull = pullAt(v.height);
    const alone = capillaryRise(v.radius * 1e-6);
    const pore = poreFor(pull.total);

    kit.clear();
    view.box([0, -5, 0], [180, 10, 90], '#4d5b2f', { bias: -300 });
    const tall = 36 + v.height * 0.98; // px of trunk
    const thick = 7 + v.height * 0.05;
    view.cylinder([0, 0, 0], thick, tall, COLORS.trunk, { opacity: 0.75 });
    const crown = 20 + v.height * 0.1;
    for (let i = 0; i < 11; i += 1) {
      const angle = i * 2.4;
      const out = i === 0 ? 0 : crown * 0.8;
      view.ball([out * Math.cos(angle), tall + (((i * 0.37) % 1) - 0.2) * crown, out * Math.sin(angle)], crown * 0.55, i % 2 === 0 ? COLORS.leaf : '#16a34a', { opacity: 0.85 });
    }
    for (let i = 0; i < 5; i += 1) view.line([[0, 0, 0], [40 * Math.cos(i * 1.26), -3, 34 * Math.sin(i * 1.26)]], COLORS.trunk, 4, { bias: -40 });
    // the water threads: drawn speed grows with the real one, but is not to scale
    for (const x of [-4, 0, 4]) view.line([[x, 0, thick], [x, tall, thick]], COLORS.water, 1.6, { bias: 60 });
    const step = (time * (4 + 3 * v.speed)) % 14;
    if (v.speed > 0) for (const x of [-4, 0, 4]) for (let y = step; y < tall; y += 14) view.ball([x, y, thick], 2.3, '#bae6fd', { bias: 70 });
    if (v.speed > 0) for (let i = 0; i < 10; i += 1) {
      const part = (time * 0.35 + i / 10) % 1;
      view.ball([crown * 1.2 * Math.cos(i * 2.4), tall + crown * 0.4 + part * 26, crown * Math.sin(i * 2.4)], 2, '#bae6fd', { opacity: 1 - part, bias: 100 });
    }
    view.label([thick, tall * 0.45, 0], 'k-strong', `${formatNumber(v.height, 0)} m`, { dx: 12, anchor: 'start' });
    view.paint(kit.layer);

    const yMax = niceMax(pull.total / 1e6);
    const { X, Y } = axes(kit, GRAPH, v.height, yMax, 'tinggi (m)', 'tarikan (MPa)');
    kit.line(X(0), Y(0), X(v.height), Y(pull.weight / 1e6), COLORS.water, 1.8);
    kit.line(X(0), Y(0), X(v.height), Y(pull.total / 1e6), COLORS.probe, 2.2);
    kit.circle(X(v.height), Y(pull.total / 1e6), 4.5, '#ffffff', '#0f172a');
    kit.text(332, 240, 'biru: berat air saja', 'k-muted', 'middle');

    kit.text(12, 18, `Tarikan daun ${formatNumber(pull.total / 1e6, 2)} MPa`, 'k-strong', 'start', COLORS.probe);
    kit.text(388, 18, `kapiler saja ${formatNumber(alone, 2)} m`, 'k-strong', 'end', COLORS.water);
    kit.text(12, 34, `setara ${formatFixed(pull.total / 101325, 1)} kali tekanan udara`, 'k-text');
    kit.text(200, 272, v.speed === 0 ? 'Malam: air diam, daun tetap menahan beratnya' : pull.friction > pull.weight ? 'Pembuluh sempit: gesekan lebih besar daripada berat air' : 'Penguapan di daun menarik air dari akar', 'k-strong', 'middle', pull.friction > pull.weight ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Lebar pembuluh dan laju air tidak digambar sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `Δp = ρ g h + 8 η h v / r<sup>2</sup> = ${formatFixed(pull.weight / 1000, 0)} + ${formatFixed(pull.friction / 1000, 0)} = <b>${formatFixed(pull.total / 1000, 0)} kPa</b>`,
      items: [
        { label: 'Untuk menahan berat air', value: formatFixed(pull.weight / 1000, 0), unit: 'kPa' },
        { label: 'Untuk melawan gesekan', value: formatFixed(pull.friction / 1000, 0), unit: 'kPa' },
        { label: 'Pori daun paling lebar', value: formatFixed(pore * 1e9, 0), unit: 'nm' },
        { label: 'Naik karena kapiler saja', value: formatNumber(alone, 2), unit: 'm' },
      ],
      note: 'Pembuluh dianggap pipa lurus yang sama lebar dari akar sampai daun. Hambatan di akar, dinding antarsel, dan daun belum dihitung, jadi tarikan sebenarnya lebih besar.',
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
