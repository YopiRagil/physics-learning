// Lanjut level: a cube fully under water. The liquid pushes on its top and bottom faces; the difference is the
// buoyant force (Archimedes). Atmospheric pressure acts equally on both faces and cancels, so arrows show the
// liquid part only. Static scene: only redraws when a slider changes.
import { STANDARD_ATMOSPHERE, STANDARD_GRAVITY } from '../../../core/physics/constants';
import { floatState, hydrostaticPressure, releaseAcceleration, weight } from '../../../core/physics/fluid';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene, SceneContext } from '../../../core/types';
import type { FloatingState } from './float';
import { arrowPoints, findLiquid, liquidColor, mountSvg, subLabel, svgEl } from './view';
import type { Liquid } from './view';

/** Slider values of the lanjut level (keys are the slider ids in manifest.ts). */
export interface CubeValues {
  liquid: string;
  density: number;
  side: number;
  topDepth: number;
}

/** Result of computeCube. Pressures in Pa, forces in N. */
export interface CubeResult {
  fluid: Liquid;
  length: number;
  area: number;
  volume: number;
  pressureTop: number;
  pressureBottom: number;
  forceTop: number;
  forceBottom: number;
  gaugeTop: number;
  gaugeBottom: number;
  buoyancy: number;
  weight: number;
  acceleration: number;
  state: FloatingState;
}

/** Depth of the liquid column, m. The cube always fits: top depth (max 1.0 m) + side (max 0.5 m) <= 2.0 m. */
export const COLUMN_DEPTH = 2;

// Drawing geometry (viewBox 0 0 400 300). Left: true-scale tank. Right: enlarged cube with force arrows.
const TANK = { x0: 70, x1: 150 };
const SURFACE_Y = 70;
const FLOOR_Y = 270;
const PX_PER_M = (FLOOR_Y - SURFACE_Y) / COLUMN_DEPTH;
const BIG = { x: 215, y: 120, size: 90 };
const ARROW_MAX = 66;
const TEXT_MIN = 3;

/**
 * Pure physics for this scene: side in cm, topDepth in m, density in kg/m^3. Pressures in Pa, forces in N.
 * `gaugeTop`/`gaugeBottom` are the liquid parts (rho g h) that the arrows show.
 */
export function computeCube({ liquid, density, side, topDepth }: CubeValues): CubeResult {
  const fluid = findLiquid(liquid);
  if (!fluid) throw new RangeError(`Unknown liquid: ${liquid}`);
  const length = side / 100;
  const area = length * length;
  const volume = length * area;
  const pressureTop = hydrostaticPressure(fluid.density, topDepth);
  const pressureBottom = hydrostaticPressure(fluid.density, topDepth + length);
  const forceTop = pressureTop * area;
  const forceBottom = pressureBottom * area;
  const gaugeTop = (pressureTop - STANDARD_ATMOSPHERE) * area;
  const gaugeBottom = (pressureBottom - STANDARD_ATMOSPHERE) * area;
  return {
    fluid,
    length,
    area,
    volume,
    pressureTop,
    pressureBottom,
    forceTop,
    forceBottom,
    gaugeTop,
    gaugeBottom,
    buoyancy: forceBottom - forceTop,
    weight: weight(density, volume),
    acceleration: releaseAcceleration(density, fluid.density),
    state: floatState(density, fluid.density),
  };
}

const kPa = (pa: number, digits = 2) => formatFixed(pa / 1000, digits);
const FINAL: Record<FloatingState, string> = {
  terapung: 'naik lalu terapung',
  melayang: 'diam di tempat (melayang)',
  tenggelam: 'turun sampai dasar',
};

export function createScene(host: HTMLElement, ctx: Partial<SceneContext> = {}): Scene<CubeValues> {
  const { root, svg } = mountSvg(host, 'Kubus terbenam dengan gaya cairan pada sisi atas dan bawah', ctx.reduceMotion ?? false);

  const liquidRect = svgEl('rect', { class: 'fs-liquid', x: TANK.x0, y: SURFACE_Y, width: TANK.x1 - TANK.x0, height: FLOOR_Y - SURFACE_Y });
  const smallCube = svgEl('rect', { class: 'fs-cube', x: (TANK.x0 + TANK.x1) / 2, width: 0, height: 0 });
  const topDim = svgEl('line', { class: 'fs-dim', x1: TANK.x0 - 8, x2: TANK.x0 - 8, y1: SURFACE_Y });
  const topDimLabel = svgEl('text', { class: 'fs-muted' });
  const bigCube = svgEl('rect', { class: 'fs-cube', x: BIG.x, y: BIG.y, width: BIG.size, height: BIG.size, rx: 3 });

  const arrowTop = svgEl('polygon', { class: 'fs-buoy' });
  const arrowBottom = svgEl('polygon', { class: 'fs-buoy' });
  const arrowNet = svgEl('polygon', { fill: '#4ade80' });
  const arrowWeight = svgEl('polygon', { class: 'fs-weight' });
  const labelTop = subLabel('F', 'atas', { class: 'fs-strong' });
  const labelBottom = subLabel('F', 'bawah', { class: 'fs-strong' });
  const labelNet = subLabel('F', 'A', { class: 'fs-strong' });
  const labelWeight = svgEl('text', { class: 'fs-strong' }, 'W');

  svg.append(
    svgEl('text', { class: 'fs-muted', x: TANK.x0, y: 40 }, 'Letak kubus'),
    svgEl('text', { class: 'fs-muted', x: 190, y: 40 }, 'Gaya cairan (tanpa tekanan atmosfer)'),
    smallCube,
    liquidRect,
    svgEl('path', { class: 'fs-wall', d: `M${TANK.x0},${SURFACE_Y - 6} V${FLOOR_Y} H${TANK.x1} V${SURFACE_Y - 6}` }),
    svgEl('line', { class: 'fs-surface', x1: TANK.x0, y1: SURFACE_Y, x2: TANK.x1, y2: SURFACE_Y }),
    svgEl('text', { class: 'fs-muted', x: TANK.x0, y: FLOOR_Y + 14 }, 'Kedalaman cairan 2,0 m'),
    topDim,
    topDimLabel,
    bigCube,
    arrowTop,
    arrowBottom,
    arrowNet,
    arrowWeight,
    labelTop,
    labelBottom,
    labelNet,
    labelWeight,
    svgEl('text', { class: 'fs-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Satu skala untuk semua panah. Gaya sisi samping saling meniadakan.'),
  );

  let calc: CubeResult | null = null;

  const place = (el: SVGElement, x: number, y: number, anchor = 'start'): void => {
    el.setAttribute('x', String(x));
    el.setAttribute('y', String(y));
    el.setAttribute('text-anchor', anchor);
  };

  function draw(values: CubeValues, calc: CubeResult): void {
    liquidRect.setAttribute('fill', liquidColor(values.liquid));
    const topY = SURFACE_Y + values.topDepth * PX_PER_M;
    const sizePx = Math.max(4, calc.length * PX_PER_M);
    smallCube.setAttribute('y', String(topY));
    smallCube.setAttribute('x', String((TANK.x0 + TANK.x1) / 2 - sizePx / 2));
    smallCube.setAttribute('width', String(sizePx));
    smallCube.setAttribute('height', String(sizePx));
    topDim.setAttribute('y2', String(Math.max(SURFACE_Y, topY)));
    topDim.style.display = values.topDepth > 0 ? '' : 'none';
    topDimLabel.style.display = values.topDepth > 0 ? '' : 'none';
    topDimLabel.textContent = `h = ${formatFixed(values.topDepth, 1)} m`;
    place(topDimLabel, TANK.x0 - 12, SURFACE_Y + (topY - SURFACE_Y) / 2 + 4, 'end');

    // One scale for every arrow: the largest of the liquid force on the bottom face and the weight.
    const reference = Math.max(calc.gaugeBottom, calc.weight);
    const length = (force: number): number => (force > 0 ? Math.max(TEXT_MIN, (ARROW_MAX * force) / reference) : 0);
    const centerX = BIG.x + BIG.size / 2;
    const centerY = BIG.y + BIG.size / 2;
    const lenTop = length(calc.gaugeTop);
    const lenBottom = length(calc.gaugeBottom);
    const lenNet = length(calc.buoyancy);
    const lenWeight = length(calc.weight);
    arrowTop.setAttribute('points', lenTop ? arrowPoints(centerX - 8, BIG.y - lenTop, centerX - 8, BIG.y) : '');
    arrowBottom.setAttribute('points', arrowPoints(centerX - 8, BIG.y + BIG.size + lenBottom, centerX - 8, BIG.y + BIG.size));
    arrowNet.setAttribute('points', arrowPoints(centerX + 24, centerY, centerX + 24, centerY - lenNet));
    arrowWeight.setAttribute('points', arrowPoints(centerX - 24, centerY, centerX - 24, centerY + lenWeight));
    arrowTop.style.display = lenTop ? '' : 'none';
    labelTop.style.display = lenTop ? '' : 'none';
    place(labelTop, centerX - 16, BIG.y - Math.max(lenTop, 0) / 2 + 4, 'end');
    place(labelBottom, centerX + 2, BIG.y + BIG.size + lenBottom / 2 + 4);
    place(labelNet, centerX + 30, centerY - lenNet / 2 + 4);
    place(labelWeight, centerX - 32, centerY + lenWeight / 2 + 4, 'end');
  }

  function readout(calc: CubeResult): Readout {
    const fluid = calc.fluid;
    const direction = calc.acceleration > 1e-9 ? 'ke atas' : calc.acceleration < -1e-9 ? 'ke bawah' : 'nol';
    // Within the 0.5% tolerance the body counts as neutral: show zero instead of a tiny leftover.
    const neutral = calc.state === 'melayang';
    return {
      formulaHtml:
        'F<sub>A</sub> = F<sub>bawah</sub> − F<sub>atas</sub> = ρ g L³<br>' +
        `F<sub>A</sub> = ${formatNumber(fluid.density, 1)} · ${formatFixed(STANDARD_GRAVITY, 5)} · ${formatFixed(calc.length, 2)}³ = <b>${formatFixed(calc.buoyancy, 1)}</b> N`,
      items: [
        { label: 'Tekanan sisi atas (P₀ + ρ g h)', value: kPa(calc.pressureTop), unit: 'kPa' },
        { label: 'Tekanan sisi bawah (P₀ + ρ g (h + L))', value: kPa(calc.pressureBottom), unit: 'kPa' },
        { label: 'Gaya sisi atas (F atas)', value: formatNumber(calc.forceTop, 1), unit: 'N' },
        { label: 'Gaya sisi bawah (F bawah)', value: formatNumber(calc.forceBottom, 1), unit: 'N' },
        { label: 'Gaya apung (F_A)', value: formatFixed(calc.buoyancy, 1), unit: 'N' },
        { label: 'Gaya berat (W)', value: formatFixed(calc.weight, 1), unit: 'N' },
        { label: 'Percepatan sesaat saat dilepas (a)', value: neutral ? '≈ 0 (selisih massa jenis < 0,5%)' : `${formatFixed(Math.abs(calc.acceleration), 2)} (${direction})`, unit: 'm/s²' },
        { label: 'Akhirnya', value: FINAL[calc.state], unit: '' },
      ],
      note: 'Tekanan atmosfer bekerja sama besar di sisi atas dan bawah, jadi saling meniadakan. Percepatan sesaat memakai a = g (ρ cairan − ρ benda) / ρ benda dan mengabaikan hambatan cairan; nilainya tidak bergantung pada ukuran benda. Ini nilai model ideal (tanpa massa tambahan cairan); benda ringan sungguhan bergerak lebih pelan.',
      done: true,
    };
  }

  return {
    update(next) {
      calc = computeCube(next);
      draw(next, calc);
      return readout(calc);
    },
    tick() {
      // tick() is only called after update(), so calc is set.
      return readout(calc as CubeResult);
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
