// Lanjut level: rain seen from the ground and from inside a moving car (3D, nearly from the side; the car drives to the right). The rain
// falls at a steady speed and is blown along the road by the wind; relative to the car its velocity is
// (wind - car, -rain) (core/physics/relative-motion.ts). Animated: the streaks move along their
// velocity in each frame (3.3 px per m/s, three times slower than reality); on the left the car drives through the picture, on
// the right the car stands still and the road passes under it; in the vector diagram the arrows are proportional (4 px per m/s).
import { formatFixed } from '../../../core/format';
import { rainSeenFromCar } from '../../../core/physics/relative-motion';
import { arc } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { addCar, attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, createArrow, drawText, mountSvg, placeSubLabel, show, sig3, signedInt } from './view';

const PANELS = [
  { x0: 10, x1: 195 },
  { x0: 205, x1: 390 },
];
const PANEL_TOP = 24;
const PANEL_BOTTOM = 178;
const GROUND_Y = 162; // middle of the road
const ROAD_X = 150; // px, half of the drawn road, wider than a panel so that a turned road still fills it
const STREAK_LEN = 16;
const PACE = 3.3; // px per m, for every m/s
const ROWS = 5;
const ROW_GAP = 20;
const COLS = 7;
const COL_GAP = 23;
const RAIN_LOW = 14; // px above the road
const KEY = { foot: 40, length: 64 }; // the highlighted streak ends here, just over the car
const DASH_GAP = 37;
const ORIGIN = { x: 330, y: 204 };
const DIAGRAM = 4; // px per m/s

export interface RainValues {
  /** Speed of the car along +x, m/s. */
  car: number;
  /** Falling speed of the rain, m/s. */
  rain: number;
  /** Wind along the car's direction of travel (negative: against it), m/s. */
  wind: number;
}

/** Pure physics for this scene: the rain seen from the ground (a car at rest) and from the moving car. */
export function computeRain({ car, rain, wind }: RainValues) {
  return { ground: rainSeenFromCar(0, rain, wind), relative: rainSeenFromCar(car, rain, wind) };
}

/** Where the rain seems to come from, for a tilt in degrees (positive: from the front). */
export function directionText(tiltDeg: number): string {
  if (Math.abs(tiltDeg) < 1e-9) return 'tegak dari atas';
  return tiltDeg > 0 ? 'dari depan' : 'dari belakang';
}

/** Tilt magnitude, never "−0". */
export const tiltText = (tiltDeg: number): string => formatFixed(Math.abs(tiltDeg), 1);

export function createScene(host: HTMLElement): Scene<RainValues> {
  const { root, svg } = mountSvg(host, 'Hujan dilihat dari tanah dan dari dalam mobil yang bergerak, dengan diagram vektor kecepatan relatif');
  svg.append(svgEl('text', { class: 'rm-muted', x: 10, y: 14 }, 'Mobil melaju ke kanan; angin + berarti searah mobil.'));

  const camera: Camera = { cx: 0, cy: GROUND_Y, scale: 1, yaw: 0.16, pitch: 0.22 };
  const panels = PANELS.map(({ x0, x1 }, i) => {
    const [width, height] = [x1 - x0, PANEL_BOTTOM - PANEL_TOP];
    // a nested viewport clips the road, the rain and the car at the edges of the panel
    const stage = svgEl('svg', { x: x0 + 1, y: PANEL_TOP + 1, width: width - 2, height: height - 2, viewBox: `${x0 + 1} ${PANEL_TOP + 1} ${width - 2} ${height - 2}` });
    svg.append(
      stage,
      svgEl('rect', { class: 'rm-frame', x: x0, y: PANEL_TOP, width, height, rx: 4 }),
      svgEl('text', { class: 'rm-strong rm-halo', x: x0 + 8, y: PANEL_TOP + 14 }, i === 0 ? 'Dilihat dari tanah' : 'Dilihat dari dalam mobil'),
    );
    const own: Camera = { ...camera, cx: (x0 + x1) / 2 };
    return { stage, camera: own, view: createView3d(own, drawText) };
  });
  const orbit = attachOrbit(svg, camera, () => drawMotion(), { yaw: 0.6, pitch: [0.1, 0.7] });

  // vector diagram
  svg.append(
    svgEl('text', { class: 'rm-muted', x: 10, y: 200 }, 'biru: hujan terhadap tanah'),
    svgEl('text', { class: 'rm-muted', x: 10, y: 214 }, 'oranye: minus kecepatan mobil'),
    svgEl('text', { class: 'rm-muted', x: 10, y: 228 }, 'kuning: hujan terhadap mobil'),
    svgEl('circle', { cx: ORIGIN.x, cy: ORIGIN.y, r: 2.5, fill: '#e2e8f0' }),
  );
  const dRain = createArrow(svg, COLORS.a, 3.5);
  const dCar = createArrow(svg, COLORS.b, 3.5);
  const dRel = createArrow(svg, COLORS.relative, 3.5);
  const dCarLabel = svgEl('text', { class: 'rm-strong rm-halo', style: `fill:${COLORS.b}` });
  const speedLine = svgEl('text', { class: 'rm-strong', x: 10, y: 262 });
  const angleLine = svgEl('text', { class: 'rm-text', x: 10, y: 280 });
  svg.append(dCarLabel, speedLine, angleLine);

  let readout: Readout;

  let current: RainValues;
  let time = 0;

  /** Streaks in a block of air as deep as the road, moving along and pointing along the velocity (vx, vy). */
  function drawStreaks(panel: number, vx: number, vy: number): void {
    const { view } = panels[panel];
    const speed = Math.hypot(vx, vy);
    const [ux, uy] = [(vx / speed) * STREAK_LEN / 2, (vy / speed) * STREAK_LEN / 2];
    const width = COLS * COL_GAP;
    const height = ROWS * ROW_GAP;
    const wrap = (value: number, size: number) => ((value % size) + size) % size;
    for (let i = 0; i < ROWS * COLS; i += 1) {
      const [row, col] = [Math.floor(i / COLS), i % COLS];
      const x = wrap(col * COL_GAP + (row % 2) * (COL_GAP / 2) + vx * PACE * time, width) - width / 2;
      const y = RAIN_LOW + wrap(-row * ROW_GAP + vy * PACE * time, height);
      const z = (((i * 3) % 5) - 2) * 10;
      view.line([[x - ux, y - uy, z], [x + ux, y + uy, z]], '#93c5fd', 1.4, { opacity: 0.85 });
    }
  }

  /** Road, roadside posts, lane dashes and car of one panel; the ground is shifted by `shift` px and the car stands at `carX`. */
  function drawRoad(panel: number, shift: number, carX: number): void {
    const { view } = panels[panel];
    view.box([0, -3, 0], [2 * ROAD_X, 6, 48], '#334155', { bias: -500 });
    const spacing = 2 * DASH_GAP;
    const first = -ROAD_X + (((shift % spacing) + spacing) % spacing);
    for (let x = first; x < ROAD_X - DASH_GAP; x += DASH_GAP) view.line([[x, 0.2, 17], [x + DASH_GAP / 2, 0.2, 17]], '#94a3b8', 1.4, { bias: -400 });
    for (let x = first; x < ROAD_X; x += spacing) view.box([x, 8, -28], [3, 16, 3], '#94a3b8', { bias: -300 });
    addCar(view, carX, 0, COLORS.b);
  }

  /** In the car panel: a vertical reference, one highlighted streak that ends at its foot, and the angle between them. */
  function drawTilt(): void {
    const { view } = panels[1];
    const { relativeVelocity, relativeSpeed, tiltDeg } = computeRain(current).relative;
    const foot: Vec3 = [0, KEY.foot, 0];
    const back = KEY.length / relativeSpeed;
    view.line([foot, [0, KEY.foot + 78, 0]], '#94a3b8', 1, { dash: '3 3', bias: 300 });
    view.line([[-relativeVelocity.x * back, KEY.foot - relativeVelocity.y * back, 0], foot], COLORS.relative, 2.5, { bias: 320 });
    // from straight up to the direction the rain comes from
    const tilt = (tiltDeg * Math.PI) / 180;
    if (Math.abs(tiltDeg) >= 0.5) view.line(arc(foot, 30, Math.PI / 2, Math.PI / 2 - tilt), COLORS.relative, 1.2, { bias: 310 });
    const caption = Math.abs(tiltDeg) < 1e-9 ? 'hujan tegak (0°)' : `${tiltText(tiltDeg)}° ${directionText(tiltDeg)}`;
    view.label(foot, 'rm-strong', caption, { dy: 13 });
  }

  function drawMotion(): void {
    const { car } = current;
    const { ground, relative } = computeRain(current);
    for (const p of panels) {
      Object.assign(p.camera, { yaw: camera.yaw, pitch: camera.pitch });
      p.stage.replaceChildren();
    }
    drawStreaks(0, ground.relativeVelocity.x, ground.relativeVelocity.y);
    drawStreaks(1, relative.relativeVelocity.x, relative.relativeVelocity.y);
    // the car starts in the middle of the left panel and comes back on the left after leaving on the right
    const half = (PANELS[0].x1 - PANELS[0].x0) / 2 + 40;
    const travelled = car * PACE * time;
    const carX = ((half + travelled) % (2 * half)) - half;
    drawRoad(0, 0, carX);
    drawRoad(1, -travelled, 0);
    drawTilt();
    const { view } = panels[0];
    view.arrow([carX - 8, 28, 0], [carX - 8 + car * 2, 28, 0], COLORS.b, 4, { bias: 500 });
    view.label([0, 42, 0], 'rm-strong', `v_{mobil} = ${car > 0 ? `${signedInt(car)} m/s` : '0 (diam)'}`);
    for (const p of panels) p.view.paint(p.stage);
  }

  function update(values: RainValues): Readout {
    const { car, rain, wind } = values;
    const { ground, relative } = computeRain(values);
    const rel = relative.relativeVelocity;
    current = values;
    drawMotion();

    const speed = relative.relativeSpeed;
    // vector diagram: rain (ground) from the origin, minus the car velocity from its tip, relative from the origin
    const rainEnd = { x: ORIGIN.x + wind * DIAGRAM, y: ORIGIN.y + rain * DIAGRAM };
    const relEnd = { x: ORIGIN.x + rel.x * DIAGRAM, y: ORIGIN.y - rel.y * DIAGRAM };
    dRain.set(ORIGIN.x, ORIGIN.y, rainEnd.x, rainEnd.y);
    const carDrawn = dCar.set(rainEnd.x, rainEnd.y, relEnd.x, relEnd.y);
    dRel.set(ORIGIN.x, ORIGIN.y, relEnd.x, relEnd.y);
    // below the arrow, kept right of the 'Laju hujan terhadap mobil' line (ends near x 235) so the two never touch
    placeSubLabel(dCarLabel, '−v', 'mobil', '', (rainEnd.x + relEnd.x) / 2, rainEnd.y + 16, 242, 396);
    show(dCarLabel, carDrawn);

    speedLine.textContent = `Laju hujan terhadap mobil: ${sig3(speed)} m/s`;
    angleLine.textContent = `Sudut dari vertikal: ${tiltText(relative.tiltDeg)}°, ${directionText(relative.tiltDeg)}`;

    const dx = wind - car;
    const dxText = signedInt(dx);
    readout = {
      formulaHtml:
        `v<sub>hujan terhadap mobil</sub> = v<sub>hujan</sub> − v<sub>mobil</sub> = (angin − mobil, −hujan) = (${signedInt(wind)} − ${signedInt(car)}, −${signedInt(rain)}) = (<b>${dxText}</b>, <b>−${signedInt(rain)}</b>) m/s<br>` +
        `laju = √(${formatFixed(Math.abs(dx), 0)}² + ${formatFixed(rain, 0)}²) = <b>${sig3(speed)}</b> m/s; ` +
        `sudut dari vertikal = arctan(${formatFixed(Math.abs(dx), 0)} / ${formatFixed(rain, 0)}) = <b>${tiltText(relative.tiltDeg)}°</b>`,
      items: [
        { label: 'Laju mobil (ke kanan)', value: signedInt(car), unit: 'm/s' },
        { label: 'Laju jatuh hujan', value: signedInt(rain), unit: 'm/s' },
        { label: 'Angin (+ searah mobil)', value: signedInt(wind), unit: 'm/s' },
        { label: 'Komponen mendatar hujan terhadap mobil (angin − mobil)', value: dxText, unit: 'm/s' },
        { label: 'Komponen tegak hujan terhadap mobil', value: `−${signedInt(rain)}`, unit: 'm/s' },
        { label: 'Laju hujan terhadap mobil', value: sig3(speed), unit: 'm/s' },
        { label: 'Sudut dari vertikal', value: tiltText(relative.tiltDeg), unit: '°' },
        { label: 'Hujan terlihat datang', value: directionText(relative.tiltDeg) },
        { label: 'Sudut dilihat dari tanah', value: `${tiltText(ground.tiltDeg)}° ${directionText(ground.tiltDeg)}` },
      ],
      note:
        'Kecepatan hujan terhadap mobil adalah kecepatan hujan terhadap tanah dikurangi kecepatan mobil. Bila kecepatan mobil lebih besar daripada kecepatan angin (angin berlawanan bertanda negatif), komponen mendatarnya negatif: hujan tampak miring datang dari depan, padahal di tanah hujan bisa jatuh tegak. Laju jatuhnya tidak berubah, hanya arahnya yang tampak berubah. Garis hujan di kedua panel menunjuk arah kecepatan yang sebenarnya pada kerangka itu; geraknya diperlambat. Hujan dianggap jatuh dengan laju tetap; penjumlahan kecepatan Galileo ini berlaku untuk laju jauh di bawah laju cahaya.',
    };
    return readout;
  }

  return {
    update,
    tick(dt) {
      time += dt;
      drawMotion();
      return readout;
    },
    reset() {
      time = 0;
      orbit.reset();
      if (current) drawMotion();
    },
    destroy() {
      root.remove();
    },
  };
}
