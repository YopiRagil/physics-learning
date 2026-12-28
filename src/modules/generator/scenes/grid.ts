// Lanjut level: steady three-phase power, the load angle of a generator on a strong grid, and the frequency of a grid.
import { BAND, gridFrequency, GRID_VOLTAGE, initialRate, INERTIA, LOAD_STEP_AT, loadAngle, NOMINAL, phasePowers, pullOut, pulse, RAMP, REACTANCE, settled, START_LOAD, swing, SWING_STEP, turbine } from '../../../core/physics/generator';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, curve, GRAPH, magnet, NAMES, niceMax, PHASES, plot, sig, stage, TAU } from './view';

interface Values {
  topic: 'power' | 'angle' | 'frequency';
  phases: 'three' | 'one';
  lag: number; // degrees
  power: number; // MW
  emf: number; // kV
  governor: 'off' | 'on';
  step: number; // percent
  inertia: number; // s
}

const PLAY = 12; // s
const SPIN = 100; // slow-down of the wheel in the frequency topic
const POWER_SLOW = 300;
const RAD = Math.PI / 180;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Daya tiga fase, sudut beban generator, atau frekuensi jaringan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.12, 0.42] });
  let v: Values = { topic: 'power', phases: 'three', lag: 0, power: 60, emf: 12, governor: 'off', step: 10, inertia: 5 };
  let played: number | null = null; // null: the picture before the start, which shows the end state of the last two topics
  let angles: number[] = [];
  let grid: ReturnType<typeof gridFrequency> = { points: [], left: false };
  /** Moment, s, from which the frequency stays within 0.02 Hz of its final value. */
  let calm = PLAY;
  const at = <T,>(list: T[], t: number): T => list[Math.min(list.length - 1, Math.round(t / SWING_STEP))];

  const power = (): Readout => {
    const lag = v.lag * RAD;
    const ms = ((played ?? 0) * 1000) / POWER_SLOW;
    const angle = 0.6 + TAU * 0.05 * ms;
    const parts = v.phases === 'three' ? phasePowers(angle, lag) : [pulse(angle, lag)];
    const total = parts.reduce((sum, x) => sum + x, 0);
    const three = v.phases === 'three';
    const [level, unit] = [-36, three ? 66 : 34];
    const least = 1 - 1 / Math.cos(lag);
    const column = (x: number, value: number, color: string, name: string) => {
      const size = unit * value;
      if (Math.abs(size) > 0.5) view.box([x, level + size / 2, 0], [24, Math.abs(size), 24], color, { bias: size > 0 ? 10 : 6 });
      view.label([x, Math.max(level, level + size), 0], 'k-text', `${formatNumber(100 * value, 0).replace('-', '−')}%`, { dy: -14, fill: color });
      view.label([x, three ? -62 : -78, 20], 'k-text', name, { dy: 8, fill: color });
    };
    view.box([0, level, 0], [214, 2, 44], COLORS.base, { opacity: 0.75, bias: -60 });
    if (v.phases === 'three') parts.forEach((value, k) => column(-78 + 42 * k, value, PHASES[k], `fase ${NAMES[k]}`));
    else column(-36, parts[0], PHASES[0], 'satu fase');
    column(74, total, COLORS.good, 'total');
    view.paint(kit.layer);

    const { X, Y } = plot(kit, 40, -100, 300, 0, { x: 'waktu (ms)', y: 'daya (% rata-rata)', xMarks: [20, 40], yMarks: [-100, 0, 100, 200, 300] });
    const wave = (f: (x: number) => number, color: string, width: number) => kit.path(curve(40, 160, X, Y, (t) => 100 * f(0.6 + TAU * 0.05 * t)), color, width);
    if (v.phases === 'three') NAMES.forEach((_, k) => wave((x) => phasePowers(x, lag)[k], PHASES[k], 1.3));
    wave((x) => (v.phases === 'three' ? 1 : pulse(x, lag)), COLORS.good, 2.4);
    kit.circle(X(ms), Y(100 * total), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'hijau: total', 'k-text', 'middle', COLORS.good);

    const [low, high] = v.phases === 'three' ? [1, 1] : [least, 1 + 1 / Math.cos(lag)];
    const whole = (x: number) => formatNumber(100 * x, 0).replace('-', '−');
    kit.text(12, 18, v.phases === 'three' ? 'Tiga fase, beban sama besar' : 'Satu fase', 'k-strong');
    kit.text(388, 18, `total ${whole(total)}%`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `arus tertinggal ${v.lag}° dari tegangan`, 'k-text');
    kit.text(200, 272, v.phases === 'three' ? 'Total daya tetap, jadi poros didorong merata'
      : v.lag > 0 ? 'Daya berdenyut dan sesaat mengalir balik ke generator' : 'Daya berdenyut 100 kali tiap detik', 'k-strong', 'middle', v.phases === 'three' ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `100% = daya rata-rata. 50 Hz diperlambat ${POWER_SLOW} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: v.phases === 'three' ? 'p<sub>A</sub> + p<sub>B</sub> + p<sub>C</sub> = 3 V I cos φ = <b>tetap</b>' : 'p = V I [cos φ − cos(2ωt − φ)]',
      items: [
        { label: 'Daya total terkecil', value: whole(low), unit: '%' },
        { label: 'Daya total terbesar', value: whole(high), unit: '%' },
        { label: 'Faktor daya', value: formatNumber(Math.cos(lag), 2) },
      ],
      note: 'Kolom yang turun berarti daya mengalir kembali dari beban ke generator. Tegangan dan arus dianggap sinus.',
      done: played !== null && played >= PLAY,
    };
  };

  const angle = (): Readout => {
    const t = played ?? PLAY;
    const top = pullOut(v.emf);
    const goal = loadAngle(v.power, v.emf);
    const delta = at(angles, t);
    const lost = delta > Math.PI;
    const input = turbine(v.power, t);
    const output = top * Math.sin(delta);
    const R = 54;
    // seen while turning along with the field of the grid, which therefore stays upright; the rotor is ahead of it
    for (let k = 0; k < 12; k += 1) {
      const place = (TAU * k) / 12;
      view.box([74 * Math.cos(place), 74 * Math.sin(place), 0], [10, 24, 24], '#334155', { turn: place, bias: -40 });
    }
    const turn = Math.PI / 2 + delta;
    magnet(view, [0, 0, 0], 2 * R, 22, turn);
    view.arrow([0, -R - 4, 14], [0, R + 8, 14], COLORS.induced, 5, { bias: 60 });
    const reach = lost ? 0 : delta;
    if (reach > 0.03) view.line(Array.from({ length: 13 }, (_, k): Vec3 => [40 * Math.cos(Math.PI / 2 + (reach * k) / 12), 40 * Math.sin(Math.PI / 2 + (reach * k) / 12), 16]), COLORS.lamp, 2.4, { bias: 70 });
    view.paint(kit.layer);

    const high = niceMax(Math.max(top, v.power) * 1.05);
    const { X, Y } = plot(kit, 180, 0, high, 0, { x: 'sudut beban (°)', y: 'daya (MW)', xMarks: [90, 180], yMarks: [high / 2, high] });
    kit.path(curve(180, 60, X, Y, (x) => top * Math.sin(x * RAD)), COLORS.good, 2);
    if (input > 0) kit.line(GRAPH.x, Y(input), GRAPH.x + GRAPH.width, Y(input), COLORS.warn, 1.4, '4 3');
    if (!lost) kit.circle(X(delta / RAD), Y(output), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'jingga: dari turbin', 'k-text', 'middle', COLORS.warn);
    kit.text(330, 253, 'hijau: ke jaringan', 'k-text', 'middle', COLORS.good);

    const status = lost ? 'Rotor lepas dari irama jaringan dan terus menyalip'
      : t < RAMP && input > 0 ? 'Uap ditambah: rotor makin mendahului medan jaringan'
        : v.power === 0 ? 'Tanpa daya turbin: rotor searah medan jaringan'
          : goal === null ? (v.power > top + 1e-6 ? 'Daya turbin melewati batas, rotor mulai lepas' : 'Tepat di batas: tidak ada cadangan lagi')
            : v.power / top > 0.8 ? 'Masih bertahan, tetapi dekat dengan batas' : 'Seimbang: rotor mendahului dengan sudut tetap';
    kit.text(12, 18, lost ? 'Sudut beban: lepas' : `Sudut beban ${sig(delta / RAD)}°`, 'k-strong');
    kit.text(388, 18, `batas ${sig(top)} MW`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `daya turbin ${formatNumber(input, 0)} MW`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', lost || goal === null ? COLORS.bad : v.power / top > 0.8 && t >= RAMP ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Dilihat sambil ikut berputar. Biru: medan jaringan. Batang: rotor.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = 3 V E sin δ / X = <b>${sig(top)} MW × sin δ</b>`,
      items: [
        { label: 'Sudut seimbang', value: goal === null ? 'tidak ada' : sig(goal / RAD), ...(goal === null ? {} : { unit: '°' }) },
        { label: 'Bagian dari batas', value: formatNumber((100 * v.power) / top, 0), unit: '%' },
      ],
      note: `Mesin contoh dua kutub, ${GRID_VOLTAGE} kV, X = ${formatNumber(REACTANCE, 1)} Ω, H = ${INERTIA} detik. Jaringan dianggap jauh lebih kuat. Daya turbin dinaikkan selama ${RAMP} detik. Waktunya sesungguhnya.`,
      done: played !== null && played >= PLAY,
    };
  };

  const frequency = (): Readout => {
    const share = v.step / 100;
    const governor = v.governor === 'on';
    const end = (grid.points.length - 1) * SWING_STEP;
    const t = Math.min(played ?? PLAY, end);
    const [hertz, extra] = at(grid.points, t);
    const stepped = t >= LOAD_STEP_AT;
    const load = 90 * (START_LOAD + (stepped ? share : 0));
    const drive = 90 * (START_LOAD + extra);
    const base = -70;
    const shown = Math.round(t / SWING_STEP);
    const turns = grid.points.slice(0, shown).reduce((sum, [f]) => sum + f * SWING_STEP, 0) / SPIN;
    view.box([0, base - 3, 0], [222, 6, 50], COLORS.base, { bias: -300 });
    view.box([0, base + 11, -4], [46, 22, 22], '#334155', { bias: -40 });
    view.wheel([0, -12, 0], 42, 20, '#a16207', { turn: TAU * turns, bias: 0 });
    for (const [x, height, color, name] of [[-84, drive, COLORS.warn, 'turbin'], [84, load, COLORS.induced, 'beban']] as const) {
      view.box([x, base + height / 2, 0], [28, height, 28], color, { bias: 10 });
      view.label([x, base, 25], 'k-text', name, { dy: 16, fill: color });
      view.label([x, base + height, 0], 'k-text', `${formatNumber(height / 0.9, 0)}%`, { dy: -13, fill: color });
    }
    view.arrow([-68, 40, 0], [-30, 40, 0], COLORS.warn, 4, { bias: 60 });
    view.arrow([30, 40, 0], [68, 40, 0], COLORS.induced, 4, { bias: 60 });
    view.paint(kit.layer);

    const { X, Y } = plot(kit, PLAY, BAND[0], BAND[1], NOMINAL, { x: 'waktu (detik)', y: 'frekuensi (Hz)', xMarks: [6, 12], yMarks: [47, 48, 49, 50, 51, 52] });
    kit.path(`M ${grid.points.filter((_, k) => k <= shown && (k % 5 === 0 || k === shown)).map(([f], k) => `${X(Math.min(k * 5, shown) * SWING_STEP).toFixed(1)} ${Y(Math.min(BAND[1], Math.max(BAND[0], f))).toFixed(1)}`).join(' L ')}`, COLORS.good, 2);
    kit.circle(X(t), Y(Math.min(BAND[1], Math.max(BAND[0], hertz))), 4, '#ffffff', '#0f172a');

    const out = grid.left && t >= end;
    const steady = governor && t >= calm;
    const status = v.step === 0 ? 'Turbin dan beban seimbang: frekuensi tetap'
      : !stepped ? 'Seimbang: turbin memberi tepat sebanyak beban'
        : out ? `Keluar dari rentang ${BAND[0]} sampai ${BAND[1]} Hz: jaringan terancam`
          : steady ? 'Frekuensi tenang lagi, tetapi tidak tepat 50 Hz'
            : governor ? 'Pengatur mengubah uap untuk mengejar beban'
              : share > 0 ? 'Beban lebih besar: roda melambat, frekuensi turun' : 'Beban lebih kecil: roda makin cepat, frekuensi naik';
    kit.text(12, 18, `Frekuensi ${formatFixed(hertz, 2)} Hz`, 'k-strong');
    kit.text(388, 18, `beban ${v.step > 0 ? '+' : v.step < 0 ? '−' : ''}${Math.abs(v.step)}%`, 'k-strong', 'end', COLORS.induced);
    kit.text(12, 34, governor ? 'pengatur uap bekerja' : 'uap ke turbin tidak diubah', 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', out ? COLORS.bad : v.step === 0 || steady || !stepped ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Beban berubah pada detik ke-1. Hanya putaran roda diperlambat ${SPIN} kali.`, 'k-muted', 'middle');
    const rate = initialRate(share, v.inertia);
    const lowest = grid.points.reduce((far, [f]) => (Math.abs(f - NOMINAL) > Math.abs(far - NOMINAL) ? f : far), NOMINAL);
    return {
      formulaHtml: `df/dt = −50 × ${share < 0 ? `(${sig(share)})` : sig(share)} / (2 × ${v.inertia}) = <b>${sig(rate)} Hz tiap detik</b>`,
      items: [
        { label: 'Laju perubahan awal', value: sig(rate), unit: 'Hz/s' },
        grid.left ? { label: 'Keluar rentang setelah beban berubah', value: formatNumber(end - LOAD_STEP_AT, 1), unit: 'detik' } : { label: 'Frekuensi terjauh dari 50', value: formatFixed(lowest, 2), unit: 'Hz' },
        governor ? { label: 'Frekuensi akhir', value: formatFixed(settled(share), 2), unit: 'Hz' } : { label: 'Frekuensi akhir', value: v.step === 0 ? '50' : 'terus berubah' },
      ],
      note: 'Seluruh jaringan dianggap satu roda besar. Beban dan daya ditulis terhadap kemampuan pembangkit yang sedang berputar, dan mulai dari 60%.',
      done: played !== null && (played >= PLAY || (grid.left && played >= end)),
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return { power, angle, frequency }[v.topic]();
  };

  return {
    update(values) {
      v = values;
      played = null;
      if (v.topic === 'angle') angles = swing(v.power, v.emf, PLAY);
      if (v.topic === 'frequency') {
        grid = gridFrequency(v.step / 100, v.inertia, v.governor === 'on', PLAY);
        calm = SWING_STEP * (1 + grid.points.reduce((last, [f], k) => (Math.abs(f - settled(v.step / 100)) >= 0.02 ? k : last), 0));
      }
      return draw();
    },
    tick(dt) {
      const last = v.topic === 'frequency' && grid.left ? (grid.points.length - 1) * SWING_STEP : PLAY;
      if (played !== null && played >= last) played = 0;
      played = Math.min(PLAY, (played ?? 0) + dt);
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
