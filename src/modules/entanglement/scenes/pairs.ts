// Dasar level: pairs of photons (or boxes with one glove each) reach two stations; each list looks random, but the lists agree.
import { between, draws, matchChance, measure } from '../../../core/physics/entanglement';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, flyingPair, sourceBox, stage, station, timeline, tint } from './view';

interface Values {
  source: string; // photon, glove
  angleA: number; // degrees
  angleB: number;
}

const PAIRS = 40;
const LINE = timeline(PAIRS, PAIRS, 14);
const BARS = { x: 284, y: 66, width: 100, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 132, cy: 124, scale: 1, yaw: 0.5, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Sumber mengirim pasangan ke pengukur A dan B, dengan catatan hasil keduanya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.1, 0.7] });
  let v: Values = { source: 'photon', angleA: 0, angleB: 0 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? LINE.end;
    const glove = v.source === 'glove';
    const results = (i: number): [1 | -1, 1 | -1] => {
      if (!glove) return measure('quantum', i, v.angleA, v.angleB);
      const left = draws(i, 1) < 0.5 ? 1 : -1;
      return [left, -left as 1 | -1];
    };
    const gap = between(v.angleA, v.angleB);
    const chance = matchChance('quantum', v.angleA, v.angleB);
    const done = LINE.counted(time);
    const lit = played === null ? -1 : LINE.lit(time);
    const lamps = lit < 0 ? [0, 0] as const : results(lit);

    kit.clear();
    sourceBox(view);
    station(view, -1, glove ? 'A' : `A, ${formatNumber(v.angleA, 0)}°`, glove ? null : v.angleA, lamps[0]);
    station(view, 1, glove ? 'B' : `B, ${formatNumber(v.angleB, 0)}°`, glove ? null : v.angleB, lamps[1]);
    if (played === null) flyingPair(view, 0.42, { results: [1, 1], box: glove });
    else for (const [j, part] of LINE.flying(time)) flyingPair(view, part, { results: results(j), box: glove });
    view.paint(kit.layer);

    // the two lists, one column per pair
    let [passA, passB, same] = [0, 0, 0];
    kit.text(12, 218, 'A', 'k-strong');
    kit.text(12, 234, 'B', 'k-strong');
    for (let i = 0; i < PAIRS; i += 1) {
      const x = 26 + i * 5.7;
      if (i >= done) {
        for (const y of [210, 226]) kit.rect(x, y, 4.4, 9, '#1e293b', 'none', 0);
        continue;
      }
      const [a, b] = results(i);
      if (a > 0) passA += 1;
      if (b > 0) passB += 1;
      if (a === b) same += 1;
      kit.rect(x, 210, 4.4, 9, tint(a), 'none', 0);
      kit.rect(x, 226, 4.4, 9, tint(b), 'none', 0);
    }
    const fits = glove ? done - same : same;
    kit.text(12, 252, glove ? 'hijau: kanan, jingga: kiri' : 'hijau: lolos, jingga: ditolak', 'k-muted');

    kit.path(`M ${BARS.x} ${BARS.y} V ${BARS.y + BARS.height} H ${BARS.x + BARS.width}`, 'var(--c-stage-muted)', 1);
    kit.text(BARS.x - 20, BARS.y - 12, glove ? 'sarung kanan (%)' : 'bagian (%)', 'k-muted');
    for (const mark of [50, 100]) kit.text(BARS.x - 5, BARS.y + BARS.height * (1 - mark / 100) + 3.5, String(mark), 'k-muted', 'end');
    kit.line(BARS.x, BARS.y + BARS.height / 2, BARS.x + BARS.width, BARS.y + BARS.height / 2, COLORS.muted, 1, '3 3');
    const word = glove ? '' : 'lolos';
    [['A', word, passA, COLORS.dial], ['B', word, passB, COLORS.dial], [glove ? 'sepasang' : 'hasil', glove ? '' : 'sama', fits, COLORS.photon]].forEach(([top, bottom, count, color], k) => {
      const part = done ? Number(count) / done : 0;
      const x = BARS.x + 6 + k * 33;
      kit.rect(x, BARS.y + BARS.height * (1 - part), 24, BARS.height * part, String(color), 'none', 0);
      kit.text(x + 12, BARS.y + BARS.height + 14, String(top), 'k-muted', 'middle');
      if (bottom) kit.text(x + 12, BARS.y + BARS.height + 26, String(bottom), 'k-muted', 'middle');
    });
    kit.text(326, 240, 'satu kolom = satu pasang', 'k-muted', 'middle');

    kit.text(12, 18, glove ? 'Sepasang sarung tangan' : 'Pasangan foton terjerat', 'k-strong');
    kit.text(388, 18, glove ? `sepasang ${fits} dari ${done}` : `sama ${same} dari ${done}`, 'k-strong', 'end', fits === done ? COLORS.good : COLORS.warn);
    kit.text(12, 34, glove ? 'isi kotak sudah pasti sejak awal' : `beda sudut ${formatNumber(gap, 0)}°`, 'k-text');
    const status = glove ? 'Selalu sepasang, karena isinya sudah ditentukan'
      : gap === 0 ? 'Sudut sama: hasil A dan B selalu sama'
      : gap === 90 ? 'Beda 90°: hasil A dan B selalu berlawanan'
      : gap === 45 ? 'Beda 45°: sama atau tidaknya seperti lemparan koin'
      : gap < 45 ? 'Beda sudut kecil: hasilnya lebih sering sama' : 'Beda sudut besar: hasilnya lebih sering berlawanan';
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, glove ? 'Penggeser sudut tidak berpengaruh pada sarung tangan.' : 'Tiap sisi sendiri: lolos kira-kira separuh, acak.', 'k-muted', 'middle');
    return {
      formulaHtml: glove ? 'A kanan → B kiri, A kiri → B kanan: <b>selalu sepasang</b>' : `peluang hasil sama = cos²(beda sudut) = cos²(${formatNumber(gap, 0)}°) = <b>${formatNumber(100 * chance, 1)}%</b>`,
      items: [
        { label: glove ? 'A mendapat sarung kanan' : 'A lolos', value: passA, unit: `dari ${done}` },
        { label: glove ? 'B mendapat sarung kanan' : 'B lolos', value: passB, unit: `dari ${done}` },
        { label: glove ? 'Sepasang' : 'Hasil A dan B sama', value: fits, unit: `dari ${done}` },
      ],
      note: glove
        ? 'Kotaknya tertutup sampai dibuka di A dan B. Ini contoh biasa tanpa fisika kuantum.'
        : 'Setiap pasangan dan setiap pengukur dianggap sempurna. Jaraknya tidak sesuai skala. Hasil acaknya sama setiap kali diulang supaya bisa dibandingkan.',
      done: played !== null && played >= LINE.end,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= LINE.end) played = 0;
      played = Math.min(LINE.end, played + dt);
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
