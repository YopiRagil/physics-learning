// Dasar level: a 2 m lever in balance, drawn to scale (150 px per metre) for the three lever classes, with the fulcrum, the load,
// the weight and effort arrows and both arms as dimension lines. Arrow lengths are proportional to force relative to the weight
// (the weight arrow has a fixed length); the effort arrow is capped and the stage says so. Numbers come from
// core/physics/simple-machines.ts. Animated in 3D: the lever slowly lifts the load and lets it down again; both vertical forces
// lose the same cos(turn) of their arms, so the effort does not change on the way.
import { LEVER_LENGTH, lever, type LeverClass } from '../../../core/physics/simple-machines';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, ROUNDING_NOTE, compareToOne, fixed, mountSvg, relation, rich, sig } from './view';

export interface LeverValues {
  /** Lever class: "1", "2" or "3". */
  kind: string | number;
  /** Load mass, kg. */
  load: number;
  /** Load arm (class 1 and 2) or effort arm (class 3), m. */
  arm: number;
}

const PX_PER_M = 150;
const HALF = 5;
/** Height of the lever above the floor, px. */
const FLOOR = 55;
/** Length of the weight arrow and the longest effort arrow, px. */
const WEIGHT_PX = 34;
const EFFORT_MAX_PX = 66;
/** Largest turn of the lever, rad, and the time of one lift and return, s. */
const LIFT = (7 * Math.PI) / 180;
const PERIOD = 6;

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
  let time = 0;
  let values: LeverValues;
  const camera: Camera = { cx: 200, cy: 158, scale: 1, yaw: 0, pitch: 0.34 };
  const view = createView3d(camera, rich);
  const orbit = attachOrbit(svg, camera, () => draw());

  function draw(): void {
    const kind = kindOf(values.kind);
    const r = lever(kind, values.load, Math.round(values.arm * 10) / 10);
    const cmp = compareToOne(r.advantage);
    layer.replaceChildren();
    rich(layer, 'sm-strong', 8, 15, `Tuas kelas ${kind}: ${KINDS[kind].layout}`);
    rich(layer, 'sm-muted', 8, 30, `Contoh: ${KINDS[kind].examples}`);

    // positions along the lever from its middle, px
    const at = (m: number) => (m - LEVER_LENGTH / 2) * PX_PER_M;
    const fulcrum = kind === 1 ? at(r.loadArm) : at(0);
    const load = kind === 1 ? at(0) : at(r.loadArm);
    const effort = kind === 1 ? at(LEVER_LENGTH) : at(r.effortArm);
    const turn = (LIFT * (1 - Math.cos((2 * Math.PI * time) / PERIOD))) / 2;
    // the load always goes up: on class 1 the left side rises, on class 2 and 3 the right side
    const signed = kind === 1 ? -turn : turn;
    const on = (x: number, lift: number, z = 0): Vec3 => [
      fulcrum + (x - fulcrum) * Math.cos(signed) - lift * Math.sin(signed),
      (x - fulcrum) * Math.sin(signed) + lift * Math.cos(signed),
      z,
    ];
    view.face([[-170, -FLOOR, -40], [170, -FLOOR, -40], [170, -FLOOR, 148], [-170, -FLOOR, 148]], '#1e293b', { bias: -2000, stroke: '#475569' });
    view.prism([[fulcrum, -HALF], [fulcrum - 15, -FLOOR], [fulcrum + 15, -FLOOR]], 0, 28, COLORS.fulcrum, { bias: -300 });
    view.box(on(0, 0), [LEVER_LENGTH * PX_PER_M + 8, 2 * HALF, 24], '#94a3b8', { turn: signed, bias: -100 });
    view.wheel([fulcrum, 0, 13], 4, 3, COLORS.fulcrum, { bias: 200 });

    // load box (its height grows with the mass) and its weight
    const boxH = 14 + (16 * values.load) / 100;
    view.box(on(load, HALF + boxH / 2), [36, boxH, 24], COLORS.load, { turn: signed, bias: 100 });
    view.label(on(load, HALF + boxH / 2, 13), 'sm-box-text', `${values.load} kg`, { dy: 3 });
    const under = on(load, -HALF, 13);
    view.arrow(under, [under[0], under[1] - WEIGHT_PX, 13], COLORS.weight, 4, { bias: 500 });
    view.label([load, -FLOOR, 26], 'sm-text', `W = ${sig(r.loadWeight)} N`, { dy: 4, fill: COLORS.weight });

    // effort: down on class 1, up on class 2 and 3
    const wanted = (WEIGHT_PX * r.effort) / r.loadWeight;
    const capped = wanted > EFFORT_MAX_PX;
    const len = Math.min(wanted, EFFORT_MAX_PX);
    const hand = on(effort, HALF);
    const tail: Vec3 = [hand[0], hand[1] + len, 0];
    view.arrow(kind === 1 ? tail : hand, kind === 1 ? hand : tail, COLORS.effort, 4, { bias: 500 });
    view.label(tail, 'sm-text', `F = ${sig(r.effort)} N`, { dy: -6, fill: COLORS.effort });
    // arcs along which the load and the effort point travel
    for (const [x, color] of [[load, COLORS.weight], [effort, COLORS.effort]] as const) {
      const arc = Array.from({ length: 9 }, (_, i): Vec3 => {
        const a = ((kind === 1 ? -LIFT : LIFT) * i) / 8;
        return [fulcrum + (x - fulcrum) * Math.cos(a), (x - fulcrum) * Math.sin(a), 13];
      });
      view.line(arc, color, 1.2, { dash: '3 3', bias: 400 });
    }

    // arms as dimension lines on the floor in front of the lever
    const dimension = (x: number, z: number, text: string, color: string) => {
      view.line([[fulcrum, -FLOOR, z], [x, -FLOOR, z]], color, 1.3, { bias: -1000 });
      for (const end of [fulcrum, x]) view.line([[end, -FLOOR, z - 8], [end, -FLOOR, z + 8]], color, 1.3, { bias: -1000 });
      view.label([(fulcrum + x) / 2, -FLOOR, z], 'sm-muted', text, { dy: -5, fill: color });
    };
    dimension(load, 90, `lengan beban ${fixed(r.loadArm, 1)} m`, COLORS.weight);
    dimension(effort, 136, `lengan kuasa ${fixed(r.effortArm, 1)} m`, COLORS.effort);
    view.paint(layer);

    const km = `KM = ${sig(r.advantage)}`;
    const status = cmp > 0 ? `${km} > 1: gaya kuasa lebih kecil dari berat beban.` : cmp === 0 ? `${km}: tuas ini tidak mengubah besar gaya.` : `${km} < 1: gaya kuasa lebih besar dari berat beban.`;
    rich(layer, 'sm-muted', 200, 271, status, 'middle');
    const cm = (arm: number) => fixed(arm * Math.sin(turn) * 100, 1);
    rich(layer, 'sm-text', 200, 284, `Beban naik ${cm(r.loadArm)} cm, titik kuasa bergerak ${cm(r.effortArm)} cm`, 'middle');
    if (capped) rich(layer, 'sm-small', 200, 295, 'Panah F dipotong supaya muat; panjang sebenarnya lebih besar.', 'middle');
  }

  return {
    update(next: LeverValues) {
      values = next;
      time = 0;
      draw();
      const r = lever(kindOf(values.kind), values.load, Math.round(values.arm * 10) / 10);
      const cmp = compareToOne(r.advantage);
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
          `Tuas dan lengannya digambar sesuai skala. Beban diangkat pelan-pelan, jadi gaya kuasanya tetap sama selama bergerak. Tumpu dianggap engsel, jadi bisa menahan tuas ke atas maupun ke bawah. Panjang panah dibandingkan dengan panah berat beban yang panjangnya selalu sama. Panah yang sangat pendek berarti gayanya kecil. ${ROUNDING_NOTE}`,
      };
      return readout;
    },
    tick(dt) {
      time += dt;
      draw();
      return readout;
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
