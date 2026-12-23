// Menengah level: a weather balloon swells while the air around it gets thinner, until it bursts.
import { airAt, balloonDiameter, burstHeight } from '../../../core/physics/atmosphere';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  start: number; // m
  largest: number; // m
  height: number; // km
}

const PLAY = 11;
const RISE = 9; // s of climbing, then the pieces fall
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 140, scale: 1, yaw: 0.4, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Balon cuaca mengembang saat naik melewati garis ketinggian, dan grafik tekanan udara terhadap ketinggian', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { start: 2, largest: 8, height: 10 };
  let played: number | null = null;

  const draw = (): Readout => {
    const burst = burstHeight(v.start, v.largest);
    const height = played === null ? Math.min(v.height, burst) : (burst * Math.min(played, RISE)) / RISE;
    const popped = height >= burst - 1e-6;
    const air = airAt(height);
    const diameter = balloonDiameter(v.start, height);
    const share = air.pressure / airAt(0).pressure;

    kit.clear();
    // height tape that slides past the balloon
    const KM = 13;
    for (let km = Math.max(0, Math.ceil(height - 7)); km <= height + 7; km += 1) {
      const y = (km - height) * KM;
      view.line([[-92, y, 0], [km % 5 === 0 ? -72 : -82, y, 0]], '#94a3b8', km % 5 === 0 ? 2 : 1, { bias: -100 });
      if (km % 5 === 0) view.label([-72, y, 0], 'k-muted', `${km} km`, { dx: 4, dy: 3, anchor: 'start' });
    }
    if (height < 7) view.box([20, -height * KM - 4, 0], [130, 8, 60], '#4d7c0f', { bias: -200 });
    for (const [x, km, z] of [[-10, 3, -30], [62, 5, -20], [70, 2, 20], [-20, 8, -34]]) {
      const y = (km - height) * KM;
      if (Math.abs(y) < 92) for (let i = 0; i < 4; i += 1) view.ball([x + i * 8 - 12, y + (i % 2) * 4, z], 7, '#e2e8f0', { opacity: 0.55, bias: -50 });
    }
    // molecules: fewer and fewer around the balloon
    const count = Math.round(110 * share);
    for (let i = 0; i < count; i += 1) view.ball([-50 + ((i * 61.8) % 150), -84 + ((i * 38.2 + (played ?? 0) * (8 + (i % 5))) % 168), -40 + ((i * 23.6) % 80)], 1.3, '#7dd3fc', { opacity: 0.7, bias: -60 });
    const px = diameter * 7;
    const [bx, by] = [24, 14];
    if (popped) for (let i = 0; i < 14; i += 1) {
      const away = px / 2 + 8 * Math.max(0, (played ?? RISE) - RISE);
      const angle = i * 2.4;
      view.face([[bx + away * Math.cos(angle), by + away * Math.sin(angle), 0], [bx + away * Math.cos(angle) + 7, by + away * Math.sin(angle) + 3, 4], [bx + away * Math.cos(angle) + 2, by + away * Math.sin(angle) + 8, -4]], COLORS.gas, { bias: 20 });
    }
    else view.ball([bx, by, 0], px / 2, COLORS.gas, { opacity: 0.92 });
    const load = by - 58 - 6 * (popped ? Math.max(0, (played ?? RISE) - RISE) : 0);
    if (!popped) view.line([[bx, by - px / 2, 0], [bx, load, 0]], '#cbd5e1', 1.2);
    view.box([bx, load - 5, 0], [12, 10, 12], '#f97316', { bias: 10 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 50, 100, 'tinggi (km)', 'tekanan (%)');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => i / 2).map((km) => `${X(km).toFixed(1)} ${Y((100 * airAt(km).pressure) / airAt(0).pressure).toFixed(1)}`).join(' L ')}`, COLORS.pressure, 2.2);
    kit.line(X(burst), 66, X(burst), 196, COLORS.warn, 1.2, '4 3');
    kit.circle(X(height), Y(100 * share), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: tinggi balon pecah', 'k-muted', 'middle');

    kit.text(12, 18, popped ? 'Balon pecah' : `Diameter ${formatFixed(diameter, 1)} m`, 'k-strong', 'start', popped ? COLORS.warn : COLORS.probe);
    kit.text(388, 18, `${formatFixed(height, 1)} km`, 'k-strong', 'end');
    kit.text(12, 34, `tekanan ${formatNumber(100 * share, 1)}%, suhu ${formatFixed(air.temperature - 273.15, 0)} °C`, 'k-text');
    kit.text(200, 272, popped ? `Karetnya hanya kuat sampai ${formatNumber(v.largest, 1)} m` : share > 0.5 ? 'Lebih dari setengah udara masih ada di atas balon' : share > 0.1 ? 'Lebih dari setengah udara sudah ada di bawah balon' : 'Lebih dari 90% udara sudah ada di bawah balon', 'k-strong', 'middle', popped ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Titik biru: banyaknya udara di sekitar balon.', 'k-muted', 'middle');
    return {
      formulaHtml: `V / V<sub>0</sub> = (p<sub>0</sub> / p) × (T / T<sub>0</sub>) = ${formatNumber(1 / share, 1)} × ${formatNumber(air.temperature / 288.15, 2)} = <b>${formatNumber((diameter / v.start) ** 3, 1)} kali</b>`,
      items: [
        { label: 'Diameter balon', value: formatFixed(diameter, 1), unit: 'm' },
        { label: 'Balon pecah pada', value: burst >= 49.9 ? 'di atas 50' : formatFixed(burst, 1), unit: 'km' },
        { label: 'Lama naik sampai di sini', value: formatFixed((height * 1000) / 5 / 60, 0), unit: 'menit' },
      ],
      note: 'Tekanan dan suhu gas dianggap sama dengan udara di sekitarnya, dan karetnya tidak menekan. Laju naik dianggap tetap 5 m/s.',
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
