// Menengah level: weight on the way to the centre. The dense core keeps gravity high until the core is reached.
import { evenGravity, gravityAt, massInside, pressureAt, RADIUS } from '../../../core/physics/earth-interior';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, cutEarth, LIMITS, stage } from './view';

interface Values {
  depth: number; // km
  mass: number; // kg
}

const PLAY = 12;
const SIZE = 88;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 148, scale: 1, yaw: 0.35, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Benda turun ke pusat Bumi dengan panah berat yang berubah, dan grafik percepatan gravitasi terhadap kedalaman', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), LIMITS);
  let v: Values = { depth: 1000, mass: 50 };
  let played: number | null = null;

  const draw = (): Readout => {
    const depth = played === null ? v.depth : (RADIUS * played) / PLAY;
    const g = gravityAt(depth);
    const inside = massInside(RADIUS - depth);
    const pressure = pressureAt(depth);

    kit.clear();
    cutEarth(view, camera, SIZE);
    const y = SIZE * (1 - depth / RADIUS);
    // only the ball below the probe pulls: its outline
    const below = Array.from({ length: 61 }, (_, i): Vec3 => [y * Math.cos((i * Math.PI) / 30), y * Math.sin((i * Math.PI) / 30), 1]);
    if (y > 2) view.line(below, '#ffffff', 1.6, { dash: '4 3', bias: 20 });
    view.line([[0, SIZE + 12, 2], [0, y, 2]], '#0f172a', 3, { bias: 50 });
    if (g > 0.1) view.arrow([0, y, 4], [0, y - g * 5, 4], COLORS.force, 4, { bias: 70 });
    view.ball([0, y, 5], 6, COLORS.probe, { bias: 80 });
    view.label([0, y, 0], 'k-strong', `${formatFixed(v.mass * g, 0)} N`, { dx: 12, dy: -2, anchor: 'start' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 6.4, 12, 'kedalaman (ribu km)', 'g (m/s²)');
    const curve = (of: (d: number) => number) => `M ${Array.from({ length: 129 }, (_, i) => (RADIUS * i) / 128).map((d) => `${X(d / 1000).toFixed(1)} ${Y(of(d)).toFixed(1)}`).join(' L ')}`;
    kit.path(curve(evenGravity), COLORS.even, 1.4);
    kit.path(curve(gravityAt), COLORS.force, 2.2);
    kit.circle(X(depth / 1000), Y(g), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: bila Bumi seragam', 'k-muted', 'middle');

    kit.text(12, 18, `g = ${formatFixed(g, 1)} m/s²`, 'k-strong', 'start', COLORS.force);
    kit.text(388, 18, `${formatFixed(depth, 0)} km`, 'k-strong', 'end');
    kit.text(12, 34, `berat benda ${formatNumber(v.mass, 0)} kg: ${formatFixed(v.mass * g, 0)} N`, 'k-text');
    kit.text(200, 272, depth > RADIUS - 30 ? 'Di pusat: tarikan dari segala arah saling meniadakan' : depth < 2890 ? 'Di mantel, g hampir tetap karena inti sangat rapat' : 'Di dalam inti, g turun menuju nol', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Hanya bagian di dalam lingkaran putus-putus yang menarik.', 'k-muted', 'middle');
    return {
      formulaHtml: `g = G M<sub>dalam</sub> / r<sup>2</sup>, dengan M<sub>dalam</sub> = ${formatSci(inside)} kg dan r = ${formatFixed(RADIUS - depth, 0)} km: <b>${formatFixed(g, 2)} m/s²</b>`,
      items: [
        { label: 'Berat benda', value: formatFixed(v.mass * g, 0), unit: 'N' },
        { label: 'Massa yang masih menarik', value: formatFixed((100 * inside) / massInside(RADIUS), 0), unit: '%' },
        { label: 'Tekanan batuan', value: formatFixed(pressure / 1e9, 0), unit: 'GPa' },
      ],
      note: 'Bumi dianggap empat lapisan dengan massa jenis tetap: 2.800, 4.470, 11.000, dan 12.900 kg/m³. Tekanan di pusat menjadi 344 GPa; perkiraan ahli sekitar 360 GPa.',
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
