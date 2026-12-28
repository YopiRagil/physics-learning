// Menengah level: a capacitor released through a coil and a resistor, and three resistances side by side.
import { angular, criticalResistance, dampingRatio, envelope, isCritical, naturalFrequency, overshoot, release, settling, storedEnergy } from '../../../core/physics/lc-oscillation';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { coil, COLORS, field, flow, GRAPH, mix, percent, plates, resistor, show, si, sig, stage, swingAxes, trace } from './view';

interface Values {
  topic: 'ring' | 'race';
  resistance: number; // ohm
  inductance: number; // mH
  capacitance: number; // µF
}

const SLOW = 150;
const SPAN = 0.06; // s of circuit time
const PLAY = SPAN * SLOW;
const START = 10; // V
/** Damping ratios of the three circuits and how long each needs to stay below 2%, in units of sqrt(LC). */
const RACE = [
  { zeta: 0.25, name: 'seperempat', color: COLORS.magnetic, settle: settling(0.25) },
  { zeta: 1, name: 'kritis', color: COLORS.good, settle: settling(1) },
  { zeta: 3, name: 'tiga kali', color: COLORS.warn, settle: settling(3) },
];
const STEPS = 240;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Ayunan listrik yang meredam karena hambatan, dan tiga hambatan yang dibandingkan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.12, 0.42] });
  let v: Values = { topic: 'ring', resistance: 4, inductance: 40, capacitance: 100 };
  let time = 0;

  const curve = (zeta: number, w: number, X: (x: number) => number, Y: (y: number) => number) =>
    trace(Array.from({ length: STEPS + 1 }, (_, k): [number, number] => [X((1000 * SPAN * k) / STEPS), Y(START * release(zeta, (w * SPAN * k) / STEPS).v)]));

  const ring = (L: number, C: number, w: number): Readout => {
    const zeta = dampingRatio(v.resistance, L, C);
    const now = release(zeta, (w * time) / SLOW);
    const energy = storedEnergy(START, C);
    const top = START * Math.sqrt(C / L);
    const volts = START * now.v;
    const amps = top * now.i;
    const y = 46;
    const [capX, coilX, edge] = [-62, 56, 34];
    const shift = 26 * (1 - now.v);
    flow(view, [[capX, y + 13, 0], [capX, y + edge, 0], [coilX, y + edge, 0], [coilX, y + 24, 14]], shift, 17, [34, 86]);
    flow(view, [[coilX, y - 24, 14], [coilX, y - edge, 0], [capX, y - edge, 0], [capX, y - 13, 0]], shift);
    resistor(view, [-4, y + edge, 0], 44, mix('#a8a29e', '#ef4444', now.heat));
    plates(view, [capX, y, 0], now.v);
    coil(view, [coilX, y + 24, 0], 48, 14, 6, COLORS.copper);
    field(view, [coilX, y, 0], now.i, 22);
    view.label([-4, y + edge, 0], 'k-text', `${v.resistance} Ω`, { dy: -14, fill: COLORS.heat });

    const base = -84;
    view.box([-4, base - 2, 0], [176, 4, 42], '#475569', { bias: -300 });
    ([['kapasitor', now.electric, COLORS.electric], ['kumparan', now.magnetic, COLORS.magnetic], ['panas', now.heat, COLORS.heat]] as const).forEach(([name, part, color], k) => {
      const x = -64 + 60 * k;
      view.cylinder([x, base, 0], 13, 52, '#94a3b8', { opacity: 0.18, bias: 20 });
      if (part > 0.003) view.cylinder([x, base, 0], 12, 52 * part, color, { bias: 10 });
      view.label([x, base, 21], 'k-text', name, { dy: 13, fill: color });
      view.label([x, base + 52, 0], 'k-text', percent(part), { dy: -5, fill: color });
    });
    view.paint(kit.layer);

    const { X, Y } = swingAxes(kit, GRAPH, 1000 * SPAN, START, 'waktu (ms)', 'tegangan (V)');
    const under = zeta < 1 && !isCritical(zeta);
    if (under && zeta < 0.8) for (const side of [1, -1]) {
      const points = Array.from({ length: 61 }, (_, k): [number, number] => [X((1000 * SPAN * k) / 60), Y(side * START * envelope(zeta, (w * SPAN * k) / 60))]);
      kit.path(trace(points.filter(([, py]) => py >= GRAPH.y && py <= GRAPH.y + GRAPH.height)), '#94a3b8', 1);
    }
    kit.path(curve(zeta, w, X, Y), COLORS.electric, 2);
    kit.circle(X((1000 * time) / SLOW), Y(volts), 4, '#ffffff', '#0f172a');
    if (under && zeta < 0.8) kit.text(326, 240, 'abu-abu: selubung', 'k-muted', 'middle');

    const slight = under && overshoot(zeta) < 0.01;
    const status = isCritical(zeta) ? 'Redaman kritis: kosong tanpa berbalik tanda'
      : !under ? 'Redaman lebih: kosong perlahan, tanpa berbalik tanda'
        : slight ? 'Hampir kritis: berbalik tanda hanya sedikit sekali' : 'Redaman kurang: berayun sambil mengecil';
    kit.text(12, 18, `Tegangan ${show(volts, 'V', START)}`, 'k-strong');
    kit.text(388, 18, `arus ${show(amps, 'A', top)}`, 'k-strong', 'end', COLORS.magnetic);
    kit.text(12, 34, `R = ${v.resistance} Ω, batas kritis ${sig(criticalResistance(L, C))} Ω`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', under ? COLORS.electric : isCritical(zeta) ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Diperlambat ${SLOW} kali. Resistor memerah seiring panas yang dilepasnya.`, 'k-muted', 'middle');
    const f0 = naturalFrequency(L, C);
    return {
      formulaHtml: `R<sub>k</sub> = 2 √(L / C) = <b>${sig(criticalResistance(L, C))} Ω</b>,&nbsp; ζ = R / R<sub>k</sub> = <b>${sig(zeta)}</b>`,
      items: [
        { label: 'Frekuensi tanpa hambatan', value: sig(f0), unit: 'Hz' },
        under ? { label: 'Frekuensi teredam', value: sig(f0 * Math.sqrt(1 - zeta ** 2)), unit: 'Hz' } : { label: 'Frekuensi teredam', value: 'tidak berayun' },
        { label: 'Panas sejauh ini', ...si(energy * now.heat, 'J', energy) },
      ],
      note: `Kapasitor mulai dengan ${START} V. Hambatan dianggap tetap walaupun resistornya memanas, dan kumparannya sendiri tanpa hambatan.`,
      done: time >= PLAY,
    };
  };

  const race = (L: number, C: number, w: number): Readout => {
    const x = (w * time) / SLOW;
    const critical = criticalResistance(L, C);
    const mid = 2;
    view.box([0, -76, 0], [226, 4, 50], '#475569', { bias: -300 });
    const { X, Y } = swingAxes(kit, GRAPH, 1000 * SPAN, START, 'waktu (ms)', 'tegangan (V)');
    RACE.forEach(({ zeta, name, color }, k) => {
      const px = -72 + 72 * k;
      const now = release(zeta, x);
      const level = 58 * now.v;
      view.box([px, mid, -8], [46, 1.6, 30], '#e2e8f0', { bias: -60, opacity: 0.7 });
      view.line([[px, mid - 62, 0], [px, mid + 62, 0]], '#94a3b8', 2.4, { bias: -30 });
      if (Math.abs(level) > 0.6) view.box([px, mid + level / 2, 0], [15, Math.abs(level), 15], color, { bias: level > 0 ? 10 : -40, opacity: 0.55 });
      view.ball([px, mid + level, 0], 8, color, { bias: 60 });
      view.box([px, -70, 0], [34, 9, 14], mix('#a8a29e', '#ef4444', now.heat), { bias: -100 });
      view.label([px, -76, 25], 'k-text', `${sig(zeta * critical)} Ω`, { dy: 14, fill: color });
      view.label([px, mid + 62, 0], 'k-text', name, { dy: -12, fill: color });
      kit.path(curve(zeta, w, X, Y), color, 1.8);
      kit.circle(X((1000 * time) / SLOW), Y(START * now.v), 3.4, color, '#0f172a');
    });
    view.label([-72 - 28, mid, 0], 'k-muted', '0 V', { dx: -4, dy: 3 });
    view.paint(kit.layer);

    const settled = RACE.map(({ settle }) => x >= settle);
    const status = settled[2] ? 'Ketiganya sudah kosong, yang hambatannya besar terakhir'
      : settled[0] ? 'Yang berayun sudah tenang, yang hambatannya besar belum'
        : settled[1] ? 'Hambatan kritis sudah kosong lebih dulu' : time === 0 ? 'Ketiganya mulai dari tegangan yang sama' : 'Belum ada yang tenang';
    kit.text(12, 18, 'Mana yang paling cepat kosong?', 'k-strong');
    kit.text(388, 18, `${formatNumber((1000 * time) / SLOW, 1)} ms`, 'k-strong', 'end');
    kit.text(12, 34, `hambatan kritis ${sig(critical)} Ω`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', settled[1] ? COLORS.good : undefined);
    kit.text(200, 288, `Kosong: tegangan tidak lagi lewat 2% dari awal. Diperlambat ${SLOW} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `R<sub>k</sub> = 2 √(L / C) = <b>${sig(critical)} Ω</b>`,
      items: RACE.map(({ zeta, settle }) => ({ label: `Kosong dengan ${sig(zeta * critical)} Ω`, value: sig((1000 * settle) / w), unit: 'ms' })),
      note: 'Ketiga rangkaian memakai L dan C yang sama dan mulai dengan 10 V. Penggeser hambatan tidak dipakai di sini.',
      done: time >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const [L, C] = [v.inductance / 1000, v.capacitance / 1e6];
    return { ring, race }[v.topic](L, C, angular(L, C));
  };

  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= PLAY) time = 0;
      time = Math.min(PLAY, time + dt);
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
