// Lanjut level: a gas cools a little at a throttle; a heat exchanger adds up the small steps until it becomes liquid.
import { boiling, GASES, inversion, inversionPressure, linde, OUTLET, passes, plateau, type Pass } from '../../../core/physics/real-gas';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, mix, niceMax, stage } from './view';

interface Values {
  gas: string;
  exchanger: string;
  pressure: number; // bar
  start: number; // K
}

const PLAY = 10;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const LIMIT = 60;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Kompresor, penukar kalor, katup sempit, dan wadah gas cair, serta grafik suhu terhadap tekanan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { gas: 'n2', exchanger: 'on', pressure: 200, start: 300 };
  let played: number | null = null;
  let known = '';
  let list: Pass[] = [];

  const draw = (): Readout => {
    const time = played ?? 0;
    const gas = GASES[v.gas];
    const on = v.exchanger === 'on';
    const key = `${v.gas} ${v.exchanger} ${v.pressure} ${v.start}`;
    if (key !== known) { known = key; list = passes(gas, v.pressure, v.start, on, LIMIT); }
    const share = played === null ? 1 : Math.min(1, played / (PLAY - 1));
    const index = Math.min(list.length - 1, Math.floor(share * list.length));
    const pass = list[index];
    const last = list[list.length - 1];
    const cold = boiling(gas, OUTLET);
    const dense = (plateau(gas, v.start)?.p ?? Infinity) < v.pressure; // condensed before it reaches the throttle
    const warms = list[0].to > list[0].from;

    kit.clear();
    const heat = (t: number) => mix(COLORS.cold, COLORS.hot, (t - cold) / Math.max(1, v.start - cold));
    const feed: Vec3[] = [[-70, 14, 0], [-70, 58, 0], [16, 58, 0], [16, 40, 0], [16, -14, 0], [16, -30, 0]];
    const feedT = [v.start, v.start, v.start, v.start, pass.from, pass.from];
    const back: Vec3[] = [[34, -34, 0], [34, -14, 0], [34, 40, 0], [34, 47, 0], [34, 47, 24], [-70, 47, 24], [-70, 14, 24]];
    const outT = on ? v.start : pass.to;
    const backT = [pass.to, pass.to, outT, outT, outT, outT, outT];
    const pipe = (points: Vec3[], temps: number[], bias: number) => {
      for (let i = 1; i < points.length; i += 1) for (let k = 0; k < 6; k += 1) {
        const at = (part: number): Vec3 => [0, 1, 2].map((c) => points[i - 1][c] + (points[i][c] - points[i - 1][c]) * part) as unknown as Vec3;
        view.line([at(k / 6), at((k + 1) / 6)], heat(temps[i - 1] + (temps[i] - temps[i - 1]) * ((k + 0.5) / 6)), 6, { opacity: 0.75, bias });
      }
    };
    pipe(feed, feedT, 0);
    pipe(back, backT, 5);
    view.box([-70, -16, 12], [40, 60, 44], COLORS.metal, { bias: -60 });
    view.wheel([-70, -20, 36], 14, 5, '#94a3b8', { turn: -time * 5, bias: 40 });
    view.label([-70, -46, 34], 'k-text', 'kompresor', { dy: 16 });
    if (on) view.cylinder([25, -16, 0], 23, 58, '#cbd5e1', { opacity: 0.2, bias: 90 });
    // throttle: two cones that almost touch
    for (const s of [-1, 1]) view.face([[16 - 8, -20 + s * 7, 2], [16 + 8, -20 + s * 7, 2], [16 + 1.5, -20, 2], [16 - 1.5, -20, 2]], COLORS.warn, { bias: 130 });
    view.label([8, -20, 0], 'k-text', 'katup', { dx: -4, dy: 4, anchor: 'end' });
    const level = last.liquid > 0 && index === list.length - 1 ? 26 * Math.max(0, Math.min(1, played === null ? 0.8 : (share * list.length - index) * 0.4 + Math.max(0, played - PLAY + 1) * 0.4)) : 0;
    if (level > 0.5) view.cylinder([25, -72, 0], 26, level, COLORS.liquid, { opacity: 0.85, bias: 20 });
    view.cylinder([25, -72, 0], 29, 40, '#e2e8f0', { opacity: 0.22, bias: 100 });
    // gas that moves through the pipes
    const measure = (points: Vec3[]) => points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1], p[2] - points[i][2]));
    for (const [points, temps] of [[feed, feedT], [back, backT]] as [Vec3[], number[]][]) {
      const sizes = measure(points);
      const total = sizes.reduce((sum, x) => sum + x, 0);
      for (let n = 0; n < 11; n += 1) {
        let far = ((n / 11 + time * 0.11) % 1) * total;
        let i = 0;
        while (i < sizes.length - 1 && far > sizes[i]) { far -= sizes[i]; i += 1; }
        const part = Math.min(1, far / sizes[i]);
        const p = [0, 1, 2].map((c) => points[i][c] + (points[i + 1][c] - points[i][c]) * part) as unknown as Vec3;
        view.ball(p, 3.4, mix(heat(temps[i] + (temps[i + 1] - temps[i]) * part), '#ffffff', 0.35), { bias: 60 });
      }
    }
    view.label([58, -52, 0], 'k-text', `${formatNumber(pass.to, 0)} K`, { dx: 0, dy: 4, anchor: 'start', fill: '#7dd3fc' });
    view.paint(kit.layer);

    const xMax = niceMax(v.pressure);
    const yMax = niceMax(Math.max(v.start, last.to) * 1.08);
    const { X, Y } = axes(kit, GRAPH, xMax, yMax, 'tekanan (bar)', 'suhu (K)');
    // where throttling cools
    const region = Array.from({ length: 61 }, (_, i) => (i / 60) * yMax).map((t) => `${X(Math.max(0, Math.min(xMax, inversionPressure(gas, Math.max(0.01, t))))).toFixed(1)} ${Y(t).toFixed(1)}`);
    kit.path(`M ${X(0)} ${Y(0)} L ${region.join(' L ')} L ${X(0)} ${Y(yMax)} Z`, 'none', 0, 'rgba(56,189,248,0.2)');
    list.slice(0, index + 1).forEach((item, i) => {
      if (i > 0) kit.line(X(OUTLET), Y(item.from), X(v.pressure), Y(item.from), COLORS.muted, 1, '3 2');
      kit.line(X(v.pressure), Y(item.from), X(OUTLET), Y(item.to), item.to > item.from ? COLORS.hot : COLORS.gas, 1.8);
    });
    kit.circle(X(v.pressure), Y(v.start), 3.6, COLORS.hot, '#0f172a');
    kit.circle(X(OUTLET), Y(pass.to), 4.2, '#ffffff', '#0f172a');
    kit.text(326, 240, 'daerah biru: menjadi dingin', 'k-muted', 'middle');

    const done = last.liquid > 0;
    kit.text(12, 18, `${gas.name}, ${formatNumber(v.pressure, 0)} → 1 bar`, 'k-strong');
    kit.text(388, 18, `putaran ke-${index + 1}: ${formatNumber(pass.to, 0)} K`, 'k-strong', 'end', dense || warms ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `mulai dari ${formatNumber(v.start, 0)} K`, 'k-text');
    kit.text(200, 272, dense ? 'Pada suhu awal ini zatnya sudah cair, bukan gas lagi' : warms ? 'Di luar daerah biru: gasnya justru menghangat' : done && index === list.length - 1 ? `Mulai mencair pada putaran ke-${list.length}` : on ? (done ? 'Tiap putaran mulai lebih dingin daripada sebelumnya' : `Belum mencair setelah ${LIMIT} putaran`) : 'Tanpa penukar kalor, dinginnya tidak menumpuk', 'k-strong', 'middle', dense || warms || !on ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Merah: hangat, biru: dingin.', 'k-muted', 'middle');
    const gain = on && !warms ? linde(gas, v.pressure, v.start) : 0;
    return {
      formulaHtml: `T<sub>inversi</sub> = 2a / (R b) = <b>${formatNumber(inversion(gas), 0)} K</b>, entalpi sebelum katup = entalpi sesudah katup`,
      items: [
        { label: 'Perubahan suhu pada putaran pertama', value: formatNumber(list[0].to - list[0].from, 1).replace('-', '−'), unit: 'K' },
        { label: 'Mendidih pada 1 bar (model)', value: formatNumber(cold, 0), unit: 'K' },
        { label: 'Yang mencair tiap putaran saat mesin sudah stabil', value: formatNumber(100 * gain, 1), unit: '%' },
      ],
      note: 'Memakai persamaan van der Waals, kalor jenis tetap, dan penukar kalor yang sempurna, jadi hasilnya lebih baik daripada mesin sungguhan. Titik didih modelnya terlalu rendah: nitrogen sebenarnya 77 K.',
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
