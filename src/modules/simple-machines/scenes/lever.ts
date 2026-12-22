// Dasar level: a 2 m lever in balance, drawn to scale (150 px per metre) for the three lever classes, with the fulcrum, the load,
// the weight and effort arrows and both arms as dimension lines. Arrow lengths are proportional to force relative to the weight
// (the weight arrow has a fixed length); the effort arrow is capped and the stage says so. Numbers come from
// core/physics/simple-machines.ts. Static scene.
import { LEVER_LENGTH, lever, type LeverClass } from '../../../core/physics/simple-machines';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ROUNDING_NOTE, arrow, compareToOne, dimension, fixed, line, mountSvg, px, relation, rich, sig } from './view';

export interface LeverValues {
  /** Lever class: "1", "2" or "3". */
  kind: string | number;
  /** Load mass, kg. */
  load: number;
  /** Load arm (class 1 and 2) or effort arm (class 3), m. */
  arm: number;
}

const X0 = 50;
const PX_PER_M = 150;
const LEVER_Y = 150;
const HALF = 5;
/** Length of the weight arrow and the longest effort arrow, px. */
const WEIGHT_PX = 40;
const EFFORT_MAX_PX = 90;

const KINDS: Record<LeverClass, { layout: string; examples: string }> = {
  1: { layout: 'tumpu di antara beban dan kuasa', examples: 'gunting, jungkat-jungkit' },
  2: { layout: 'beban di antara tumpu dan kuasa', examples: 'gerobak dorong, pemecah kemiri' },
  3: { layout: 'kuasa di antara tumpu dan beban', examples: 'sekop, pancing, pinset' },
};

function kindOf(value: string | number): LeverClass {
  const n = Number(value);
  return n === 2 || n === 3 ? n : 1;
}

export function createScene(host: HTMLElement): Scene<LeverValues> {
  const { root, svg } = mountSvg(
    host,
    'Tuas sepanjang 2 meter dalam keadaan seimbang dengan titik tumpu, beban, panah berat beban, panah gaya kuasa, serta lengan beban dan lengan kuasa',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: LeverValues) {
      const kind = kindOf(values.kind);
      const arm = Math.round(values.arm * 10) / 10;
      const r = lever(kind, values.load, arm);
      const cmp = compareToOne(r.advantage);
      const at = (m: number) => X0 + m * PX_PER_M;
      const fulcrumX = kind === 1 ? at(r.loadArm) : X0;
      const loadX = kind === 1 ? X0 : at(r.loadArm);
      const effortX = kind === 1 ? at(LEVER_LENGTH) : at(r.effortArm);
      const top = LEVER_Y - HALF;
      const bottom = LEVER_Y + HALF;
      layer.replaceChildren();

      rich(layer, 'sm-strong', 8, 15, `Tuas kelas ${kind}: ${KINDS[kind].layout}`);
      rich(layer, 'sm-muted', 8, 30, `Contoh: ${KINDS[kind].examples}`);

      // arms and the vertical guides down to the dimension lines
      const rowLoad = 234;
      const rowEffort = 255;
      line(layer, 'sm-guide', fulcrumX, 198, fulcrumX, rowEffort);
      line(layer, 'sm-guide', loadX, 214, loadX, rowLoad);
      line(layer, 'sm-guide', effortX, bottom, effortX, rowEffort);
      dimension(layer, Math.min(fulcrumX, loadX), Math.max(fulcrumX, loadX), rowLoad, `lengan beban ${fixed(r.loadArm, 1)} m`, COLORS.weight);
      dimension(layer, Math.min(fulcrumX, effortX), Math.max(fulcrumX, effortX), rowEffort, `lengan kuasa ${fixed(r.effortArm, 1)} m`, COLORS.effort);

      // fulcrum, bar and hinge pin
      layer.append(svgEl('polygon', { points: `${px(fulcrumX)},${LEVER_Y} ${px(fulcrumX - 13)},180 ${px(fulcrumX + 13)},180`, fill: COLORS.fulcrum }));
      layer.append(svgEl('rect', { x: X0 - 4, y: top, width: LEVER_LENGTH * PX_PER_M + 8, height: 2 * HALF, rx: 3, fill: COLORS.body }));
      layer.append(svgEl('circle', { cx: px(fulcrumX), cy: LEVER_Y, r: 3.5, fill: COLORS.fulcrum, stroke: '#0f172a' }));
      rich(layer, 'sm-small', fulcrumX, 191, 'tumpu', 'middle');

      // load box (its height grows with the mass) and the weight
      const boxH = 14 + (16 * values.load) / 100;
      layer.append(svgEl('rect', { x: px(loadX - 18), y: px(top - boxH), width: 36, height: px(boxH), rx: 2, fill: COLORS.load }));
      layer.append(svgEl('text', { class: 'sm-box-text', x: px(loadX), y: px(top - boxH / 2 + 3), 'text-anchor': 'middle' }, `${values.load} kg`));
      arrow(layer, loadX, bottom, loadX, bottom + WEIGHT_PX, COLORS.weight, 4);
      rich(layer, 'sm-text', loadX, bottom + WEIGHT_PX + 12, `W = ${sig(r.loadWeight)} N`, 'middle', COLORS.weight);

      // effort: down on class 1, up on class 2 and 3
      const wanted = (WEIGHT_PX * r.effort) / r.loadWeight;
      const capped = wanted > EFFORT_MAX_PX;
      const len = Math.min(wanted, EFFORT_MAX_PX);
      if (kind === 1) arrow(layer, effortX, top - len, effortX, top, COLORS.effort, 4);
      else arrow(layer, effortX, top, effortX, top - len, COLORS.effort, 4);
      const label = `F = ${sig(r.effort)} N`;
      const labelX = Math.min(effortX, 356);
      rich(layer, 'sm-text', labelX, top - len - 6, label, 'middle', COLORS.effort);

      const km = `KM = ${sig(r.advantage)}`;
      const status =
        cmp > 0
          ? `${km} > 1: menguntungkan, gaya kuasa lebih kecil dari berat beban.`
          : cmp === 0
            ? `${km}: tuas ini tidak mengubah besar gaya.`
            : `${km} < 1: gaya kuasa lebih besar dari berat beban,`;
      const second =
        cmp > 0
          ? 'Titik kuasa bergerak lebih jauh daripada beban.'
          : cmp === 0
            ? 'Beban dan titik kuasa bergerak sama jauh.'
            : 'tetapi beban bergerak lebih jauh daripada titik kuasa.';
      rich(layer, 'sm-muted', 200, 271, status, 'middle');
      rich(layer, 'sm-muted', 200, 283, second, 'middle');
      if (capped) rich(layer, 'sm-small', 200, 295, 'Panah F dipotong supaya muat; panjang sebenarnya lebih besar.', 'middle');

      readout = {
        formulaHtml:
          'F × lengan kuasa = W × lengan beban' +
          `<br>F = ${sig(r.loadWeight)} N × ${fixed(r.loadArm, 1)} m / ${fixed(r.effortArm, 1)} m = <b>${sig(r.effort)} N</b>` +
          `<br>KM = W / F = lengan kuasa / lengan beban = <b>${sig(r.advantage)}</b> ${cmp === 0 ? '(tepat 1)' : `${relation(cmp, true)} 1`}`,
        items: [
          { label: 'Berat beban (W)', value: sig(r.loadWeight), unit: 'N' },
          { label: 'Gaya kuasa (F)', value: sig(r.effort), unit: 'N' },
          { label: 'Lengan beban', value: fixed(r.loadArm, 1), unit: 'm' },
          { label: 'Lengan kuasa', value: fixed(r.effortArm, 1), unit: 'm' },
          { label: 'Keuntungan mekanis (KM)', value: sig(r.advantage) },
          { label: 'Gerak beban bila titik kuasa bergerak 1 cm', value: sig(1 / r.advantage), unit: 'cm' },
        ],
        note:
          `${status} ${second} ` +
          `Tuas dan lengannya digambar sesuai skala. Tumpu dianggap engsel, jadi bisa menahan tuas ke atas maupun ke bawah. Panjang panah dibandingkan dengan panah berat beban yang panjangnya selalu sama. Panah yang sangat pendek berarti gayanya kecil. ${ROUNDING_NOTE}`,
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
