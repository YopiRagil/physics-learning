// Lanjut level: water is split into two gases; the voltage decides the current and the energy for each kilogram of hydrogen.
import { currentDensity, ELECTRODES, energyPerKg, gases, HEAT_VOLTAGE, MIN_VOLTAGE, overpotential } from '../../../core/physics/electrolysis';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, COLORS, niceMax, scatter, stage } from './view';

interface Values {
  electrode: string;
  voltage: number; // V
  resistance: number; // Ω·cm²
  area: number; // cm²
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SECONDS = 600;
const BOTTOM = -38; // px, lower end of the tubes
const TUBE = 96; // px, height of a full tube
const volume = (litres: number) => (litres >= 0.9995 ? `${formatNumber(litres, 2)} L` : `${formatNumber(litres * 1000, litres < 0.01 ? 1 : 0)} mL`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 148, scale: 1, yaw: 0.26, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Dua tabung berisi air dengan elektrode, gas hidrogen dan oksigen terkumpul di atasnya, serta grafik arus terhadap tegangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { electrode: 'good', voltage: 1.8, resistance: 0.5, area: 20 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const share = played === null ? 1 : played / PLAY;
    const density = currentDensity(v.electrode, v.voltage, v.resistance);
    const current = density * v.area;
    const all = gases(current, SECONDS);
    const now = gases(current, SECONDS * share);
    const runs = density > 0;

    kit.clear();
    const cap = niceMax(Math.max(0.001, all.hydrogen * 1.15)); // litres in a full tube
    view.box([0, -52, 0], [150, 30, 60], COLORS.water, { opacity: 0.4, bias: -300 });
    view.box([0, -69, 0], [156, 4, 66], '#334155', { bias: -400 });
    const tubes = [
      { x: -40, color: COLORS.hydrogen, volume: now.hydrogen, name: 'H₂', many: 14, seed: 1 },
      { x: 40, color: COLORS.oxygen, volume: now.oxygen, name: 'O₂', many: 7, seed: 5 },
    ];
    const wires: Vec3[][] = [[[-40, -40, 0], [-40, -60, 0], [-40, -60, 40], [-14, -60, 40]], [[14, -60, 40], [40, -60, 40], [40, -60, 0], [40, -40, 0]]];
    for (const w of wires) view.line(w, COLORS.wire, 2.4, { bias: 40 });
    view.box([0, -60, 42], [34, 16, 10], COLORS.supply, { bias: 160 });
    view.label([-10, -60, 47], 'k-strong', '−', { dy: 4, fill: '#7dd3fc' });
    view.label([10, -60, 47], 'k-strong', '+', { dy: 4, fill: '#fca5a5' });
    for (const t of tubes) {
      const gas = (t.volume / cap) * TUBE;
      const surface = BOTTOM + TUBE - gas;
      view.cylinder([t.x, BOTTOM, 0], 19, TUBE - gas, COLORS.water, { opacity: 0.42, bias: 0 });
      if (gas > 0.4) view.cylinder([t.x, surface, 0], 19, gas, t.color, { opacity: 0.3, bias: 5 });
      view.cylinder([t.x, BOTTOM + TUBE, 0], 19, 2, '#94a3b8', { bias: 10 });
      for (const side of [-19, 19]) view.line([[t.x + side * Math.cos(camera.yaw), BOTTOM, side * Math.sin(camera.yaw)], [t.x + side * Math.cos(camera.yaw), BOTTOM + TUBE, side * Math.sin(camera.yaw)]], '#94a3b8', 1.2, { bias: 60 });
      view.box([t.x, BOTTOM + 8, 0], [12, 34, 3], v.electrode === 'good' ? '#e2e8f0' : '#78716c', { bias: 70 });
      if (runs) for (let i = 0; i < t.many; i += 1) {
        const go = (scatter(i, t.seed) + time * (0.25 + 0.3 * scatter(i, t.seed + 1))) % 1;
        const from = BOTTOM + 4 + 18 * scatter(i, t.seed + 2);
        const strength = Math.min(1, 0.35 + density);
        if (surface > from + 4) view.ball([t.x + 12 * (scatter(i, t.seed + 3) * 2 - 1), from + (surface - from) * go, 8], 1.4 + 1.6 * strength, t.color, { bias: 90 });
      }
      view.label([t.x, BOTTOM + TUBE, 0], 'k-text', `${t.name} ${volume(t.volume)}`, { dy: -12, fill: t.color });
    }
    if (runs) for (let i = 0; i < 4; i += 1) {
      // electrons go from the source to the hydrogen side and come back from the oxygen side
      view.ball(along([...wires[0]].reverse(), i / 4 + time * 0.35), 2.2, COLORS.electron, { bias: 150 });
      view.ball(along([...wires[1]].reverse(), i / 4 + time * 0.35), 2.2, COLORS.electron, { bias: 150 });
    }
    view.paint(kit.layer);

    // graph with its own axis: the voltage starts at 1 V
    const X = (value: number) => GRAPH.x + ((value - 1) / 1.2) * GRAPH.width;
    const top = niceMax(currentDensity(v.electrode, 2.2, v.resistance));
    const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - value / top);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'arus (A/cm²)', 'k-muted');
    for (const mark of [top / 2, top]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, formatNumber(mark, top < 1 ? 2 : 1), 'k-muted', 'end');
    for (const [mark, digits] of [[MIN_VOLTAGE, 2], [HEAT_VOLTAGE, 2], [2, 1]] as const) kit.text(X(mark), 210, formatNumber(mark, digits), 'k-muted', 'middle');
    kit.text(330, 224, 'tegangan (V)', 'k-muted', 'middle');
    kit.line(X(MIN_VOLTAGE), 66, X(MIN_VOLTAGE), 196, COLORS.warn, 1.2, '4 3');
    kit.line(X(HEAT_VOLTAGE), 66, X(HEAT_VOLTAGE), 196, COLORS.good, 1.2, '4 3');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => 1 + i * 0.02).map((u) => `${X(u).toFixed(1)} ${Y(currentDensity(v.electrode, u, v.resistance)).toFixed(1)}`).join(' L ')}`, '#38bdf8', 2);
    kit.circle(X(v.voltage), Y(density), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: batas terendah', 'k-muted', 'middle');

    const perKg = energyPerKg(v.voltage);
    const status: [string, string] = !runs ? ['Tegangannya kurang dari 1,23 V: air tidak terurai', COLORS.warn]
      : density < 0.01 ? ['Sudah di atas 1,23 V, tetapi arusnya masih sangat kecil', COLORS.warn]
      : v.voltage < HEAT_VOLTAGE ? ['Hemat listrik: sebagian energinya diambil dari kalor sekitar', COLORS.good]
      : ['Hidrogen dua kali oksigen; kelebihan tegangan jadi panas', COLORS.good];
    kit.text(12, 18, `${formatNumber(v.voltage, 2)} V, arus ${formatNumber(current, current < 1 ? 3 : 1)} A`, 'k-strong');
    kit.text(388, 18, runs ? `${formatNumber(perKg, 1)} kWh tiap kg` : 'tidak ada gas', 'k-strong', 'end', '#fde047');
    kit.text(12, 34, `${formatNumber((SECONDS / 60) * share, 0)} menit, ${ELECTRODES[v.electrode].name}`, 'k-text');
    kit.text(200, 272, status[0], 'k-strong', 'middle', status[1]);
    kit.text(200, 288, runs ? `Tabung penuh = ${volume(cap)}. Waktu dipercepat.` : 'Naikkan tegangan sampai melewati garis jingga.', 'k-muted', 'middle');
    const loss = overpotential(v.electrode, density);
    return {
      formulaHtml: runs ? `V = 1,23 + V<sub>lebih</sub> + j R = 1,23 + ${formatNumber(loss, 2)} + ${formatNumber(density * v.resistance, 2)} = <b>${formatNumber(v.voltage, 2)} V</b>` : 'V &lt; 1,23 V: <b>air tidak terurai</b>',
      items: [
        { label: 'Hidrogen setelah 10 menit', value: runs ? volume(all.hydrogen) : '0 mL', unit: '' },
        { label: 'Listrik untuk 1 kg hidrogen', value: runs ? formatNumber(perKg, 1) : '–', unit: runs ? 'kWh' : '' },
        { label: v.voltage >= HEAT_VOLTAGE ? 'Energi listrik yang jadi panas' : 'Kalor yang diambil, dibanding listriknya', value: runs ? formatNumber((Math.abs(v.voltage - HEAT_VOLTAGE) / v.voltage) * 100, 0) : '–', unit: runs ? '%' : '' },
      ],
      note: 'Air dicampur sedikit elektrolit agar menghantarkan listrik. Volume gas pada 25 °C dan 1 atm, tanpa uap air dan gas yang larut. Sifat elektrodenya nilai contoh.',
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
