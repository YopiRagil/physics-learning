// Lanjut level: after 19 years the Moon has the same phase on the same date again; most other cycles miss.
import { litBall } from '../../../core/globe3d';
import { fit, MONTH, phaseAfter, YEAR } from '../../../core/physics/calendar';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  years: number;
}

const PLAY = 12;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Bulan di sekitar Bumi setelah sejumlah tahun penuh, dan diagram batang selisih hari tiap daur', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { years: 19 };
  let played: number | null = null;

  const draw = (): Readout => {
    const n = played === null ? v.years : Math.floor((played / PLAY) * v.years + 1e-9);
    const now = fit(Math.max(1, n));
    const phase = phaseAfter(n);
    const off = n === 0 ? 0 : -now.error;

    kit.clear();
    const E: Vec3 = [36, 0, 0];
    const R = 48;
    // new moon: the Moon stands between the Earth and the Sun
    const at = (share: number): Vec3 => [E[0] - R * Math.cos(2 * Math.PI * share), 0, E[2] + R * Math.sin(2 * Math.PI * share)];
    view.ball([-78, 0, 0], 17, COLORS.sun, { bias: 0 });
    view.line([[-60, 0, 0], E], COLORS.muted, 1, { dash: '3 4', bias: -100 });
    view.line(Array.from({ length: 73 }, (_, i) => at(i / 72)), COLORS.orbit, 1.2, { bias: -100 });
    if (n > 0) view.line(Array.from({ length: 31 }, (_, i) => at(((off / MONTH) * i) / 30)), COLORS.gap, 4, { bias: -40 });
    for (let i = 1; i < n; i += 1) view.ball(at(phaseAfter(i)), 1.8, COLORS.gap, { opacity: 0.6, bias: -20 });
    litBall(view, camera, E, 14, [-1, 0, 0], COLORS.earth);
    litBall(view, camera, at(phase), 7, [-1, 0, 0], COLORS.moon);
    view.label(at(0), 'k-text', 'Bulan baru', { dy: 24 });
    view.paint(kit.layer);

    const X = (year: number) => 278 + year * 3.5;
    const Y = (days: number) => 196 - (days / 15) * 130;
    kit.text(250, 54, 'selisih (hari)', 'k-muted');
    kit.path('M 276 66 V 196 H 386', 'var(--c-stage-muted)', 1);
    for (const days of [5, 10, 15]) kit.text(271, Y(days) + 3.5, String(days), 'k-muted', 'end');
    for (let year = 1; year <= 30; year += 1) {
      const miss = Math.abs(fit(year).error);
      kit.line(X(year), 196, X(year), Y(Math.max(0.4, miss)), year === n ? '#ffffff' : miss < 2 ? COLORS.good : COLORS.muted, 2.6);
    }
    for (const year of [8, 19, 30]) kit.text(X(year), 210, String(year), 'k-muted', 'middle');
    kit.text(330, 226, 'jumlah tahun', 'k-muted', 'middle');
    kit.text(330, 242, 'hijau: meleset < 2 hari', 'k-muted', 'middle');

    const miss = Math.abs(now.error);
    kit.text(12, 18, n === 0 ? 'Mulai dari Bulan baru' : `${n} tahun ≈ ${now.months} bulan`, 'k-strong', 'start', COLORS.moon);
    kit.text(388, 18, n === 0 ? '' : `meleset ${formatNumber(miss, 2)} hari`, 'k-strong', 'end', miss < 2 ? COLORS.good : COLORS.gap);
    kit.text(12, 34, n === 0 ? 'tanggal yang sama tiap tahun' : `${now.extra} bulan sisipan`, 'k-text');
    kit.text(200, 272, n === 0 ? 'Apakah fase Bulan sama pada tanggal ini tahun depan?' : miss < 0.5 ? 'Daur yang hampir sempurna: fase Bulan kembali sama' : miss < 2 ? 'Daur yang cukup baik, tetapi lama-lama bergeser' : 'Fase Bulan pada tanggal ini sudah berbeda', 'k-strong', 'middle', miss < 2 || n === 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Titik kecil: tempat Bulan pada tahun-tahun sebelumnya.', 'k-muted', 'middle');
    const count = Math.max(1, n);
    return {
      formulaHtml: `${now.months} × 29,53059 − ${count} × 365,24219 = ${formatNumber(now.months * MONTH, 2)} − ${formatNumber(count * YEAR, 2)} = <b>${formatNumber(now.error, 2).replace('-', '−')} hari</b>`,
      items: [
        { label: 'Bulan sisipan', value: `${now.extra}`, unit: `dalam ${count} tahun` },
        { label: 'Bulan per tahun', value: formatNumber(YEAR / MONTH, 4) },
        { label: 'Meleset satu hari setelah', value: formatNumber(count / miss, 0), unit: 'tahun' },
      ],
      note: 'Memakai panjang bulan rata-rata; bulan sungguhan berkisar 29,27 sampai 29,83 hari. Jarak dan ukuran tidak sesuai skala.',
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
