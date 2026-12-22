// Menengah level: a load pushed up an inclined plane at constant speed. The plane has the chosen angle and is scaled to fit the
// stage (a scale bar shows the scale); the effort, weight, normal force and kinetic friction are drawn with lengths proportional
// to force relative to the weight. Every number comes from core/physics/simple-machines.ts. Static scene.
import { incline } from '../../../core/physics/simple-machines';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ROUNDING_NOTE, arrow, compareToOne, fixed, line, mountSvg, percent, px, rich, sig } from './view';

export interface InclineValues {
  /** Load mass, kg. */
  load: number;
  /** Angle of the plane, degrees. */
  angle: number;
  /** Kinetic friction coefficient. */
  friction: number;
  /** Height, m. */
  height: number;
}

const AREA = { x0: 14, width: 180, ground: 200, height: 120 };
/** Length of the weight arrow, px. */
const WEIGHT_PX = 52;
const BOX = { w: 26, h: 20 };

export function createScene(host: HTMLElement): Scene<InclineValues> {
  const { root, svg } = mountSvg(
    host,
    'Bidang miring dengan beban yang didorong naik, panah gaya kuasa, berat, gaya normal, dan gaya gesek, serta angka gaya, keuntungan mekanis, usaha, dan efisiensi',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: InclineValues) {
      const mu = Math.round(values.friction * 100) / 100;
      const h = Math.round(values.height * 10) / 10;
      const r = incline(values.load, values.angle, mu, h);
      // F = W sin + mu W cos: the frictionless effort is the weight component along the plane, and the extra effort for mu = 1 is
      // the normal force, so both come from the same physics function.
      const along = incline(values.load, values.angle, 0, h).effort;
      const normal = incline(values.load, values.angle, 1, h).effort - along;
      const friction = mu === 0 ? 0 : r.effort - along;
      const lost = mu === 0 ? 0 : r.workIn - r.usefulWork;
      const cmp = compareToOne(r.advantage);
      const th = (values.angle * Math.PI) / 180;
      const c = Math.cos(th);
      const s = Math.sin(th);
      layer.replaceChildren();

      rich(layer, 'sm-strong', 8, 15, `Bidang miring θ = ${values.angle}°, beban ${values.load} kg`);
      rich(layer, 'sm-muted', 8, 30, mu === 0 ? 'Licin (μ = 0), didorong naik dengan laju tetap' : `Gesekan μ = ${fixed(mu, 2)}, didorong naik dengan laju tetap`);

      // plane, scaled to fit
      const base = r.length * c;
      const scale = Math.min(AREA.width / base, AREA.height / h);
      const w = base * scale;
      const tall = h * scale;
      const x0 = AREA.x0 + (AREA.width - w) / 2;
      const g = AREA.ground;
      line(layer, 'sm-ground', AREA.x0 - 6, g, AREA.x0 + AREA.width + 6, g);
      layer.append(svgEl('polygon', { points: `${px(x0)},${g} ${px(x0 + w)},${g} ${px(x0 + w)},${px(g - tall)}`, fill: COLORS.body, 'fill-opacity': 0.3, stroke: COLORS.body, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
      rich(layer, 'sm-text', x0 + w + 5, g - tall / 2 + 4, `h = ${fixed(h, 1)} m`);
      rich(layer, 'sm-muted', x0 - 4, g + 13, `θ = ${values.angle}°`);

      // load box in the middle of the slope
      const mx = x0 + w / 2;
      const my = g - tall / 2;
      const cx = mx - (s * BOX.h) / 2;
      const cy = my - (c * BOX.h) / 2;
      layer.append(svgEl('rect', { x: px(-BOX.w / 2), y: px(-BOX.h / 2), width: BOX.w, height: BOX.h, rx: 2, fill: COLORS.load, transform: `translate(${px(cx)} ${px(cy)}) rotate(${-values.angle})` }));
      rich(layer, 'sm-strong', x0 + 0.68 * w + 9 * s, g - 0.68 * tall + 9 * c + 4, 's', 'middle');

      // forces: length relative to the weight arrow
      const len = (force: number) => (WEIGHT_PX * force) / r.loadWeight;
      arrow(layer, cx, cy, cx, cy + WEIGHT_PX, COLORS.weight);
      rich(layer, 'sm-strong', cx + 7, cy + WEIGHT_PX + 2, 'W', 'start', COLORS.weight);
      const ln = len(normal);
      arrow(layer, cx, cy, cx - s * ln, cy - c * ln, COLORS.normal);
      rich(layer, 'sm-strong', cx - s * (ln + 9), cy - c * (ln + 9) + 4, 'N', 'middle', COLORS.normal);
      const half = BOX.w / 2;
      const lf = half + len(r.effort);
      arrow(layer, cx + c * half, cy - s * half, cx + c * lf, cy - s * lf, COLORS.effort, 4);
      rich(layer, 'sm-strong', cx + c * (lf + 9), cy - s * (lf + 9) + 4 - 5 * c, 'F', 'middle', COLORS.effort);
      if (friction > 0) {
        const lg = half + len(friction);
        // drawn on the outer side of the box, clear of the weight arrow
        const fx = cx - s * 6;
        const fy = cy - c * 6;
        arrow(layer, fx - c * half, fy + s * half, fx - c * lg, fy + s * lg, COLORS.friction);
        rich(layer, 'sm-strong', fx - c * (lg + 8), fy + s * (lg + 8) + 4, 'f', 'middle', COLORS.friction);
      }

      // scale bar
      const barM = scale <= 100 ? 1 : 0.2;
      const bar = barM * scale;
      line(layer, 'sm-dim', 14, 246, 14 + bar, 246);
      line(layer, 'sm-dim', 14, 243, 14, 249);
      line(layer, 'sm-dim', 14 + bar, 243, 14 + bar, 249);
      rich(layer, 'sm-small', 18 + bar, 249, `${barM === 1 ? '1' : '0,2'} m`);

      // numbers
      const rows: [string, string?][] = [
        [`W = ${sig(r.loadWeight)} N`, COLORS.weight],
        [`F = ${sig(r.effort)} N`, COLORS.effort],
        [`N = ${sig(normal)} N`, COLORS.normal],
        [`f = ${sig(friction)} N`, COLORS.friction],
        [`s = ${sig(r.length)} m`],
        [`KM ideal = ${sig(r.idealAdvantage)}`],
        [`KM nyata = ${sig(r.advantage)}`],
        [`Usaha berguna ${sig(r.usefulWork)} J`],
        [`Usaha kuasa ${sig(r.workIn)} J`],
        [`Efisiensi ${percent(r.efficiency)} %`],
      ];
      rows.forEach(([text, color], i) => rich(layer, 'sm-text', 268, 58 + i * 17, text, 'start', color));

      const status =
        cmp > 0
          ? 'F lebih kecil dari berat beban, tetapi jalannya lebih panjang (s > h).'
          : cmp === 0
            ? 'F sama dengan berat beban: gaya tidak berkurang.'
            : 'F lebih besar dari berat beban: bidang ini tidak meringankan gaya.';
      const work = mu === 0 ? 'Tanpa gesekan, usaha kuasa sama dengan usaha berguna W h.' : 'Karena gesekan, usaha kuasa lebih besar dari usaha berguna W h.';
      rich(layer, 'sm-muted', 200, 268, status, 'middle');
      rich(layer, 'sm-muted', 200, 281, work, 'middle');
      rich(layer, 'sm-small', 200, 294, 'Gambar bidang diperbesar atau diperkecil supaya muat; kotak beban tidak berskala.', 'middle');

      readout = {
        formulaHtml:
          `F = W (sin θ + μ cos θ) = ${sig(r.loadWeight)} N × (sin ${values.angle}° + ${fixed(mu, 2)} × cos ${values.angle}°) = <b>${sig(r.effort)} N</b>` +
          `<br>s = h / sin θ = ${fixed(h, 1)} m / sin ${values.angle}° = <b>${sig(r.length)} m</b>` +
          `<br>KM ideal = s / h = <b>${sig(r.idealAdvantage)}</b>,  KM nyata = W / F = <b>${sig(r.advantage)}</b>` +
          `<br>efisiensi = W h / (F s) = ${sig(r.usefulWork)} J / ${sig(r.workIn)} J = <b>${percent(r.efficiency)} %</b>`,
        items: [
          { label: 'Berat beban (W)', value: sig(r.loadWeight), unit: 'N' },
          { label: 'Gaya kuasa sejajar bidang (F)', value: sig(r.effort), unit: 'N' },
          { label: 'Gaya normal (N)', value: sig(normal), unit: 'N' },
          { label: 'Gaya gesek (f)', value: sig(friction), unit: 'N' },
          { label: 'Panjang bidang (s)', value: sig(r.length), unit: 'm' },
          { label: 'Keuntungan mekanis ideal', value: sig(r.idealAdvantage) },
          { label: 'Keuntungan mekanis nyata', value: sig(r.advantage) },
          { label: 'Usaha berguna (W h)', value: sig(r.usefulWork), unit: 'J' },
          { label: 'Usaha kuasa (F s)', value: sig(r.workIn), unit: 'J' },
          { label: 'Usaha untuk melawan gesekan', value: sig(lost), unit: 'J' },
          { label: 'Efisiensi', value: percent(r.efficiency), unit: '%' },
        ],
        note:
          'Makin landai bidangnya, makin kecil gaya untuk melawan berat, tetapi makin panjang jalannya; usaha berguna tetap W h. ' +
          `${work} Panjang panah gaya dibandingkan dengan panah berat W yang panjangnya selalu sama. Panah yang sangat pendek berarti gayanya kecil. ${ROUNDING_NOTE}`,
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
