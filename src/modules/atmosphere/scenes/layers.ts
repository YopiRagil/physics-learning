// Dasar level: a rocket climbs through the layers of the atmosphere; the temperature falls, rises and falls again.
import { airAt, bandAt, BANDS } from '../../../core/physics/atmosphere';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  height: number; // km
  show: string;
}

const PLAY = 12;
const KM = 1.86; // px per km
const STORY: Record<string, string> = {
  Troposfer: 'Hampir semua awan dan hujan ada di sini',
  Stratosfer: 'Ozon menyerap ultraungu, jadi udara menghangat lagi',
  Mesosfer: 'Lapisan paling dingin; banyak meteor terbakar di sini',
  Termosfer: 'Udara sangat tipis; aurora menyala di lapisan ini',
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 246, scale: 1, yaw: 0.45, pitch: 0.14 };
  const { kit, view, svg } = stage(host, 'Roket naik melewati troposfer, stratosfer, mesosfer, dan termosfer, dengan grafik suhu atau tekanan terhadap ketinggian', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { height: 20, show: 'temperature' };
  let played: number | null = null;

  const draw = (): Readout => {
    const height = played === null ? v.height : (100 * played) / PLAY;
    const air = airAt(height);
    const celsius = air.temperature - 273.15;
    const band = bandAt(height);
    const share = (100 * air.pressure) / airAt(0).pressure;

    kit.clear();
    for (const { from, to, color, name } of BANDS) {
      view.box([0, ((from + to) / 2) * KM, 0], [128, (to - from) * KM - 0.6, 56], color, { opacity: 0.45, bias: -300 + from });
      view.label([-64, ((from + to) / 2) * KM, 28], 'k-text', name, { dx: 6, dy: 4, anchor: 'start' });
    }
    view.box([0, -4, 0], [128, 8, 56], '#4d7c0f', { bias: -310 });
    view.prism([[-6, 0], [20, 0], [8, 8.8 * KM]], 0, 26, '#78716c', { bias: 20 });
    view.box([46, 11 * KM, 20], [14, 3, 3], '#f8fafc', { bias: 40 });
    view.box([46, 11 * KM, 20], [3, 1.6, 16], '#cbd5e1', { bias: 41 });
    for (const y of [18, 22, 26, 30]) view.line([[-10, y * KM, 28], [62, y * KM, 28]], '#a5f3fc', 1.4, { opacity: 0.45, bias: 10 });
    view.label([64, 24 * KM, 28], 'k-muted', 'ozon', { dx: 5, dy: 3, anchor: 'start' });
    view.ball([8, 32 * KM, 10], 5, '#f8fafc', { bias: 30 });
    for (const [x, y] of [[38, 92], [10, 86]]) view.line([[x + 16, y * KM, 10], [x, (y - 9) * KM, 10]], '#fde68a', 2, { bias: 30 });
    view.line(Array.from({ length: 21 }, (_, i): Vec3 => [-60 + i * 6, (98.5 + 1.2 * Math.sin(i * 0.9 + 2 * (played ?? 0))) * KM, -10]), '#4ade80', 3, { opacity: 0.8, bias: 30 });
    // rocket
    const y = height * KM;
    view.cylinder([28, y, 24], 3.4, 11, '#f8fafc', { bias: 100, top: '#ef4444' });
    view.ball([28, y + 12, 24], 3, '#ef4444', { bias: 101 });
    if (played !== null && played < PLAY) view.line([[28, y - 1, 24], [28, y - 9 - 3 * Math.sin(played * 30), 24]], '#f97316', 3.4, { bias: 99 });
    view.paint(kit.layer);

    const temperature = v.show === 'temperature';
    const X = (value: number) => (temperature ? 280 + ((value + 100) / 140) * 104 : 280 + (value / 100) * 104);
    const Y = (km: number) => 196 - (km / 100) * 130;
    kit.path('M 280 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'tinggi (km)', 'k-muted');
    for (const km of [50, 100]) kit.text(275, Y(km) + 3.5, String(km), 'k-muted', 'end');
    for (const mark of temperature ? [-100, -50, 0] : [0, 50, 100]) kit.text(X(mark), 210, String(mark).replace('-', '−'), 'k-muted', 'middle');
    kit.text(332, 224, temperature ? 'suhu (°C)' : 'tekanan (% permukaan laut)', 'k-muted', 'middle');
    const value = (km: number) => (temperature ? airAt(km).temperature - 273.15 : (100 * airAt(km).pressure) / airAt(0).pressure);
    for (const { to } of BANDS.slice(0, 3)) kit.line(280, Y(to), 384, Y(to), COLORS.muted, 0.8, '2 3');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => `${X(value(i)).toFixed(1)} ${Y(i).toFixed(1)}`).join(' L ')}`, temperature ? COLORS.heat : COLORS.pressure, 2.2);
    kit.circle(X(value(height)), Y(height), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, band.name, 'k-strong', 'start', COLORS.probe);
    kit.text(388, 18, `${formatFixed(height, 0)} km`, 'k-strong', 'end');
    kit.text(12, 34, `suhu ${formatFixed(celsius, 0)} °C`, 'k-text', 'start', COLORS.heat);
    kit.text(200, 272, STORY[band.name], 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Gunung, pesawat, balon, dan meteor tidak digambar sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `tekanan di ${formatFixed(height, 0)} km = ${air.pressure >= 1 ? formatNumber(air.pressure, air.pressure < 100 ? 1 : 0) : formatSci(air.pressure)} Pa = <b>${share >= 0.01 ? formatNumber(share, share < 1 ? 2 : 1) : formatSci(share)}%</b> dari permukaan laut`,
      items: [
        { label: 'Lapisan', value: band.name },
        { label: 'Suhu', value: formatFixed(celsius, 0), unit: '°C' },
        { label: 'Udara di atas titik ini', value: share >= 0.01 ? formatNumber(share, share < 1 ? 2 : 1) : formatSci(share), unit: '%' },
      ],
      note: 'Suhu dan tekanan mengikuti atmosfer standar untuk lintang tengah. Batas lapisan dibulatkan. Di atas Indonesia, troposfer lebih tebal, sekitar 16–18 km.',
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
