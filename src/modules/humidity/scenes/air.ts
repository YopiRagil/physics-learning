// Dasar level: one cubic metre of air. It holds water vapour up to a limit that depends on the temperature; the rest becomes dew.
import { saturationDensity } from '../../../core/physics/humidity';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { bounce, COLORS, stage } from './view';

interface Values {
  temperature: number;
  water: number;
}

const SIDE = 130;
/** Grams of water per dot. */
const GRAMS = 0.5;
const CONDENSE_FROM = 1;
const CONDENSE_TIME = 5;
const FALL = 0.8;
const GAUGE = { x: 292, width: 34, base: 232, height: 176, max: 52 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 214, scale: 1, yaw: 0.55, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Kotak udara satu meter kubik berisi uap air, tetes embun di dasarnya, dan batang perbandingan isi uap dengan batas jenuh', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { temperature: 30, water: 18 };
  let time: number | null = null; // null: the finished picture

  const draw = (): Readout => {
    const limit = saturationDensity(v.temperature);
    const dew = Math.max(0, v.water - limit);
    const vapour = v.water - dew;
    const humidity = (100 * vapour) / limit;
    const dots = Math.round(v.water / GRAMS);
    const drops = dew > 0 ? Math.max(1, Math.round(dew / GRAMS)) : 0;
    const clock = time ?? 0;
    const h = SIDE / 2;

    kit.clear();
    view.face([[-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h]], '#1e293b', { bias: -500, stroke: '#64748b' });
    for (const x of [-h, h]) for (const z of [-h, h]) view.line([[x, 0, z], [x, SIDE, z]], '#64748b', 1);
    view.line([[-h, SIDE, -h], [h, SIDE, -h], [h, SIDE, h], [-h, SIDE, h], [-h, SIDE, -h]], '#64748b', 1);
    let fallen = 0;
    for (let i = 0; i < dots; i += 1) {
      const place = (t: number): Vec3 => [
        bounce(i * 0.618034 + t * (0.09 + 0.05 * ((i * 0.31) % 1)), h - 5),
        h + bounce(i * 0.754878 + 0.3 + t * (0.08 + 0.05 * ((i * 0.57) % 1)), h - 5),
        bounce(i * 0.56984 + 0.7 + t * (0.1 + 0.04 * ((i * 0.83) % 1)), h - 5),
      ];
      const starts = CONDENSE_FROM + (CONDENSE_TIME * i) / Math.max(1, drops);
      if (i >= drops || (time !== null && clock < starts)) {
        view.ball(place(clock), 2.4, COLORS.vapour, { opacity: 0.85 });
        continue;
      }
      const from = place(starts);
      const part = time === null ? 1 : Math.min(1, (clock - starts) / FALL);
      if (part >= 1) fallen += 1;
      view.ball([from[0], 2 + (from[1] - 2) * (1 - part * part), from[2]], 3.6, COLORS.water, { bias: 3 });
    }
    view.label([-h, SIDE, h], 'k-text', '1 m³ udara', { dy: -10, anchor: 'start' });
    view.paint(kit.layer);

    // gauge: what is in the air against what fits
    const shownVapour = drops > 0 ? vapour + dew * (1 - fallen / drops) : vapour;
    const y = (grams: number) => GAUGE.base - (grams / GAUGE.max) * GAUGE.height;
    kit.rect(GAUGE.x, y(GAUGE.max), GAUGE.width, GAUGE.height, 'none', '#64748b', 2);
    kit.rect(GAUGE.x, y(shownVapour), GAUGE.width, GAUGE.base - y(shownVapour), COLORS.vapour, 'none', 2);
    kit.line(GAUGE.x - 6, y(limit), GAUGE.x + GAUGE.width + 6, y(limit), COLORS.limit, 2.5);
    kit.text(GAUGE.x + GAUGE.width + 9, y(limit) + 1, 'batas jenuh', 'k-text', 'start', COLORS.limit);
    kit.text(GAUGE.x + GAUGE.width + 9, y(limit) + 14, `${formatFixed(limit, 1)} g`, 'k-text', 'start', COLORS.limit);
    kit.text(GAUGE.x - 9, Math.max(y(GAUGE.max) + 10, y(shownVapour) + 4), `${formatFixed(shownVapour, 1)} g`, 'k-text', 'end', COLORS.vapour);
    kit.text(GAUGE.x + GAUGE.width / 2, GAUGE.base + 15, 'uap di udara', 'k-muted', 'middle');
    kit.text(12, 18, `Suhu ${v.temperature} °C`, 'k-strong');
    kit.text(388, 18, `kelembapan ${formatNumber(Math.min(100, (100 * shownVapour) / limit), 0)}%`, 'k-strong', 'end');
    const message = dew > 0 ? `Jenuh: ${formatFixed(dew, 1)} g menjadi embun` : `Masih muat ${formatFixed(limit - v.water, 1)} g uap lagi`;
    kit.text(200, 272, message, 'k-strong', 'middle', dew > 0 ? COLORS.water : undefined);
    kit.text(200, 288, 'Satu titik = 0,5 g air. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `RH = isi uap / batas jenuh × 100% = ${formatFixed(vapour, 2)} / ${formatFixed(limit, 2)} × 100% = <b>${formatFixed(humidity, 1)}%</b>`,
      items: [
        { label: 'Batas jenuh pada suhu ini', value: formatFixed(limit, 2), unit: 'g/m³' },
        { label: 'Uap di udara', value: formatFixed(vapour, 2), unit: 'g/m³' },
        { label: 'Menjadi embun', value: formatFixed(dew, 2), unit: 'g/m³' },
        { label: 'Kelembapan relatif (RH)', value: formatFixed(humidity, 1), unit: '%' },
      ],
      note: 'Suhu dijaga tetap selama uap mengembun. Gerak titik hanya ilustrasi; molekul air sungguhan sangat kecil dan jauh lebih cepat.',
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
