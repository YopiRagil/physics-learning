// Lanjut level: source-filter model. Harmonics of the folds pass the resonance curve of the tract; the vowel chart sits beside it.
import { harmonics, nearestVowels, toDecibel, tractGain, VOWEL_IDS, VOWELS, type VowelId } from '../../../core/physics/voice';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, GRAPH, stage } from './view';

interface Values {
  topic: 'vowel' | 'design';
  vowel: VowelId;
  first: number;
  second: number;
  pitch: number;
}

const PLAY = 8; // s
const TOP = 4000; // Hz
const FLOOR = 50; // dB shown below the strongest harmonic
const FREE_THIRD = 2500; // Hz, third resonance in the free experiment
const NEAR = 0.15; // distance on the logarithmic chart that counts as "close to"

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 170, scale: 1, yaw: 0.3, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Harmonik pita suara melewati kurva resonansi saluran suara, dengan peta vokal', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.3, 0.65] });
  let v: Values = { topic: 'vowel', vowel: 'a', first: 500, second: 1500, pitch: 120 };
  let played: number | null = null;

  const X = (hz: number) => -98 + (196 * hz) / TOP;
  const rise = (db: number) => Math.max(0, 62 * (1 + db / FLOOR));

  const draw = (): Readout => {
    kit.clear();
    const formants = v.topic === 'vowel' ? VOWELS[v.vowel] : ([Math.min(v.first, v.second), Math.max(v.first, v.second), Math.max(FREE_THIRD, Math.max(v.first, v.second) + 300)] as const);
    const [f1, f2] = formants;
    const list = harmonics(v.pitch, formants, TOP);
    const loudest = list.reduce((a, b) => (b.result > a.result ? b : a));
    const base = -8;

    view.box([0, base - 3, 0], [206, 4, 122], '#334155', { bias: -400 });
    // resonance curve: a wall in the middle, drawn from -20 dB to its peak
    const grid = Array.from({ length: 101 }, (_, k) => 40 * k);
    const gains = grid.map((hz) => toDecibel(tractGain(Math.max(hz, 1), formants)));
    const peak = Math.max(...gains);
    const wall = (k: number): number => base + rise(gains[k] - peak);
    for (let k = 0; k < 100; k += 1) view.face([[X(grid[k]), base, 0], [X(grid[k]), wall(k), 0], [X(grid[k + 1]), wall(k + 1), 0], [X(grid[k + 1]), base, 0]], COLORS.filter, { opacity: 0.3 });
    view.line(grid.map((hz, k): Vec3 => [X(hz), wall(k), 0]), COLORS.filter, 2, { bias: 1 });
    // bars: source at the back; copies walk through the wall and come out with a new height
    const width = Math.min(6, Math.max(2, 0.45 * (X(v.pitch) - X(0))));
    const pace = PLAY * 0.55;
    list.forEach((h, k) => {
      const x = X(h.f);
      const before = rise(toDecibel(h.source));
      const after = rise(toDecibel(h.result / loudest.result));
      view.box([x, base + before / 2, -46], [width, before, 4], COLORS.source);
      const start = (PLAY - pace) * (k / list.length) * 0.95;
      const u = played === null ? 1 : Math.min(1, Math.max(0, (played - start) / pace));
      if (u <= 0) return;
      const z = -46 + 92 * u;
      const height = z < 0 ? before : before + (after - before) * Math.min(1, z / 14);
      if (height > 0.4) view.box([x, base + height / 2, z], [width, height, 4], z < 0 ? COLORS.source : COLORS.result, { opacity: 1 });
    });
    view.label([-98, base, -46], 'k-text', 'pita suara', { dx: 0, dy: -72, anchor: 'start', fill: COLORS.source });
    view.label([98, base, 0], 'k-text', 'saluran', { dx: 4, dy: -52, anchor: 'end', fill: COLORS.filter });
    view.label([98, base, 56], 'k-text', 'bunyi', { dx: 0, dy: -30, anchor: 'end', fill: COLORS.result });
    for (const hz of [0, 2000, 4000]) view.label([X(hz), base, 60], 'k-muted', formatNumber(hz / 1000, 0), { dy: 15 });
    view.label([X(3000), base, 60], 'k-muted', 'kHz', { dy: 15 });
    view.paint(kit.layer);

    // vowel chart with the usual turned axes, logarithmic
    const CX = (hz: number) => GRAPH.x + GRAPH.width * (1 - Math.log(hz / 600) / Math.log(2700 / 600));
    const CY = (hz: number) => GRAPH.y + (GRAPH.height * Math.log(hz / 200)) / Math.log(1000 / 200);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'peta vokal: F₁ (Hz)', 'k-muted');
    for (const hz of [250, 500, 1000]) kit.text(GRAPH.x - 5, CY(hz) + 3.5, formatNumber(hz, 0), 'k-muted', 'end');
    for (const hz of [2000, 1000]) kit.text(CX(hz), GRAPH.y + GRAPH.height + 14, formatNumber(hz, 0), 'k-muted', 'middle');
    kit.text(326, GRAPH.y + GRAPH.height + 28, 'F₂ (Hz), dari kanan ke kiri', 'k-muted', 'middle');
    if (v.pitch >= 200 && v.pitch <= 1000) kit.line(GRAPH.x, CY(v.pitch), GRAPH.x + GRAPH.width, CY(v.pitch), COLORS.source, 1.4, '3 3');
    kit.text(326, 240, 'jingga: nada', 'k-text', 'middle', COLORS.source);
    for (const id of VOWEL_IDS) kit.text(CX(VOWELS[id][1]), CY(VOWELS[id][0]) + 4, id, 'k-strong', 'middle', v.topic === 'vowel' && id === v.vowel ? COLORS.result : undefined);
    kit.path(`M ${(CX(f2) - 9).toFixed(1)} ${CY(f1).toFixed(1)} a 9 9 0 1 0 18 0 a 9 9 0 1 0 -18 0`, COLORS.result, 1.8);

    const [near, next] = nearestVowels(f1, f2);
    const seen = harmonics(v.pitch, formants, 3000).length;
    const title = v.topic === 'vowel' ? `Vokal "${v.vowel}"` : near.distance < NEAR ? `Dekat vokal "${near.id}"` : `Di antara "${near.id}" dan "${next.id}"`;
    const lost = v.pitch > f1;
    const thin = !lost && v.pitch > f1 / 2;
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, `F₁ ${formatNumber(f1, 0)}, F₂ ${formatNumber(f2, 0)} Hz`, 'k-strong', 'end', COLORS.result);
    kit.text(12, 34, `nada ${formatNumber(v.pitch, 0)} Hz, ${seen} harmonik sampai 3.000 Hz`, 'k-text');
    kit.text(200, 272, lost ? 'Nada di atas F₁: puncak pertama tidak terdengar lagi' : thin ? 'Harmoniknya jarang: letak F₁ mulai sulit ditebak' : 'Harmoniknya cukup rapat: letak F₁ masih terbaca', 'k-strong', 'middle', lost ? COLORS.warn : thin ? COLORS.mark : COLORS.result);
    kit.text(200, 288, 'Tinggi batang dalam desibel. Tiap baris diukur dari yang terkuat.', 'k-muted', 'middle');
    return {
      formulaHtml: `bunyi(f) = sumber(f) × saluran(f),&nbsp; f = n × ${formatNumber(v.pitch, 0)} Hz`,
      items: [
        { label: 'Harmonik terkuat', value: `ke-${loudest.n} (${formatNumber(loudest.f, 0)})`, unit: 'Hz' },
        { label: 'Harmonik sampai 3.000 Hz', value: String(seen) },
        { label: 'Jarak antarharmonik', value: formatNumber(v.pitch, 0), unit: 'Hz' },
      ],
      note: 'F₁ sampai F₃ vokal adalah rata-rata penutur pria bahasa Inggris Amerika (1952), dipakai sebagai contoh. Lebar puncak, F₄, dan F₅ nilai contoh. Sumbernya sudah termasuk pancaran di bibir.',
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
