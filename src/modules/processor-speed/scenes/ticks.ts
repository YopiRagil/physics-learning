// Dasar level: work that moves one station per clock tick, and a race between two processors with different work per tick.
import { periodPs, taskRate, ticksIn } from '../../../core/physics/processor-speed';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, chip, clamp, COLORS, curve, DATA, GRAPH, runner, smooth, stage } from './view';

interface Values { topic: 'tick' | 'race'; clock: number; rival: number; work: number }

const SLOW = 2; // s on screen per ns: slowed two billion times
const WINDOW = 4; // ns shown in the first topic
export const STATIONS = ['ambil', 'baca', 'hitung', 'simpan'];
export const TASKS = 12;
export const OTHER = { ghz: 3, work: 2 }; // the blue processor

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 130, cy: 172, scale: 0.94, yaw: 0.3, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Pekerjaan yang maju satu pos tiap detak, atau lomba dua prosesor, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.2, 0.9] });

  /** Staircase of `ghz` ticks, `gain` per tick, drawn up to `until` ns. */
  const stairs = (X: (v: number) => number, Y: (v: number) => number, ghz: number, gain: number, until: number, top: number): string => {
    const points: [number, number][] = [[X(0), Y(0)]];
    for (let i = 1; i <= ticksIn(ghz, until) && (i - 1) * gain < top; i += 1) points.push([X(i / ghz), Y((i - 1) * gain)], [X(i / ghz), Y(Math.min(top, i * gain))]);
    points.push([X(until), points[points.length - 1][1]]);
    return curve(points);
  };

  const beat = (v: Values, t: number): Readout => {
    const ns = Math.min(WINDOW, t / SLOW);
    const over = ns >= WINDOW;
    const ticks = ticksIn(v.clock, ns);
    const phase = over ? 0 : v.clock * ns - ticks;
    chip(view, 206, 96);
    const post = (i: number): Vec3 => [-78 + i * 52, 0, -8];
    STATIONS.forEach((name, i) => {
      const [x, , z] = post(i);
      const busy = ticks % STATIONS.length === i;
      view.box([x, 7, z], [38, 14, 34], busy ? '#0ea5e9' : COLORS.block);
      view.label([x, 14, z], 'k-text', name, { dy: -30 });
      if (i) view.box([x - 26, 10, z], [4, 20, 34], COLORS.register, { bias: 2 });
    });
    // the ball crosses to the next station during the first part of the tick, then waits there for the next one
    const here = ticks % STATIONS.length;
    const from = post(ticks === 0 ? 0 : (here + STATIONS.length - 1) % STATIONS.length);
    const to = post(here);
    const go = ticks === 0 ? 1 : over ? 1 : smooth(clamp(phase / 0.6));
    const restart = here === 0 && ticks > 0;
    const x = restart ? to[0] - 34 * (1 - go) : from[0] + (to[0] - from[0]) * go;
    view.ball([x, 24 + 14 * Math.sin(Math.PI * go) * (restart ? 0 : 1), -8], 8, DATA[Math.floor(ticks / STATIONS.length) % DATA.length], { bias: 200 });
    // the clock wave runs along the front edge; the yellow line is "now"
    const y = 4;
    const z = 40;
    const wave: Vec3[] = [];
    const perTick = 40;
    for (let k = -3; k <= 3; k += 1) {
      const left = (k - phase) * perTick;
      for (const [dx, up] of [[0, 0], [0, 14], [perTick / 2, 14], [perTick / 2, 0]]) wave.push([clamp(left + dx, -98, 98), y + up, z]);
    }
    view.line(wave, COLORS.mark, 1.8, { bias: 150 });
    view.line([[0, y - 4, z], [0, y + 22, z]], '#ffffff', 1.5, { bias: 160 });
    view.label([0, y, z], 'k-muted', 'garis putih: sekarang', { dy: 20 });
    view.paint(kit.layer);

    const top = Math.max(4, v.clock * WINDOW);
    const { X, Y } = axes(kit, GRAPH, WINDOW, top, 'waktu (nanodetik)', 'banyak detak');
    kit.path(stairs(X, Y, v.clock, 1, ns, 1e9), COLORS.mark, 2);
    kit.circle(X(ns), Y(ticks), 4, '#ffffff', '#0f172a');
    const ghz = formatNumber(v.clock, 1);
    kit.text(12, 18, `Detak ${ghz} GHz`, 'k-strong');
    kit.text(388, 18, `${ticks} detak`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `${formatNumber(ns, 2)} nanodetik berlalu, ${Math.floor(ticks / STATIONS.length)} perintah selesai`, 'k-text');
    kit.text(200, 272, over ? `${WINDOW} nanodetik lewat: ${ticks} detak sudah terjadi` : ticks === 0 ? 'Menunggu detak pertama' : `Setiap detak, bola maju satu pos: sekarang di pos ${STATIONS[here]}`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Diperlambat 2 miliar kali. Empat pos ini contoh sederhana.', 'k-muted', 'middle');
    const ps = formatNumber(periodPs(v.clock), 0);
    return {
      formulaHtml: `1 detak = 1 ÷ ${ghz} miliar detik = <b>${ps} pikodetik</b>`,
      items: [
        { label: 'Detak dalam satu detik', value: ghz, unit: 'miliar' },
        { label: 'Lama satu detak', value: ps, unit: 'ps' },
        { label: 'Perintah selesai tiap detik (4 detak per perintah)', value: formatNumber(v.clock / STATIONS.length, 3), unit: 'miliar' },
      ],
      note: 'Di sini perintah berikutnya baru mulai setelah yang sebelumnya selesai. Prosesor sungguhan mengerjakan banyak perintah bertumpuk (tingkat Lanjut).',
    };
  };

  const race = (v: Values, t: number): Readout => {
    const racers = [
      { name: 'Jingga', color: COLORS.a, ghz: v.rival, work: v.work, z: -26 },
      { name: 'Biru', color: COLORS.b, ...OTHER, z: 26 },
    ].map((r) => ({ ...r, end: Math.ceil(TASKS / r.work) / r.ghz }));
    const [a, b] = racers;
    const last = Math.max(a.end, b.end);
    const ns = Math.min(last, t / SLOW);
    chip(view, 210, 112);
    const done = racers.map((r) => Math.min(TASKS, ticksIn(r.ghz, ns) * r.work));
    racers.forEach((r, i) => {
      view.box([-86, 9, r.z], [28, 18, 34], r.color);
      for (let k = 0; k < TASKS; k += 1) {
        const [col, row] = [Math.floor(k / 2), k % 2];
        const goal: Vec3 = [-46 + col * 25, 7, r.z - 11 + row * 22];
        const born = (Math.floor(k / r.work) + 1) / r.ghz; // finished at this tick
        const fly = clamp((ns - born) / 0.12 + (ns >= last ? 1 : 0));
        view.box([goal[0], 1, goal[2]], [20, 2, 16], '#1e293b', { bias: -400 });
        if (ns >= born - 1e-9) view.box([-70 + (goal[0] + 70) * smooth(fly), goal[1] + 22 * Math.sin(Math.PI * fly), r.z + (goal[2] - r.z) * fly], [18, 12, 15], r.color, { bias: 20 });
      }
      view.label([-86, i ? 0 : 18, r.z + (i ? 17 : 0)], 'k-text', `${done[i]}/${TASKS}`, { dy: i ? 20 : -14, fill: r.color });
    });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 6, TASKS, 'waktu (nanodetik)', 'tugas selesai');
    racers.forEach((r, i) => {
      kit.path(stairs(X, Y, r.ghz, r.work, ns, TASKS), r.color, 2.2);
      kit.circle(X(ns), Y(done[i]), 4, r.color, '#0f172a');
    });
    const same = Math.abs(a.end - b.end) < 1e-9;
    const winner = a.end < b.end ? a : b;
    const over = ns >= last - 1e-9;
    const n1 = (x: number) => formatNumber(x, 1);
    kit.text(12, 18, `Jingga ${n1(a.ghz)} GHz × ${a.work} tugas`, 'k-strong', 'start', a.color);
    kit.text(388, 18, `Biru ${n1(b.ghz)} GHz × ${b.work} tugas`, 'k-strong', 'end', b.color);
    kit.text(12, 34, `${formatNumber(ns, 2)} nanodetik, target ${TASKS} tugas`, 'k-text');
    const why = winner.ghz < (winner === a ? b : a).ghz ? ', walau GHz-nya lebih rendah' : '';
    kit.text(200, 272, over ? (same ? 'Seri: hasil kali GHz dan tugas per detaknya sama' : `${winner.name} selesai lebih dulu${why}`) : ns >= winner.end - 1e-9 && !same ? `${winner.name} sudah selesai, yang lain masih bekerja` : 'Tiap detak, setiap prosesor menyelesaikan beberapa tugas', 'k-strong', 'middle', over ? (same ? COLORS.mark : winner.color) : COLORS.good);
    kit.text(200, 288, 'Diperlambat 2 miliar kali. Kedua prosesor ini contoh rekaan.', 'k-muted', 'middle');
    const rate = (r: { ghz: number; work: number }) => n1(taskRate(r.ghz, r.work));
    return {
      formulaHtml: `jingga: ${n1(a.ghz)} × ${a.work} = <b>${rate(a)} miliar tugas/detik</b>; biru: ${b.ghz} × ${b.work} = <b>${rate(b)} miliar tugas/detik</b>`,
      items: [
        { label: `Jingga menyelesaikan ${TASKS} tugas dalam`, value: formatNumber(a.end, 2), unit: 'ns' },
        { label: `Biru menyelesaikan ${TASKS} tugas dalam`, value: formatNumber(b.end, 2), unit: 'ns' },
      ],
      note: 'Banyaknya tugas per detak tergantung rancangan prosesor dan programnya, jadi dua prosesor hanya adil dibandingkan dengan program yang sama.',
    };
  };

  const run = runner<Values>({ topic: 'tick', clock: 3, rival: 4, work: 1 }, () => 3.1, (v, t) => {
    kit.clear();
    return v.topic === 'tick' ? beat(v, t) : race(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
