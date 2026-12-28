// Lanjut level: a processor whose clock is lowered when it nears the temperature limit, and a heat pipe with its capillary limit.
import { capillaryLimit, CLOCK, clockPower, copperDifference, LIMIT, PIPE, pipePressures, steadyClock, turboRun, TURBO_TIME, type TurboRun } from '../../../core/physics/chip-cooling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, board, COLORS, curve, GRAPH, hash, heat, niceMax, part, runner, span, stage, tube } from './view';

interface Values { topic: 'turbo' | 'pipe' | 'pore'; power: number; resistance: number; capacity: number; load: number; pore: number; tilt: number }

const ROOM = 25;
const FAST = 30; // seconds of the processor in one second on screen
const HALF = 82; // px, half the drawn pipe
const PORES = span(10, 100, 45);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 196, scale: 1, yaw: 0.45, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Prosesor yang menurunkan clock saat mendekati batas suhu, atau pipa kalor yang dibelah', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.35, pitch: [0.12, 0.7] });
  let kind = '';
  let key = '';
  let cached: TurboRun = { temperature: [ROOM], clock: [CLOCK.top] };
  let phase: number[] = [0]; // GHz·s run so far, for the blinking cells

  const turbo = (v: Values, t: number): Readout => {
    const id = `${v.power}/${v.resistance}/${v.capacity}`;
    if (id !== key) {
      key = id;
      cached = turboRun(v.power, v.resistance, v.capacity, ROOM);
      phase = [0];
      cached.clock.forEach((f, i) => phase.push(phase[i] + f * CLOCK.every));
    }
    const { temperature, clock } = cached;
    const seconds = Math.min(t * FAST, TURBO_TIME);
    const index = Math.min(clock.length - 1, Math.floor(seconds / CLOCK.every));
    const [celsius, ghz] = [temperature[index], clock[index]];
    const watts = clockPower(v.power, ghz);
    const steady = steadyClock(v.power, v.resistance, ROOM);
    const first = clock.findIndex((f) => f < CLOCK.top);
    const start = first < 0 ? Infinity : first * CLOCK.every;

    board(view);
    view.box([-22, 4, 0], [84, 9, 84], '#475569', { bias: -700 });
    const beat = phase[index] / 60 + Math.max(0, t - TURBO_TIME / FAST) * (ghz / 2);
    for (let i = 0; i < 16; i += 1) {
      const on = part(beat + i / 16) < 0.4; // work running over the chip, faster at a higher clock
      view.box([-22 + ((i % 4) - 1.5) * 18, 10, (Math.floor(i / 4) - 1.5) * 18], [15, 4, 15], on ? '#fef08a' : heat(celsius), { bias: -600 });
    }
    const beads = Math.round((watts / 200) * 24);
    for (let i = 0; i < beads; i += 1) view.ball([-22 + (hash(i) - 0.5) * 70, 14 + 56 * part(hash(i + 30) + t * 0.5), (hash(i + 60) - 0.5) * 70], 2.6, '#fb923c', { bias: 60 });
    // two gauges: temperature and clock
    const TALL = 84;
    const gauge = (x: number, share: number, color: string, name: string) => {
      view.cylinder([x, 0, 30], 8, TALL * share, color, { bias: 300 });
      view.cylinder([x, 0, 30], 8.6, TALL, '#e2e8f0', { bias: 320, opacity: 0.16, top: 'none' });
      view.label([x, 0, 30], 'k-text', name, { dy: 22, fill: color });
    };
    gauge(38, Math.min(1, celsius / 120), heat(celsius), 'suhu');
    gauge(76, ghz / CLOCK.top, COLORS.mark, 'clock');
    view.line([[29, (TALL * LIMIT) / 120, 38], [47, (TALL * LIMIT) / 120, 38]], COLORS.warn, 2.2, { bias: 400 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 10, 120, 'waktu (menit)', 'suhu (°C)');
    kit.line(X(0), Y(LIMIT), X(10), Y(LIMIT), COLORS.warn, 1.2, '4 3');
    const upto = (list: number[], scale: number, last: number) => curve(list.slice(0, last + 1).filter((_, i) => i % 4 === 0 || i === last).map((y, i, all) => [X(((i === all.length - 1 ? last : i * 4) * CLOCK.every) / 60), Y(y * scale)]));
    kit.path(upto(clock, 20, clock.length - 1), 'rgba(253,224,71,0.35)', 1.2);
    kit.path(upto(temperature, 1, clock.length - 1), 'rgba(251,146,60,0.35)', 1.2);
    kit.path(upto(clock, 20, index), COLORS.mark, 2);
    kit.path(upto(temperature, 1, index), COLORS.hot, 2.4);
    kit.circle(X(seconds / 60), Y(celsius), 4.2, '#ffffff', '#0f172a');
    kit.text(332, 240, 'garis jingga: suhu', 'k-muted', 'middle', COLORS.hot);
    kit.text(332, 254, 'kuning: clock (100: 5 GHz)', 'k-muted', 'middle', COLORS.mark);
    kit.text(12, 18, `${formatNumber(celsius, 0)} °C, ${formatNumber(ghz, 1)} GHz`, 'k-strong');
    kit.text(388, 18, `detik ke-${formatNumber(seconds, 0)}`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `daya ${formatNumber(watts, 0)} W, pendingin ${formatNumber(v.resistance, 1)} °C/W`, 'k-text');
    const limited = seconds >= start;
    kit.text(200, 272, limited ? `Clock diturunkan sejak detik ke-${formatNumber(start, 0)}` : start < Infinity ? 'Clock penuh selagi logamnya masih menyerap panas' : steady >= CLOCK.top ? 'Pendinginnya cukup: clock penuh bisa terus dipakai' : 'Clock penuh; batasnya baru tercapai setelah 10 menit', 'k-strong', 'middle', limited ? COLORS.warn : COLORS.good);
    kit.text(200, 288, '1 detik di layar = 30 detik. Kedipan clock hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `C dT/dt = P − (T − T<sub>udara</sub>) / R,&nbsp; tetap: P = ${formatNumber(LIMIT - ROOM, 0)} / ${formatNumber(v.resistance, 1)} = <b>${formatNumber((LIMIT - ROOM) / v.resistance, 0)} W</b>`,
      items: [
        { label: 'Clock yang bisa ditahan terus', value: formatNumber(steady, 1), unit: 'GHz' },
        { label: 'Lama clock penuh', value: start < Infinity ? formatNumber(start, 0) : 'lebih dari 600', unit: 's' },
        { label: 'Tetapan waktu R C', value: formatNumber(v.resistance * v.capacity, 0), unit: 's' },
      ],
      note: 'Contoh: udara 25 °C, batas 100 °C, daya sebanding pangkat tiga clock. Seluruh pendingin dianggap satu benda bersuhu sama.',
    };
  };

  const pipe = (v: Values, t: number): Readout => {
    const tilt = (v.tilt * Math.PI) / 180;
    const pore = v.pore * 1e-6;
    const limit = capillaryLimit(pore, tilt);
    const p = pipePressures(v.load, pore, tilt);
    const dry = v.load > limit;
    // the hot end is on the left; a positive tilt lifts it
    const along = (s: number, side = 0, z = 0): Vec3 => [s * HALF * Math.cos(tilt) + side * Math.sin(tilt), 76 - s * HALF * Math.sin(tilt) + side * Math.cos(tilt), z];
    const inner = HALF * 2 * (PIPE.end / PIPE.length); // px of each end
    const edge = 1 - inner / HALF;
    tube(view, along(-1), along(1), 19, '#c2703d', 'far', -300);
    tube(view, along(-1), along(-edge), 23, '#ef4444', 'far', -400);
    tube(view, along(edge), along(1), 23, '#38bdf8', 'far', -400);
    for (const side of [-15, 15]) view.line([along(-1, side), along(1, side)], '#a16207', 6, { bias: -50 });
    tube(view, along(-1), along(1), 19, '#c2703d', 'near', 100, 0.18);
    // when the wick cannot keep up, the water no longer reaches the hot end
    const reach = dry ? -1 + 2 * (1 - Math.max(0.15, Math.min(0.9, limit / v.load))) : -1;
    const speed = 0.12 + v.load / 500;
    for (const side of [-15, 15]) {
      view.line([along(reach, side), along(1, side)], '#38bdf8', 3.5, { bias: 20 });
      for (let i = 0; i < 9; i += 1) {
        const s = 1 - (1 - reach) * part(i / 9 + t * speed * 0.5);
        view.ball(along(s, side), 2.6, '#7dd3fc', { bias: 140 });
      }
    }
    if (dry) view.label(along(-1 + (reach + 1) / 2, 0), 'k-text', 'kering', { dy: 4, fill: COLORS.warn });
    const puffs = Math.round((dry ? 0.4 : 1) * (8 + v.load / 5));
    for (let i = 0; i < puffs; i += 1) {
      const u = part(hash(i) + t * speed * 1.6);
      view.ball(along(-0.95 + 1.9 * u, (hash(i + 50) - 0.5) * 18, (hash(i + 80) - 0.5) * 14), 2, '#ffffff', { bias: 80 });
    }
    view.label(along(-1 + inner / HALF / 2, 23), 'k-text', 'panas', { dy: v.tilt === 0 ? -8 : 0, dx: v.tilt === 0 ? 0 : Math.sign(v.tilt) * 26, fill: COLORS.warn });
    view.label(along(1 - inner / HALF / 2, 23), 'k-text', 'dingin', { dy: v.tilt === 0 ? -8 : 0, dx: v.tilt === 0 ? 0 : Math.sign(v.tilt) * 26, fill: COLORS.cold });
    view.paint(kit.layer);

    const one = (x: number) => formatNumber(x, 1);
    const whole = (x: number) => formatNumber(x, 0);
    const place = v.tilt > 0 ? `ujung panas ${v.tilt}° di atas` : v.tilt < 0 ? `ujung panas ${-v.tilt}° di bawah` : 'mendatar';
    if (v.topic === 'pipe') {
      const give = p.capillary + Math.max(0, -p.gravity);
      const need: [number, string][] = [[Math.max(0, p.gravity), '#a78bfa'], [p.liquid, COLORS.cold], [p.vapor, COLORS.hot]];
      const sum = need.reduce((all, [x]) => all + x, 0);
      const { Y } = axes(kit, GRAPH, 1, niceMax(Math.max(give, sum) / 1000), '', 'tekanan (kPa)', false);
      const column = (x: number, stack: [number, string][]) => {
        let low = 0;
        for (const [value, color] of stack) {
          kit.rect(x, Y((low + value) / 1000), 32, (value / 1000 / 1) * (Y(0) - Y(1)), color, 'none', 0);
          low += value;
        }
      };
      column(292, [[p.capillary, COLORS.good], [Math.max(0, -p.gravity), '#a78bfa']]);
      column(344, need);
      kit.text(308, 210, 'tersedia', 'k-text', 'middle', COLORS.good);
      kit.text(360, 210, 'perlu', 'k-text', 'middle', COLORS.cold);
      kit.text(332, 226, 'biru: air di sumbu', 'k-muted', 'middle', COLORS.cold);
      kit.text(332, 240, 'ungu: gravitasi', 'k-muted', 'middle', '#c4b5fd');
      kit.text(332, 254, 'hijau: tarikan sumbu', 'k-muted', 'middle', COLORS.good);
    } else {
      const limits = PORES.map((x) => capillaryLimit(x * 1e-6, tilt));
      const { X, Y } = axes(kit, GRAPH, 100, niceMax(Math.max(...limits, v.load)), 'jari-jari pori (µm)', 'daya batas (W)');
      kit.path(curve(PORES.map((x, i) => [X(x), Y(limits[i])])), COLORS.good, 2.4);
      kit.line(X(0), Y(v.load), X(100), Y(v.load), COLORS.hot, 1.4, '4 3');
      kit.circle(X(v.pore), Y(limit), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'jingga: daya yang dikirim', 'k-muted', 'middle', COLORS.hot);
    }
    kit.text(12, 18, `Batas sumbu ${one(limit)} W`, 'k-strong');
    kit.text(388, 18, `dikirim ${v.load} W`, 'k-strong', 'end', COLORS.hot);
    kit.text(12, 34, `${place}, pori ${v.pore} µm`, 'k-text');
    kit.text(200, 272, limit === 0 ? 'Sumbu tidak sanggup menaikkan air setinggi itu' : dry ? 'Air kembali terlalu lambat: ujung panas mengering' : 'Sumbu sanggup mengembalikan air ke ujung panas', 'k-strong', 'middle', dry ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Putih: uap. Biru: air. Tebal pipa diperbesar, laju gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: v.topic === 'pipe' ? `2σ/r = <b>${whole(p.capillary)} Pa</b>,&nbsp; perlu Δp<sub>air</sub> + Δp<sub>uap</sub> + ρ g L sin θ = <b>${whole(p.liquid + p.vapor + p.gravity)} Pa</b>` : `Q<sub>batas</sub> = (2σ/r − ρ g L sin θ) / (Δp tiap watt) = <b>${one(limit)} W</b>`,
      items: [
        { label: dry ? 'Air yang perlu diuapkan' : 'Air yang diuapkan', value: one(p.flow * 1e6), unit: 'mg/s' },
        { label: 'Hambatan air di sumbu', value: whole(p.liquid), unit: 'Pa' },
        { label: 'Hambatan uap', value: whole(p.vapor), unit: 'Pa' },
        { label: 'Beda suhu bila memakai batang tembaga pejal', value: whole(copperDifference(v.load)), unit: '°C' },
      ],
      note: 'Contoh: pipa tembaga berdiameter 6 mm, panjang 20 cm, berisi air pada 60 °C. Hanya batas sumbu yang dihitung; pendidihan di sumbu dan batas lain bisa muncul lebih dulu, terutama pada daya besar.',
    };
  };

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const now = v.topic === 'turbo' ? 'turbo' : 'pipe';
    if (now !== kind) {
      kind = now;
      orbit.reset();
      if (now === 'pipe') Object.assign(camera, { cy: 222, yaw: 0.25, pitch: 0.2 });
      else Object.assign(camera, { cy: 196 });
    }
    return now === 'turbo' ? turbo(v, t) : pipe(v, t);
  };

  const run = runner<Values>({ topic: 'turbo', power: 150, resistance: 0.7, capacity: 300, load: 30, pore: 30, tilt: 0 }, 11, draw, () => { kind = ''; orbit.reset(); }, kit.destroy);
  return run.scene;
}
