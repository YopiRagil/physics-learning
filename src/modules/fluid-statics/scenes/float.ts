// Dasar level: a 20 cm cube is let go in a liquid and rests where its density says it will.
// Static scene: it shows the resting state; the cube glides there with a CSS transition only.
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { buoyantForce, floatState, submergedFraction, weight } from '../../../core/physics/fluid';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, ReadoutItem, Scene, SceneContext } from '../../../core/types';
import { arrowPoints, findLiquid, liquidColor, mountSvg, subLabel, svgEl } from './view';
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

// Drawing geometry (viewBox 0 0 400 300).
const TANK = { x0: 60, x1: 340, top: 60 };
const SURFACE_Y = 100;
const FLOOR_Y = 270;
const CUBE_PX = 68;
const CENTER_X = 200;
const ARROW_MAX = 34; // length of the weight arrow, drawing units; the other forces scale against it
const CENTER_Y = CUBE_PX / 2;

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

/** Top edge (drawing units) of the cube for a resting state. */
function cubeTop(state: FloatingState, fraction: number): number {
  if (state === 'terapung') return SURFACE_Y + fraction * CUBE_PX - CUBE_PX;
  if (state === 'melayang') return (SURFACE_Y + FLOOR_Y) / 2 - CUBE_PX / 2;
  return FLOOR_Y - CUBE_PX;
}

const STATE_TEXT: Record<FloatingState, string> = { terapung: 'Terapung', melayang: 'Melayang', tenggelam: 'Tenggelam' };
const COMPARE_HTML: Record<FloatingState, string> = { terapung: '&lt;', melayang: '≈', tenggelam: '&gt;' };

export function createScene(host: HTMLElement, ctx: Partial<SceneContext> = {}): Scene<FloatValues> {
  const { root, svg } = mountSvg(host, 'Kubus di dalam bak cairan dengan panah gaya berat dan gaya apung', ctx.reduceMotion ?? false);

  const liquidRect = svgEl('rect', { class: 'fs-liquid', x: TANK.x0, y: SURFACE_Y, width: TANK.x1 - TANK.x0, height: FLOOR_Y - SURFACE_Y });
  const cubeGroup = svgEl('g', { class: 'fs-glide' });
  cubeGroup.append(svgEl('rect', { class: 'fs-cube', x: CENTER_X - CUBE_PX / 2, y: 0, width: CUBE_PX, height: CUBE_PX, rx: 3 }));
  const arrowGroup = svgEl('g', { class: 'fs-glide' });
  const weightArrow = svgEl('polygon', { class: 'fs-weight' });
  const buoyArrow = svgEl('polygon', { class: 'fs-buoy' });
  const normalArrow = svgEl('polygon', { class: 'fs-normal' });
  const weightLabel = svgEl('text', { class: 'fs-strong' }, 'W');
  const buoyLabel = subLabel('F', 'A', { class: 'fs-strong', 'text-anchor': 'middle' });
  const normalLabel = svgEl('text', { class: 'fs-strong' }, 'N');
  arrowGroup.append(weightArrow, buoyArrow, normalArrow, weightLabel, buoyLabel, normalLabel);

  const liquidLabel = svgEl('text', { class: 'fs-text', x: 10, y: 18 });
  const stateLabel = svgEl('text', { class: 'fs-strong', x: 390, y: 18, 'text-anchor': 'end' });
  svg.append(
    liquidLabel,
    stateLabel,
    cubeGroup,
    liquidRect,
    svgEl('line', { class: 'fs-surface', x1: TANK.x0, y1: SURFACE_Y, x2: TANK.x1, y2: SURFACE_Y }),
    svgEl('path', { class: 'fs-wall', d: `M${TANK.x0},${TANK.top} V${FLOOR_Y} H${TANK.x1} V${TANK.top}` }),
    svgEl('text', { class: 'fs-muted', x: TANK.x1 - 6, y: SURFACE_Y - 6, 'text-anchor': 'end' }, 'permukaan cairan'),
    svgEl('text', { class: 'fs-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Kubus 20 cm (8 liter). Tangki cukup lebar, permukaan dianggap tetap.'),
    arrowGroup,
  );

  let values: FloatValues | null = null;
  let calc: FloatResult | null = null;

  function draw(values: FloatValues, calc: FloatResult): void {
    const top = cubeTop(calc.state, calc.fraction);
    for (const group of [cubeGroup, arrowGroup]) group.style.transform = `translateY(${top}px)`;
    liquidRect.setAttribute('fill', liquidColor(values.liquid));

    const lenWeight = ARROW_MAX;
    const lenBuoy = Math.max(3, (ARROW_MAX * calc.buoyancy) / calc.weight);
    const lenNormal = (ARROW_MAX * calc.normal) / calc.weight;
    weightArrow.setAttribute('points', arrowPoints(CENTER_X - 26, CENTER_Y, CENTER_X - 26, CENTER_Y + lenWeight));
    buoyArrow.setAttribute('points', arrowPoints(CENTER_X + 26, CENTER_Y, CENTER_X + 26, CENTER_Y - lenBuoy));
    weightLabel.setAttribute('x', String(CENTER_X - 33));
    weightLabel.setAttribute('y', String(CENTER_Y + lenWeight / 2 + 4));
    weightLabel.setAttribute('text-anchor', 'end');
    buoyLabel.setAttribute('x', String(CENTER_X + 26));
    buoyLabel.setAttribute('y', String(CENTER_Y - lenBuoy - 5));
    const sinking = calc.normal > 0;
    normalArrow.setAttribute('points', sinking ? arrowPoints(CENTER_X, CUBE_PX, CENTER_X, CUBE_PX - lenNormal) : '');
    normalArrow.style.display = sinking ? '' : 'none';
    normalLabel.style.display = sinking ? '' : 'none';
    normalLabel.setAttribute('x', String(CENTER_X - 7));
    normalLabel.setAttribute('y', String(CUBE_PX - lenNormal / 2 + 4));
    normalLabel.setAttribute('text-anchor', 'end');

    liquidLabel.textContent = `${calc.fluid.name} · ρ = ${formatNumber(calc.fluid.density, 1)} kg/m³`;
    stateLabel.textContent =
      calc.state === 'terapung'
        ? `${STATE_TEXT.terapung} · ${formatNumber(calc.fraction * 100, 0)}% tercelup`
        : STATE_TEXT[calc.state];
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
      note: `${notes[calc.state]} (g = ${formatFixed(STANDARD_GRAVITY, 2)} m/s².)`,
      done: true,
    };
  }

  return {
    update(next) {
      values = next;
      calc = computeFloat(values);
      draw(values, calc);
      return readout(values, calc);
    },
    tick() {
      // tick() is only called after update(), so values and calc are set.
      return readout(values as FloatValues, calc as FloatResult);
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
