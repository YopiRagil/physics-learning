// Lanjut level: Torricelli. A hole in the side of a tank at depth h gives a jet of speed sqrt(2 g h). The jet then
// falls as a horizontal projectile from the hole height, so its range is R = 2 sqrt(h (H - h)).
// Drops follow x = v t and fall = g t^2 / 2 exactly; the clock runs in real time.
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { jetFallTime, jetRange, torricelliSpeed } from '../../../core/physics/flow';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { findLiquid, liquidColor, mountSvg } from './view';
import type { Liquid } from './view';

const FLOOR_Y = 270;
const PX_PER_M = 100;
const TANK = { x0: 80, x1: 170 };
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

  const liquidRect = svgEl('rect', { x: TANK.x0, width: TANK.x1 - TANK.x0, 'fill-opacity': 0.35 });
  const wall = svgEl('path', { class: 'fd-wall' });
  const surfaceLine = svgEl('line', { class: 'fd-dim' });
  const hole = svgEl('rect', { fill: '#0b1220', width: 6, height: 8 });
  const path = svgEl('polyline', { fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
  const speedArrow = svgEl('polygon', { class: 'fd-arrow' });
  const depthDim = svgEl('line', { class: 'fd-dim', x1: TANK.x0 - 10, x2: TANK.x0 - 10 });
  const depthLabel = svgEl('text', { class: 'fd-muted', x: TANK.x0 - 14, 'text-anchor': 'end' });
  const maxMarker = svgEl('line', { class: 'fd-dim', y1: FLOOR_Y - 12, y2: FLOOR_Y + 6 });
  const maxLabel = svgEl('text', { class: 'fd-muted', 'text-anchor': 'middle', y: FLOOR_Y + 28 });
  const heightLabel = svgEl('text', { class: 'fd-text', 'text-anchor': 'middle' });
  const landing = svgEl('circle', { r: 4, fill: 'var(--c-force)', cy: FLOOR_Y });
  const landingLabel = svgEl('text', { class: 'fd-strong', 'text-anchor': 'middle', y: FLOOR_Y + 15 });
  const dots: SVGCircleElement[] = [];

  svg.append(
    liquidRect,
    wall,
    surfaceLine,
    svgEl('line', { class: 'fd-floor', x1: 20, y1: FLOOR_Y, x2: 395, y2: FLOOR_Y }),
    path,
    hole,
    speedArrow,
    depthDim,
    depthLabel,
    maxMarker,
    maxLabel,
    heightLabel,
    landing,
    landingLabel,
  );

  let calc: JetResult | null = null;
  let age: number[] = []; // s since each drop left the hole

  /** The current result; update() always runs before any other scene method, so it is set by then. */
  function current(): JetResult {
    if (!calc) throw new Error('Scene used before update()');
    return calc;
  }

  const holeY = (): number => FLOOR_Y - current().heightAboveFloor * PX_PER_M;

  function seed(): void {
    const calc = current();
    const count = Math.max(MIN_DROPS, Math.round(calc.fallTime / SPACING));
    const spacing = calc.fallTime / count;
    age = Array.from({ length: count }, (_, i) => i * spacing);
    while (dots.length < count) {
      const dot = svgEl('circle', { class: 'fd-dot', r: 2.6 });
      svg.append(dot);
      dots.push(dot);
    }
    dots.forEach((dot, i) => {
      dot.style.display = i < count ? '' : 'none';
    });
  }

  function renderDots(): void {
    const calc = current();
    const y0 = holeY();
    age.forEach((t, i) => {
      dots[i].setAttribute('cx', (TANK.x1 + calc.speed * t * PX_PER_M).toFixed(1));
      dots[i].setAttribute('cy', (y0 + 0.5 * STANDARD_GRAVITY * t * t * PX_PER_M).toFixed(1));
    });
  }

  function draw(values: JetValues, calc: JetResult): void {
    const surfaceY = FLOOR_Y - values.height * PX_PER_M;
    const y0 = holeY();
    liquidRect.setAttribute('y', String(surfaceY));
    liquidRect.setAttribute('height', String(FLOOR_Y - surfaceY));
    liquidRect.setAttribute('fill', liquidColor(values.liquid));
    wall.setAttribute('d', `M${TANK.x0},${surfaceY - 14} V${FLOOR_Y} H${TANK.x1} V${surfaceY - 14}`);
    surfaceLine.setAttribute('x1', String(TANK.x0 + 4));
    surfaceLine.setAttribute('x2', String(TANK.x1 - 4));
    surfaceLine.setAttribute('y1', String(surfaceY));
    surfaceLine.setAttribute('y2', String(surfaceY));
    hole.setAttribute('x', String(TANK.x1 - 3));
    hole.setAttribute('y', String(y0 - 4));

    const points: string[] = [];
    for (let k = 0; k <= 40; k += 1) {
      const t = (calc.fallTime * k) / 40;
      points.push(`${(TANK.x1 + calc.speed * t * PX_PER_M).toFixed(1)},${(y0 + 0.5 * STANDARD_GRAVITY * t * t * PX_PER_M).toFixed(1)}`);
    }
    path.setAttribute('points', points.join(' '));
    const arrowLength = Math.min(60, calc.speed * 9);
    speedArrow.setAttribute('points', arrowPoints(TANK.x1 + 6, y0 - 14, TANK.x1 + 6 + arrowLength, y0 - 14, 4));

    depthDim.setAttribute('y1', String(surfaceY));
    depthDim.setAttribute('y2', String(y0));
    depthLabel.setAttribute('y', String((surfaceY + y0) / 2 + 4));
    depthLabel.textContent = `h = ${formatFixed(calc.depth, 2)} m`;

    const landingX = TANK.x1 + calc.range * PX_PER_M;
    landing.setAttribute('cx', String(landingX));
    landingLabel.setAttribute('x', String(Math.min(355, landingX)));
    landingLabel.textContent = `R = ${formatFixed(calc.range, 2)} m`;
    const maxX = TANK.x1 + calc.maxRange * PX_PER_M;
    maxMarker.setAttribute('x1', String(maxX));
    maxMarker.setAttribute('x2', String(maxX));
    maxLabel.setAttribute('x', String(Math.min(340, maxX)));
    maxLabel.textContent = `R terjauh = H = ${formatFixed(calc.maxRange, 2)} m`;
    heightLabel.setAttribute('x', String((TANK.x0 + TANK.x1) / 2));
    heightLabel.setAttribute('y', String(surfaceY - 20));
    heightLabel.textContent = `H = ${formatFixed(values.height, 2)} m`;
    seed();
    renderDots();
  }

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
      calc = computeJet(next);
      draw(next, calc);
      return readout(calc);
    },
    tick(dt) {
      const result = current();
      for (let i = 0; i < age.length; i += 1) age[i] = (age[i] + dt) % result.fallTime;
      renderDots();
      return readout(result);
    },
    reset() {
      seed();
      renderDots();
    },
    destroy() {
      root.remove();
    },
  };
}
