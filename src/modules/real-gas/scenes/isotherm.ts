// Menengah level: squeezing a gas at constant temperature; below the critical temperature it turns into liquid at a constant pressure.
import { critical, curve, GASES, plateau, pressure } from '../../../core/physics/real-gas';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  gas: string;
  temperature: number; // % of the critical temperature
  volume: number; // times the critical volume
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const [LEAST, MOST, COUNT] = [0.5, 4, 46];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 156, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Gas di dalam silinder ditekan piston sampai mencair, dan kurva tekanan terhadap volume', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gas: 'co2', temperature: 90, volume: 1.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const gas = GASES[v.gas];
    const top = critical(gas);
    const t = (v.temperature / 100) * top.t;
    const size = played === null ? v.volume : MOST - (MOST - LEAST) * Math.min(1, played / (PLAY - 0.6));
    const now = pressure(gas, size * top.v, t);
    const flat = now.flat;

    kit.clear();
    const M = 30; // px per critical volume
    const floor = -62;
    const wetHigh = now.mixed && flat ? now.liquid * (flat.liquid / top.v) * M : flat && size * top.v <= flat.liquid ? size * M : 0;
    const full = size * M;
    const density = (part: number) => 0.1 + 0.62 * Math.min(1, part / 1.9);
    view.cylinder([0, floor - 7, 0], 46, 7, COLORS.metal, { bias: -400 });
    if (wetHigh > 0.4 && flat) view.cylinder([0, floor, 0], 38, wetHigh, COLORS.liquid, { opacity: density(now.mixed ? top.v / flat.liquid : 1 / size) + 0.1, bias: -200 });
    if (full - wetHigh > 0.4) view.cylinder([0, floor + wetHigh, 0], 38, full - wetHigh, COLORS.liquid, { opacity: density(now.mixed && flat ? top.v / flat.vapour : 1 / size), bias: -100 });
    const wet = full > 0 && wetHigh >= full - 0.4 ? COUNT : Math.round(COUNT * now.liquid);
    for (let i = 0; i < COUNT; i += 1) {
      const low = i < wet;
      const [from, high] = low ? [floor, wetHigh] : [floor + wetHigh, full - wetHigh];
      const pace = low ? 0.5 : 1.3;
      const sway = (series: number) => 0.5 + 0.5 * Math.sin(time * pace * (1.5 + scatter(i, series)) + 6.28 * scatter(i, series + 3));
      const far = 34 * Math.sqrt(scatter(i, 1));
      const turn = 6.28 * scatter(i, 2) + time * pace * (scatter(i, 9) - 0.5) * 2;
      view.ball([far * Math.cos(turn), from + 2 + Math.max(0, high - 4) * (0.35 * sway(3) + 0.65 * scatter(i, 7)), far * Math.sin(turn)], 2.3, low ? '#e0f2fe' : COLORS.gas, { bias: 20 });
    }
    // glass and piston
    for (const y of [floor, 66]) view.line(Array.from({ length: 33 }, (_, i): Vec3 => [40 * Math.cos((i * Math.PI) / 16), y, 40 * Math.sin((i * Math.PI) / 16)]), '#cbd5e1', 1.2, { opacity: 0.8, bias: y > 0 ? 260 : -150 });
    const edge: [number, number] = [40 * Math.cos(camera.yaw), 40 * Math.sin(camera.yaw)];
    for (const s of [-1, 1]) view.line([[s * edge[0], floor, s * edge[1]], [s * edge[0], 66, s * edge[1]]], '#cbd5e1', 1.4, { opacity: 0.8, bias: 200 });
    view.cylinder([0, floor + full, 0], 38, 7, COLORS.piston, { bias: 150 });
    view.cylinder([0, floor + full + 7, 0], 6, Math.max(6, 82 - floor - full - 7), COLORS.rod, { bias: 170 });
    view.paint(kit.layer);
    if (wetHigh > 6 && now.mixed) { const p = view.at([44, floor + wetHigh / 2, 0]); kit.text(p.x + 6, p.y + 4, 'cairan', 'k-text', 'start', COLORS.gas); }

    // pressure against volume in units of the critical point
    const { X, Y } = axes(kit, GRAPH, MOST, 2, 'V / V kritis', 'P / P kritis');
    const line = (points: [number, number][]) => points.map(([x, y]) => `${X(x).toFixed(1)} ${Y(Math.max(0, Math.min(2, y))).toFixed(1)}`).join(' L ');
    const dome = [85, 88, 91, 94, 96, 98, 99, 99.7].map((s) => plateau(gas, (s / 100) * top.t)).filter((q) => q !== null);
    kit.path(`M ${line([...dome.map((q): [number, number] => [q.liquid / top.v, q.p / top.p]), [1, 1], ...[...dome].reverse().map((q): [number, number] => [q.vapour / top.v, q.p / top.p])])}`, COLORS.muted, 1, 'rgba(56,189,248,0.14)');
    const smooth = (from: number, to: number) => Array.from({ length: 81 }, (_, i): [number, number] => { const x = from + ((to - from) * i) / 80; return [x, curve(gas, x * top.v, t) / top.p]; });
    const visible = smooth(LEAST, MOST).filter(([, y]) => y <= 2);
    if (flat) {
      const [a, b, p] = [flat.liquid / top.v, flat.vapour / top.v, flat.p / top.p];
      const loop = smooth(a, b);
      kit.path(`M ${line([[a, p], ...loop.map(([x, y]): [number, number] => [x, Math.min(y, p)]), [b, p]])} Z`, 'none', 0, 'rgba(251,146,60,0.55)');
      kit.path(`M ${line([[a, p], ...loop.map(([x, y]): [number, number] => [x, Math.max(y, p)]), [b, p]])} Z`, 'none', 0, 'rgba(251,146,60,0.55)');
      kit.path(`M ${line(smooth(LEAST, a).filter(([, y]) => y <= 2))} L ${line([[a, p], [b, p]])} L ${line(visible.filter(([x]) => x >= b).concat([[MOST, curve(gas, MOST * top.v, t) / top.p]]))}`, COLORS.gas, 2);
    } else kit.path(`M ${line(visible)}`, COLORS.gas, 2);
    kit.circle(X(1), Y(1), 3, COLORS.warn, '#0f172a');
    kit.circle(X(size), Y(Math.min(2, now.p / top.p)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'titik jingga: titik kritis', 'k-muted', 'middle');

    const liquid = flat !== null && size * top.v <= flat.liquid;
    kit.text(12, 18, `${gas.name}, ${formatNumber(t, 0)} K`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.p, now.p < 10 ? 1 : 0)} bar`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(v.temperature, 0)}% dari suhu kritis`, 'k-text');
    kit.text(200, 272, now.mixed ? 'Ditekan terus, tekanannya tetap: gasnya mencair' : liquid ? 'Semua sudah cair: sekarang sangat sulit ditekan' : flat ? 'Masih gas seluruhnya: tekanannya naik bila dimampatkan' : 'Di atas suhu kritis: makin padat, tetapi tidak pernah mencair', 'k-strong', 'middle', now.mixed || liquid ? COLORS.good : COLORS.warn);
    kit.text(200, 288, flat ? 'Kedua daerah jingga di grafik sama luas.' : 'Tidak ada permukaan yang memisahkan cairan dan gas.', 'k-muted', 'middle');
    return {
      formulaHtml: `T<sub>k</sub> = 8a / (27 R b) = <b>${formatNumber(top.t, 0)} K</b>, P<sub>k</sub> = a / (27 b²) = <b>${formatNumber(top.p, top.p < 10 ? 1 : 0)} bar</b>`,
      items: [
        { label: 'Volume tiap mol', value: formatNumber(size * top.v, 3), unit: 'L' },
        { label: 'Bagian yang sudah cair', value: formatNumber(liquid ? 100 : 100 * now.liquid, 0), unit: '%' },
        { label: 'Tekanan saat mencair', value: flat ? formatNumber(flat.p, flat.p < 10 ? 1 : 0) : 'tidak mencair', unit: flat ? 'bar' : '' },
      ],
      note: 'Persamaan van der Waals benar secara garis besar. Angkanya untuk cairan kurang teliti: volume kritis dan tekanan saat mencair bisa meleset puluhan persen dari pengukuran.',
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
