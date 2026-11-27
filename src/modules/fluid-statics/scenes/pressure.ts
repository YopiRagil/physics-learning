// Menengah level: pressure in a liquid under a piston. Total pressure = atmosphere + piston part (F/A, the same
// at every depth: Pascal) + depth part (rho g h). Static scene: only redraws when a slider changes.
import { STANDARD_ATMOSPHERE } from '../../../core/physics/constants';
import { gaugePressure, hydrostaticPressure, pistonPressure } from '../../../core/physics/fluid';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene, SceneContext } from '../../../core/types';
import { arrowPoints, findLiquid, liquidColor, mountSvg, svgEl } from './view';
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
const PROBE_X = 100;
const GRAPH = { x0: 232, x1: 384 };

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

  const liquidRect = svgEl('rect', { class: 'fs-liquid', x: TANK.x0, y: SURFACE_Y, width: TANK.x1 - TANK.x0, height: FLOOR_Y - SURFACE_Y });
  const piston = svgEl('rect', { x: TANK.x0 + 2, y: SURFACE_Y - 14, width: TANK.x1 - TANK.x0 - 4, height: 14, rx: 2, fill: 'var(--c-stage-muted)' });
  const forceArrow = svgEl('polygon', { class: 'fs-weight' });
  const forceLabel = svgEl('text', { class: 'fs-strong', x: TANK.x0 + 70, y: 18, 'text-anchor': 'middle' });
  const probe = svgEl('g');
  const probeArrows = [0, 1, 2, 3].map(() => svgEl('polygon', { class: 'fs-buoy' }));
  const depthLabel = svgEl('text', { class: 'fs-strong', x: PROBE_X - 34, y: 4, 'text-anchor': 'end' });
  probe.append(...probeArrows, depthLabel, svgEl('circle', { cx: PROBE_X, cy: 0, r: 5, fill: 'var(--c-stage-text)', stroke: 'var(--c-stage)', 'stroke-width': 1.5 }));
  const probeLine = svgEl('line', { class: 'fs-dim', x1: PROBE_X + 8, x2: GRAPH.x0 });

  const pistonBand = svgEl('rect', { fill: '#fb923c', y: SURFACE_Y, x: GRAPH.x0, height: FLOOR_Y - SURFACE_Y });
  const depthBand = svgEl('polygon', { fill: '#38bdf8', 'fill-opacity': 0.75 });
  const probeBar = svgEl('rect', { fill: 'none', stroke: 'var(--c-stage-text)', 'stroke-width': 1.5, x: GRAPH.x0, height: 10 });
  const probeValue = svgEl('text', { class: 'fs-strong', 'text-anchor': 'end' });
  const bottomValue = svgEl('text', { class: 'fs-muted', y: FLOOR_Y + 14, 'text-anchor': 'end' });

  const ticks = svgEl('g');
  for (const m of [0, 5, 10]) {
    const y = SURFACE_Y + m * PX_PER_M;
    ticks.append(
      svgEl('line', { class: 'fs-tick', x1: TANK.x1, y1: y, x2: TANK.x1 + 6, y2: y }),
      svgEl('text', { class: 'fs-muted', x: TANK.x1 + 9, y: y + 4 }, `${m} m`),
    );
  }

  svg.append(
    liquidRect,
    svgEl('path', { class: 'fs-wall', d: `M${TANK.x0},${SURFACE_Y - 14} V${FLOOR_Y} H${TANK.x1} V${SURFACE_Y - 14}` }),
    piston,
    forceArrow,
    forceLabel,
    ticks,
    pistonBand,
    depthBand,
    svgEl('path', { class: 'fs-axis', d: `M${GRAPH.x0},${SURFACE_Y - 6} V${FLOOR_Y} H${GRAPH.x1}` }),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0, y: SURFACE_Y - 12 }, 'Tekanan ukur vs kedalaman'),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0, y: FLOOR_Y + 14, 'text-anchor': 'middle' }, '0'),
    bottomValue,
    probeBar,
    probeValue,
    probeLine,
    probe,
    svgEl('rect', { x: GRAPH.x0, y: 12, width: 9, height: 9, fill: '#fb923c' }),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0 + 13, y: 20 }, 'F/A (piston)'),
    svgEl('rect', { x: GRAPH.x0, y: 28, width: 9, height: 9, fill: '#38bdf8' }),
    svgEl('text', { class: 'fs-muted', x: GRAPH.x0 + 13, y: 36 }, 'ρ g h (kedalaman)'),
    svgEl('text', { class: 'fs-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Piston 100 cm², tak bermassa. Tekanan atmosfer tidak digambar.'),
  );

  let values: PressureValues | null = null;
  let calc: PressureResult | null = null;

  function draw(values: PressureValues, calc: PressureResult): void {
    const probeY = SURFACE_Y + values.depth * PX_PER_M;
    liquidRect.setAttribute('fill', liquidColor(values.liquid));
    probe.style.transform = `translateY(${probeY}px)`;
    probeLine.setAttribute('y1', String(probeY));
    probeLine.setAttribute('y2', String(probeY));
    depthLabel.textContent = `${formatFixed(values.depth, 1)} m`;

    // Force arrow on the piston: length proportional to F (slider maximum 1000 N is 30 units).
    const arrowLength = (values.force / 1000) * 30;
    forceArrow.setAttribute('points', arrowLength >= 4 ? arrowPoints(TANK.x0 + 70, SURFACE_Y - 16 - arrowLength, TANK.x0 + 70, SURFACE_Y - 16, 6) : '');
    forceLabel.textContent = `F = ${formatNumber(values.force, 0)} N`;

    // Pressure arrows on the probe point in all four directions with the same length (Pascal: equal in every direction).
    const length = 8 + 14 * (calc.piston + calc.depthPart) / (calc.piston + calc.bottomDepthPart || 1);
    const gap = 7;
    const dirs: [number, number][] = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    // Up and down arrows are shortened (or hidden) so they never cross the piston, the floor or the caption.
    const room = [probeY - SURFACE_Y - gap - 2, FLOOR_Y - probeY - gap - 2, Infinity, Infinity];
    probeArrows.forEach((arrow, i) => {
      const [dx, dy] = dirs[i];
      const len = Math.min(length, room[i]);
      arrow.setAttribute(
        'points',
        len >= 4 ? arrowPoints(PROBE_X + dx * (gap + len), dy * (gap + len), PROBE_X + dx * gap, dy * gap, 3) : '',
      );
    });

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
