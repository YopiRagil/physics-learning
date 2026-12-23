// Dasar level: water whirls around a drain. Inside the core it turns like a wheel, outside it gets slower with distance.
import { dip, swirl } from '../../../core/physics/vortex';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  top: number; // m/s
  core: number; // cm
  leaf: number; // cm from the middle
}

const RIM = 16; // cm
const PX = 6; // px per cm
const SLOW = 6; // the picture runs this many times slower
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 128, scale: 1, yaw: 0.2, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Pusaran air dengan permukaan yang cekung dan daun yang ikut berputar, dan grafik laju terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { top: 0.8, core: 3, leaf: 8 };
  let time = 0;

  const draw = (): Readout => {
    const core = v.core / 100;
    const speed = (cm: number) => swirl(cm / 100, core, v.top);
    const height = (cm: number) => -dip(cm / 100, core, v.top) * 100 * PX;
    const angleOf = (cm: number) => (speed(cm) / (cm / 100)) * (time / SLOW);
    const spot = (cm: number, a: number, up = 0): Vec3 => [cm * PX * Math.cos(a), height(cm) + up, cm * PX * Math.sin(a)];

    kit.clear();
    const rings = [0, 0.8, 1.6, 2.6, 3.8, 5.2, 7, 9.2, 12, RIM];
    const parts = 28;
    for (let i = 0; i < rings.length - 1; i += 1) {
      for (let k = 0; k < parts; k += 1) {
        const [a0, a1] = [(2 * Math.PI * k) / parts, (2 * Math.PI * (k + 1)) / parts];
        const mid = (rings[i] + rings[i + 1]) / 2;
        const light = 0.45 + 0.35 * (mid / RIM) + 0.12 * Math.sin(a0 * 2 + 1);
        const fill = `rgb(${Math.round(56 * light)},${Math.round(189 * light)},${Math.round(248 * light)})`;
        view.face([spot(rings[i], a0), spot(rings[i + 1], a0), spot(rings[i + 1], a1), spot(rings[i], a1)], fill, { opacity: 0.9 });
      }
    }
    view.line(Array.from({ length: 41 }, (_, i) => spot(v.core, (Math.PI * i) / 20, 1)), COLORS.core, 1.6, { dash: '4 3', bias: 30 });
    view.line(Array.from({ length: 41 }, (_, i) => spot(RIM, (Math.PI * i) / 20, 0)), '#94a3b8', 2.5, { bias: 40 });
    // specks at several distances show that the inside overtakes the outside
    for (let i = 0; i < 10; i += 1) {
      const cm = 1.5 + i * 1.4;
      view.ball(spot(cm, -angleOf(cm) + i * 1.7, 2), 2.4, '#f8fafc', { bias: 50 });
    }
    const a = -angleOf(v.leaf) - 0.6;
    const at = spot(v.leaf, a, 4);
    view.ball(at, 6, '#f97316', { bias: 70 });
    const long = 10 + 34 * (speed(v.leaf) / v.top);
    view.arrow(at, [at[0] + long * Math.sin(a), at[1], at[2] - long * Math.cos(a)], COLORS.wind, 4.5, { bias: 80 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, RIM, niceMax(v.top), 'jarak dari tengah (cm)', 'laju air (m/s)');
    kit.line(X(v.core), Y(0), X(v.core), Y(v.top), COLORS.core, 1, '4 4');
    kit.path(`M ${[0, ...Array.from({ length: 80 }, (_, i) => v.core + ((RIM - v.core) * i) / 79)].map((cm) => `${X(cm).toFixed(1)} ${Y(speed(cm)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2.2);
    kit.circle(X(v.leaf), Y(speed(v.leaf)), 4.5, '#f97316', '#0f172a');

    const deep = dip(0, core, v.top) * 100;
    const lap = (2 * Math.PI * v.leaf) / 100 / speed(v.leaf);
    kit.text(12, 18, `Cekungan sedalam ${formatFixed(deep, 1)} cm`, 'k-strong', 'start', COLORS.water);
    kit.text(388, 18, `daun ${formatFixed(speed(v.leaf), 2)} m/s`, 'k-strong', 'end', '#f97316');
    kit.text(200, 272, v.leaf <= v.core ? 'Di dalam inti: berputar seperti roda' : 'Di luar inti: makin jauh makin lambat', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, `Garis jingga: tepi inti. Diperlambat ${SLOW} kali. Geser untuk memutar.`, 'k-muted', 'middle');
    return {
      formulaHtml: v.leaf <= v.core
        ? `v = v<sub>maks</sub> r / a = ${formatNumber(v.top, 2)} × ${formatNumber(v.leaf, 1)} / ${formatNumber(v.core, 1)} = <b>${formatFixed(speed(v.leaf), 2)} m/s</b>`
        : `v = v<sub>maks</sub> a / r = ${formatNumber(v.top, 2)} × ${formatNumber(v.core, 1)} / ${formatNumber(v.leaf, 1)} = <b>${formatFixed(speed(v.leaf), 2)} m/s</b>`,
      items: [
        { label: 'Laju di tempat daun', value: formatFixed(speed(v.leaf), 2), unit: 'm/s' },
        { label: 'Sekali berputar dalam', value: formatFixed(lap, 2), unit: 's' },
        { label: 'Permukaan turun di tempat daun', value: formatFixed(dip(v.leaf / 100, core, v.top) * 100, 1), unit: 'cm' },
        { label: 'Cekungan di tengah', value: formatFixed(deep, 1), unit: 'cm' },
      ],
      note: 'Model pusaran Rankine: inti yang berputar seperti benda padat, dikelilingi pusaran bebas. Pusaran sungguhan beralih dengan mulus di antara keduanya. Aliran masuk ke lubang dan gesekan dasar diabaikan.',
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
