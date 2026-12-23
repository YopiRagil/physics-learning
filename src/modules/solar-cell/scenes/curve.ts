// Lanjut level: current-voltage curve of a silicon panel and its power as a surface over voltage and light.
import { bestPoint, loadVoltage, openVoltage, PANEL, panelCurrent } from '../../../core/physics/solar-cell';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  light: number;
  temperature: number;
  load: number;
}

const SWEEP = 8; // s
const V_MAX = 44;
const P_MAX = 300;
const FLOOR = { width: 150, depth: 110, height: 120 };
const LEVELS = [200, 400, 600, 800, 1000];
const GRAPH = { x: 266, y: 66, width: 118, height: 138 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 200, scale: 1, yaw: 0.5, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Permukaan daya panel surya terhadap tegangan dan cahaya, dan kurva arus terhadap tegangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { light: 1000, temperature: 25, load: 8 };
  let time: number | null = null; // null: the point set by the load slider

  const at = (voltage: number, light: number, power: number): Vec3 => [(voltage / V_MAX - 0.5) * FLOOR.width, (Math.max(0, power) / P_MAX) * FLOOR.height, (light / 1000 - 0.5) * FLOOR.depth];
  const ridge = (light: number, count = 36): Vec3[] => {
    const open = openVoltage(light, v.temperature);
    return Array.from({ length: count + 1 }, (_, i) => {
      const u = (open * i) / count;
      return at(u, light, u * panelCurrent(u, light, v.temperature));
    });
  };

  const draw = (): Readout => {
    const open = openVoltage(v.light, v.temperature);
    const short = panelCurrent(0, v.light, v.temperature);
    const best = bestPoint(v.light, v.temperature);
    const voltage = time === null ? loadVoltage(v.load, v.light, v.temperature) : (open * time) / SWEEP;
    const current = Math.max(0, panelCurrent(voltage, v.light, v.temperature));
    const power = voltage * current;
    const atLoad = loadVoltage(v.load, v.light, v.temperature);
    const loadPower = atLoad ** 2 / v.load;

    kit.clear();
    const [w, d] = [FLOOR.width / 2, FLOOR.depth / 2];
    view.face([[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d]], '#172033', { bias: -600, stroke: '#475569' });
    view.line([[-w, 0, -d], [-w, FLOOR.height, -d]], '#64748b', 1, { bias: -500 });
    for (const mark of [100, 200, 300]) {
      const y = (mark / P_MAX) * FLOOR.height;
      view.line([[-w, y, -d], [w, y, -d]], '#334155', 0.8, { bias: -500 });
      view.label([-w, y, -d], 'k-muted', String(mark), { dx: -5, dy: 3, anchor: 'end' });
    }
    view.label([-w, FLOOR.height, -d], 'k-muted', 'daya (W)', { dy: -9 });
    view.label([0, 0, d], 'k-muted', 'tegangan', { dy: 16, dx: -20 });
    view.label([w, 0, 0], 'k-muted', 'cahaya', { dy: 14, dx: 14 });
    const lines = LEVELS.map((light) => ridge(light));
    for (let i = 0; i + 1 < lines.length; i += 1) {
      for (let k = 0; k < 36; k += 4) view.face([lines[i][k], lines[i][k + 4], lines[i + 1][k + 4], lines[i + 1][k]], '#1d4ed8', { opacity: 0.35, stroke: '#3b82f6' });
    }
    view.line(ridge(v.light), COLORS.power, 2.6, { bias: 60 });
    const tops = [100, 200, 400, 600, 800, 1000].map((light) => {
      const p = bestPoint(light, v.temperature);
      return at(p.voltage, light, p.power);
    });
    view.line(tops, COLORS.sun, 1.4, { dash: '4 3', bias: 55 });
    view.ball(at(voltage, v.light, power), 5, '#ffffff', { bias: 90 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, V_MAX, 10, 'tegangan (V)', 'arus (A)');
    const curve = Array.from({ length: 91 }, (_, i) => (open * i) / 90).map((u) => `${X(u).toFixed(1)} ${Y(Math.max(0, panelCurrent(u, v.light, v.temperature))).toFixed(1)}`);
    // the shaded rectangle is the power V x I
    kit.rect(X(0), Y(current), X(voltage) - X(0), Y(0) - Y(current), 'rgba(74, 222, 128, 0.25)', 'none', 0);
    kit.path(`M ${curve.join(' L ')}`, COLORS.current, 2.2);
    kit.circle(X(best.voltage), Y(best.current), 3.5, COLORS.sun);
    kit.circle(X(voltage), Y(current), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${formatFixed(voltage, 1)} V × ${formatFixed(current, 2)} A = ${formatNumber(power, 0)} W`, 'k-strong', 'start', COLORS.power);
    kit.text(388, 18, `${formatNumber(v.light, 0)} W/m², ${v.temperature} °C`, 'k-text', 'end');
    const share = (100 * power) / best.power;
    kit.text(200, 272, `${time === null ? `Beban ${formatNumber(v.load, 1)} Ω` : 'Titik ini'} mengambil ${formatNumber(share, 0)}% dari daya terbesar ${formatNumber(best.power, 0)} W`, 'k-strong', 'middle');
    kit.text(200, 288, 'Titik kuning: daya terbesar. Luas hijau: V × I. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `I = I<sub>L</sub> − I₀ (e<sup>q V / (N k T)</sup> − 1); P<sub>maks</sub> = <b>${formatNumber(best.power, 1)} W</b>`,
      items: [
        { label: 'Arus hubung singkat (I_{sc})', value: formatFixed(short, 2), unit: 'A' },
        { label: 'Tegangan tanpa beban (V_{oc})', value: formatFixed(open, 2), unit: 'V' },
        { label: 'Titik daya terbesar', value: `${formatFixed(best.voltage, 1)} V; ${formatFixed(best.current, 2)} A`, unit: '' },
        { label: 'Beban yang paling cocok', value: formatFixed(best.voltage / best.current, 2), unit: 'Ω' },
        { label: 'Faktor isi (FF)', value: formatFixed(best.power / (open * short), 3), unit: '' },
        { label: 'Efisiensi pada titik terbaik', value: formatFixed((100 * best.power) / (v.light * PANEL.cells * PANEL.cellArea), 1), unit: '%' },
        { label: `Daya pada beban ${formatNumber(v.load, 1)} Ω`, value: formatFixed(loadPower, 1), unit: 'W' },
      ],
      note: 'Panel contoh: 60 sel silikon seri (N = 60), 35 mA/cm² dan 0,62 V tiap sel pada 1.000 W/m² dan 25 °C. Hambatan dalam panel diabaikan, jadi panel sungguhan sedikit di bawah ini. Suhu yang dimaksud adalah suhu sel.',
      done: time !== null && time >= SWEEP,
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      if (time === null || time >= SWEEP) time = 0;
      time = Math.min(SWEEP, time + dt);
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
