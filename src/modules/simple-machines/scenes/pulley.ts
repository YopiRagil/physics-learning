// Lanjut level: a pulley system with n numbered rope segments that carry the moving block (n = 1: a single fixed pulley). The rope
// is drawn unrolled: ceil(n/2) fixed pulleys on the beam and floor(n/2) movable pulleys side by side, the pulled end always coming
// down from a fixed pulley, so n segments support the load. Arrow lengths are proportional to force relative to the weight.
// Every number comes from core/physics/simple-machines.ts. Static scene.
import { pulley } from '../../../core/physics/simple-machines';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, ROUNDING_NOTE, arrow, compareToOne, fixed, mountSvg, px, rich, sig } from './view';

export interface PulleyValues {
  /** Load mass, kg. */
  load: number;
  /** Rope segments that support the load. */
  segments: number;
  /** Overall efficiency, percent. */
  efficiency: number;
  /** Rise of the load, m. */
  height: number;
}

const CENTER_X = 128;
const R = 15;
const BEAM_Y = 44;
const FIXED_Y = 70;
const MOVING_Y = 158;
const BAR_Y = 182;
const PULL_Y = 128;
/** Length of the weight arrow, px. */
const WEIGHT_PX = 36;

function systemName(n: number): string {
  if (n === 1) return 'satu katrol tetap';
  if (n === 2) return 'satu katrol bergerak dan satu katrol tetap';
  return `${Math.ceil(n / 2)} katrol tetap dan ${Math.floor(n / 2)} katrol bergerak`;
}

export function createScene(host: HTMLElement): Scene<PulleyValues> {
  const { root, svg } = mountSvg(
    host,
    'Skema sistem katrol dengan bagian tali penopang bernomor, katrol tetap di atas, balok bergerak dengan beban, panah berat dan panah gaya kuasa, serta angka gaya, jarak tarik, dan usaha',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: PulleyValues) {
      const n = Math.round(values.segments);
      const eta = Math.round(values.efficiency) / 100;
      const h = Math.round(values.height);
      const r = pulley(values.load, n, eta, h);
      const lost = eta === 1 ? 0 : r.workIn - r.usefulWork;
      const cmp = compareToOne(r.advantage);
      layer.replaceChildren();

      rich(layer, 'sm-strong', 8, 15, `n = ${n} bagian tali penopang, beban ${values.load} kg`);
      rich(layer, 'sm-muted', 8, 30, `Skema: ${systemName(n)}`);

      // rope i (1..n) supports the load; rope n + 1 is the pulled end
      const first = CENTER_X - n * R;
      const ropeX = (i: number) => first + (i - 1) * 2 * R;
      const loadX = (ropeX(1) + ropeX(n)) / 2;
      const pullX = ropeX(n + 1);
      const barHalf = Math.max(14, (ropeX(n) - ropeX(1)) / 2 + 4);

      layer.append(svgEl('rect', { x: px(first - 16), y: BEAM_Y - 6, width: px(2 * R * n + 32), height: 6, fill: COLORS.body }));
      layer.append(svgEl('rect', { x: px(loadX - barHalf), y: BAR_Y, width: px(2 * barHalf), height: 5, rx: 2, fill: COLORS.body }));

      const wheel = (x: number, y: number, stemTo: number) => {
        layer.append(svgEl('circle', { cx: px(x), cy: y, r: R - 2, fill: COLORS.body, 'fill-opacity': 0.3, stroke: COLORS.body, 'stroke-width': 1.5 }));
        layer.append(svgEl('line', { x1: px(x), y1: y, x2: px(x), y2: stemTo, stroke: COLORS.body, 'stroke-width': 2.5 }));
        layer.append(svgEl('circle', { cx: px(x), cy: y, r: 2.5, fill: COLORS.body }));
      };
      // walk from the pulled end back to the fixed end: over a fixed pulley, under a movable one, ...
      let path = `M${px(pullX)} ${PULL_Y} L${px(pullX)} ${FIXED_Y}`;
      for (let i = n; i >= 1; i--) {
        const over = (n - i) % 2 === 0;
        const y = over ? FIXED_Y : MOVING_Y;
        wheel(ropeX(i) + R, y, over ? BEAM_Y : BAR_Y);
        path += ` A${R} ${R} 0 0 ${over ? 0 : 1} ${px(ropeX(i))} ${y}`;
        const last = i === 1;
        path += ` L${px(ropeX(i))} ${last ? (over ? BAR_Y : BEAM_Y) : over ? MOVING_Y : FIXED_Y}`;
      }
      layer.append(svgEl('path', { d: path, fill: 'none', stroke: COLORS.rope, 'stroke-width': 2 }));
      for (let i = 1; i <= n; i++) {
        layer.append(svgEl('circle', { cx: px(ropeX(i)), cy: 114, r: 7.5, fill: COLORS.rope }));
        layer.append(svgEl('text', { class: 'sm-box-text', x: px(ropeX(i)), y: 117.2, 'text-anchor': 'middle' }, String(i)));
      }

      // load and forces
      layer.append(svgEl('line', { x1: px(loadX), x2: px(loadX), y1: BAR_Y + 5, y2: 194, stroke: COLORS.body, 'stroke-width': 2.5 }));
      layer.append(svgEl('rect', { x: px(loadX - 19), y: 194, width: 38, height: 22, rx: 2, fill: COLORS.load }));
      layer.append(svgEl('text', { class: 'sm-box-text', x: px(loadX), y: 208.2, 'text-anchor': 'middle' }, `${values.load} kg`));
      arrow(layer, loadX, 216, loadX, 216 + WEIGHT_PX, COLORS.weight, 4);
      rich(layer, 'sm-strong', loadX - 9, 246, 'W', 'end', COLORS.weight);
      const lf = (WEIGHT_PX * r.effort) / r.loadWeight;
      arrow(layer, pullX, PULL_Y, pullX, PULL_Y + lf, COLORS.effort, 4);
      rich(layer, 'sm-strong', pullX + 9, PULL_Y + lf / 2 + 4, 'F', 'start', COLORS.effort);

      // numbers
      const rows: [string, string?][] = [
        [`W = ${sig(r.loadWeight)} N`, COLORS.weight],
        [`F ideal = ${sig(r.idealEffort)} N`],
        [`F nyata = ${sig(r.effort)} N`, COLORS.effort],
        [`KM = n η = ${sig(r.advantage)}`],
        [`Beban naik ${fixed(h, 0)} m`],
        [`Tali ditarik ${fixed(r.effortDistance, 0)} m`],
        [`Usaha berguna ${sig(r.usefulWork)} J`],
        [`Usaha kuasa ${sig(r.workIn)} J`],
        [`Efisiensi η = ${fixed(eta * 100, 0)} %`],
      ];
      rows.forEach(([text, color], i) => rich(layer, 'sm-text', 262, 66 + i * 18, text, 'start', color));

      const status =
        n === 1
          ? eta === 1
            ? `Katrol tetap tunggal hanya mengubah arah gaya: KM = ${sig(r.advantage)}.`
            : 'Katrol tetap mengubah arah gaya.'
          : cmp > 0
            ? `Gaya lebih kecil dari berat beban, dibayar dengan tarikan ${n} kali lebih panjang.`
            : `Rugi terlalu besar: gaya tidak berkurang, padahal tarikan ${n} kali lebih panjang.`;
      const work = eta === 1 ? 'Tanpa rugi, usaha kuasa sama dengan usaha berguna.' : 'Karena ada rugi, usaha kuasa lebih besar dari usaha berguna.';
      rich(layer, 'sm-muted', 200, 270, status, 'middle');
      // a single fixed pulley with losses: the second half of its sentence takes the second line, the work sentence stays in the note
      const fixedLoss = n === 1 && eta < 1 ? `Karena ada rugi, F lebih besar dari W: KM = ${sig(r.advantage)}.` : '';
      rich(layer, 'sm-muted', 200, 283, fixedLoss || work, 'middle');
      rich(layer, 'sm-small', 200, 295, 'Skema, tidak berskala. Angka menandai bagian tali penopang beban.', 'middle');

      readout = {
        formulaHtml:
          `F ideal = W / n = ${sig(r.loadWeight)} N / ${n} = <b>${sig(r.idealEffort)} N</b>` +
          `<br>F nyata = W / (n η) = ${sig(r.loadWeight)} N / (${n} × ${fixed(eta, 2)}) = <b>${sig(r.effort)} N</b>` +
          `<br>KM = n η = ${n} × ${fixed(eta, 2)} = <b>${sig(r.advantage)}</b>,  jarak tarik = n h = ${n} × ${h} m = <b>${fixed(r.effortDistance, 0)} m</b>` +
          `<br>usaha berguna = W h = <b>${sig(r.usefulWork)} J</b>,  usaha kuasa = F n h = <b>${sig(r.workIn)} J</b>`,
        items: [
          { label: 'Susunan', value: systemName(n) },
          { label: 'Berat beban (W)', value: sig(r.loadWeight), unit: 'N' },
          { label: 'Gaya kuasa ideal', value: sig(r.idealEffort), unit: 'N' },
          { label: 'Gaya kuasa nyata (F)', value: sig(r.effort), unit: 'N' },
          { label: 'Keuntungan mekanis (KM = n η)', value: sig(r.advantage) },
          { label: 'Jarak tarik tali (n h)', value: fixed(r.effortDistance, 0), unit: 'm' },
          { label: 'Usaha berguna (W h)', value: sig(r.usefulWork), unit: 'J' },
          { label: 'Usaha kuasa (F n h)', value: sig(r.workIn), unit: 'J' },
          { label: 'Usaha yang tidak berguna untuk beban', value: sig(lost), unit: 'J' },
        ],
        note:
          `${status} ${fixedLoss ? `${fixedLoss} ` : ''}${work} Efisiensi η adalah satu angka keseluruhan yang kamu pilih, bukan hasil hitungan gesekan tiap katrol. ` +
          `Panjang panah F dibandingkan dengan panah berat W yang panjangnya selalu sama. ${ROUNDING_NOTE}`,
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
