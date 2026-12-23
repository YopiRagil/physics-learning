// Menengah level: twelve lunar months are about eleven days short of a solar year, so Hijri dates move through all seasons.
import { civil, FEASTS, hijriDay, HIJRI_YEAR, MONTHS, YEAR } from '../../../core/physics/calendar';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  feast: string;
  year: number; // Hijri
}

const PLAY = 14;
const SPAN = 33; // Hijri years shown

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0, pitch: 0.95 };
  const { kit, view, svg } = stage(host, 'Lingkaran dua belas bulan Masehi dengan tanggal Hijriah yang mundur tiap tahun, dan grafik letaknya dalam tahun', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { feast: 'ramadan', year: 1447 };
  let played: number | null = null;

  const draw = (): Readout => {
    const feast = FEASTS[v.feast];
    const n = played === null ? 0 : Math.min(SPAN, Math.floor((played / PLAY) * SPAN + 1e-9));
    const dates = Array.from({ length: SPAN + 1 }, (_, i) => civil(hijriDay(v.year + i, feast.month, feast.day)));
    const now = dates[n];

    kit.clear();
    const R = 72;
    const at = (share: number, r: number, y = 0): Vec3 => [r * Math.sin(2 * Math.PI * share), y, -r * Math.cos(2 * Math.PI * share)];
    MONTHS.forEach((name, i) => {
      const edge = Array.from({ length: 9 }, (_, k) => (i + k / 8) / 12);
      view.face([...edge.map((s) => at(s, R)), ...edge.reverse().map((s) => at(s, 36))], i % 2 ? '#1e3a5f' : '#27507f', { bias: -100 });
      view.label(at((i + 0.5) / 12, R + 14), 'k-text', name, { dy: 4 });
    });
    view.ball([0, 6, 0], 13, COLORS.earth, { bias: 0 });
    const lunar = 2 * Math.PI * ((played ?? 0) * 0.35);
    view.ball([25 * Math.cos(lunar), 6, -25 * Math.sin(lunar)], 4, COLORS.moon, { bias: 5 });
    dates.slice(Math.max(0, n - 12), n).forEach((date, i, list) => view.ball(at(date.share, 54, 4), 2.6, COLORS.gap, { opacity: 0.25 + (0.6 * i) / list.length, bias: 10 }));
    view.line([at(now.share, 36, 1), at(now.share, R, 1)], COLORS.mark, 2, { bias: 20 });
    view.ball(at(now.share, 54, 5), 6, COLORS.mark, { bias: 40 });
    view.paint(kit.layer);

    const X = (i: number) => 280 + (i / SPAN) * 104;
    const Y = (share: number) => 196 - share * 130;
    kit.text(250, 54, 'letak dalam tahun', 'k-muted');
    kit.path('M 280 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (const [share, name] of [[0.04, 'Jan'], [0.29, 'Apr'], [0.54, 'Jul'], [0.79, 'Okt']] as const) kit.text(275, Y(share) + 3.5, name, 'k-muted', 'end');
    dates.forEach((date, i) => kit.circle(X(i), Y(date.share), 2, COLORS.gap));
    kit.circle(X(n), Y(now.share), 4.8, '#ffffff', '#0f172a');
    kit.text(280, 212, String(v.year), 'k-muted', 'middle');
    kit.text(384, 212, `${v.year + SPAN} H`, 'k-muted', 'end');

    kit.text(12, 18, `${feast.name} ${v.year + n} H`, 'k-strong', 'start', COLORS.mark);
    kit.text(388, 18, `sekitar ${now.day} ${MONTHS[now.month - 1]} ${now.year}`, 'k-strong', 'end');
    kit.text(12, 34, n === 0 ? 'tahun pertama' : `${n} tahun Hijriah kemudian`, 'k-text');
    kit.text(200, 256, 'Tanggal resmi ditetapkan pemerintah dan bisa berbeda 1–2 hari', 'k-text', 'middle', COLORS.warn);
    kit.text(200, 272, 'Tiap tahun maju sekitar 11 hari di kalender Masehi', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Hijau: tahun ini. Merah muda: tahun-tahun sebelumnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `365,2422 − 12 × 29,5306 = 365,2422 − ${formatNumber(HIJRI_YEAR, 3)} = <b>${formatNumber(YEAR - HIJRI_YEAR, 2)} hari</b> tiap tahun`,
      items: [
        { label: 'Tahun Hijriah rata-rata', value: formatNumber(HIJRI_YEAR, 2), unit: 'hari' },
        { label: 'Kembali ke musim yang sama', value: formatNumber(YEAR / (YEAR - HIJRI_YEAR), 1), unit: 'tahun Masehi' },
        { label: 'Rata-rata sebulan', value: '29,53', unit: 'hari' },
      ],
      note: 'Memakai kalender Hijriah tabular: daur 30 tahun dengan 11 tahun kabisat, bulan 30 dan 29 hari bergantian. Ini hitungan rata-rata, bukan pengamatan hilal, jadi jangan dipakai untuk menentukan waktu ibadah.',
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
