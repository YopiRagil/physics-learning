// Menengah level: the same task done two ways side by side. Time on screen is real time.
import { CORE_CAP, neededVolts, runTask, TOP_VOLTS } from '../../../core/physics/chip-power';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, curve, GRAPH, heat, niceMax, part, runner, span, stage } from './view';

interface Values { topic: 'volts' | 'cores'; clock: number; cores: string; work: number }

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 192, scale: 1, yaw: 0.28, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Dua cip mengerjakan tugas yang sama dengan tegangan atau jumlah inti berbeda, dan grafik dayanya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.15, 0.7] });

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const byVolts = v.topic === 'volts';
    const n = byVolts ? 1 : Number(v.cores);
    const ticks = v.work * 1e9;
    const plain = runTask(v.clock, 1, byVolts ? TOP_VOLTS : neededVolts(v.clock), ticks);
    const smart = runTask(v.clock, n, neededVolts(v.clock / n), ticks);
    const time = Math.max(0, t);
    const share = Math.min(1, time / plain.time);
    const done = share >= 1;
    const pile = 100 / niceMax(ticks * CORE_CAP * TOP_VOLTS ** 2); // px per joule

    view.box([0, -3, 0], [214, 6, 112], COLORS.ground, { bias: -900 });
    ([[plain, 1, -56], [smart, n, 52]] as const).forEach(([job, cores, x], lane) => {
      view.box([x, 3, 18], [84, 6, 62], COLORS.board, { bias: -100 });
      const [cols, rows] = cores === 4 ? [2, 2] : [cores, 1];
      for (let c = 0; c < cols; c += 1) for (let r = 0; r < rows; r += 1) {
        const [cx, cz] = [x + (c - (cols - 1) / 2) * 38, 18 + (r - (rows - 1) / 2) * 28];
        const beat = !done && t >= 0 && part(time * job.each * 0.8) < 0.5;
        view.box([cx, 10, cz], [cores === 1 ? 40 : 30, 8, rows === 1 ? 40 : 22], beat ? '#a16207' : COLORS.chip, { bias: 20 });
        if (!done && t >= 0) heat(view, [cx, 16, cz], 20, 60, Math.round(job.power / cores / 8), time, lane * 300 + c * 60 + r * 30);
      }
      // heat collected so far, as a column behind the chip
      const high = job.energy * share * pile;
      view.box([x, 50, -38], [30, 100, 22], COLORS.metal, { opacity: 0.16, bias: -10 });
      if (high > 0.3) view.box([x, high / 2, -38], [28, high, 20], lane ? COLORS.heat : COLORS.hot, { bias: -30 });
      view.label([x, 100, -38], 'k-text', `${formatNumber(job.energy * share, 0)} J`, { dy: -6 });
      view.label([x, 0, 56], 'k-text', byVolts ? (lane ? `pas, ${formatNumber(job.volts, 1)} V` : `tetap, ${formatNumber(job.volts, 1)} V`) : `${cores} inti, ${formatNumber(job.each, 2)} GHz`, { dy: 14 });
    });
    view.paint(kit.layer);

    const other = (f: number) => runTask(f, n, neededVolts(f / n), ticks).power;
    const base = (f: number) => runTask(f, 1, byVolts ? TOP_VOLTS : neededVolts(f), ticks).power;
    const { X, Y } = axes(kit, GRAPH, 5, 200, byVolts ? 'detak (GHz)' : 'detak total (GHz)', 'daya (W)');
    kit.path(curve(span(0, 5).map((f) => [X(f), Y(base(f))])), COLORS.hot, 2.2);
    kit.path(curve(span(0, 5).map((f) => [X(f), Y(other(f))])), COLORS.heat, 2.2);
    kit.circle(X(v.clock), Y(plain.power), 3.6, COLORS.hot, '#0f172a');
    kit.circle(X(v.clock), Y(smart.power), 3.6, COLORS.heat, '#0f172a');
    kit.text(332, 240, byVolts ? 'merah: tegangan tetap' : 'merah: satu inti', 'k-muted', 'middle', COLORS.bad);
    kit.text(332, 254, byVolts ? 'jingga: tegangan pas' : `jingga: ${n} inti`, 'k-muted', 'middle', COLORS.warn);

    const saved = Math.round(100 * (1 - smart.energy / plain.energy));
    const same = saved <= 0;
    kit.text(12, 18, `Tugas ${v.work} miliar detak`, 'k-strong');
    kit.text(388, 18, `${formatNumber(plain.power, 1)} W lawan ${formatNumber(smart.power, 1)} W`, 'k-strong', 'end', same ? COLORS.mark : COLORS.good);
    kit.text(12, 34, `${formatNumber(Math.min(time, plain.time), 1)} dari ${formatNumber(plain.time, 1)} detik (waktu nyata)`, 'k-text');
    const how = byVolts ? 'tegangan pas' : `${n} inti`;
    kit.text(200, 272, same ? 'Tegangan keduanya sama, jadi energinya juga sama' : done ? `Tugas selesai: ${how} menghemat ${saved}% energi` : t >= 0 ? 'Keduanya selesai bersamaan, tetapi panasnya berbeda' : `Tekan Mulai: tugas sama, ${how} lebih hemat`, 'k-strong', 'middle', same ? COLORS.mark : done ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kolom di belakang: panas yang sudah dihasilkan.', 'k-muted', 'middle');
    return {
      done,
      formulaHtml: `P = αC V² f = 20 nF × (${formatNumber(smart.volts, 1)} V)² × ${formatNumber(smart.each, 2)} GHz${n > 1 ? ` × ${n} inti` : ''} = <b>${formatNumber(smart.power, 1)} W</b>`,
      items: [
        { label: byVolts ? 'Energi tugas, tegangan tetap' : 'Energi tugas, satu inti', value: formatNumber(plain.energy, 1), unit: 'J' },
        { label: byVolts ? 'Energi tugas, tegangan pas' : `Energi tugas, ${n} inti`, value: formatNumber(smart.energy, 1), unit: 'J' },
        { label: 'Waktu keduanya', value: formatNumber(plain.time, 1), unit: 's' },
      ],
      note: 'Hubungan tegangan dan detak V = 0,4 + 0,2 f (paling rendah 0,6 V) adalah contoh. Tugas dianggap bisa dibagi rata dan arus bocor belum dihitung.',
    };
  };

  const run = runner<Values>({ topic: 'volts', clock: 3, cores: '2', work: 12 }, () => -1, draw, orbit.reset, kit.destroy);
  return run.scene;
}
