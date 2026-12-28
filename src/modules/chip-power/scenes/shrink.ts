// Lanjut level: a chip that shrinks generation by generation, and electrons that leak over the barrier of a closed switch.
import { billionLeak, darkShare, generation, leakCurrent, type Plan, START, swing, THRESHOLD_CURRENT } from '../../../core/physics/chip-power';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, GRAPH, hash, heat, part, runner, span, stage } from './view';

interface Values { topic: 'shrink' | 'leak'; plan: Plan; steps: number; limit: number; threshold: number; kelvin: number }

const PACE = 1.4; // s on screen per generation
const GRID = [4, 5, 6, 7, 8, 9, 10]; // cells drawn per side, only a picture

/** Current in the unit that keeps the number readable. */
function amps(value: number): string {
  for (const [size, unit] of [[1e-6, 'µA'], [1e-9, 'nA'], [1e-12, 'pA']] as const) if (value >= size * (unit === 'nA' ? 0.0995 : 0.9995)) return `${formatNumber(value / size, value / size < 10 ? 2 : 1)} ${unit}`;
  return `${formatNumber(value / 1e-12, 3)} pA`;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 196, scale: 1, yaw: 0.32, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Cip yang transistornya makin kecil, atau elektron yang bocor melewati penghalang, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.2, 0.75] });

  const logAxis = (low: number, high: number, name: string, marks: [number, string][]) => {
    const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - (Math.log10(value) - low) / (high - low));
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, name, 'k-muted');
    for (const [value, text] of marks) kit.text(GRAPH.x - 5, Y(value) + 3.5, text, 'k-muted', 'end');
    return Y;
  };

  const shrink = (v: Values, t: number): Readout => {
    const n = t < 0 ? v.steps : Math.min(v.steps, Math.floor(t / PACE));
    const clock = Math.max(0, t);
    const now = generation(v.plan, n, v.kelvin);
    const dark = darkShare(now.total, v.limit);
    const over = dark > 0;
    view.box([0, -4, 0], [196, 8, 150], COLORS.board, { bias: -900 });
    view.box([0, 5, 0], [156, 10, 124], '#334155', { bias: -500 });
    const side = GRID[n];
    const [w, d] = [148 / side, 116 / side];
    const lit = Math.round((1 - dark) * side * side);
    // cells are switched off in a scattered order
    const order = Array.from({ length: side * side }, (_, i) => i).sort((a, b) => hash(a + 11) - hash(b + 11));
    order.forEach((cell, rank) => {
      const x = (cell % side) * w - 74 + w / 2;
      const z = Math.floor(cell / side) * d - 58 + d / 2;
      const on = rank < lit;
      const beat = part(clock * now.ghz * 0.25 + hash(cell)) < 0.5;
      view.box([x, 12, z], [w * 0.78, 4, d * 0.78], on ? (beat ? '#facc15' : '#a16207') : COLORS.dark, { bias: 0 });
    });
    heat(view, [0, 16, 0], 110, 100, Math.min(90, Math.round(Math.min(now.total, v.limit) / 2.5)), clock, 5);
    view.paint(kit.layer);

    const Y = logAxis(-2, 4, 'panas (W/cm²)', [[1, '1'], [100, '100'], [10000, '10.000']]);
    const X = (step: number) => GRAPH.x + (step / 6) * GRAPH.width;
    const points = span(0, 6, 60);
    kit.path(curve(points.map((s) => [X(s), Y(generation(v.plan, s, v.kelvin).total)])), COLORS.heat, 2.2);
    kit.path(curve(points.map((s) => [X(s), Y(generation(v.plan, s, v.kelvin).leak)])), COLORS.charge, 1.8);
    kit.line(X(0), Y(v.limit), X(6), Y(v.limit), COLORS.bad, 1.3, '4 3');
    kit.circle(X(n), Y(now.total), 4, over ? COLORS.bad : COLORS.good, '#0f172a');
    for (const s of [0, 3, 6]) kit.text(X(s), GRAPH.y + GRAPH.height + 14, String(s), 'k-muted', 'middle');
    kit.text(332, 224, 'pengecilan ke-', 'k-muted', 'middle');
    kit.text(332, 240, 'jingga: total', 'k-muted', 'middle', COLORS.warn);
    kit.text(332, 254, 'biru: bocor', 'k-muted', 'middle', COLORS.charge);

    const percent = Math.round(dark * 100);
    const leaky = now.leak > 0.25 * now.active;
    kit.text(12, 18, `Ukuran ${formatNumber(now.length, 0)} nm, ${formatNumber(now.volts, 2)} V`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.total, 1)} W/cm²`, 'k-strong', 'end', over ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `${formatNumber(now.ghz, 1)} GHz, ${formatNumber(now.count / 1e6, 0)} juta transistor/cm²`, 'k-text');
    kit.text(200, 272, over ? (percent > 0 ? `Melewati batas: ${percent}% cip harus dipadamkan` : 'Sedikit melewati batas pendingin') : leaky ? `Arus bocor sudah ${formatNumber((100 * now.leak) / now.total, 0)}% dari seluruh panas` : n === 0 ? 'Titik awal: panas masih di bawah batas pendingin' : v.plan === 'dennard' ? 'Lebih banyak dan lebih cepat, panasnya hampir tetap' : 'Panas naik, tetapi masih di bawah batas pendingin', 'k-strong', 'middle', over ? COLORS.bad : leaky || v.plan !== 'dennard' ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kotak gelap: bagian cip yang dipadamkan. Banyak kotak hanya gambaran.', 'k-muted', 'middle');
    return {
      done: t >= 0 && t >= v.steps * PACE + 3,
      formulaHtml: `kerja + bocor = ${formatNumber(now.active, 1)} + ${formatNumber(now.leak, 1)} = <b>${formatNumber(now.total, 1)} W/cm²</b>, batas ${v.limit} W/cm²`,
      items: [
        { label: 'Panas kerja (αCV²f)', value: formatNumber(now.active, 1), unit: 'W/cm²' },
        { label: 'Panas bocor', value: formatNumber(now.leak, 2), unit: 'W/cm²' },
        { label: 'Tegangan ambang V_T', value: formatNumber(now.threshold, 3), unit: 'V' },
        { label: 'Bagian cip yang padam', value: percent, unit: '%' },
      ],
      note: `Contoh, bukan data produk: mulai dari ${START.length} nm, 1,3 V, 2 GHz, 40 W/cm². Ukuran dibagi √2 tiap pengecilan.`,
    };
  };

  const leak = (v: Values, t: number): Readout => {
    const clock = Math.max(0, t);
    const S = swing(v.kelvin);
    const current = leakCurrent(v.threshold, v.kelvin);
    const decades = v.threshold / S;
    const watt = billionLeak(v.threshold, v.kelvin);
    const tall = 150 * v.threshold;
    const shape = (x: number) => tall / (1 + Math.exp(-(x + 26) / 4)) - tall / (1 + Math.exp(-(x - 26) / 4));
    view.box([0, -4, 0], [206, 8, 84], COLORS.ground, { bias: -900 });
    const xs = span(-100, 100, 50);
    for (let i = 0; i < 50; i += 1) {
      const [a, b] = [xs[i], xs[i + 1]];
      view.face([[a, shape(a), -38], [b, shape(b), -38], [b, shape(b), 38], [a, shape(a), 38]], `rgb(${Math.round(71 + shape(a))},${Math.round(85 + shape(a) * 0.6)},130)`, { bias: -200 });
    }
    view.face([[-100, 0, 38], ...xs.map((x): Vec3 => [x, shape(x), 38]), [100, 0, 38]], '#3b4a66', { bias: -150 });
    // electrons jiggle on the left; warmer ones jump higher
    const jump = 34 * (v.kelvin / 300);
    for (let i = 0; i < 34; i += 1) {
      const z = (hash(i + 60) - 0.5) * 66;
      const hop = -Math.log(1 - 0.93 * hash(i + 9)) * jump * 0.42 * Math.abs(Math.sin(clock * (1.6 + hash(i)) + i));
      view.ball([-94 + 58 * hash(i + 30), 4 + Math.min(hop, tall * 0.9 + 6), z], 3, COLORS.charge, { bias: 60 });
    }
    // the few that get over; their number is compressed so that it can be drawn
    const shown = clamp(Math.round(14 * 10 ** (-decades * 0.38)), 1, 14);
    for (let i = 0; i < shown; i += 1) {
      const p = part(hash(i + 140) + clock * 0.22);
      const x = -46 + 140 * p;
      view.ball([x, 5 + Math.max(shape(x), tall * clamp(1 - Math.abs(x) / 40)) + 5, (hash(i + 170) - 0.5) * 60], 3.4, COLORS.hot, { bias: 120 });
    }
    view.label([-70, 0, 38], 'k-text', 'sumber', { dy: 18 });
    view.label([72, 0, 38], 'k-text', 'tujuan', { dy: 18 });
    view.label([0, tall, -38], 'k-text', `penghalang ${formatNumber(v.threshold, 2)} V`, { dy: -18 });
    view.paint(kit.layer);

    const Y = logAxis(-14, -4, 'arus (A)', [[1e-6, '10⁻⁶'], [1e-9, '10⁻⁹'], [1e-12, '10⁻¹²']]);
    const X = (volts: number) => GRAPH.x + (volts / 0.6) * GRAPH.width;
    const start = (factor?: number) => THRESHOLD_CURRENT * 10 ** (-v.threshold / swing(v.kelvin, factor));
    kit.line(X(0), Y(start(1)), X(v.threshold), Y(THRESHOLD_CURRENT), 'var(--c-stage-muted)', 1.4, '4 3');
    kit.line(X(0), Y(start()), X(v.threshold), Y(THRESHOLD_CURRENT), COLORS.charge, 2.4);
    kit.circle(X(0), Y(current), 4, COLORS.hot, '#0f172a');
    kit.circle(X(v.threshold), Y(THRESHOLD_CURRENT), 3, '#ffffff', '#0f172a');
    for (const volts of [0.3, 0.6]) kit.text(X(volts), GRAPH.y + GRAPH.height + 14, formatNumber(volts, 1), 'k-muted', 'middle');
    kit.text(332, 224, 'tegangan gerbang (V)', 'k-muted', 'middle');
    kit.text(332, 240, 'merah: gerbang 0 V', 'k-muted', 'middle', COLORS.bad);
    kit.text(332, 254, 'putus-putus: ideal', 'k-muted', 'middle');
    const big = watt >= 10;
    const mid = watt >= 1;
    const watts = formatNumber(watt, watt < 0.1 ? 4 : watt < 10 ? 2 : 1);
    kit.text(12, 18, `V_T ${formatNumber(v.threshold, 2)} V, suhu ${v.kelvin} K`, 'k-strong');
    kit.text(388, 18, `bocor ${amps(current)}`, 'k-strong', 'end', big ? COLORS.bad : mid ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `turun 10 kali tiap ${formatNumber(S * 1000, 1)} mV`, 'k-text');
    kit.text(200, 272, `Satu miliar sakelar mati membuang ${watts} W`, 'k-strong', 'middle', big ? COLORS.bad : mid ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Merah: elektron yang bocor. Banyaknya dilebihkan agar terlihat.', 'k-muted', 'middle');
    return {
      formulaHtml: `I<sub>bocor</sub> = I<sub>0</sub> × 10<sup>−V_T/S</sup> = 2 µA × 10<sup>−${formatNumber(decades, 2)}</sup> = <b>${amps(current)}</b>`,
      items: [
        { label: 'Kemiringan S transistor contoh', value: formatNumber(S * 1000, 1), unit: 'mV per 10 kali' },
        { label: 'S paling kecil pada suhu ini', value: formatNumber(swing(v.kelvin, 1) * 1000, 1), unit: 'mV per 10 kali' },
        { label: 'Daya bocor 1 miliar sakelar, 1 V', value: watts, unit: 'W' },
      ],
      note: 'I₀ = 2 µA dan S 1,5 kali nilai ideal adalah contoh. Pada transistor nyata V_T juga turun saat suhu naik, jadi kebocorannya naik lebih cepat lagi.',
    };
  };

  const run = runner<Values>({ topic: 'shrink', plan: 'dennard', steps: 4, limit: 100, threshold: 0.3, kelvin: 300 }, () => -1, (v, t) => {
    kit.clear();
    return v.topic === 'shrink' ? shrink(v, t) : leak(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
