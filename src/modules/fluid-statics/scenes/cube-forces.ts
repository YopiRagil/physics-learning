// Lanjut level: a cube fully under water. The liquid pushes on its top and bottom faces; the difference is the
// buoyant force (Archimedes). Atmospheric pressure acts equally on both faces and cancels, so arrows show the
// liquid part only. Static scene: only redraws when a slider changes or the picture is turned.
import { STANDARD_ATMOSPHERE, STANDARD_GRAVITY } from '../../../core/physics/constants';
import { floatState, hydrostaticPressure, releaseAcceleration, weight } from '../../../core/physics/fluid';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene, SceneContext } from '../../../core/types';
import type { FloatingState } from './float';
import { createPicture3d } from '../../../core/picture3d';
import type { Vec3 } from '../../../core/view3d';
import { findLiquid, glassTank, liquidColor, mountSvg, svgEl } from './view';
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

// Drawing geometry: world units are px, y = 0 is the middle of the liquid column. Left: true-scale tank. Right: enlarged cube.
const TANK = { x: -90, side: 80, height: 200 };
const PX_PER_M = TANK.height / COLUMN_DEPTH;
const BIG = { x: 78, y: 5, size: 90 };
const CUBE_COLOR = '#f97316';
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

  svg.append(
    svgEl('text', { class: 'fs-muted', x: 70, y: 14 }, 'Letak kubus'),
    svgEl('text', { class: 'fs-muted', x: 70, y: 28 }, 'Dalam cairan 2,0 m'),
    svgEl('text', { class: 'fs-muted', x: 210, y: 14 }, 'Gaya cairan (tanpa tekanan atmosfer)'),
    svgEl('text', { class: 'fs-muted', x: 200, y: 298, 'text-anchor': 'middle' }, 'Satu skala untuk semua panah. Gaya sisi samping saling meniadakan.'),
  );

  let values: CubeValues | null = null;
  let calc: CubeResult | null = null;

  const picture = createPicture3d(svg, { cx: 200, cy: 164, scale: 1, yaw: -0.2, pitch: 0.22 }, (view) => {
    if (!values || !calc) return;
    const { x, side, height } = TANK;
    const [surface, front, left] = [height / 2, side / 2, x - side / 2];
    const sizePx = Math.max(4, calc.length * PX_PER_M);
    const top = surface - values.topDepth * PX_PER_M;
    glassTank(view, [x, 3, 0], [side, height + 6, side]);
    view.box([x, top - sizePx / 2, 0], [sizePx, sizePx, sizePx], CUBE_COLOR, { bias: -1000 });
    view.box([x, 0, 0], [side - 2, height, side - 2], liquidColor(values.liquid), { opacity: 0.4, bias: -500 });
    if (values.topDepth > 0) {
      view.line([[left - 6, surface, front], [left - 6, top, front]], '#94a3b8', 1, { dash: '3 3', bias: 400 });
      view.label([left - 6, (surface + top) / 2, front], 'fs-muted', `h = ${formatFixed(values.topDepth, 1)} m`, { dx: -4, dy: 4, anchor: 'end' });
    }

    // One scale for every arrow: the largest of the liquid force on the bottom face and the weight. The arrows lie in the plane
    // of the front face, so the cube hides none of them.
    const reference = Math.max(calc.gaugeBottom, calc.weight);
    const length = (force: number): number => (force > 0 ? Math.max(TEXT_MIN, (ARROW_MAX * force) / reference) : 0);
    const half = BIG.size / 2;
    const at = (dx: number, dy: number): Vec3 => [BIG.x + dx, BIG.y + dy, half + 1];
    view.box([BIG.x, BIG.y, 0], [BIG.size, BIG.size, BIG.size], CUBE_COLOR);
    const show = (dx: number, from: number, to: number, color: string, name: string, side: 1 | -1) => {
      if (from === to) return;
      view.arrow(at(dx, from), at(dx, to), color, 5, { bias: 500 });
      view.label(at(dx, (from + to) / 2), 'fs-strong', name, { dx: 8 * side, dy: 4, anchor: side > 0 ? 'start' : 'end' });
    };
    show(-8, half + length(calc.gaugeTop), half, '#facc15', 'F_{atas}', -1);
    show(-8, -half - length(calc.gaugeBottom), -half, '#facc15', 'F_{bawah}', 1);
    show(20, 0, length(calc.buoyancy), '#4ade80', 'F_A', 1);
    show(-20, 0, -length(calc.weight), '#fb7185', 'W', -1);
  }, 'fs-halo', { yaw: 0.3, pitch: [0.1, 0.35] });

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
      values = next;
      calc = computeCube(next);
      picture.redraw();
      return readout(calc);
    },
    tick() {
      // tick() is only called after update(), so calc is set.
      return readout(calc as CubeResult);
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
