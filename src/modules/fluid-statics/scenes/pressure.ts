// Menengah level: pressure in a liquid under a piston. Total pressure = atmosphere + piston part (F/A, the same
// at every depth: Pascal) + depth part (rho g h). The tank is a turnable 3D
// picture, the graph stays flat. Static scene: only redraws when a slider changes or the picture is turned.
import { STANDARD_ATMOSPHERE } from '../../../core/physics/constants';
import { gaugePressure, hydrostaticPressure, pistonPressure } from '../../../core/physics/fluid';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene, SceneContext } from '../../../core/types';
import { createPicture3d, forceArrow } from '../../../core/picture3d';
import type { Camera, Vec3 } from '../../../core/view3d';
import { findLiquid, glassTank, liquidColor, mountSvg, svgEl } from './view';
import type { Liquid } from './view';

/** Slider values of the menengah level (keys are the slider ids in manifest.ts). */
export interface PressureValues {
  liquid: string;
  depth: number;
  force: number;
}

/** Result of computePressure. All pressures in Pa. */
export interface PressureResult {
  fluid: Liquid;
  p0: number;
  piston: number;
  depthPart: number;
  bottomDepthPart: number;
  total: number;
}

/** Piston area, m^2 (100 cm^2). The piston is treated as massless. */
export const PISTON_AREA = 0.01;
/** Depth of the liquid column drawn, m. Keep in sync with the manifest depth slider maximum. */
export const COLUMN_DEPTH = 10;

// Drawing geometry (viewBox 0 0 400 300).
const TANK = { x0: 30, x1: 170 };
const SURFACE_Y = 70;
const FLOOR_Y = 270;
const PX_PER_M = (FLOOR_Y - SURFACE_Y) / COLUMN_DEPTH;
const TANK_DEPTH = 64;
const GRAPH = { x0: 232, x1: 384 };
// World units are px: x = 0 is the middle of the tank and y = 0 the middle of the liquid. The camera undoes the
// tilt for the front of the tank, so depths there line up with the flat graph in the first view.
const PITCH = 0.2;
const MID_Y = (SURFACE_Y + FLOOR_Y) / 2;
const MID_X = (TANK.x0 + TANK.x1) / 2;
const HALF = (TANK.x1 - TANK.x0) / 2;
const TOP = (FLOOR_Y - SURFACE_Y) / 2;

/** Pure physics for this scene: depth in m, piston force in N. All pressures in Pa. */
export function computePressure({ liquid, depth, force }: PressureValues): PressureResult {
  const fluid = findLiquid(liquid);
  if (!fluid) throw new RangeError(`Unknown liquid: ${liquid}`);
  const piston = pistonPressure(force, PISTON_AREA);
  const depthPart = gaugePressure(fluid.density, depth);
  const bottomDepthPart = gaugePressure(fluid.density, COLUMN_DEPTH);
  return {
    fluid,
    p0: STANDARD_ATMOSPHERE,
    piston,
    depthPart,
    bottomDepthPart,
    total: hydrostaticPressure(fluid.density, depth, { extra: piston }),
  };
}

const kPa = (pa: number, digits = 2) => formatFixed(pa / 1000, digits);
// Whole pascals, shown as kPa with 3 decimals, so the parts shown always add up to the total shown.
const kPa3 = (pa: number) => formatFixed(Math.round(pa) / 1000, 3);

export function createScene(host: HTMLElement, ctx: Partial<SceneContext> = {}): Scene<PressureValues> {
  const { root, svg } = mountSvg(host, 'Bak cairan di bawah piston dengan grafik tekanan terhadap kedalaman', ctx.reduceMotion ?? false);

  const probeLine = svgEl('line', { class: 'fs-dim', x2: GRAPH.x0 });
  const forceLabel = svgEl('text', { class: 'fs-strong', x: MID_X, y: 13, 'text-anchor': 'middle' });

  const pistonBand = svgEl('rect', { fill: '#fb923c', y: SURFACE_Y, x: GRAPH.x0, height: FLOOR_Y - SURFACE_Y });
  const depthBand = svgEl('polygon', { fill: '#38bdf8', 'fill-opacity': 0.75 });
  const probeBar = svgEl('rect', { fill: 'none', stroke: 'var(--c-stage-text)', 'stroke-width': 1.5, x: GRAPH.x0, height: 10 });
  const probeValue = svgEl('text', { class: 'fs-strong', 'text-anchor': 'end' });
  const bottomValue = svgEl('text', { class: 'fs-muted', y: FLOOR_Y + 14, 'text-anchor': 'end' });

  svg.append(
    forceLabel,
    pistonBand,
    depthBand,
    svgEl('path', { class: 'fs-axis', d: `M${GRAPH.x0},${SURFACE_Y - 6} V${FLOOR_Y} H${GRAPH.x1}` }),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0, y: SURFACE_Y - 12 }, 'Tekanan ukur vs kedalaman'),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0, y: FLOOR_Y + 14, 'text-anchor': 'middle' }, '0'),
    bottomValue,
    probeBar,
    probeValue,
    probeLine,
    svgEl('rect', { x: GRAPH.x0, y: 12, width: 9, height: 9, fill: '#fb923c' }),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0 + 13, y: 20 }, 'F/A (piston)'),
    svgEl('rect', { x: GRAPH.x0, y: 28, width: 9, height: 9, fill: '#38bdf8' }),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0 + 13, y: 36 }, 'ρ g h (kedalaman)'),
    svgEl('text', { class: 'fs-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Piston 100 cm², tak bermassa. Tekanan atmosfer tidak digambar.'),
  );

  let values: PressureValues | null = null;
  let calc: PressureResult | null = null;

  const camera: Camera = { cx: MID_X, cy: MID_Y - (TANK_DEPTH / 2) * Math.tan(PITCH), scale: 1 / Math.cos(PITCH), yaw: 0, pitch: PITCH };
  const picture = createPicture3d(svg, camera, (view) => {
    if (!values || !calc) return;
    const front = TANK_DEPTH / 2;
    const width = 2 * HALF;
    const probeY = TOP - values.depth * PX_PER_M;
    glassTank(view, [0, 7, 0], [width, 2 * TOP + 14, TANK_DEPTH]);
    view.box([0, 0, 0], [width - 2, 2 * TOP, TANK_DEPTH - 2], liquidColor(values.liquid), { opacity: 0.45, bias: -1000 });
    view.box([0, TOP + 7, 0], [width - 4, 14, TANK_DEPTH - 4], '#94a3b8', { bias: 200 });
    for (const m of [0, 5, 10]) {
      const y = TOP - m * PX_PER_M;
      view.line([[HALF, y, front], [HALF + 6, y, front]], '#94a3b8', 1, { bias: 400 });
      view.label([HALF + 6, y, front], 'fs-muted', `${m} m`, { dx: 3, dy: 4, anchor: 'start' });
    }

    // Force arrow on the piston: length proportional to F (slider maximum 1000 N is 30 units).
    forceArrow(view, [0, TOP + 15 + (values.force / 1000) * 30, 0], [0, -1, 0], (values.force / 1000) * 30, '#fb7185', '', 'fs-strong');

    // Pressure arrows on the probe point in all four directions with the same length (Pascal: equal in every direction).
    const length = 8 + 14 * (calc.piston + calc.depthPart) / (calc.piston + calc.bottomDepthPart || 1);
    const gap = 7;
    const dirs: [number, number][] = [[0, 1], [0, -1], [-1, 0], [1, 0]];
    // Up and down arrows are shortened (or hidden) so they never cross the piston, the floor or the caption.
    const room = [TOP - probeY - gap - 2, probeY + TOP - gap - 2, Infinity, Infinity];
    dirs.forEach(([dx, dy], i) => {
      const len = Math.min(length, room[i]);
      if (len >= 4) view.arrow([dx * (gap + len), probeY + dy * (gap + len), front], [dx * gap, probeY + dy * gap, front], '#facc15', 3, { bias: 500 });
    });
    const probe: Vec3 = [0, probeY, front];
    view.ball(probe, 5, '#e2e8f0', { bias: 500 });
    view.label(probe, 'fs-strong', `${formatFixed(values.depth, 1)} m`, { dx: -34, dy: 4, anchor: 'end' });

    // The dashed guide joins the probe to its bar in the flat graph.
    const seen = view.at(probe);
    probeLine.setAttribute('x1', (seen.x + 30).toFixed(1));
    probeLine.setAttribute('y1', seen.y.toFixed(1));
  }, 'fs-halo', { yaw: 0.3, pitch: [0.1, 0.5] });

  function draw(values: PressureValues, calc: PressureResult): void {
    const probeY = SURFACE_Y + values.depth * PX_PER_M;
    probeLine.setAttribute('y2', String(probeY));
    forceLabel.textContent = `F = ${formatNumber(values.force, 0)} N`;
    picture.redraw();

    // Graph: pressure axis scaled so the pressure at the bottom of the column fills the width.
    const maxGauge = calc.piston + calc.bottomDepthPart;
    const scale = (GRAPH.x1 - GRAPH.x0 - 40) / maxGauge;
    const pistonWidth = calc.piston * scale;
    const bottomWidth = maxGauge * scale;
    pistonBand.setAttribute('width', String(Math.max(0, pistonWidth)));
    depthBand.setAttribute(
      'points',
      [[GRAPH.x0 + pistonWidth, SURFACE_Y], [GRAPH.x0 + bottomWidth, FLOOR_Y], [GRAPH.x0 + pistonWidth, FLOOR_Y]]
        .map((p) => p.join(',')).join(' '),
    );
    const probeWidth = (calc.piston + calc.depthPart) * scale;
    probeBar.setAttribute('y', String(probeY - 5));
    probeBar.setAttribute('width', String(Math.max(1, probeWidth)));
    const labelX = Math.min(GRAPH.x1, GRAPH.x0 + probeWidth + 4 + 56);
    probeValue.setAttribute('x', String(labelX));
    // Near the surface the label would run into the graph title, so it moves below the bar.
    probeValue.setAttribute('y', String(values.depth < 1 ? probeY + 20 : probeY - 9));
    probeValue.textContent = `${kPa(calc.piston + calc.depthPart, 1)} kPa`;
    bottomValue.setAttribute('x', String(GRAPH.x1));
    bottomValue.textContent = `${kPa(maxGauge, 1)} kPa di 10 m`;
  }

  function readout(calc: PressureResult): Readout {
    const partsTotal = Math.round(calc.p0) + Math.round(calc.piston) + Math.round(calc.depthPart);
    return {
      formulaHtml:
        'P = P<sub>0</sub> + F/A + ρ g h<br>' +
        `P = ${kPa3(calc.p0)} + ${kPa3(calc.piston)} + ${kPa3(calc.depthPart)} = <b>${kPa3(partsTotal)}</b> kPa`,
      items: [
        { label: 'Tekanan atmosfer (P₀)', value: kPa3(calc.p0), unit: 'kPa' },
        { label: 'Tekanan piston (F/A)', value: kPa3(calc.piston), unit: 'kPa' },
        { label: 'Tekanan kedalaman (ρ g h)', value: kPa3(calc.depthPart), unit: 'kPa' },
        { label: 'Tekanan total (P)', value: kPa3(partsTotal), unit: 'kPa' },
        { label: 'Tekanan ukur (P − P₀)', value: kPa3(partsTotal - Math.round(calc.p0)), unit: 'kPa' },
        { label: 'Massa jenis cairan (ρ)', value: formatNumber(calc.fluid.density, 1), unit: 'kg/m³' },
      ],
      note: 'Tekanan dari piston sama besar di semua kedalaman (hukum Pascal); hanya bagian ρ g h yang bertambah dengan kedalaman. Tekanan bekerja ke segala arah.',
      done: true,
    };
  }

  return {
    update(next) {
      values = next;
      calc = computePressure(values);
      draw(values, calc);
      return readout(calc);
    },
    tick() {
      // tick() is only called after update(), so calc is set.
      return readout(calc as PressureResult);
    },
    reset() {
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
