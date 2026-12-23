// Dasar level: two different wires joined at a hot and a cold end give a voltage, and that is a thermometer.
import { PAIRS, type PairKey } from '../../../core/physics/thermoelectric';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, heatColor, stage } from './view';

interface Values {
  pair: PairKey;
  hot: number; // C
  cold: number; // C
}

const GRAPH = { x: 270, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 114, cy: 160, scale: 1, yaw: 0.3, pitch: 0.35 };
  const { kit, view, svg } = stage(host, 'Dua kawat berbeda yang disambung di ujung panas dan dingin, dengan voltmeter, dan grafik tegangan terhadap suhu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { pair: 'k', hot: 200, cold: 0 };
  let time = 0;

  const draw = (): Readout => {
    const pair = PAIRS[v.pair];
    const volts = pair.volt * (v.hot - v.cold);
    const mv = volts * 1000;
    const warm = v.hot / 800;

    kit.clear();
    // hot end on the right above a flame, cold end on the left in ice water, meter in the upper wire
    view.cylinder([-86, -46, 0], 20, 34, '#1d4ed8', { bias: -40, top: '#93c5fd' });
    for (let i = 0; i < 4; i += 1) view.box([-92 + 8 * (i % 2), -9, -7 + 14 * Math.floor(i / 2)], [7, 6, 7], '#e0f2fe', { bias: -30 });
    if (v.hot > 40) {
      for (let i = 0; i < 9; i += 1) {
        const f = (time * 1.5 + i / 9) % 1;
        view.ball([86 + 8 * (1 - f) * Math.sin(i * 2.4 + time * 4), -46 + 38 * f, 8 * (1 - f) * Math.cos(i * 2.4)], 2 + 7 * (1 - f) * (0.35 + 0.65 * warm), f < 0.4 ? '#fde047' : '#f97316', { opacity: 0.9 - 0.6 * f, bias: 5 });
      }
    }
    const under: Vec3[] = [[-86, -8, 0], [-40, -22, 0], [40, -22, 0], [86, -2, 0]];
    const over: Vec3[] = [[86, -2, 0], [70, 44, 0], [20, 54, 0], [-20, 54, 0], [-70, 44, 0], [-86, -8, 0]];
    const paint = (path: Vec3[], color: string) => view.line(path, color, 5, { bias: 10 });
    paint(under, '#94a3b8');
    paint(over, '#f59e0b');
    const flow = Math.sign(mv) * Math.min(1.2, 0.15 + Math.abs(mv) / 30) * time;
    if (mv !== 0) {
      const walk = (path: Vec3[], f: number): Vec3 => {
        const at = f * (path.length - 1);
        const i = Math.min(path.length - 2, Math.floor(at));
        return [path[i][0] + (path[i + 1][0] - path[i][0]) * (at - i), path[i][1] + (path[i + 1][1] - path[i][1]) * (at - i), 0];
      };
      for (let i = 0; i < 8; i += 1) view.ball(walk(under, (((i / 8 - flow) % 1) + 1) % 1), 3, COLORS.electron, { bias: 40 });
      for (let i = 0; i < 12; i += 1) view.ball(walk(over, (((i / 12 - flow * 0.7) % 1) + 1) % 1), 3, COLORS.electron, { bias: 40 });
    }
    view.box([0, 54, 0], [46, 26, 12], '#334155', { bias: 60 });
    view.ball([-86, -8, 0], 6, heatColor(v.cold / 800), { bias: 60 });
    view.ball([86, -2, 0], 6, heatColor(warm + 0.15), { bias: 60 });
    view.label([0, 54, 6], 'k-strong', `${formatFixed(mv, 1)} mV`, { dy: 5, fill: COLORS.good });
    view.label([-86, -46, 0], 'k-text', `${formatNumber(v.cold, 0)} °C`, { dy: 20, fill: COLORS.cold });
    view.label([86, -46, 0], 'k-text', `${formatNumber(v.hot, 0)} °C`, { dy: 20, fill: COLORS.hot });
    view.label([0, -22, 0], 'k-text', pair.metals[0], { dy: 18, fill: '#cbd5e1' });
    view.label([52, 50, 0], 'k-text', pair.metals[1], { dx: 14, dy: -8, fill: '#f59e0b' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 800, 60, 'suhu ujung panas (°C)', 'tegangan (mV)');
    for (const key of Object.keys(PAIRS) as PairKey[]) {
      const line = (t: number) => Math.max(0, PAIRS[key].volt * 1000 * (t - v.cold));
      kit.line(X(v.cold), Y(0), X(800), Y(line(800)), key === v.pair ? COLORS.good : '#475569', key === v.pair ? 2.4 : 1.2);
    }
    kit.circle(X(v.hot), Y(Math.max(0, mv)), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${pair.name}: ${formatFixed(mv, 1)} mV`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, `beda suhu ${formatNumber(v.hot - v.cold, 0)} °C`, 'k-strong', 'end');
    kit.text(200, 272, v.hot === v.cold ? 'Suhu sama: tidak ada tegangan' : v.hot > v.cold ? 'Beda suhu mendorong elektron: muncul tegangan' : 'Ujungnya terbalik: tegangannya ikut berbalik', 'k-strong', 'middle', v.hot === v.cold ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: elektron. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `V = S (T<sub>panas</sub> − T<sub>dingin</sub>) = ${formatNumber(pair.volt * 1e6, 0)} µV/°C × ${formatNumber(v.hot - v.cold, 0)} °C = <b>${formatFixed(mv, 1)} mV</b>`,
      items: [
        { label: 'Tegangan', value: formatFixed(mv, 2), unit: 'mV' },
        { label: 'Kepekaan', value: formatNumber(pair.volt * 1e6, 0), unit: 'µV/°C' },
        { label: 'Pasangan logam', value: `${pair.metals[0]} dan ${pair.metals[1]}`, unit: '' },
        { label: 'Termokopel seri untuk 1,5 V', value: mv > 0.5 ? formatNumber(Math.ceil(1500 / mv), 0) : 'sangat banyak', unit: mv > 0.5 ? 'buah' : '' },
      ],
      note: 'Kepekaan dianggap tetap. Termokopel sungguhan sedikit melengkung, sehingga alat ukur memakai tabel. Voltmeter hampir tidak mengalirkan arus; gerak elektronnya dilebihkan.',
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
