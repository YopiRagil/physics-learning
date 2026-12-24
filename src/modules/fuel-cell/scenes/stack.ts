// Menengah level: the voltage of one cell falls with the current for three reasons; many cells make a stack.
import { AREA, best, cell, FULL_VOLTAGE, hydrogenPerHour, IDEAL, MEMBRANE, SUPPLY } from '../../../core/physics/fuel-cell';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { along, axes, COLORS, stage } from './view';

interface Values {
  density: number; // A/cm²
  cells: number;
  membrane: 'wet' | 'dry';
  air: 'good' | 'poor';
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 138, scale: 1, yaw: 0.42, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Tumpukan sel bahan bakar dengan pipa gas dan beban listrik, serta grafik tegangan dan daya terhadap rapat arus', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { density: 0.6, cells: 100, membrane: 'wet', air: 'good' };
  let time = 0;

  const draw = (): Readout => {
    const ohm = MEMBRANE[v.membrane];
    const most = SUPPLY[v.air];
    const now = cell(v.density, ohm, most);
    const starved = v.density >= most;
    const current = starved ? 0 : v.density * AREA;
    const volts = now.voltage * v.cells;
    const power = (volts * current) / 1000;
    const heat = (current * (FULL_VOLTAGE - now.voltage) * v.cells) / 1000;
    const top = best(ohm, most);

    kit.clear();
    // stack between two end plates; the drawing has fewer cells than the real number
    const shown = 4 + Math.round((v.cells - 10) / 26);
    const pitch = 6.4;
    const half = (shown * pitch) / 2;
    const warm = Math.min(1, starved ? 0 : (FULL_VOLTAGE - now.voltage) * v.density * 0.75);
    for (let i = 0; i < shown; i += 1) {
      const x = -half + (i + 0.5) * pitch;
      view.box([x - 1.3, 0, 0], [3.6, 62, 58], COLORS.plate, { bias: i * 0.1 });
      view.box([x + 1.9, 0, 0], [2.2, 58, 54], warm > 0.66 ? '#f97316' : warm > 0.33 ? '#f59e0b' : COLORS.membrane, { bias: i * 0.1 + 0.05 });
    }
    view.box([-half - 5, 0, 0], [8, 72, 68], '#94a3b8', { bias: -30 });
    view.box([half + 5, 0, 0], [8, 72, 68], '#94a3b8', { bias: 30 });
    // gas in on the left, air in on the right, water out below
    const pipes: [Vec3[], string, number][] = [
      [[[-half - 44, 20, 14], [-half - 9, 20, 14]], COLORS.hydrogen, 1],
      [[[half + 44, 20, 14], [half + 9, 20, 14]], COLORS.oxygen, v.air === 'good' ? 1 : 0.4],
      [[[half + 9, -24, 14], [half + 40, -24, 14], [half + 40, -44, 14]], '#38bdf8', current > 0 ? 1 : 0],
    ];
    for (const [path, color, amount] of pipes) {
      view.line(path, '#334155', 9, { bias: 60 });
      const n = Math.round(4 * amount);
      for (let i = 0; i < n; i += 1) view.ball(along(path, (time * 0.6 * Math.min(v.density, most) + i / Math.max(1, n)) % 1), 3.2, color, { bias: 90 });
    }
    // electrons run from the hydrogen side through the load
    const wire: Vec3[] = [[-half - 5, 36, 0], [-half - 5, 66, 0], [half + 5, 66, 0], [half + 5, 36, 0]];
    view.line(wire, COLORS.wire, 2.6, { bias: 60 });
    if (current > 0) for (let i = 0; i < 12; i += 1) view.ball(along(wire, (time * (0.06 + 0.2 * v.density) + i / 12) % 1), 2.8, COLORS.electron, { bias: 90 });
    view.box([0, 66, 0], [30, 14, 18], '#7c3aed', { bias: 120 });
    view.label([0, 66, 9], 'k-text', 'beban', { dy: 4 });
    view.label([-half - 44, 20, 14], 'k-text', 'H₂', { dy: -10 });
    view.label([half + 44, 20, 14], 'k-text', 'udara', { dy: -10, dx: 2 });
    view.label([half + 40, -44, 14], 'k-text', 'air', { dx: -14, dy: 0, fill: '#7dd3fc' });
    view.paint(kit.layer);

    // where the voltage of one cell goes
    const parts: [string, number, string][] = starved ? [] : [['jadi listrik', now.voltage, COLORS.power], ['memulai', now.start, '#a78bfa'], ['hambatan', now.resistance, COLORS.warn], ['pasokan', now.supply, COLORS.heat]];
    let left = 12;
    kit.text(12, 226, 'satu sel, dari 1,18 V:', 'k-muted');
    kit.rect(12, 231, 224, 8, '#1e293b', 'none', 2);
    for (const [, value, color] of parts) {
      const w = (224 * value) / IDEAL;
      kit.rect(left, 231, w, 8, color, 'none', 1);
      left += w;
    }
    parts.forEach(([name], i) => kit.text([12, 82, 132, 192][i], 253, name, 'k-text', 'start', parts[i][2]));

    const { X, Y } = axes(kit, GRAPH, 1.6, 1.4, 'rapat arus (A/cm²)', 'V dan W/cm²');
    kit.line(X(0), Y(IDEAL), X(1.6), Y(IDEAL), COLORS.muted, 1, '4 3');
    const list = Array.from({ length: 81 }, (_, i) => i * 0.02).filter((j) => j < most && cell(j, ohm, most).voltage > 0);
    const curve = (f: (j: number) => number) => `M ${list.map((j) => `${X(j).toFixed(1)} ${Y(f(j)).toFixed(1)}`).join(' L ')}`;
    kit.path(curve((j) => cell(j, ohm, most).voltage), COLORS.electron, 2.2);
    kit.path(curve((j) => j * cell(j, ohm, most).voltage), COLORS.power, 2);
    kit.circle(X(v.density), Y(now.voltage), 4.5, '#ffffff', '#0f172a');
    kit.circle(X(v.density), Y(v.density * now.voltage), 3.5, COLORS.power, '#ffffff');
    kit.text(326, 240, 'biru: volt', 'k-text', 'middle', COLORS.electron);
    kit.text(326, 253, 'hijau: daya tiap cm²', 'k-text', 'middle', COLORS.power);

    kit.text(12, 18, `${formatNumber(v.cells, 0)} sel, ${formatNumber(volts, 1)} V, ${formatNumber(current, 0)} A`, 'k-strong');
    kit.text(388, 18, `daya ${formatNumber(power, 1)} kW`, 'k-strong', 'end', COLORS.power);
    kit.text(12, 34, starved ? 'tegangan runtuh' : v.density === 0 ? `tiap sel ${formatNumber(now.voltage, 2)} V` : `tiap sel ${formatNumber(now.voltage, 2)} V, efisiensi ${formatNumber((now.voltage / FULL_VOLTAGE) * 100, 0)}%`, 'k-text');
    const status = starved ? 'Arus yang diminta melebihi pasokan udara'
      : v.density === 0 ? 'Tanpa arus: tegangan tertinggi, tetapi dayanya nol'
      : v.density > top.density + 0.026 ? 'Lewat puncak: arus bertambah, tetapi dayanya turun'
      : v.density > top.density - 0.026 ? 'Dekat daya terbesar, tetapi banyak yang jadi panas'
      : 'Arus lebih kecil: daya lebih kecil, tetapi lebih hemat';
    kit.text(200, 272, status, 'k-strong', 'middle', starved || v.density > top.density + 0.026 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Gambar memuat lebih sedikit sel daripada jumlah sebenarnya.', 'k-muted', 'middle');
    return {
      formulaHtml: starved ? 'j ≥ j<sub>maks</sub>: <b>V runtuh</b>' : `V = ${formatNumber(IDEAL, 2)} − ${formatNumber(now.start, 2)} − ${formatNumber(now.resistance, 2)} − ${formatNumber(now.supply, 2)} = <b>${formatNumber(now.voltage, 2)} V</b>`,
      items: [
        { label: 'Hidrogen tiap jam', value: formatNumber(hydrogenPerHour(current, v.cells) / 1000, 2), unit: 'kg' },
        { label: 'Panas yang harus dibuang', value: formatNumber(heat, 1), unit: 'kW' },
        { label: 'Daya terbesar pada', value: formatNumber(top.density, 2), unit: 'A/cm²' },
      ],
      note: 'Sel contoh 200 cm² pada 80 °C; besar ketiga kerugiannya adalah nilai contoh. Efisiensi dihitung terhadap seluruh energi reaksi (1,48 V). Daya untuk pompa udara dan pendingin tidak dikurangkan.',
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
