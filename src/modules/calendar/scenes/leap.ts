// Dasar level: a year is not a whole number of days, so calendars need leap years to stay with the seasons.
import { drift, type Rule, RULES, YEAR } from '../../../core/physics/calendar';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, niceMax, stage } from './view';

interface Values {
  rule: string;
  years: number;
}

const PLAY = 10;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0, pitch: 0.9 };
  const { kit, view, svg } = stage(host, 'Bumi mengelilingi Matahari dan tempatnya setiap 1 Januari, serta grafik pergeseran kalender terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { rule: 'none', years: 100 };
  let played: number | null = null;

  const draw = (): Readout => {
    const rule = v.rule as Rule;
    const n = played === null ? v.years : Math.round((played / PLAY) * v.years);
    const off = drift(rule, n);

    kit.clear();
    const R = 74;
    const at = (angle: number, r = R): Vec3 => [r * Math.cos(angle), 0, -r * Math.sin(angle)];
    const first = 0; // direction of the Earth on the first 1 January
    const now = first - (2 * Math.PI * off) / YEAR;
    view.line(Array.from({ length: 91 }, (_, i) => at((i * Math.PI) / 45)), COLORS.orbit, 1.4, { bias: -100 });
    view.ball([0, 0, 0], 13, COLORS.sun, { bias: 0 });
    // seasons: the March equinox is about 79 days after 1 January
    for (const [day, name] of [[79, 'Mar'], [171, 'Jun'], [265, 'Sep'], [355, 'Des']] as const) {
      const a = first + (2 * Math.PI * day) / YEAR;
      view.ball(at(a), 2, COLORS.muted, { bias: 0 });
      view.label(at(a, R + 15), 'k-text', name, { dy: 4 });
    }
    const arc = Array.from({ length: 41 }, (_, i) => at(first + ((now - first) * i) / 40, R));
    view.line(arc, COLORS.gap, 4, { bias: -20 });
    view.line([[0, 0, 0], at(first, R)], COLORS.mark, 1.4, { dash: '4 3', bias: -60 });
    view.ball(at(first), 4, COLORS.mark, { bias: 10 });
    view.ball(at(now), 7, COLORS.earth, { bias: 30 });
    view.paint(kit.layer);

    const span = Math.max(...Array.from({ length: v.years + 1 }, (_, i) => Math.abs(drift(rule, i))));
    const top = niceMax(Math.max(1, span));
    const X = (year: number) => 282 + (year / v.years) * 102;
    const Y = (days: number) => 131 - (days / top) * 65;
    kit.text(250, 54, 'pergeseran (hari)', 'k-muted');
    kit.path('M 282 66 V 196', 'var(--c-stage-muted)', 1);
    kit.line(282, Y(0), 384, Y(0), COLORS.muted, 1);
    for (const days of [top, 0, -top]) kit.text(277, Y(days) + 3.5, formatNumber(days, 1).replace('-', '−'), 'k-muted', 'end');
    kit.text(384, 212, `${formatNumber(v.years, 0)} tahun`, 'k-muted', 'end');
    const step = Math.max(1, Math.floor(v.years / 250));
    const points = Array.from({ length: Math.floor(v.years / step) + 1 }, (_, i) => i * step);
    kit.path(`M ${points.map((year) => `${X(year).toFixed(1)} ${Y(drift(rule, year)).toFixed(1)}`).join(' L ')}`, COLORS.gap, 1.6);
    kit.circle(X(n), Y(off), 4.5, '#ffffff', '#0f172a');

    const size = Math.abs(off);
    kit.text(12, 18, `Bergeser ${formatNumber(size, size < 10 ? 2 : 0)} hari`, 'k-strong', 'start', COLORS.gap);
    kit.text(388, 18, `kalender ${RULES[rule].name}`, 'k-strong', 'end');
    kit.text(12, 34, `setelah ${formatNumber(n, 0)} tahun`, 'k-text');
    kit.text(200, 256, size < 0.005 ? 'Kalender tepat sama dengan musim' : off > 0 ? 'Tanggal datang lebih awal daripada musimnya' : 'Tanggal datang lebih lambat daripada musimnya', 'k-text', 'middle');
    kit.text(200, 272, rule === 'none' ? 'Tanpa kabisat: 1 Januari lama-lama jatuh di musim lain' : rule === 'julian' ? 'Kabisat tiap 4 tahun: hampir tepat, tetapi sedikit berlebih' : 'Aturan sekarang: bergeser satu hari dalam 3.000 tahun lebih', 'k-strong', 'middle', rule === 'none' ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Hijau: tempat Bumi pada 1 Januari yang pertama.', 'k-muted', 'middle');
    return {
      formulaHtml: `selisih tiap tahun = 365,24219 − ${formatNumber(RULES[rule].mean, 4)} = <b>${formatNumber(YEAR - RULES[rule].mean, 5).replace('-', '−')} hari</b>`,
      items: [
        { label: 'Panjang tahun rata-rata', value: formatNumber(RULES[rule].mean, 4), unit: 'hari' },
        { label: 'Bergeser satu hari tiap', value: formatNumber(1 / Math.abs(YEAR - RULES[rule].mean), 0), unit: 'tahun' },
        { label: 'Tahun musim', value: '365,2422', unit: 'hari' },
      ],
      note: 'Hitungan dimulai tepat setelah sebuah tahun kabisat yang habis dibagi 400. Panjang tahun musim dianggap tetap. Orbit digambar bundar.',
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
