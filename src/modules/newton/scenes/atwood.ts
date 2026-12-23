// Lanjut level: block m1 on a table with friction, pulled by a hanging block m2 over a massless pulley.
// a = (m2 g - mu m1 g) / (m1 + m2), T = m2 (g - a). Both blocks move the same distance s = a t^2 / 2.
import { connectedBlocks, timeToTravel } from '../../../core/physics/newton';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d, floor, forceArrow } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, mountSvg } from './view';

export const DROP_M = 1.5; // distance m2 may fall before the run ends
const PX_PER_M = 45;
// World px: x from the middle of the stage, y up from the floor.
const TABLE = { x0: -170, x1: 82, top: 166, thickness: 14, depth: 70 };
const PULLEY = { x: 90, y: 170, r: 10 }; // top of the pulley is at the height of the rope on the table
const STRING_X = PULLEY.x + PULLEY.r;
const ROPE_Y = PULLEY.y + PULLEY.r;
const M2_TOP_START = 142;
const M1_RIGHT_START = -60;
const M1 = { width: 44, height: 28 };
const M2_SIZE = 36;
const ARROW_MAX = 56;

/** Pure physics for this scene: masses in kg, mu (no unit). Returns connectedBlocks() plus `duration` (s). */
export function computeAtwood({ m1, m2, mu }: { m1: number; m2: number; mu: number }) {
  const result = connectedBlocks({ m1, m2, mu });
  return { ...result, duration: result.moves ? timeToTravel(DROP_M, 0, result.acceleration) : Infinity };
}

export interface AtwoodValues {
  m1: number;
  m2: number;
  mu: number;
}

export function createScene(host: HTMLElement): Scene<AtwoodValues> {
  const { root, svg } = mountSvg(host, 'Balok di meja ditarik beban yang menggantung lewat tali dan katrol');

  const stateLabel = svgEl('text', { class: 'nw-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const timeLabel = svgEl('text', { class: 'nw-muted', x: 390, y: 34, 'text-anchor': 'end' });
  const info = svgEl('text', { class: 'nw-muted', x: 10, y: 18 });

  svg.append(
    info,
    stateLabel,
    timeLabel,
    svgEl('text', { class: 'nw-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Tali dan katrol tak bermassa. Satu skala untuk semua panah.'),
  );
  const picture = createPicture3d(svg, { cx: 200, cy: 250, scale: 1, yaw: -0.25, pitch: 0.25 }, (view) => {
    const travelled = motion().s * PX_PER_M;
    const right = M1_RIGHT_START + travelled;
    const top2 = M2_TOP_START - travelled;
    floor(view, -182, 180, 0, 110, COLORS.ground);
    const { x0, x1, top, thickness, depth } = TABLE;
    const legHeight = top - thickness;
    for (const x of [x0 + 12, x1 - 14]) for (const z of [-depth / 2 + 8, depth / 2 - 8]) view.box([x, legHeight / 2, z], [9, legHeight, 9], COLORS.table, { bias: -300 });
    view.box([(x0 + x1) / 2, top - thickness / 2, 0], [x1 - x0, thickness, depth], COLORS.table, { bias: -200 });
    for (const z of [-6, 6]) view.line([[x1, top - 5, z], [PULLEY.x, PULLEY.y, z]], '#94a3b8', 3, { bias: z > 0 ? 20 : -20 });
    view.wheel([PULLEY.x, PULLEY.y, 0], PULLEY.r, 7, '#cbd5e1', { turn: -travelled / PULLEY.r });
    const bend: Vec3[] = Array.from({ length: 9 }, (_, i) => [PULLEY.x + PULLEY.r * Math.sin((i * Math.PI) / 16), PULLEY.y + PULLEY.r * Math.cos((i * Math.PI) / 16), 0]);
    view.line([[right, ROPE_Y, 0], ...bend, [STRING_X, top2, 0]], COLORS.string, 1.8, { bias: 30 });
    view.box([right - M1.width / 2, top + M1.height / 2, 0], [M1.width, M1.height, 34], COLORS.block);
    view.box([STRING_X, top2 - M2_SIZE / 2, 0], [M2_SIZE, M2_SIZE, M2_SIZE], COLORS.blockB);
    view.label([right - M1.width / 2, top + M1.height / 2, 17], 'nw-strong', `${formatNumber(values.m1, 0)} kg`, { dy: 4 });
    view.label([STRING_X, top2 - M2_SIZE / 2, M2_SIZE / 2], 'nw-strong', `${formatNumber(values.m2, 0)} kg`, { dy: 4 });

    const scale = ARROW_MAX / Math.max(calc.tension, calc.friction, calc.pull, 1e-9);
    // m1: tension pulls right (toward the pulley), friction acts left from the table contact.
    forceArrow(view, [right, ROPE_Y, 0], [1, 0, 0], calc.tension * scale, COLORS.tension, 'T', 'nw-strong');
    forceArrow(view, [right - M1.width, top + 3, 0], [-1, 0, 0], calc.friction * scale, COLORS.friction, 'f', 'nw-strong');
    // m2: tension pulls up, weight pulls down, drawn beside the block from the height of its center.
    const beside: Vec3 = [STRING_X + 26, top2 - M2_SIZE / 2, 0];
    forceArrow(view, beside, [0, 1, 0], calc.tension * scale, COLORS.tension, 'T', 'nw-strong');
    forceArrow(view, beside, [0, -1, 0], calc.pull * scale, COLORS.weight, 'W₂', 'nw-strong');
  }, 'nw-halo', { pitch: [0.1, 1.2] });

  let values: AtwoodValues;
  let calc: ReturnType<typeof computeAtwood>;
  let t = 0;
  let done = false;

  function motion() {
    if (!calc.moves) return { time: 0, s: 0, v: 0, reached: false };
    const reached = t >= calc.duration;
    const time = reached ? calc.duration : t;
    return { time, s: reached ? DROP_M : 0.5 * calc.acceleration * time * time, v: calc.acceleration * time, reached };
  }

  function draw() {
    picture.redraw();
    info.textContent = `μ = ${formatFixed(values.mu, 2)}`;
    stateLabel.textContent = calc.moves ? 'Bergerak' : 'Diam';
    timeLabel.textContent = `t = ${formatFixed(motion().time, 2)} s`;
  }

  function readout() {
    const { time, s, v, reached } = motion();
    done = reached || !calc.moves; // a system held by friction has nothing to animate
    const f = (n: number) => formatFixed(n, 2);
    const g = formatFixed(STANDARD_GRAVITY, 5);
    const formulaHtml = calc.moves
      ? 'a = (m<sub>2</sub> g − μ m<sub>1</sub> g) / (m<sub>1</sub> + m<sub>2</sub>)<br>' +
        `a = (${formatNumber(values.m2, 0)} · ${g} − ${formatFixed(values.mu, 2)} · ${formatNumber(values.m1, 0)} · ${g}) / (${formatNumber(values.m1, 0)} + ${formatNumber(values.m2, 0)}) = <b>${f(calc.acceleration)}</b> m/s²`
      : `m<sub>2</sub> g = ${f(calc.pull)} N ≤ μ m<sub>1</sub> g = ${f(calc.maxFriction)} N → <b>diam</b>, a = 0`;
    let note: string = calc.moves
      ? 'Tali yang sama menarik kedua balok dengan tegangan T. Balok m₁ dipercepat oleh T dikurangi gesekan, balok m₂ oleh berat dikurangi T. Menjumlahkan kedua persamaan, T saling menghilang dan memberi a. Pasangan aksi-reaksi: tali menarik balok dan balok menarik tali dengan gaya sama besar.'
      : 'Berat m₂ belum cukup untuk mengalahkan gesekan statis maksimum pada m₁, jadi sistem diam. Gesekan statis sebesar berat m₂ menahan balok, dan tali menegang dengan T = m₂ g.';
    if (reached) note = `Balok m₂ turun ${DROP_M} m dan mencapai batas. ${note}`;
    else if (calc.moves && time === 0) note = `Tekan Mulai untuk melepas sistem. ${note}`;
    return {
      formulaHtml,
      items: [
        { label: 'Percepatan (a)', value: f(calc.acceleration), unit: 'm/s²' },
        { label: 'Tegangan tali (T)', value: f(calc.tension), unit: 'N' },
        { label: 'Berat m₂ (W₂ = m₂ g)', value: f(calc.pull), unit: 'N' },
        { label: 'Gesekan pada m₁ (f)', value: f(calc.friction), unit: 'N' },
        { label: 'Gesekan maksimum (μ m₁ g)', value: f(calc.maxFriction), unit: 'N' },
        { label: 'Kecepatan (v)', value: f(v), unit: 'm/s' },
        { label: 'Jarak tempuh (s)', value: f(s), unit: 'm' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: AtwoodValues) {
      values = next;
      calc = computeAtwood(values);
      t = 0;
      done = false;
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done && calc.moves) {
        t += dt;
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
