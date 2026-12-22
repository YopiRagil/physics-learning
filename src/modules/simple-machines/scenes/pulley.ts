// Lanjut level: a pulley system with n numbered rope segments that carry the moving block (n = 1: a single fixed pulley). The rope
// is drawn unrolled: ceil(n/2) fixed pulleys on the beam and floor(n/2) movable pulleys side by side, the pulled end always coming
// down from a fixed pulley, so n segments support the load. Arrow lengths are proportional to force relative to the weight.
// Every number comes from core/physics/simple-machines.ts. Animated in 3D: the load rises once while the pulled end travels n times
// as far on screen too, and every wheel turns with the rope that runs over it.
import { pulley } from '../../../core/physics/simple-machines';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, ROUNDING_NOTE, compareToOne, fixed, mountSvg, rich, sig } from './view';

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
// heights above the world origin, px (the beam is at the top)
const BEAM_Y = 0;
const FIXED_Y = -26;
const MOVING_Y = -114;
const BAR_Y = -138;
const PULL_Y = -84;
/** Length of the weight arrow, px. */
const WEIGHT_PX = 34;
/** The pulled end travels at most this far on screen, and the load at most RISE_MAX, px. */
const PULL_MAX = 100;
const RISE_MAX = 36;
const LIFT_TIME = 6; // s
const METAL = '#94a3b8';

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
  let time = 0;
  let values: PulleyValues;
  const camera: Camera = { cx: CENTER_X, cy: 50, scale: 1, yaw: 0, pitch: 0.16 };
  const view = createView3d(camera, rich);
  const orbit = attachOrbit(svg, camera, () => draw());

  function draw(): Readout {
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
      const part = Math.min(1, time / LIFT_TIME);
      const rise = part * Math.min(RISE_MAX, PULL_MAX / n);
      const first = -n * R;
      const ropeX = (i: number) => first + (i - 1) * 2 * R;
      const loadX = (ropeX(1) + ropeX(n)) / 2;
      const pullX = ropeX(n + 1);
      const barHalf = Math.max(14, (ropeX(n) - ropeX(1)) / 2 + 4);
      const movingY = MOVING_Y + rise;
      const barY = BAR_Y + rise;
      const pullY = PULL_Y - n * rise;

      view.box([0, BEAM_Y + 4, 0], [2 * R * n + 32, 8, 30], METAL);
      view.box([loadX, barY - 3, 0], [2 * barHalf, 6, 16], METAL);
      const rope = (points: Vec3[]) => view.line(points, COLORS.rope, 2, { bias: 100 });
      rope([[pullX, pullY, 0], [pullX, FIXED_Y, 0]]);
      for (let i = n; i >= 1; i--) {
        const over = (n - i) % 2 === 0;
        const y = over ? FIXED_Y : movingY;
        const x = ropeX(i) + R;
        view.box([x, (y + (over ? BEAM_Y : barY)) / 2, 0], [4, Math.abs(y - (over ? BEAM_Y : barY)), 12], METAL, { bias: -20 });
        // relative to its wheel, the rope between parts i and i + 1 moves i times as fast as the load
        view.wheel([x, y, 0], R - 1, 8, METAL, { turn: ((over ? -1 : 1) * i * rise) / R, bias: 20 });
        rope(Array.from({ length: 13 }, (_, k): Vec3 => [x + R * Math.cos((Math.PI * k) / 12), y + (over ? 1 : -1) * R * Math.sin((Math.PI * k) / 12), 0]));
        const end = i === 1 ? (over ? barY : BEAM_Y) : over ? movingY : FIXED_Y;
        rope([[ropeX(i), y, 0], [ropeX(i), end, 0]]);
      }

      // load and forces
      const boxTop = barY - 14;
      view.line([[loadX, barY - 6, 0], [loadX, boxTop, 0]], METAL, 2.5);
      view.box([loadX, boxTop - 11, 0], [38, 22, 26], COLORS.load);
      view.label([loadX, boxTop - 11, 14], 'sm-box-text', `${values.load} kg`, { dy: 3 });
      view.arrow([loadX, boxTop - 22, 0], [loadX, boxTop - 22 - WEIGHT_PX, 0], COLORS.weight, 4);
      view.label([loadX, boxTop - 22 - WEIGHT_PX / 2, 0], 'sm-strong', 'W', { dx: -9, dy: 4, anchor: 'end', fill: COLORS.weight });
      const lf = (WEIGHT_PX * r.effort) / r.loadWeight;
      view.arrow([pullX, pullY, 0], [pullX, pullY - lf, 0], COLORS.effort, 4, { bias: 100 });
      view.ball([pullX, pullY, 0], 4, COLORS.effort, { bias: 200 });
      view.label([pullX, pullY - lf / 2, 0], 'sm-strong', 'F', { dx: 9, dy: 4, anchor: 'start', fill: COLORS.effort });
      // numbers of the supporting parts, in the gap that stays free between both rows of wheels
      const tags = Array.from({ length: n }, (_, k) => view.at([ropeX(k + 1), -52, 0]));
      view.paint(layer);
      tags.forEach((q, k) => {
        layer.append(svgEl('circle', { cx: q.x.toFixed(1), cy: q.y.toFixed(1), r: 7, fill: COLORS.rope }));
        layer.append(svgEl('text', { class: 'sm-box-text', x: q.x.toFixed(1), y: (q.y + 3.2).toFixed(1), 'text-anchor': 'middle' }, String(k + 1)));
      });

      // numbers
      const rows: [string, string?][] = [
        [`W = ${sig(r.loadWeight)} N`, COLORS.weight],
        [`F ideal = ${sig(r.idealEffort)} N`],
        [`F nyata = ${sig(r.effort)} N`, COLORS.effort],
        [`KM = n η = ${sig(r.advantage)}`],
        [`Beban naik ${fixed(h * part, 1)} dari ${fixed(h, 0)} m`],
        [`Tali ditarik ${fixed(r.effortDistance * part, 1)} dari ${fixed(r.effortDistance, 0)} m`],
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

      return {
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
  }

  return {
    update(next: PulleyValues) {
      values = next;
      time = 0;
      readout = draw();
      return readout;
    },
    tick(dt) {
      time += dt;
      draw();
      return { ...readout, done: time >= LIFT_TIME };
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
