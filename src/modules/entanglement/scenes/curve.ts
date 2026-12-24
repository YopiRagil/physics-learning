// Menengah level: share of equal results against the angle between the polarisers, for quantum pairs and for photons that
// carry simple written instructions.
import { between, correlation, correlationError, instruction, matchChance, measure, type Source } from '../../../core/physics/entanglement';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, flyingPair, sourceBox, stage, station, timeline } from './view';

interface Values {
  source: Source;
  angleA: number; // degrees
  angleB: number;
  pairs: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const minus = (x: number, digits: number) => formatNumber(x, digits).replace('-', '−');

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 134, scale: 1, yaw: 0.5, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Dua pengukur dengan sudut berbeda, dan grafik bagian hasil yang sama terhadap beda sudut', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.1, 0.8] });
  let v: Values = { source: 'quantum', angleA: 0, angleB: 22.5, pairs: 400 };
  let line = timeline(400, 34, 11);
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? line.end;
    const hidden = v.source === 'hidden';
    const results = (i: number) => measure(v.source, i, v.angleA, v.angleB);
    const gap = between(v.angleA, v.angleB);
    const done = line.counted(time);
    let [same, passA, passB] = [0, 0, 0];
    for (let i = 0; i < done; i += 1) {
      const [a, b] = results(i);
      if (a === b) same += 1;
      if (a > 0) passA += 1;
      if (b > 0) passB += 1;
    }
    const share = done ? same / done : 0;
    const chance = matchChance(v.source, v.angleA, v.angleB);
    const [quantum, simple] = [matchChance('quantum', v.angleA, v.angleB), matchChance('hidden', v.angleA, v.angleB)];
    const lit = played === null ? -1 : line.lit(time);
    const lamps = lit < 0 ? [0, 0] as const : results(line.indexOf(lit));

    kit.clear();
    sourceBox(view);
    station(view, -1, `A, ${formatNumber(v.angleA, 1)}°`, v.angleA, lamps[0]);
    station(view, 1, `B, ${formatNumber(v.angleB, 1)}°`, v.angleB, lamps[1]);
    if (played === null) flyingPair(view, 0.42, { results: [1, 1], written: hidden ? instruction(0) : undefined });
    else for (const [j, part] of line.flying(time)) flyingPair(view, part, { results: results(line.indexOf(j)), written: hidden ? instruction(line.indexOf(j)) : undefined });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 90, 100, 'beda sudut (°)', 'hasil sama (%)');
    kit.line(X(0), Y(100), X(90), Y(0), COLORS.hidden, hidden ? 2.2 : 1.2, hidden ? undefined : '4 3');
    kit.path(`M ${Array.from({ length: 46 }, (_, k) => k * 2).map((d) => `${X(d).toFixed(1)} ${Y(100 * matchChance('quantum', 0, d)).toFixed(1)}`).join(' L ')}`, COLORS.photon, hidden ? 1.2 : 2.2);
    if (done) {
      const error = 100 * correlationError(2 * share - 1, done) / 2;
      kit.line(X(gap), Y(Math.min(100, 100 * share + error)), X(gap), Y(Math.max(0, 100 * share - error)), '#ffffff', 1.6);
      kit.circle(X(gap), Y(100 * share), 4, '#ffffff', '#0f172a');
    }
    kit.text(326, 240, 'ungu: kuantum', 'k-muted', 'middle', COLORS.photon);
    kit.text(326, 253, 'kuning: petunjuk', 'k-muted', 'middle', COLORS.hidden);

    kit.text(12, 18, hidden ? 'Foton membawa petunjuk' : 'Pasangan foton terjerat', 'k-strong');
    kit.text(388, 18, done ? `sama ${formatNumber(100 * share, 1)}%` : 'belum ada hasil', 'k-strong', 'end', hidden ? COLORS.hidden : COLORS.photon);
    kit.text(12, 34, `${same} dari ${done} pasang, beda ${formatNumber(gap, 1)}°`, 'k-text');
    const equal = Math.abs(quantum - simple) < 1e-9;
    const status = gap === 0 ? 'Sudut sama: kedua cara memberi hasil yang selalu sama'
      : equal ? 'Pada sudut ini kedua cara meramalkan hal yang sama'
      : hidden ? `Petunjuk memberi ${formatNumber(100 * simple, 1)}%, bukan ${formatNumber(100 * quantum, 1)}%`
      : quantum > simple ? 'Lebih sering sama daripada menurut petunjuk' : 'Lebih jarang sama daripada menurut petunjuk';
    kit.text(200, 272, status, 'k-strong', 'middle', equal ? COLORS.good : hidden ? COLORS.warn : COLORS.good);
    kit.text(200, 288, hidden ? 'Cakram: petunjuk. Hijau: lolos, jingga: ditolak.' : 'Hanya sebagian pasangan yang digambar.', 'k-muted', 'middle');
    const e = correlation(v.source, v.angleA, v.angleB);
    return {
      formulaHtml: hidden
        ? `peluang sama = 1 − Δ/90° = 1 − ${formatNumber(gap, 1)}/90 = <b>${formatNumber(100 * chance, 1)}%</b>`
        : `peluang sama = cos²Δ = cos²(${formatNumber(gap, 1)}°) = <b>${formatNumber(100 * chance, 1)}%</b>, E = cos 2Δ = <b>${minus(e, 3)}</b>`,
      items: [
        { label: 'Korelasi E dari hitungan pasangan', value: done ? minus(2 * share - 1, 3) : '–' },
        { label: 'A lolos', value: done ? formatNumber((100 * passA) / done, 1) : '–', unit: '%' },
        { label: 'B lolos', value: done ? formatNumber((100 * passB) / done, 1) : '–', unit: '%' },
      ],
      note: 'Petunjuk di sini hanya satu contoh sederhana: foton lolos bila arah yang tertulis kurang dari 45° dari arah pengukur. Sumber dan pengukur dianggap sempurna. Hasil acaknya sama setiap kali diulang.',
      done: played !== null && played >= line.end,
    };
  };

  return {
    update(values) {
      v = values;
      line = timeline(v.pairs, Math.min(34, v.pairs), 11);
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= line.end) played = 0;
      played = Math.min(line.end, played + dt);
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
