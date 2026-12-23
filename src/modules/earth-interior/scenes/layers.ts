// Dasar level: a probe goes down through the crust, the mantle, the liquid outer core and the solid inner core.
import { layerAt, RADIUS, temperatureAt } from '../../../core/physics/earth-interior';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, cutEarth, LIMITS, stage } from './view';

interface Values {
  depth: number; // km
}

const PLAY = 12;
const SIZE = 88;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 148, scale: 1, yaw: 0.35, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Bumi yang dibelah memperlihatkan kerak, mantel, inti luar, dan inti dalam, serta grafik suhu terhadap kedalaman', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), LIMITS);
  let v: Values = { depth: 1000 };
  let played: number | null = null;

  const draw = (): Readout => {
    const depth = played === null ? v.depth : (RADIUS * played) / PLAY;
    const layer = layerAt(depth);
    const temperature = temperatureAt(depth);

    kit.clear();
    cutEarth(view, camera, SIZE);
    const y = SIZE * (1 - depth / RADIUS);
    // the liquid of the outer core turns over; the drawn speed is only an example
    for (let i = 0; i < 14; i += 1) {
      const angle = (i * 2 * Math.PI) / 14 + 0.25 * (played ?? 0);
      const r = SIZE * (0.37 + 0.11 * Math.sin(i * 2.4 + 1.3 * (played ?? 0)));
      view.ball([r * Math.cos(angle), r * Math.sin(angle), 1], 2, '#fff7ed', { bias: -200, opacity: 0.8 });
    }
    view.line([[0, SIZE + 12, 2], [0, y, 2]], '#0f172a', 3, { bias: 50 });
    view.ball([0, y, 3], 5.5, COLORS.probe, { bias: 60 });
    view.label([0, -SIZE * 0.72, 0], 'k-text', 'mantel', { dy: 4 });
    view.label([0, -SIZE * 0.36, 0], 'k-text', 'inti luar', { dy: 4 });
    view.label([0, -SIZE * 0.08, 0], 'k-text', 'inti dalam', { dy: 4 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 6.4, 6000, 'kedalaman (ribu km)', 'suhu (°C)');
    kit.path(`M ${Array.from({ length: 129 }, (_, i) => (RADIUS * i) / 128).map((d) => `${X(d / 1000).toFixed(1)} ${Y(temperatureAt(d)).toFixed(1)}`).join(' L ')}`, COLORS.heat, 2.2);
    kit.circle(X(depth / 1000), Y(temperature), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, layer.name, 'k-strong', 'start', COLORS.probe);
    kit.text(388, 18, `${formatFixed(depth, 0)} km`, 'k-strong', 'end');
    kit.text(12, 34, `wujudnya ${layer.state}`, 'k-text');
    kit.text(200, 256, `sekitar ${formatNumber(Math.round(temperature / 100) * 100, 0)} °C`, 'k-strong', 'middle', COLORS.heat);
    kit.text(200, 272, depth < 12 ? 'Lubang bor terdalam berhenti di sekitar 12 km' : layer.name === 'Inti luar' ? 'Logam cair yang bergerak membuat medan magnet Bumi' : layer.name === 'Inti dalam' ? 'Sangat panas, tetapi padat karena tekanannya besar' : layer.name === 'Mantel' ? 'Batuan padat yang mengalir beberapa cm tiap tahun' : 'Kerak benua, tempat kita tinggal', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Tebal kerak dilebihkan supaya terlihat.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak ke pusat = ${formatNumber(RADIUS, 0)} − ${formatFixed(depth, 0)} = <b>${formatFixed(RADIUS - depth, 0)} km</b>`,
      items: [
        { label: 'Lapisan', value: layer.name },
        { label: 'Batas lapisan', value: `${formatNumber(layer.top, 0)}–${formatNumber(layer.bottom, 0)}`, unit: 'km' },
        { label: 'Perjalanan ke pusat', value: formatFixed((100 * depth) / RADIUS, 1), unit: '%' },
      ],
      note: 'Suhu adalah taksiran kasar; para ahli pun masih berbeda ratusan derajat. Kerak di sini 35 km, contoh untuk benua. Kerak samudra hanya sekitar 5–10 km.',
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
