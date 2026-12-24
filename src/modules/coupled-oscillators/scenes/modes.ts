// Menengah level: any motion of two joined masses is the sum of two simple modes.
import { pair } from '../../../core/physics/coupled-oscillators';
import { spring } from '../../../core/picture3d';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  one: number; // cm
  two: number; // cm
  outer: number; // N/m
  middle: number; // N/m
}

const PLAY = 10;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.22, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Tiga rel berisi dua balok dan tiga pegas: ragam serempak, ragam berlawanan, dan jumlah keduanya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { one: 5, two: 0, outer: 20, middle: 4 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const both = pair(v.outer, v.middle, 1, v.one, v.two);
    const now = both.at(time);

    kit.clear();
    const M = 4; // px per cm
    const rows = [
      { y: 50, left: now.a, right: now.a, color: COLORS.together, name: 'serempak' },
      { y: -4, left: now.b, right: -now.b, color: COLORS.against, name: 'berlawanan' },
      { y: -58, left: now.x1, right: now.x2, color: '', name: 'jumlah keduanya' },
    ];
    for (const row of rows) {
      const last = row.color === '';
      view.box([0, row.y - 11, 0], [184, 4, 26], last ? '#334155' : COLORS.floor, { bias: -200 });
      for (const x of [-90, 90]) view.box([x, row.y, 0], [5, 20, 26], COLORS.frame, { bias: x < 0 ? -20 : 40 });
      const [a, b] = [-30 + row.left * M, 30 + row.right * M];
      for (const x of [-30, 30]) view.line([[x, row.y - 8.8, 13], [x, row.y - 8.8, -13]], '#f8fafc', 1, { opacity: 0.6, bias: -100 });
      spring(view, [-87.5, row.y, 0], [a - 8, row.y, 0], 4, 7, COLORS.spring, 0.8 + v.outer * 0.025);
      spring(view, [a + 8, row.y, 0], [b - 8, row.y, 0], 4, 6, COLORS.spring, 0.8 + v.middle * 0.025);
      spring(view, [b + 8, row.y, 0], [87.5, row.y, 0], 4, 7, COLORS.spring, 0.8 + v.outer * 0.025);
      view.box([a, row.y, 0], [16, 16, 16], last ? COLORS.first : row.color, { bias: 20 });
      view.box([b, row.y, 0], [16, 16, 16], last ? COLORS.second : row.color, { bias: 21 });
      view.label([-90, row.y + 12, 0], 'k-text', row.name, { dx: -4, dy: -10, anchor: 'start', fill: last ? '#f8fafc' : row.color });
    }
    view.paint(kit.layer);

    // position of each block against time
    const [x0, w, h] = [276, 108, 24];
    const X = (t: number) => x0 + (t / PLAY) * w;
    const track = (mid: number, color: string, name: string, key: 'x1' | 'x2', value: number) => {
      kit.text(256, mid - h - 8, name, 'k-muted');
      kit.line(x0, mid - h, x0, mid + h, 'var(--c-stage-muted)', 1);
      kit.line(x0, mid, x0 + w, mid, 'var(--c-stage-muted)', 1);
      kit.text(x0 - 5, mid - h + 5, '5', 'k-muted', 'end');
      kit.text(x0 - 5, mid + h + 2, '−5', 'k-muted', 'end');
      kit.path(`M ${Array.from({ length: 221 }, (_, i) => (i / 220) * PLAY).map((t) => `${X(t).toFixed(1)} ${(mid - (both.at(t)[key] / 5) * h).toFixed(1)}`).join(' L ')}`, color, 1.6);
      kit.circle(X(time), mid - (value / 5) * h, 4, color, '#f8fafc');
    };
    track(94, COLORS.first, 'balok kiri (cm)', 'x1', now.x1);
    track(174, COLORS.second, 'balok kanan (cm)', 'x2', now.x2);
    kit.text(X(5), 214, '5', 'k-muted', 'middle');
    kit.text(X(10), 214, '10', 'k-muted', 'middle');
    kit.text(330, 228, 'waktu (s)', 'k-muted', 'middle');

    const still = v.one === 0 && v.two === 0;
    const pure = still || both.p === 0 || both.q === 0;
    kit.text(12, 18, `Kiri ${formatNumber(now.x1, 1).replace('-', '−')} cm, kanan ${formatNumber(now.x2, 1).replace('-', '−')} cm`, 'k-strong');
    kit.text(388, 18, pure ? 'satu ragam' : `berulang tiap ${formatNumber(both.beat, 1)} s`, 'k-strong', 'end', pure ? COLORS.good : COLORS.wave);
    kit.text(200, 272, still ? 'Keduanya mulai dari titik setimbang, jadi tidak ada gerak' : both.q === 0 ? 'Simpangan awal sama: hanya ragam serempak yang muncul' : both.p === 0 ? 'Simpangan awal berlawanan: hanya ragam berlawanan' : 'Dua ragam beda frekuensi: ayunannya membesar dan mengecil', 'k-strong', 'middle', still ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Baris bawah selalu tepat jumlah dua baris di atasnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `ω<sub>1</sub> = √(k / m) = <b>${formatNumber(both.together, 2)} rad/s</b>, ω<sub>2</sub> = √[(k + 2k′) / m] = <b>${formatNumber(both.against, 2)} rad/s</b>`,
      items: [
        { label: 'Periode ragam serempak', value: formatNumber((2 * Math.PI) / both.together, 2), unit: 's' },
        { label: 'Periode ragam berlawanan', value: formatNumber((2 * Math.PI) / both.against, 2), unit: 's' },
        { label: 'Porsi serempak dan berlawanan', value: `${formatNumber(both.p, 1)} dan ${formatNumber(both.q, 1)}`.replaceAll('-', '−'), unit: 'cm' },
      ],
      note: 'Tiap balok 1 kg, tanpa gesekan, dilepas dari keadaan diam. Kedua pegas luar sama kuat. Diputar dengan laju sebenarnya.',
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
