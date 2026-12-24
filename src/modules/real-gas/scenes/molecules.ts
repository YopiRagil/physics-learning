// Dasar level: molecules have a size and attract each other, so the pressure is not what the ideal gas law says.
import { GASES, idealPressure, pressure } from '../../../core/physics/real-gas';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  gas: string;
  volume: number; // L for one mole
  temperature: number; // K
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const [LENGTH, HIGH, DEEP, COUNT] = [170, 80, 70, 24]; // px, a full box holds 1 L
const MASS: Record<string, number> = { n2: 28, co2: 44, he: 4 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.3, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Silinder berisi molekul gas dengan piston, dan grafik tekanan nyata dibanding gas ideal', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gas: 'co2', volume: 0.3, temperature: 300 };
  let time = 0;
  let known = '';
  let stepped = 0;
  let molecules: { p: number[]; v: number[] }[] = [];

  const draw = (): Readout => {
    const gas = GASES[v.gas];
    const color = COLORS[v.gas as 'n2' | 'co2' | 'he'];
    const now = pressure(gas, v.volume, v.temperature);
    const ideal = idealPressure(v.volume, v.temperature);
    const ratio = now.p / ideal;
    const solid = now.flat !== null && v.volume <= now.flat.liquid;

    const long = LENGTH * v.volume;
    // ball size to scale: the molecules themselves fill b / 4 of the volume
    const r = Math.cbrt(((gas.b / 4) * LENGTH * HIGH * DEEP * 3) / (COUNT * 4 * Math.PI));
    const wet = solid ? COUNT : Math.round(COUNT * now.liquid);
    const key = `${v.gas} ${v.volume} ${v.temperature}`;
    if (key !== known || time < stepped) {
      known = key;
      stepped = time;
      const pace = 42 * Math.sqrt((v.temperature / 300) * (28 / MASS[v.gas]));
      const [columns, rows, layers] = long < 60 ? [2, 4, 3] : [4, 3, 2];
      molecules = Array.from({ length: COUNT }, (_, i) => {
        const [a, b, c] = [i % columns, Math.floor(i / columns) % rows, Math.floor(i / (columns * rows))];
        const [up, turn] = [2 * scatter(i, 1) - 1, 2 * Math.PI * scatter(i, 2)];
        const flat = Math.sqrt(1 - up * up);
        const spot = (cell: number, cells: number, side: number, series: number) => r + (side - 2 * r) * ((cell + 0.25 + 0.5 * scatter(i, series)) / cells);
        return { p: [spot(a, columns, long, 3), spot(b, rows, HIGH, 4), spot(c, layers, DEEP, 5)], v: [pace * flat * Math.cos(turn), pace * up, pace * flat * Math.sin(turn)] };
      });
    }
    const free = molecules.slice(wet);
    const sides = [long, HIGH, DEEP];
    while (stepped < time - 1e-9) {
      const dt = Math.min(0.012, time - stepped);
      stepped += dt;
      for (const m of free) for (let k = 0; k < 3; k += 1) {
        m.p[k] += m.v[k] * dt;
        if (m.p[k] < r) { m.p[k] = r; m.v[k] = Math.abs(m.v[k]); }
        if (m.p[k] > sides[k] - r) { m.p[k] = sides[k] - r; m.v[k] = -Math.abs(m.v[k]); }
      }
      for (let i = 0; i < free.length; i += 1) for (let j = 0; j < i; j += 1) {
        const d = [0, 1, 2].map((k) => free[i].p[k] - free[j].p[k]);
        const gap = Math.hypot(d[0], d[1], d[2]);
        if (gap >= 2 * r || gap === 0) continue;
        const closing = d.reduce((sum, x, k) => sum + (x / gap) * (free[i].v[k] - free[j].v[k]), 0);
        if (closing < 0) for (let k = 0; k < 3; k += 1) { free[i].v[k] -= (closing * d[k]) / gap; free[j].v[k] += (closing * d[k]) / gap; }
      }
    }

    kit.clear();
    const [x0, y0, z0] = [-90, -HIGH / 2, -DEEP / 2];
    const at = (p: readonly number[]): Vec3 => [x0 + p[0], y0 + p[1], z0 + p[2]];
    const corner = (x: number, y: number, z: number): Vec3 => [x0 + x, y0 + y, z0 + z];
    view.face([corner(0, 0, 0), corner(LENGTH, 0, 0), corner(LENGTH, 0, DEEP), corner(0, 0, DEEP)], '#334155', { opacity: 0.75, bias: -500 });
    view.face([corner(0, 0, 0), corner(LENGTH, 0, 0), corner(LENGTH, HIGH, 0), corner(0, HIGH, 0)], '#1e293b', { opacity: 0.9, bias: -490 });
    view.face([corner(0, 0, 0), corner(0, HIGH, 0), corner(0, HIGH, DEEP), corner(0, 0, DEEP)], '#475569', { opacity: 0.9, bias: -480 });
    view.line([corner(0, HIGH, 0), corner(LENGTH, HIGH, 0), corner(LENGTH, HIGH, DEEP), corner(0, HIGH, DEEP), corner(0, HIGH, 0)], '#94a3b8', 1, { opacity: 0.7, bias: 300 });
    view.line([corner(0, 0, DEEP), corner(LENGTH, 0, DEEP), corner(LENGTH, HIGH, DEEP)], '#94a3b8', 1, { opacity: 0.7, bias: 300 });
    view.box([x0 + long + 3, 0, 0], [6, HIGH - 2, DEEP - 2], COLORS.piston, { opacity: 0.88, bias: 150 });
    if (long < LENGTH - 8) view.box([x0 + (long + 6 + LENGTH + 8) / 2, 0, 0], [LENGTH + 2 - long, 8, 8], COLORS.rod, { bias: 140 });
    // molecules that already form a liquid lie on the floor
    const step = 2.15 * r;
    const [across, back] = [Math.max(1, Math.floor((long - 0.2 * r) / step)), Math.floor((DEEP - 0.2 * r) / step)];
    for (let i = 0; i < wet; i += 1) {
      const shake = Math.sin(time * 7 + i * 1.7) * 0.6;
      const slot = Math.floor(i / (across * back));
      view.ball(at([r + (i % across) * step + shake, r + slot * step * 0.95, DEEP - r - (Math.floor(i / across) % back) * step]), r, COLORS.liquid, { bias: 10 });
    }
    for (let i = 0; i < free.length; i += 1) {
      for (let j = 0; j < i; j += 1) {
        const gap = Math.hypot(...[0, 1, 2].map((k) => free[i].p[k] - free[j].p[k]));
        if (gap < 6 * r && gas.a > 0.1) view.line([at(free[i].p), at(free[j].p)], COLORS.pull, 1.4, { opacity: Math.min(0.9, (1.15 - gap / (6 * r)) * Math.min(1, gas.a / 2.5)), bias: -20 });
      }
      view.ball(at(free[i].p), r, color, { bias: 10 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 1, 200, 'isi untuk 1 mol (L)', 'nyata / ideal (%)');
    kit.line(276, Y(100), 384, Y(100), '#cbd5e1', 1, '4 3');
    const list = Array.from({ length: 93 }, (_, i) => 0.08 + i * 0.01);
    kit.path(`M ${list.map((x) => `${X(x).toFixed(1)} ${Y(Math.min(200, (100 * pressure(gas, x, v.temperature).p) / idealPressure(x, v.temperature))).toFixed(1)}`).join(' L ')}`, color, 2);
    kit.circle(X(v.volume), Y(Math.min(200, 100 * ratio)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: gas ideal', 'k-muted', 'middle');

    const near = Math.abs(ratio - 1) < 0.02;
    kit.text(12, 18, `${gas.name}, ${formatNumber(v.temperature, 0)} K`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.p, 0)} bar`, 'k-strong', 'end', near ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `gas ideal: ${formatNumber(ideal, 0)} bar`, 'k-text');
    kit.text(200, 272, solid ? 'Semua molekulnya sudah berkumpul menjadi cairan' : now.mixed ? 'Sebagian sudah mencair: rumus gas ideal gagal' : near ? 'Hampir ideal: selisihnya kurang dari 2%' : ratio > 1 ? 'Ukuran molekul menang: tekanannya lebih besar' : 'Tarikan antarmolekul menang: tekanannya lebih kecil', 'k-strong', 'middle', near ? COLORS.good : COLORS.warn);
    kit.text(200, 288, gas.a > 0.1 ? 'Garis hijau: tarikan antara molekul yang berdekatan.' : 'Tarikan antaratom helium terlalu lemah untuk digambar.', 'k-muted', 'middle');
    const [push, pull] = [(ideal * gas.b) / (v.volume - gas.b), gas.a / v.volume ** 2];
    return {
      formulaHtml: now.mixed
        ? `sebagian mencair: tekanannya tetap <b>${formatNumber(now.p, 0)} bar</b> pada suhu ini`
        : `P = R T / (V − b) − a / V² = ${formatNumber(ideal + push, 0)} − ${formatNumber(pull, 0)} = <b>${formatNumber(now.p, 0)} bar</b>`,
      items: [
        { label: 'Karena molekul punya ukuran', value: `+${formatNumber(push, 1)}`, unit: 'bar' },
        { label: 'Karena molekul saling menarik', value: `−${formatNumber(pull, 1)}`, unit: 'bar' },
        { label: 'Ruang yang diisi molekulnya sendiri', value: formatNumber((25 * gas.b) / v.volume, 1), unit: '%' },
      ],
      note: 'Persamaan van der Waals. Digambar 24 molekul untuk mewakili 1 mol; ukurannya sesuai skala terhadap ruangnya, lajunya diperlambat. Tarikannya hanya digambar sebagai garis dan tidak membelokkan molekul di gambar.',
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
