// Lanjut level: repeaters along a wire, echoes on a board track, and electrons in a wire that is too thin.
import { ASPECT, bestParts, bestSize, echoVoltage, FREE_PATH, GRAIN_TURN, KAPPA, reflection, repeatedDelay, RHO, settledVoltage, signalSpeed, stage as solveStage, thinFactor, wireCapacitance, wireResistance, type Driver, type Stage } from '../../../core/physics/chip-wires';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, lamp, niceMax, percent, showSpan, sig, slower, span, stage, trace, wire } from './view';

interface Values {
  topic: 'repeat' | 'echo' | 'thin';
  length: number; // mm
  parts: number;
  source: number; // ohm
  load: number; // ohm
  width: number; // nm
}

const PLAY = 9; // s
const WIDTH = 200e-9; // m, repeater wire
const UNIT: Driver = { R: 10e3, C: 0.5e-15 }; // smallest repeater, example
const MOST = 20;
const Z0 = 50; // ohm
const ONE_WAY = 0.15 / signalSpeed(4); // s, 15 cm of board track
const TRIPS = 12;
const ECHO_PLAY = TRIPS; // s: one trip a second
const RED = '#f87171';

interface Hit {
  at: Vec3;
  time: number;
  kind: 'wall' | 'grain' | 'inside';
}
const [BAR, WIDE] = [168, 46]; // px: drawn length and width of the thin wire
const TALL = ASPECT * WIDE;
const PACE = 70; // px/s

/** Zigzag of one electron: straight until a wall, a grain boundary that turns it back, or a random hit inside. */
function wander(seed: number, free: number): Hit[] {
  let state = seed;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 20; k += 1) random(); // small seeds start with small numbers
  const half: Vec3 = [BAR / 2, TALL / 2, WIDE / 2];
  const aim = (): [number, number, number] => {
    const up = 2 * random() - 1;
    const turn = 2 * Math.PI * random();
    const flat = Math.sqrt(1 - up * up);
    return [flat * Math.cos(turn), up, flat * Math.sin(turn)];
  };
  const at: [number, number, number] = [(random() - 0.5) * BAR * 0.8, (random() - 0.5) * TALL * 0.8, (random() - 0.5) * WIDE * 0.8];
  let way = aim();
  let left = -free * Math.log(random());
  let time = 0;
  const hits: Hit[] = [{ at: [...at], time, kind: 'inside' }];
  while (time < PLAY && hits.length < 900) {
    let reach = left;
    let kind = 'inside' as Hit['kind'];
    let axis = -1;
    way.forEach((w, k) => {
      const wall = ((w > 0 ? half[k] : -half[k]) - at[k]) / (Math.abs(w) < 1e-9 ? 1e-9 : w);
      if (wall < reach) [reach, kind, axis] = [Math.max(0, wall), 'wall', k];
    });
    // grain boundaries sit one wire width apart
    const next = (way[0] > 0 ? Math.floor(at[0] / WIDE + 0.5 + 1e-6) + 0.5 : Math.ceil(at[0] / WIDE - 0.5 - 1e-6) - 0.5) * WIDE + 0;
    const cross = (next - at[0]) / (Math.abs(way[0]) < 1e-9 ? 1e-9 : way[0]);
    if (Math.abs(next) < half[0] && cross > 1e-6 && cross < reach) [reach, kind, axis] = [cross, 'grain', 0];
    way.forEach((w, k) => (at[k] += w * reach));
    left -= reach;
    time += reach / PACE;
    if (kind === 'grain') {
      if (random() >= GRAIN_TURN) {
        at[0] += Math.sign(way[0]) * 1e-4;
        continue;
      }
      way[0] = -way[0];
      at[0] += Math.sign(way[0]) * 1e-4;
    } else if (kind === 'wall') {
      const side = Math.sign(way[axis]);
      const kept = way[0];
      way = aim();
      // the drawn ends are not real walls: there the electron just turns back
      if (axis === 0) way[0] = -kept;
      else if (Math.sign(way[axis]) === side) way[axis] = -way[axis];
      if (axis === 0) kind = 'inside';
    } else {
      way = aim();
      left = -free * Math.log(random());
    }
    hits.push({ at: [...at], time, kind });
  }
  return hits;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 152, scale: 1, yaw: 0.3, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Repeater di kabel cip, pantulan sinyal di jalur papan, atau elektron di kabel yang sangat tipis', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.25, pitch: [0.2, 0.6] });
  let v: Values = { topic: 'repeat', length: 6, parts: 4, source: 20, load: 300, width: 50 };
  let time = 0;
  let stages: { whole: Stage; part: Stage };
  let electrons: Hit[][] = [];

  const numbers = () => {
    const R = wireResistance(RHO.copper, v.length / 1000, WIDTH);
    const Cap = wireCapacitance(KAPPA.oxide, v.length / 1000);
    const size = bestSize(R, Cap, UNIT);
    return { R, Cap, size, delay: (parts: number) => repeatedDelay(R, Cap, parts, size, UNIT) };
  };
  const prepare = () => {
    if (v.topic === 'repeat') {
      const { R, Cap, size } = numbers();
      const solve = (parts: number) => solveStage(UNIT.R / size, R / parts, Cap / parts, UNIT.C * size);
      stages = { whole: solve(1), part: solve(v.parts) };
    }
    if (v.topic === 'thin') electrons = [11, 222, 3333, 44444, 555555].map((seed) => wander(seed, (FREE_PATH * 1e9 * WIDE) / v.width));
  };

  const repeat = (): Readout => {
    const { R, Cap, delay } = numbers();
    const [bare, cut] = [delay(1), delay(v.parts)];
    const all = Array.from({ length: MOST }, (_, k) => delay(k + 1));
    const best = all.indexOf(Math.min(...all)) + 1;
    const end = 1.15 * Math.max(bare, cut);
    const now = (time / PLAY) * end;
    const base = -46;
    const [x0, long] = [-88, 176];
    view.box([0, base, 0], [222, 5, 128], '#64748b', { bias: -300 });
    // the shape comes from the numerical solution; its clock is set so that 50% falls on the formula (they differ by at most 5%)
    const volts = (one: Stage, share: number, begin: number) => (u: number) => one.at(u, ((now - begin) * one.half) / share);
    wire(view, [x0, base + 14, -44], long, [8, 6], volts(stages.whole, bare, 0), { tall: 40, bias: -20 });
    view.prism([[x0 - 14, base + 5], [x0 - 14, base + 23], [x0, base + 14]], -44, 12, COLORS.chip, { bias: -10 });
    lamp(view, [x0 + long + 7, base + 14, -44], now >= bare * (1 - 1e-9));
    const each = long / v.parts;
    const share = cut / v.parts;
    for (let k = 0; k < v.parts; k += 1) {
      const from = x0 + k * each;
      const tip = Math.min(8, each * 0.45);
      wire(view, [from, base + 14, 44], each, [8, 6], volts(stages.part, share, k * share), { cells: Math.max(3, Math.round(24 / v.parts)), tall: 34, bias: 40 });
      view.prism([[from - 6, base + 4], [from - 6, base + 24], [from + tip, base + 14]], 44, 14, now >= k * share && time > 0 ? COLORS.signal : COLORS.chip, { bias: 60 });
    }
    lamp(view, [x0 + long + 7, base + 14, 44], now >= cut * (1 - 1e-9));
    view.paint(kit.layer);
    kit.text(12, 50, `belakang, tanpa dipotong: ${showSpan(bare)}`, 'k-text', 'start', COLORS.warn);
    kit.text(12, 66, `depan, ${v.parts} ruas: ${showSpan(cut)}`, 'k-text', 'start', COLORS.signal);

    const { X, Y } = axes(kit, GRAPH, MOST, niceMax(bare / 1e-12), 'banyak ruas', 'tundaan (ps)');
    kit.path(trace(all.map((d, k): [number, number] => [X(k + 1), Y(d / 1e-12)])), COLORS.signal, 2);
    kit.circle(X(best), Y(all[best - 1] / 1e-12), 3, COLORS.good);
    kit.circle(X(v.parts), Y(cut / 1e-12), 4, '#ffffff', '#0f172a');
    kit.text(12, 18, `Kabel ${v.length} mm dipotong ${v.parts} ruas`, 'k-strong');
    kit.text(388, 18, `waktu ${showSpan(now)}`, 'k-strong', 'end');
    kit.text(12, 34, `tundaan ${sig(cut / 1e-12 / v.length)} ps per mm`, 'k-text');
    kit.text(200, 272, v.parts === best ? 'Jumlah ruas paling cepat untuk panjang ini' : v.parts === 1 ? 'Satu ruas: kedua baris sama lambatnya' : v.parts < best ? 'Ruas masih terlalu panjang: tambah repeater' : 'Terlalu banyak repeater: masing-masing ikut menunda', 'k-strong', 'middle', v.parts === best ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Segitiga: repeater. Diperlambat sekitar ${slower(PLAY / end)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `k = √[0,38 R C / (0,69 R₀ C₀)] = <b>${sig(bestParts(R, Cap, UNIT))}</b>`,
      items: [
        { label: 'Tanpa dipotong', ...span(bare) },
        { label: `Dengan ${v.parts} ruas`, ...span(cut) },
        { label: `Terbaik, ${best} ruas`, ...span(all[best - 1]) },
      ],
      note: `Kabel tembaga selebar 200 nm. Repeater terkecil contoh: R₀ = 10 kΩ dan C₀ = 0,5 fF, dipakai ${sig(numbers().size)} kali lebih besar (ukuran terbaik).`,
      done: time >= PLAY,
    };
  };

  const echo = (): Readout => {
    const [near, far] = [reflection(v.source, Z0), reflection(v.load, Z0)];
    const trips = (time / ECHO_PLAY) * TRIPS;
    const at = (u: number, t: number) => (t <= 0 ? 0 : echoVoltage(u, t, v.source, v.load, Z0));
    const [x0, long, y] = [-86, 172, -34];
    view.box([0, y - 8, 0], [224, 6, 66], COLORS.board, { bias: -300 });
    wire(view, [x0, y, 0], long, [4, 8], (u) => at(u, trips), { cells: 43, tall: 52 });
    view.box([x0 - 8, y + 5, 0], [16, 18, 26], COLORS.chip, { bias: 10 });
    view.box([x0 + long + 8, y + 5, 0], [14, 18, 20], '#a8a29e', { bias: 10 });
    const settled = settledVoltage(v.source, v.load);
    view.line([[x0, y + 2 + 52 * settled, 0], [x0 + long, y + 2 + 52 * settled, 0]], '#e2e8f0', 1, { dash: '3 4', bias: 40 });
    const step = Math.floor(trips);
    const strength = Math.abs(step === 0 ? 1 : far ** Math.ceil(step / 2) * near ** Math.floor(step / 2));
    if (time > 0 && time < ECHO_PLAY && strength > 0.01) {
      const forward = step % 2 === 0;
      const head = x0 + long * (forward ? trips - step : 1 - trips + step);
      const reach = forward ? 26 : -26;
      view.arrow([head - reach / 2, y + 96, 0], [head + reach / 2, y + 96, 0], forward ? COLORS.signal : RED, 5, { bias: 90 });
    }
    view.label([x0 - 8, y, 13], 'k-text', `sumber ${v.source} Ω`, { dy: 30 });
    view.label([x0 + long + 8, y, 13], 'k-text', `ujung ${v.load} Ω`, { dy: 30 });
    view.paint(kit.layer);

    const total = TRIPS * ONE_WAY;
    const { X, Y } = axes(kit, GRAPH, TRIPS, 1.6, 'waktu (ns)', 'tegangan ujung (V)');
    const points: [number, number][] = [];
    for (let n = 0; n < TRIPS; n += 1) for (const t of [n + 1e-6, n + 1 - 1e-6]) points.push([X(t), Y(at(1, t))]);
    kit.line(GRAPH.x, Y(settled), GRAPH.x + GRAPH.width, Y(settled), '#94a3b8', 1, '3 4');
    kit.path(trace(points), COLORS.high, 2);
    kit.circle(X(trips), Y(at(1, trips)), 4, '#ffffff', '#0f172a');
    const peak = Math.max(at(1, 1.5), at(1, 3.5));
    kit.text(12, 18, `Pantulan di ujung ${far < 0 ? '−' : ''}${percent(Math.abs(far))}`, 'k-strong');
    kit.text(388, 18, `ujung ${formatNumber(at(1, trips), 2)} V`, 'k-strong', 'end', COLORS.high);
    kit.text(12, 34, `jalur 15 cm, impedansi ${Z0} Ω`, 'k-text');
    const status: [string, string] = far === 0 ? ['Ujung cocok: tidak ada pantulan', COLORS.good]
      : near === 0 ? ['Pantulan kembali sekali, lalu diserap di sumber', COLORS.good]
        : near * far < 0 ? ['Bolak-balik memantul: tegangan ujung naik turun', COLORS.warn] : ['Bolak-balik memantul: tegangan ujung naik bertangga', COLORS.signal];
    kit.text(200, 272, status[0], 'k-strong', 'middle', status[1]);
    kit.text(200, 288, `Garis putus: tegangan akhir. Diperlambat ${slower(ECHO_PLAY / total)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `Γ = (Z<sub>L</sub> − Z₀) / (Z<sub>L</sub> + Z₀) = <b>${sig(far)}</b>`,
      items: [
        { label: 'Pantulan di sumber (Γ)', value: sig(near) },
        { label: 'Tegangan ujung tertinggi', value: formatNumber(Math.max(peak, settled), 2), unit: 'V' },
        { label: 'Tegangan akhir', value: formatNumber(settled, 2), unit: 'V' },
      ],
      note: 'Sumber naik dari 0 ke 1 V. Jalur dianggap tanpa kehilangan, dengan laju setengah laju cahaya (sekali jalan 1 ns).',
      done: time >= ECHO_PLAY,
    };
  };

  const thin = (): Readout => {
    const f = thinFactor(v.width * 1e-9);
    const bulk = RHO.copper * 1e8;
    view.box([0, 0, 0], [BAR, TALL, WIDE], COLORS.copper, { opacity: 0.2, bias: -200 });
    for (let k = -1.5; k <= 1.5; k += 1) {
      const x = k * WIDE;
      view.face([[x, -TALL / 2, -WIDE / 2], [x, -TALL / 2, WIDE / 2], [x, TALL / 2, WIDE / 2], [x, TALL / 2, -WIDE / 2]], COLORS.grain, { opacity: 0.22 });
    }
    for (const path of electrons) {
      const n = path.findIndex((hit) => hit.time > time);
      const k = n < 1 ? path.length - 1 : n;
      const [a, b] = [path[k - 1], path[k]];
      const part = Math.min(1, (time - a.time) / Math.max(1e-6, b.time - a.time));
      const here: Vec3 = [a.at[0] + (b.at[0] - a.at[0]) * part, a.at[1] + (b.at[1] - a.at[1]) * part, a.at[2] + (b.at[2] - a.at[2]) * part];
      view.line([...path.slice(Math.max(0, k - 7), k).map((hit) => hit.at), here], '#bfdbfe', 1.2, { opacity: 0.7, bias: 40 });
      for (const hit of path.slice(Math.max(0, k - 5), k)) if (hit.time > 0) view.ball(hit.at, 2.6, hit.kind === 'wall' ? COLORS.warn : hit.kind === 'grain' ? COLORS.grain : '#94a3b8', { bias: 50 });
      view.ball(here, 4.4, '#60a5fa', { bias: 80 });
    }
    view.label([0, -TALL / 2, WIDE / 2], 'k-text', `lebar ${v.width} nm, tinggi ${ASPECT * v.width} nm`, { dy: 20 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 200, 6, 'lebar (nm)', 'hambatan jenis (µΩ cm)');
    kit.line(GRAPH.x, Y(bulk), GRAPH.x + GRAPH.width, Y(bulk), '#94a3b8', 1, '3 4');
    kit.path(trace(Array.from({ length: 61 }, (_, k): [number, number] => [X(20 + 3 * k), Y(bulk * thinFactor((20 + 3 * k) * 1e-9).total)])), COLORS.copper, 2);
    kit.circle(X(v.width), Y(bulk * f.total), 4, '#ffffff', '#0f172a');
    const free = FREE_PATH * 1e9;
    kit.text(12, 18, `Hambatan jenis ${formatNumber(bulk * f.total, 2)} µΩ cm`, 'k-strong');
    kit.text(388, 18, `${formatNumber(f.total, 2)} kali`, 'k-strong', 'end', COLORS.copper);
    kit.text(12, 34, `jalan bebas elektron ${sig(free)} nm`, 'k-text');
    kit.text(200, 272, v.width <= free ? 'Lebih sempit dari jalan bebas: hambatan jenis naik tajam' : f.total > 1.3 ? 'Dinding dan batas butir mulai sering tertabrak' : 'Hampir seperti tembaga biasa', 'k-strong', 'middle', v.width <= free ? COLORS.bad : f.total > 1.3 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Titik jingga: dinding. Ungu: batas butir. Abu-abu: di dalam.', 'k-muted', 'middle');
    return {
      formulaHtml: `ρ / ρ₀ ≈ 1 + dinding + batas butir = <b>1 + ${formatNumber(f.walls, 2)} + ${formatNumber(f.grains, 2)}</b>`,
      items: [
        { label: 'Tembaga tebal', value: formatNumber(bulk, 2), unit: 'µΩ cm' },
        { label: 'Hambatan 1 µm kabel ini', value: sig(wireResistance(RHO.copper * f.total, 1e-6, v.width * 1e-9)), unit: 'Ω' },
      ],
      note: 'Perkiraan: semua elektron terhambur acak di dinding, 30% dipantulkan batas butir, dan butir sepanjang lebar kabel. Gerak elektron hanya ilustrasi.',
      done: time >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return { repeat, echo, thin }[v.topic]();
  };
  prepare();
  return {
    update(values) {
      v = values;
      time = 0;
      prepare();
      return draw();
    },
    tick(dt) {
      const length = v.topic === 'echo' ? ECHO_PLAY : PLAY;
      if (time >= length) time = 0;
      time = Math.min(length, time + dt);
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
