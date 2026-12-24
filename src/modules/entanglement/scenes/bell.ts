// Lanjut level: a CHSH Bell test. Each side picks one of two settings per pair; four correlations add up to S.
import { addPair, chosen, CLASSICAL_LIMIT, COMBINATIONS, emptyTally, expectedS, instruction, measure, measuredS, QUANTUM_LIMIT, settings, type Source, type Tally } from '../../../core/physics/entanglement';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, flyingPair, sourceBox, stage, station, timeline } from './view';

interface Values {
  source: Source;
  step: number; // degrees between neighbouring settings
  visibility: number; // %
  pairs: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const DRAWN = 40;
const minus = (x: number, digits: number) => formatNumber(x, digits).replace('-', '−');

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 120, scale: 1, yaw: 0.5, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Dua pengukur yang memilih sudut secara acak, empat korelasi, dan grafik nilai S', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.1, 0.6] });
  let v: Values = { source: 'quantum', step: 22.5, visibility: 95, pairs: 2000 };
  let line = timeline(2000, DRAWN, 12);
  let steps: { count: number; tally: Tally }[] = []; // the tally after each drawn pair
  let played: number | null = null;

  const prepare = () => {
    line = timeline(v.pairs, DRAWN, 12);
    const tally = emptyTally();
    steps = [];
    let next = 0;
    for (let i = 0; i < v.pairs; i += 1) {
      addPair(tally, v.source, i, v.step, v.visibility / 100);
      if (i === v.pairs - 1 || (next < DRAWN && i === line.indexOf(next))) {
        steps.push({ count: i + 1, tally: { count: [...tally.count], sum: [...tally.sum], passB: [...tally.passB] } });
        next += 1;
      }
    }
  };
  prepare();

  const draw = (): Readout => {
    const time = played ?? line.end;
    const hidden = v.source === 'hidden';
    const visibility = v.visibility / 100;
    const set = settings(v.step);
    const done = line.counted(time);
    const past = steps.filter((s) => s.count <= done);
    const tally = past.length ? past[past.length - 1].tally : emptyTally();
    const now = measuredS(tally);
    const expected = expectedS(v.source, v.step, visibility);
    const angles = (j: number) => { const c = COMBINATIONS[chosen(line.indexOf(j))]; return [set.a[c.a], set.b[c.b]] as const; };
    const results = (j: number) => measure(v.source, line.indexOf(j), ...angles(j), visibility);
    const [angleA, angleB] = played === null ? [set.a[0], set.b[0]] : angles(line.next(time));
    const lit = played === null ? -1 : line.lit(time);
    const lamps = lit < 0 ? [0, 0] as const : results(lit);

    kit.clear();
    sourceBox(view);
    station(view, -1, `A, ${formatNumber(angleA, 1)}°`, angleA, lamps[0]);
    station(view, 1, `B, ${formatNumber(angleB, 1)}°`, angleB, lamps[1]);
    if (played === null) flyingPair(view, 0.42, { results: [1, 1], written: hidden ? instruction(0) : undefined });
    else for (const [j, part] of line.flying(time)) flyingPair(view, part, { results: results(j), written: hidden ? instruction(line.indexOf(j)) : undefined });
    view.paint(kit.layer);

    // the four correlations, with their sign in S
    COMBINATIONS.forEach((c, k) => {
      const x = 36 + k * 60;
      const e = tally.count[k] ? tally.sum[k] / tally.count[k] : 0;
      kit.text(x, 216, `${formatNumber(set.a[c.a], 1)}° | ${formatNumber(set.b[c.b], 1)}°`, 'k-muted', 'middle');
      kit.text(x, 232, tally.count[k] ? `${c.sign > 0 ? '+' : '−'} (${minus(e, 2)})` : '–', 'k-strong', 'middle', c.sign * e >= 0 ? COLORS.pass : COLORS.reject);
      kit.rect(x - 24, 238, 48, 5, '#1e293b', 'none', 0);
      kit.rect(x - 24, 238, 48 * Math.abs(e), 5, c.sign * e >= 0 ? COLORS.pass : COLORS.reject, 'none', 0);
    });

    const { X, Y } = axes(kit, GRAPH, v.pairs, 4, 'banyak pasangan', 'nilai S');
    const at = (s: number) => Y(Math.max(0, Math.min(4, s)));
    kit.line(GRAPH.x, Y(CLASSICAL_LIMIT), GRAPH.x + GRAPH.width, Y(CLASSICAL_LIMIT), COLORS.hidden, 1.6);
    kit.line(GRAPH.x, Y(QUANTUM_LIMIT), GRAPH.x + GRAPH.width, Y(QUANTUM_LIMIT), COLORS.photon, 1.4, '4 3');
    const track = past.map((s) => ({ count: s.count, m: measuredS(s.tally) })).filter((s) => s.m);
    for (const { count, m } of track) if (m) kit.line(X(count), at(m.s + m.error), X(count), at(m.s - m.error), '#94a3b8', 1);
    if (track.length > 1) kit.path(`M ${track.map(({ count, m }) => `${X(count).toFixed(1)} ${at(m!.s).toFixed(1)}`).join(' L ')}`, '#ffffff', 1.6);
    if (now) kit.circle(X(done), at(now.s), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'kuning: batas petunjuk 2', 'k-muted', 'middle', COLORS.hidden);
    kit.text(326, 253, 'ungu: batas kuantum 2,83', 'k-muted', 'middle', COLORS.photon);

    // share of passes at B, split by what A chose
    const passes = [0, 2].map((k) => { const n = tally.count[k] + tally.count[k + 1]; return n ? formatNumber((100 * (tally.passB[k] + tally.passB[k + 1])) / n, 1) : '–'; });
    const sigma = now && now.error > 1e-6 ? (now.s - CLASSICAL_LIMIT) / now.error : 0;
    const broken = now !== null && sigma >= 3;
    kit.text(12, 18, hidden ? 'Petunjuk tersembunyi' : `Foton terjerat, visibilitas ${formatNumber(v.visibility, 0)}%`, 'k-strong');
    kit.text(388, 18, now ? `S = ${minus(now.s, 2)} ± ${formatNumber(now.error, 2)}` : 'S belum bisa dihitung', 'k-strong', 'end', broken ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `${formatNumber(done, 0)} pasangan`, 'k-text');
    const status = !now ? 'Keempat susunan sudut harus terisi dulu'
      : broken ? 'Batas 2 terlampaui: petunjuk lokal tidak cukup'
      : now.s > CLASSICAL_LIMIT && sigma >= 1 ? 'Di atas 2, tetapi belum meyakinkan: tambah pasangan'
      : now.s + now.error >= CLASSICAL_LIMIT ? 'Di sekitar 2: belum ada pelanggaran yang jelas' : 'Tidak melewati 2: petunjuk lokal masih mungkin';
    kit.text(200, 272, status, 'k-strong', 'middle', broken ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Di bawah gambar: korelasi E tiap susunan sudut A | B.', 'k-muted', 'middle');
    return {
      formulaHtml: `S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′), menurut teori <b>${minus(expected, 2)}</b>`,
      items: [
        { label: 'Jarak dari batas 2', value: now ? minus(sigma, 1) : '–', unit: 'kali ketidakpastian' },
        { label: `B lolos bila A memilih ${formatNumber(set.a[0], 1)}°`, value: passes[0], unit: '%' },
        { label: `B lolos bila A memilih ${formatNumber(set.a[1], 1)}°`, value: passes[1], unit: '%' },
      ],
      note: 'A dan B memilih sudutnya secara acak dan terpisah untuk setiap pasangan. Semua foton dianggap tercatat. Pelanggaran dianggap jelas bila S lebih dari 3 kali ketidakpastian di atas 2. Hanya sebagian pasangan digambar, dan hasil acaknya sama setiap kali diulang.',
      done: played !== null && played >= line.end,
    };
  };

  return {
    update(values) {
      v = values;
      prepare();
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
