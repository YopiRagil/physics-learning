// Menengah level: an aircraft in level supersonic flight to the left at altitude H. The Mach cone (true half-angle, equal scale on both
// axes) reaches the ground a distance d behind the aircraft, where a listener hears the boom at this moment; the dashed outline shows
// where the aircraft was when it passed over that listener. The scale adapts so that the triangle fits; a scale bar shows it.
// Every number comes from sonicBoom() in core/physics/mach.ts. Static scene.
import { sonicBoom } from '../../../core/physics/mach';
import { formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, aircraft, angleArc, arrow, cleanMach, distanceParts, fixed, line, mountSvg, px, rich, sig4 } from './view';

export interface BoomValues {
  mach: number;
  /** Altitude, m. */
  altitude: number;
  /** Air temperature, deg C. */
  temperature: number;
}

const GROUND_Y = 212;
const AIRCRAFT_X = 84;
const TOP_Y = 42;
const MAX_HEIGHT = 140;
const MAX_DISTANCE = 280;
/** Scale bar lengths to choose from, m. */
const BAR_LENGTHS = [200, 500, 1000, 2000, 5000, 10000];

export function createScene(host: HTMLElement): Scene<BoomValues> {
  const { root, svg } = mountSvg(host, 'Pesawat supersonik terbang mendatar ke kiri dengan kerucut Mach yang menyentuh tanah di belakangnya, tempat pendengar mendengar dentuman sonik');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: BoomValues) {
      const mach = cleanMach(values.mach);
      const { altitude } = values;
      const boom = sonicBoom(mach, altitude, values.temperature);
      const m = fixed(mach, 1);
      const c = fixed(boom.soundSpeed, 1);
      const v = fixed(boom.speed, 1);
      const h = formatNumber(altitude, 0);
      const temp = fixed(values.temperature, 0);
      const angle = fixed(boom.angle, 2);
      const d = distanceParts(boom.distanceBehind);
      const t = fixed(boom.delay, 2);
      layer.replaceChildren();

      const scale = Math.min(MAX_HEIGHT / altitude, MAX_DISTANCE / boom.distanceBehind); // px per m
      const x0 = AIRCRAFT_X;
      const y0 = GROUND_Y - altitude * scale;
      const xg = x0 + boom.distanceBehind * scale;

      rich(layer, 'mc-strong', 8, 15, `M = ${m}, udara ${temp} °C`);
      rich(layer, 'mc-text', 8, 31, `c = ${c} m/s,  v = M c = ${v} m/s`);

      // ground: the part already swept by the cone is highlighted
      layer.append(svgEl('rect', { x: 4, y: GROUND_Y, width: 392, height: 5, fill: 'var(--c-ground)' }));
      layer.append(svgEl('rect', { x: px(xg), y: GROUND_Y, width: px(396 - xg), height: 5, fill: COLORS.swept, 'fill-opacity': 0.75 }));

      // flight path, altitude, cone
      line(layer, 'mc-guide', x0, y0, 396, y0);
      line(layer, 'mc-guide', x0, y0 + 8, x0, GROUND_Y);
      const upperReach = Math.min((y0 - TOP_Y) * (boom.distanceBehind / altitude), 396 - x0);
      line(layer, 'mc-cone', x0, y0, x0 + upperReach, y0 - (upperReach * altitude) / boom.distanceBehind);
      line(layer, 'mc-cone', x0, y0, xg, GROUND_Y);
      angleArc(layer, x0, y0, boom.angle);
      arrow(layer, x0 - 6, y0, x0 - 38, y0, COLORS.aircraft, 3);
      rich(layer, 'mc-muted', x0 - 8, y0 - 9, 'arah terbang', 'end');
      rich(layer, 'mc-text', x0 - 6, (y0 + GROUND_Y) / 2, 'H =', 'end');
      rich(layer, 'mc-text', x0 - 6, (y0 + GROUND_Y) / 2 + 13, `${h} m`, 'end');

      // earlier position above the listener, then the aircraft itself
      aircraft(layer, xg, y0, true);
      rich(layer, 'mc-muted', Math.min(xg + 6, 342), y0 - 15, `${t} s yang lalu`, 'middle');
      aircraft(layer, x0, y0);

      // listener
      layer.append(
        svgEl('circle', { cx: px(xg), cy: GROUND_Y - 13, r: 3.5, fill: COLORS.listener }),
        svgEl('rect', { x: px(xg - 3), y: GROUND_Y - 9, width: 6, height: 9, rx: 2, fill: COLORS.listener }),
      );
      if (xg < 334) rich(layer, 'mc-muted', xg + 9, GROUND_Y - 6, 'pendengar', 'start', COLORS.listener);
      else rich(layer, 'mc-muted', xg, GROUND_Y - 24, 'pendengar', 'middle', COLORS.listener);

      // distance d
      const yd = GROUND_Y + 14;
      layer.append(svgEl('line', { x1: x0, x2: px(xg), y1: yd, y2: yd, stroke: COLORS.distance, 'stroke-width': 1.6 }));
      for (const x of [x0, xg]) layer.append(svgEl('line', { x1: px(x), x2: px(x), y1: yd - 4, y2: yd + 4, stroke: COLORS.distance, 'stroke-width': 1.6 }));
      rich(layer, 'mc-strong', (x0 + xg) / 2, yd + 15, `d = ${d.value} ${d.unit}`, 'middle', COLORS.distance);

      // scale bar
      const bar = [...BAR_LENGTHS].reverse().find((length) => length * scale <= 90) ?? BAR_LENGTHS[0];
      layer.append(svgEl('line', { x1: 8, x2: px(8 + bar * scale), y1: 260, y2: 260, stroke: COLORS.aircraft, 'stroke-width': 2 }));
      rich(layer, 'mc-small', 8 + bar * scale + 5, 263, `${formatNumber(bar / 1000, 1)} km (skala menyesuaikan)`);

      rich(layer, 'mc-small', 200, 278, 'Tanah kuning: sudah dilewati dentuman. Kerucut ikut bergerak bersama pesawat,', 'middle');
      rich(layer, 'mc-small', 200, 290, 'jadi dentuman menyapu tanah di sepanjang lintasan.', 'middle');

      readout = {
        formulaHtml:
          `c = 331,3 √(1 + T/273,15) = <b>${c} m/s</b>,  v = M c = <b>${v} m/s</b>` +
          `<br>sin α = 1 / M = 1 / ${m} → α = <b>${angle}°</b>` +
          `<br>d = H √(M<sup>2</sup> − 1) = ${h} m × √(${m}<sup>2</sup> − 1) = <b>${d.value} ${d.unit}</b>` +
          `<br>t = d / (M c) = ${sig4(boom.distanceBehind)} m / ${v} m/s = <b>${t} s</b>`,
        items: [
          { label: 'Laju bunyi di udara (c)', value: c, unit: 'm/s' },
          { label: 'Laju pesawat (v = M c)', value: v, unit: 'm/s' },
          { label: 'Setengah sudut kerucut Mach (α)', value: angle, unit: '°' },
          { label: 'Jarak kerucut di tanah di belakang pesawat (d)', value: d.value, unit: d.unit },
          { label: 'Selang waktu dentuman setelah pesawat lewat di atas (t)', value: t, unit: 's' },
        ],
        note: 'Dentuman terus ada selama pesawat terbang supersonik, bukan hanya saat pesawat melewati laju bunyi. Dalam model ini, setiap pendengar di bawah lintasan mendengarnya ketika kerucut melewatinya. Model memakai satu suhu udara untuk seluruh ketinggian, jadi garis kerucut lurus; di udara nyata laju bunyi berubah dengan ketinggian dan kerucutnya melengkung. Pada M sedikit di atas 1, pembelokan bunyi oleh lapisan udara bahkan bisa membuat dentuman tidak sampai ke tanah.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
