// Dasar level: a 20 cm cube is let go in a liquid and rests where its density says it will.
// Animated in 3D: the cube is dropped just above the surface, bobs (or sinks) and settles; before it is played the picture shows
// the resting state. The resting state and its forces come from core/physics/fluid.ts. The way there is illustrative: weight and
// buoyancy at every moment, half the displaced mass moving along (added mass) and a simple linear drag.
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { buoyantForce, floatState, submergedFraction, weight } from '../../../core/physics/fluid';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, ReadoutItem, Scene, SceneContext } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { findLiquid, liquidColor, mountSvg, svgEl } from './view';
import type { Liquid } from './view';

export type FloatingState = 'terapung' | 'melayang' | 'tenggelam';

/** Slider values of the dasar level (keys are the slider ids in manifest.ts). */
export interface FloatValues {
  liquid: string;
  density: number;
}

/** Result of computeFloat. */
export interface FloatResult {
  state: FloatingState;
  fraction: number;
  volume: number;
  weight: number;
  buoyancy: number;
  normal: number;
  fluid: Liquid;
}

/** Side of the cube, m. Volume is 8 L. */
export const CUBE_SIDE = 0.2;

// Drawing geometry: world units are px and the liquid surface is at y = 0.
const CUBE_PX = 68;
const PX_PER_M = CUBE_PX / CUBE_SIDE;
const TANK = { width: 270, front: 62, top: 34, depth: 144 };
const ARROW_MAX = 34; // length of the weight arrow, px; the other forces scale against it

// The way to the resting state (illustrative)
const DROP = 0.02; // m, gap under the cube at the start
const SLOWER = 2; // the picture runs this many times slower than real time
const ADDED_MASS = 0.5; // share of the displaced mass that moves along
const DRAG_RATE = 3; // 1/s, while the cube touches the liquid
const LONGEST = 14; // s on screen

/** Pure physics for this scene: state, submerged fraction and forces (N) of the cube in the chosen liquid. */
export function computeFloat({ liquid, density }: FloatValues): FloatResult {
  const fluid = findLiquid(liquid);
  if (!fluid) throw new RangeError(`Unknown liquid: ${liquid}`);
  const volume = CUBE_SIDE ** 3;
  const state = floatState(density, fluid.density);
  // A neutral body is fully under water; a floating one displaces rho_b / rho_f of its volume.
  const fraction = state === 'terapung' ? submergedFraction(density, fluid.density) : 1;
  const w = weight(density, volume);
  const buoyancy = buoyantForce(fluid.density, fraction * volume);
  const normal = state === 'tenggelam' ? w - buoyancy : 0;
  return { state, fraction, volume, weight: w, buoyancy, normal, fluid };
}

/** Height of the middle of the cube above the surface at rest, m. */
function restingHeight(state: FloatingState, fraction: number): number {
  if (state === 'terapung') return CUBE_SIDE * (0.5 - fraction);
  if (state === 'melayang') return -TANK.depth / PX_PER_M / 2;
  return -TANK.depth / PX_PER_M + CUBE_SIDE / 2;
}

/** Part of the cube below the surface when its middle is at height y (m). */
const submerged = (y: number): number => Math.min(1, Math.max(0, 0.5 - y / CUBE_SIDE));

const STATE_TEXT: Record<FloatingState, string> = { terapung: 'Terapung', melayang: 'Melayang', tenggelam: 'Tenggelam' };
const COMPARE_HTML: Record<FloatingState, string> = { terapung: '&lt;', melayang: '≈', tenggelam: '&gt;' };

export function createScene(host: HTMLElement, ctx: Partial<SceneContext> = {}): Scene<FloatValues> {
  const { root, svg } = mountSvg(host, 'Kubus di dalam bak cairan dengan panah gaya berat dan gaya apung', ctx.reduceMotion ?? false);

  const picture = svgEl('g');
  const liquidLabel = svgEl('text', { class: 'fs-text', x: 10, y: 18 });
  const stateLabel = svgEl('text', { class: 'fs-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    liquidLabel,
    stateLabel,
    picture,
    svgEl('text', { class: 'fs-muted', x: 200, y: 296, 'text-anchor': 'middle' }, 'Kubus 20 cm (8 liter). Tangki cukup lebar, permukaan dianggap tetap.'),
  );

  let values: FloatValues | null = null;
  let calc: FloatResult | null = null;

  const camera: Camera = { cx: 200, cy: 114, scale: 1, yaw: -0.35, pitch: 0.28 };
  const view = createView3d(camera, (layer, cls, x, y, content, anchor = 'start') => {
    const text = svgEl('text', { class: cls, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor });
    const [base, low] = content.split('_');
    text.append(base);
    if (low) text.append(svgEl('tspan', { dy: 3, 'font-size': '75%' }, low));
    layer.append(text);
  });
  const orbit = attachOrbit(svg, camera, () => drawPicture());
  /** Seconds on screen since the drop; null before the run: the picture shows the resting state. */
  let time: number | null = null;
  let height = 0; // m, middle of the cube above the surface
  let speed = 0; // m/s, up
  let settled = true;

  function drop(): void {
    time = 0;
    height = CUBE_SIDE / 2 + DROP;
    speed = 0;
    settled = false;
  }

  /** Moves the cube on by dt seconds of real time. */
  function move(dt: number): void {
    if (!values || !calc) return;
    const floor = -TANK.depth / PX_PER_M + CUBE_SIDE / 2;
    const rest = restingHeight(calc.state, calc.fraction);
    const step = 0.001;
    for (let left = dt; left > 0; left -= step) {
      const wet = submerged(height);
      // a neutral body has no net force once it is under water
      const push = calc.state === 'melayang' ? values.density : calc.fluid.density;
      const mass = values.density + (wet > 0 ? ADDED_MASS * calc.fluid.density : 0);
      const acceleration = ((push * wet - values.density) * STANDARD_GRAVITY) / mass - (wet > 0 ? DRAG_RATE * speed : 0);
      speed += acceleration * step;
      height += speed * step;
      if (height <= floor) {
        height = floor;
        speed = 0;
        settled = true;
        return;
      }
      if (Math.abs(speed) < 0.004 && wet > 0 && (calc.state === 'melayang' || Math.abs(height - rest) < 0.0015)) {
        settled = true;
        return;
      }
    }
  }

  function drawPicture(): void {
    if (!values || !calc) return;
    const y = (time === null ? restingHeight(calc.state, calc.fraction) : height) * PX_PER_M;
    const resting = time === null || settled;
    const wet = resting ? calc.fraction : submerged(height);
    const color = liquidColor(values.liquid);
    const { width, front, top, depth } = TANK;
    const [x, z] = [width / 2, front];
    picture.replaceChildren();
    // tank: back and floor, then the liquid over the wet part of the cube, then the dry part, then the front edges
    const level = (h: number): Vec3[] => [[-x, h, -z], [x, h, -z], [x, h, z], [-x, h, z]];
    view.face(level(-depth), '#334155', { bias: -3000, stroke: '#64748b' });
    view.face([[-x, -depth, -z], [x, -depth, -z], [x, top, -z], [-x, top, -z]], '#1e293b', { bias: -3000, opacity: 0.6, stroke: '#64748b' });
    const half = CUBE_PX / 2;
    const waterline = Math.min(y + half, Math.max(y - half, 0));
    if (waterline > y - half + 0.05) view.box([0, (y - half + waterline) / 2, 0], [CUBE_PX, waterline - y + half, CUBE_PX], '#f97316', { bias: -2000 });
    view.face(level(0), color, { bias: -1000, opacity: 0.35, stroke: '#e2e8f0' });
    view.face([[-x, -depth, z], [x, -depth, z], [x, 0, z], [-x, 0, z]], color, { bias: -900, opacity: 0.32 });
    if (waterline < y + half - 0.05) view.box([0, (y + half + waterline) / 2, 0], [CUBE_PX, y + half - waterline, CUBE_PX], '#f97316', { bias: 0 });
    for (const [a, b] of [[-x, z], [x, z], [-x, -z], [x, -z]]) view.line([[a, -depth, b], [a, top, b]], '#94a3b8', 1.5, { bias: b > 0 ? 500 : -2900 });
    view.line([...level(top), level(top)[0]], '#94a3b8', 1.5, { bias: 500 });
    view.line([[-x, -depth, z], [x, -depth, z]], '#94a3b8', 1.5, { bias: 500 });

    // forces on the front of the cube; the buoyancy follows the part that is under water right now
    const buoyancy = resting ? calc.buoyancy : (calc.state === 'melayang' ? calc.weight : calc.fluid.density * calc.volume * STANDARD_GRAVITY) * wet;
    const f = half + 1;
    view.arrow([-24, y, f], [-24, y - ARROW_MAX, f], '#fb7185', 5, { bias: 900 });
    view.label([-24, y - ARROW_MAX / 2, f], 'fs-strong', 'W', { dx: -7, dy: 4, anchor: 'end' });
    const longest = 78;
    const wanted = (ARROW_MAX * buoyancy) / calc.weight;
    const up = Math.min(longest, wanted);
    if (up > 1) {
      view.arrow([24, y, f], [24, y + up, f], '#facc15', 5, { bias: 900 });
      view.label([24, y + up, f], 'fs-strong', wanted > longest ? 'F_A (dipotong)' : 'F_A', { dx: wanted > longest ? 8 : 0, dy: wanted > longest ? 10 : -5, anchor: wanted > longest ? 'start' : 'middle' });
    }
    if (calc.normal > 0 && resting) {
      const n = (ARROW_MAX * calc.normal) / calc.weight;
      view.arrow([0, y - half, f], [0, y - half + n, f], '#4ade80', 5, { bias: 950 });
      view.label([0, y - half + n / 2, f], 'fs-strong', 'N', { dx: -7, dy: 4, anchor: 'end' });
    }
    view.paint(picture);
    if (time !== null && !settled) {
      stateLabel.textContent = `${formatNumber(wet * 100, 0)}% tercelup · diperlambat ${SLOWER}×`;
    } else {
      stateLabel.textContent = calc.state === 'terapung' ? `${STATE_TEXT.terapung} · ${formatNumber(calc.fraction * 100, 0)}% tercelup` : STATE_TEXT[calc.state];
    }
  }

  function draw(): void {
    if (!calc) return;
    liquidLabel.textContent = `${calc.fluid.name} · ρ = ${formatNumber(calc.fluid.density, 1)} kg/m³`;
    drawPicture();
  }

  function readout(values: FloatValues, calc: FloatResult): Readout {
    const rhoLiquid = formatNumber(calc.fluid.density, 1);
    const rhoObject = formatNumber(values.density, 0);
    const notes: Record<FloatingState, string> = {
      terapung: `Massa jenis benda lebih kecil dari massa jenis cairan, jadi benda terapung. Gaya apung sama dengan gaya berat, dan hanya ${formatNumber(calc.fraction * 100, 0)}% volume benda yang tercelup.`,
      melayang: 'Massa jenis benda hampir sama dengan massa jenis cairan (selisih kurang dari 0,5% dianggap sama), jadi benda diam di kedalaman mana pun: melayang. Gaya berat dan gaya apung dianggap seimbang.',
      tenggelam: 'Massa jenis benda lebih besar dari massa jenis cairan. Gaya apung lebih kecil dari gaya berat, jadi benda tenggelam sampai dasar dan ditahan dasar dengan gaya normal N.',
    };
    const items: ReadoutItem[] = [
      { label: 'Keadaan', value: STATE_TEXT[calc.state], unit: '' },
      { label: 'Massa jenis benda', value: rhoObject, unit: 'kg/m³' },
      { label: 'Massa jenis cairan', value: rhoLiquid, unit: 'kg/m³' },
      { label: 'Gaya berat (W)', value: formatFixed(calc.weight, 1), unit: 'N' },
      { label: 'Gaya apung (F_A)', value: formatFixed(calc.buoyancy, 1), unit: 'N' },
    ];
    if (calc.normal > 0) items.push({ label: 'Gaya dari dasar (N)', value: formatFixed(calc.normal, 1), unit: 'N' });
    return {
      formulaHtml:
        `ρ<sub>benda</sub> = ${rhoObject} kg/m³ ${COMPARE_HTML[calc.state]} ` +
        `ρ<sub>cairan</sub> = ${rhoLiquid} kg/m³ → <b>${STATE_TEXT[calc.state]}</b>`,
      items,
      note: `${notes[calc.state]} (g = ${formatFixed(STANDARD_GRAVITY, 2)} m/s². Gerak saat kubus dilepas hanya ilustrasi: hambatan cairan disederhanakan.)`,
    };
  }

  return {
    update(next) {
      values = next;
      calc = computeFloat(values);
      time = null;
      draw();
      return readout(values, calc);
    },
    tick(dt) {
      if (time === null) drop();
      time = (time ?? 0) + dt;
      if (!settled) move(dt / SLOWER);
      if (time >= LONGEST) settled = true;
      drawPicture();
      // tick() is only called after update(), so values and calc are set.
      return { ...readout(values as FloatValues, calc as FloatResult), done: settled };
    },
    reset() {
      time = null;
      orbit.reset();
      drawPicture();
    },
    destroy() {
      root.remove();
    },
  };
}
