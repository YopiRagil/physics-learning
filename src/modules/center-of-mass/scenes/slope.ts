// Dasar level: a block on a tilted board. It tips when the vertical line through its centre of mass leaves the base.
import { baseMargin, tippingAcceleration, tippingAngle } from '../../../core/physics/center-of-mass';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, floor } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

interface Values {
  base: number;
  height: number;
  slope: number;
}

const DEG = Math.PI / 180;
/** Pixels per centimetre. */
const SCALE = 2.6;
/** Lower end of the board on the floor, px from the middle of the picture. */
const PIVOT = -100;
const BOARD = { length: 250, thickness: 6, depth: 62 };
const BLOCK_DEPTH = 46;
/** Distance along the board from the pivot to the lower edge of the block, px. */
const EDGE = 130;
const SLOW_MOTION = 0.3;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 243, scale: 1, yaw: 0.18, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Balok di atas papan miring dengan titik berat dan garis tegak lurus ke bawah', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.34, pitch: [0.08, 0.28] });
  let v: Values = { base: 10, height: 20, slope: 20 };
  let tip = 0;
  let speed = 0;

  const slope = () => v.slope * DEG;
  const difference = () => v.slope - tippingAngle(v.base, v.height) / DEG;
  const tips = () => difference() > 1e-9;

  const draw = (): Readout => {
    const a = slope();
    const turned = a + tip;
    const b = v.base * SCALE;
    const h = v.height * SCALE;
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    /** Point `along` the board from its lower end and `up` from its top face. */
    const board = (along: number, up: number): Vec3 => [PIVOT + along * cos - up * sin, along * sin + up * cos, 0];
    const corner = board(EDGE, 0);
    const centre: Vec3 = [
      corner[0] + (b / 2) * Math.cos(turned) - (h / 2) * Math.sin(turned),
      corner[1] + (b / 2) * Math.sin(turned) + (h / 2) * Math.cos(turned),
      0,
    ];
    const falling = tips();
    const colour = falling ? '#f87171' : '#4ade80';
    const margin = baseMargin(v.base, v.height, a);
    const critical = tippingAngle(v.base, v.height) / DEG;

    kit.clear();
    floor(view, -140, 160, 0, 86, '#475569');
    const prop = board(BOARD.length * 0.86, -BOARD.thickness);
    if (prop[1] > 3) view.box([prop[0], prop[1] / 2, 0], [10, prop[1], BOARD.depth - 14], '#64748b', { bias: -400 });
    view.box(board(BOARD.length / 2, -BOARD.thickness / 2), [BOARD.length, BOARD.thickness, BOARD.depth], '#a16207', { turn: a, bias: -200 });
    view.box(centre, [b, h, BLOCK_DEPTH], '#3b82f6', { turn: turned, opacity: 0.8 });
    // the edge it tips about, and the vertical through the centre of mass in the middle of the block
    view.line([[corner[0], corner[1], -BLOCK_DEPTH / 2], [corner[0], corner[1], BLOCK_DEPTH / 2]], colour, 2.5, { bias: 300 });
    view.ball(corner, 4, colour, { bias: 310 });
    view.line([centre, [centre[0], 0, 0]], colour, 2, { dash: '5 4', bias: 320 });
    view.ball(centre, 5.5, '#facc15', { bias: 330 });
    view.label(centre, 'k-text', 'titik berat', { dx: 10, dy: 4, anchor: 'start' });
    if (v.slope > 0) view.line(arc([PIVOT, 0, BOARD.depth / 2], 34, 0, a), '#e2e8f0', 1.2, { bias: 100 });
    view.label([PIVOT, 0, BOARD.depth / 2], 'k-strong', `${v.slope}°`, { dx: -8, dy: -8, anchor: 'end' });
    view.paint(kit.layer);
    const state = Math.abs(difference()) <= 1e-9 ? 'Tepat di batas terguling' : falling ? 'Garis berat keluar dari alas: terguling' : 'Garis berat masih di dalam alas: stabil';
    kit.text(200, 272, state, 'k-strong', 'middle', colour);
    kit.text(200, 290, `sudut kritis ${formatFixed(critical, 1)}°`, 'k-muted', 'middle');
    return {
      formulaHtml: `tan θ<sub>kritis</sub> = b / h = ${v.base} / ${v.height}, θ<sub>kritis</sub> = <b>${formatFixed(critical, 2)}°</b>`,
      items: [
        { label: 'Sudut kritis', value: formatFixed(critical, 2), unit: '°' },
        { label: 'Kemiringan papan', value: formatNumber(v.slope, 0), unit: '°' },
        { label: 'Jarak garis berat ke tepi bawah alas', value: formatFixed(margin, 2), unit: 'cm' },
        { label: 'Tinggi titik berat dari alas', value: formatFixed(v.height / 2, 1), unit: 'cm' },
      ],
      note: falling
        ? 'Tekan Mulai untuk melihat balok terguling (gerak lambat). Animasi berhenti saat sisi balok menyentuh papan.'
        : 'Papan dianggap cukup kasar, jadi balok tidak tergelincir. Jarak positif berarti garis berat masih di dalam alas.',
      done: !falling || tip >= Math.PI / 2,
    };
  };

  const restart = () => {
    tip = 0;
    speed = 0;
  };

  return {
    update(values) {
      v = values;
      restart();
      return draw();
    },
    tick(dt) {
      if (!tips()) return draw();
      if (tip >= Math.PI / 2) restart();
      const step = (dt * SLOW_MOTION) / 20;
      for (let i = 0; i < 20; i++) {
        speed += tippingAcceleration(v.base / 100, v.height / 100, slope(), tip) * step;
        tip = Math.min(Math.PI / 2, tip + speed * step);
      }
      return draw();
    },
    reset() {
      restart();
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
