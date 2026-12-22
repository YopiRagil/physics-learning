// Menengah level: a load pushed up an inclined plane at constant speed. The plane has the chosen angle and is scaled to fit the
// stage (a scale bar shows the scale); the effort, weight, normal force and kinetic friction are drawn with lengths proportional
// to force relative to the weight. Every number comes from core/physics/simple-machines.ts. Animated in 3D: the load slides from
// the foot to the top once while the work done so far is counted; the box is not to scale, so its centre covers the slope minus
// one box length while the text counts the full length s.
import { incline } from '../../../core/physics/simple-machines';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, ROUNDING_NOTE, compareToOne, fixed, line, mountSvg, percent, px, rich, sig } from './view';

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

const AREA = { x0: 14, width: 176, height: 92 };
/** Length of the weight arrow, px. */
const WEIGHT_PX = 44;
const BOX = { w: 26, h: 20, z: 22 };
/** Thickness of the wedge, px, and the time of the climb, s. */
const WEDGE_Z = 40;
const CLIMB = 6;

export function createScene(host: HTMLElement): Scene<InclineValues> {
  const { root, svg } = mountSvg(
    host,
    'Bidang miring dengan beban yang didorong naik, panah gaya kuasa, berat, gaya normal, dan gaya gesek, serta angka gaya, keuntungan mekanis, usaha, dan efisiensi',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let time = 0;
  let values: InclineValues;
  // world origin: the middle of the drawing area on the floor
  const camera: Camera = { cx: AREA.x0 + AREA.width / 2, cy: 196, scale: 1, yaw: 0, pitch: 0.3 };
  const view = createView3d(camera, rich);
  const orbit = attachOrbit(svg, camera, () => draw());

  function draw(): Readout {
      const mu = Math.round(values.friction * 100) / 100;
      const h = Math.round(values.height * 10) / 10;
      const r = incline(values.load, values.angle, mu, h);
      // F = W sin + mu W cos: the frictionless effort is the weight component along the plane, and the extra effort for mu = 1 is
      // the normal force, so both come from the same physics function.
      const component = incline(values.load, values.angle, 0, h).effort;
      const normal = incline(values.load, values.angle, 1, h).effort - component;
      const friction = mu === 0 ? 0 : r.effort - component;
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
      view.face([[-AREA.width / 2 - 8, 0, -34], [AREA.width / 2 + 8, 0, -34], [AREA.width / 2 + 8, 0, 44], [-AREA.width / 2 - 8, 0, 44]], '#1e293b', { bias: -2000, stroke: '#475569' });
      view.prism([[-w / 2, 0], [w / 2, 0], [w / 2, tall]], 0, WEDGE_Z, '#64748b', { bias: -300 });
      view.label([w / 2, tall / 2, 0], 'sm-text', `h = ${fixed(h, 1)} m`, { dx: 5, dy: 4, anchor: 'start' });
      view.label([-w / 2, 0, WEDGE_Z / 2], 'sm-muted', `θ = ${values.angle}°`, { dx: 40, dy: 16, anchor: 'start' });

      // load box on its way up; the box has a size, so its middle runs from half a box after the foot to half a box before the top
      const part = Math.min(1, time / CLIMB);
      const slope = r.length * scale;
      const along = BOX.w / 2 + part * Math.max(0, slope - BOX.w);
      const start: Vec3 = [-w / 2 + (BOX.w / 2) * c, (BOX.w / 2) * s, WEDGE_Z / 2 + 1];
      const contact: Vec3 = [-w / 2 + along * c, along * s, WEDGE_Z / 2 + 1];
      const cx = contact[0] - (s * BOX.h) / 2;
      const cy = contact[1] + (c * BOX.h) / 2;
      const front = BOX.z / 2 + 1;
      if (part > 0) view.line([start, contact], COLORS.effort, 3, { bias: 100 });
      view.box([cx, cy, 0], [BOX.w, BOX.h, BOX.z], COLORS.load, { turn: th, bias: 200 });

      // forces: length relative to the weight arrow
      const len = (force: number) => (WEIGHT_PX * force) / r.loadWeight;
      const force = (from: Vec3, to: Vec3, color: string, name: string, dx: number, dy: number, thickness = 3) => {
        view.arrow(from, to, color, thickness, { bias: 600 });
        view.label(to, 'sm-strong', name, { dx, dy: 4 + dy, fill: color });
      };
      const middle: Vec3 = [cx, cy, front];
      force(middle, [cx, cy - WEIGHT_PX, front], COLORS.weight, 'W', 11, -2);
      const ln = len(normal);
      force(middle, [cx - s * ln, cy + c * ln, front], COLORS.normal, 'N', -s * 9, -c * 9);
      const half = BOX.w / 2;
      const lf = half + len(r.effort);
      force([cx + c * half, cy + s * half, front], [cx + c * lf, cy + s * lf, front], COLORS.effort, 'F', c * 9, -s * 9 - 5 * c, 4);
      if (friction > 0) {
        const lg = half + len(friction);
        // drawn on the outer side of the box, clear of the weight arrow
        const fx = cx - s * 6;
        const fy = cy + c * 6;
        force([fx - c * half, fy - s * half, front], [fx - c * lg, fy - s * lg, front], COLORS.friction, 'f', -c * 8, s * 8);
      }
      view.paint(layer);

      // scale bar
      const barM = scale <= 100 ? 1 : 0.2;
      const bar = barM * scale;
      line(layer, 'sm-dim', 14, 250, 14 + bar, 250);
      line(layer, 'sm-dim', 14, 247, 14, 253);
      line(layer, 'sm-dim', 14 + bar, 247, 14 + bar, 253);
      rich(layer, 'sm-small', 18 + bar, 253, `${barM === 1 ? '1' : '0,2'} m`);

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
      rich(layer, 'sm-text', 200, 294, `Didorong ${sig(r.length * part)} dari ${sig(r.length)} m: naik ${sig(h * part)} m, usaha kuasa ${sig(r.workIn * part)} J`, 'middle');

      return {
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
          `${work} Panjang panah gaya dibandingkan dengan panah berat W yang panjangnya selalu sama. Panah yang sangat pendek berarti gayanya kecil. Bidang diperbesar atau diperkecil supaya muat, sedangkan kotak beban tidak berskala. ${ROUNDING_NOTE}`,
      };
  }

  return {
    update(next: InclineValues) {
      values = next;
      time = 0;
      readout = draw();
      return readout;
    },
    tick(dt) {
      time += dt;
      draw();
      return { ...readout, done: time >= CLIMB };
    },
    reset() {
      time = 0;
      orbit.reset();
      if (values) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
