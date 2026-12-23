// Lanjut level: Torricelli. A hole in the side of a tank at depth h gives a jet of speed sqrt(2 g h). The jet then
// falls as a horizontal projectile from the hole height, so its range is R = 2 sqrt(h (H - h)).
// Drops follow x = v t and fall = g t^2 / 2 exactly; the clock runs in real time.
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { jetFallTime, jetRange, torricelliSpeed } from '../../../core/physics/flow';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, createPicture3d, floor } from '../../../core/picture3d';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { findLiquid, glassTank, liquidColor, mountSvg } from './view';
import type { Liquid } from './view';

// Drawing geometry: world units are px, the floor is at y = 0 and x = 0 is the middle of the stage.
const PX_PER_M = 100;
const TANK = { x0: -120, x1: -30, depth: 70, rim: 14 };
const SPACING = 0.05; // s between drops leaving the hole
const MIN_DROPS = 6;

/** Slider values of the lanjut level (keys are the slider ids in manifest.ts). */
export interface JetValues {
  liquid: string;
  height: number;
  position: number;
}

/** Result of computeJet. Lengths in m, speed in m/s, time in s. */
export interface JetResult {
  fluid: Liquid;
  height: number;
  depth: number;
  heightAboveFloor: number;
  speed: number;
  fallTime: number;
  range: number;
  maxRange: number;
}

/** Pure physics for this scene: height (liquid height H, m) and position (hole depth as % of H). */
export function computeJet({ liquid, height, position }: JetValues): JetResult {
  const fluid = findLiquid(liquid);
  if (!fluid) throw new RangeError(`Unknown liquid: ${liquid}`);
  const depth = (height * position) / 100;
  const heightAboveFloor = height - depth;
  const speed = torricelliSpeed(depth);
  const fallTime = jetFallTime(heightAboveFloor);
  return {
    fluid,
    height,
    depth,
    heightAboveFloor,
    speed,
    fallTime,
    range: jetRange(depth, height),
    maxRange: height, // reached when the hole is halfway down
  };
}

export function createScene(host: HTMLElement): Scene<JetValues> {
  const { root, svg } = mountSvg(host, 'Tangki berlubang di sisinya dengan pancaran air yang jatuh membentuk parabola');

  let values: JetValues | null = null;
  let calc: JetResult | null = null;
  let age: number[] = []; // s since each drop left the hole

  /** The current result; update() always runs before any other scene method, so it is set by then. */
  function current(): JetResult {
    if (!calc) throw new Error('Scene used before update()');
    return calc;
  }

  /** Place of a drop `t` seconds after it left the hole. */
  const dropAt = ({ heightAboveFloor, speed }: JetResult, t: number): Vec3 => [
    TANK.x1 + speed * t * PX_PER_M,
    (heightAboveFloor - 0.5 * STANDARD_GRAVITY * t * t) * PX_PER_M,
    0,
  ];

  function seed(): void {
    const calc = current();
    const count = Math.max(MIN_DROPS, Math.round(calc.fallTime / SPACING));
    const spacing = calc.fallTime / count;
    age = Array.from({ length: count }, (_, i) => i * spacing);
  }

  const picture = createPicture3d(svg, { cx: 200, cy: 247, scale: 1, yaw: -0.15, pitch: 0.2 }, (view) => {
    if (!values || !calc) return;
    const result = calc;
    const { x0, x1, depth, rim } = TANK;
    const [middle, front] = [(x0 + x1) / 2, depth / 2];
    const surface = values.height * PX_PER_M;
    const hole = dropAt(result, 0);
    floor(view, -178, 190, 0, 100, '#334155');
    glassTank(view, [middle, (surface + rim) / 2, 0], [x1 - x0, surface + rim, depth]);
    view.box([middle, surface / 2, 0], [x1 - x0 - 2, surface, depth - 2], liquidColor(values.liquid), { opacity: 0.45, bias: -1000 });
    view.label([middle, surface + rim, 0], 'fd-text', `H = ${formatFixed(values.height, 2)} m`, { dy: -14 });
    view.line([[x0 - 8, surface, front], [x0 - 8, hole[1], front]], '#94a3b8', 1, { dash: '3 3', bias: 400 });
    view.label([x0 - 8, (surface + hole[1]) / 2, front], 'fd-muted', `h = ${formatFixed(result.depth, 2)} m`, { dx: -5, dy: 4, anchor: 'end' });

    // the hole in the side wall, the jet and its drops
    view.face(arc([0, 0, 0], 5).map(([c, s]): Vec3 => [x1, hole[1] + s, c]), '#0b1220', { bias: 420, stroke: '#94a3b8' });
    view.line(Array.from({ length: 25 }, (_, k) => dropAt(result, (result.fallTime * k) / 24)), liquidColor(values.liquid), 4, { opacity: 0.45, bias: 430 });
    for (const t of age) view.ball(dropAt(result, t), 3, '#e0f2fe', { bias: 440 });
    const arrowLength = Math.min(60, result.speed * 9);
    view.arrow([x1 + 6, hole[1] + 14, 0], [x1 + 6 + arrowLength, hole[1] + 14, 0], '#facc15', 4, { bias: 500 });

    // where the jet lands, and the farthest it could land from this height
    const landing: Vec3 = [x1 + result.range * PX_PER_M, 0, 0];
    view.face(arc(landing, 6, 0, 2 * Math.PI, 'level'), '#facc15', { bias: -900 });
    const farthest = x1 + result.maxRange * PX_PER_M;
    view.line([[farthest, 0, -20], [farthest, 0, 20]], '#e2e8f0', 1.5, { dash: '3 3', bias: -900 });
    view.label([landing[0], 0, 0], 'fd-strong', `R = ${formatFixed(result.range, 2)} m`, { dy: 17 });
    view.label([farthest, 0, 0], 'fd-muted', `R terjauh = H = ${formatFixed(result.maxRange, 2)} m`, { dy: 31 });
  }, 'fd-halo', { yaw: 0.2, pitch: [0.1, 0.26] });

  function readout(calc: JetResult): Readout {
    return {
      formulaHtml:
        'v = √(2 g h)<br>' +
        `v = √(2 · ${formatFixed(STANDARD_GRAVITY, 5)} · ${formatFixed(calc.depth, 2)}) = <b>${formatFixed(calc.speed, 2)}</b> m/s`,
      items: [
        { label: 'Kedalaman lubang (h)', value: formatFixed(calc.depth, 2), unit: 'm' },
        { label: 'Tinggi lubang di atas lantai (H − h)', value: formatFixed(calc.heightAboveFloor, 2), unit: 'm' },
        { label: 'Kecepatan pancaran (v)', value: formatFixed(calc.speed, 2), unit: 'm/s' },
        { label: 'Waktu jatuh (t)', value: formatFixed(calc.fallTime, 3), unit: 's' },
        { label: 'Jangkauan (R = 2√(h (H − h)))', value: formatFixed(calc.range, 2), unit: 'm' },
        { label: 'Jangkauan terjauh (R = H)', value: formatFixed(calc.maxRange, 2), unit: 'm' },
        { label: 'Massa jenis cairan (tidak memengaruhi v)', value: formatNumber(calc.fluid.density, 1), unit: 'kg/m³' },
      ],
      note: 'Kecepatan pancaran sama dengan kecepatan benda yang jatuh bebas setinggi h, dan tidak bergantung pada jenis cairan. Setelah keluar, pancaran bergerak seperti bola yang ditendang mendatar. Lubang di h dan di H − h memberi jangkauan sama. Tangki dianggap lebar sehingga permukaan tetap, dan tetes bergerak sesuai rumus dalam waktu nyata.',
    };
  }

  return {
    update(next) {
      values = next;
      calc = computeJet(next);
      seed();
      picture.redraw();
      return readout(calc);
    },
    tick(dt) {
      const result = current();
      for (let i = 0; i < age.length; i += 1) age[i] = (age[i] + dt) % result.fallTime;
      picture.redraw();
      return readout(result);
    },
    reset() {
      seed();
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
