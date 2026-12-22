// Lanjut level: rain seen from the ground and from inside a moving car (side view, the car drives to the right). The rain
// falls at a steady speed and is blown along the road by the wind; relative to the car its velocity is
// (wind - car, -rain) (core/physics/relative-motion.ts). Animated: the streaks move along their
// velocity in each frame (3.3 px per m/s, three times slower than reality); on the left the car drives through the picture, on
// the right the car stands still and the road passes under it; in the vector diagram the arrows are proportional (4 px per m/s).
import { formatFixed } from '../../../core/format';
import { rainSeenFromCar } from '../../../core/physics/relative-motion';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { addCar, createView3d } from '../../../core/view3d';
import { COLORS, createArrow, mountSvg, placeLabel, placeSubLabel, setLine, show, sig3, signedInt } from './view';

const PANELS = [
  { x0: 10, x1: 195 },
  { x0: 205, x1: 390 },
];
const PANEL_TOP = 24;
const GROUND_Y = 168;
const STREAK_LEN = 16;
const PACE = 3.3; // px per m, for every m/s
const ROWS = 5;
const ROW_GAP = 20;
const COLS = 7;
const COL_GAP = 23;
const RAIN_TOP = 52;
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
  svg.append(svgEl('text', { class: 'rm-muted', x: 10, y: 14 }, 'Tampak samping. Mobil melaju ke kanan; angin + berarti searah mobil.'));

  const streakSets: SVGLineElement[][] = [];
  const panelStages: SVGSVGElement[] = [];
  PANELS.forEach((p, i) => {
    svg.append(
      svgEl('rect', { class: 'rm-frame', x: p.x0, y: PANEL_TOP, width: p.x1 - p.x0, height: GROUND_Y + 10 - PANEL_TOP, rx: 4 }),
      svgEl('text', { class: 'rm-strong', x: p.x0 + 8, y: PANEL_TOP + 14 }, i === 0 ? 'Dilihat dari tanah' : 'Dilihat dari dalam mobil'),
    );
    const streaks: SVGLineElement[] = [];
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const line = svgEl('line', { class: 'rm-streak' });
        line.dataset.cx = String(col * COL_GAP + (row % 2) * (COL_GAP / 2));
        line.dataset.cy = String(row * ROW_GAP);
        streaks.push(line);
      }
    }
    // a nested viewport clips the road and the car at the edges of the panel
    const stage = svgEl('svg', { x: p.x0 + 1, y: PANEL_TOP, width: p.x1 - p.x0 - 2, height: GROUND_Y + 9 - PANEL_TOP, viewBox: `${p.x0 + 1} ${PANEL_TOP} ${p.x1 - p.x0 - 2} ${GROUND_Y + 9 - PANEL_TOP}` });
    svg.append(stage, ...streaks);
    streakSets.push(streaks);
    panelStages.push(stage);
  });

  // ground panel: car velocity arrow and caption
  const carArrow = createArrow(svg, COLORS.b, 4);
  const carLabel = svgEl('text', { class: 'rm-strong rm-halo' });
  svg.append(carLabel);
  // car panel: vertical reference, highlighted streak, angle arc and caption
  const midX = (PANELS[1].x0 + PANELS[1].x1) / 2;
  const refLine = svgEl('line', { class: 'rm-guide', x1: midX, x2: midX, y1: 44, y2: 130 });
  const keyStreak = svgEl('line', { stroke: COLORS.relative, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  const arc = svgEl('path', { class: 'rm-arc' });
  const tiltLabel = svgEl('text', { class: 'rm-strong rm-halo' });
  svg.append(refLine, keyStreak, arc, tiltLabel);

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

  function drawStreaks(panel: number, vx: number, vy: number) {
    const speed = Math.hypot(vx, vy);
    const ux = vx / speed;
    const uy = -vy / speed; // screen y points down
    const width = COLS * COL_GAP;
    const height = ROWS * ROW_GAP;
    const wrap = (value: number, size: number) => ((value % size) + size) % size;
    for (const line of streakSets[panel]) {
      const cx = PANELS[panel].x0 + 12 + wrap(Number(line.dataset.cx) + vx * PACE * time, width);
      const cy = RAIN_TOP + wrap(Number(line.dataset.cy) - vy * PACE * time, height);
      setLine(line, cx - (ux * STREAK_LEN) / 2, cy - (uy * STREAK_LEN) / 2, cx + (ux * STREAK_LEN) / 2, cy + (uy * STREAK_LEN) / 2);
    }
  }

  /** Road, lane dashes and car of one panel; the ground is shifted by `shift` px and the car stands at `carX`. */
  function drawRoad(panel: number, shift: number, carX: number): void {
    const { x0, x1 } = PANELS[panel];
    const view = createView3d({ cx: 0, cy: GROUND_Y - 1, scale: 1, yaw: 0, pitch: 0.4 }, () => undefined);
    view.face([[x0, 0, -20], [x1, 0, -20], [x1, 0, 22], [x0, 0, 22]], '#334155', { bias: -500 });
    const first = x0 - DASH_GAP + (((shift % DASH_GAP) + DASH_GAP) % DASH_GAP);
    for (let x = first; x < x1; x += DASH_GAP) view.line([[x, 0.2, 17], [x + DASH_GAP / 2, 0.2, 17]], '#94a3b8', 1.4, { bias: -400 });
    addCar(view, carX, 0, COLORS.b);
    panelStages[panel].replaceChildren();
    view.paint(panelStages[panel]);
  }

  function drawMotion(): void {
    const { ground, relative } = computeRain(current);
    drawStreaks(0, ground.relativeVelocity.x, ground.relativeVelocity.y);
    drawStreaks(1, relative.relativeVelocity.x, relative.relativeVelocity.y);
    // the car starts in the middle of the left panel and comes back on the left after leaving on the right
    const { x0, x1 } = PANELS[0];
    const lap = x1 - x0 + 60;
    const travelled = current.car * PACE * time;
    const carX = x0 - 30 + (((x1 - x0) / 2 + 30 + travelled) % lap);
    drawRoad(0, 0, carX);
    drawRoad(1, -travelled, (PANELS[1].x0 + PANELS[1].x1) / 2);
    const from = Math.max(x0 + 2, carX - 8);
    carArrow.set(from, 136, Math.max(from, Math.min(x1 - 2, carX - 8 + current.car * 2)), 136);
  }

  function update(values: RainValues): Readout {
    const { car, rain, wind } = values;
    const { ground, relative } = computeRain(values);
    const rel = relative.relativeVelocity;
    current = values;
    drawMotion();

    // ground panel: the car moves
    const gx = (PANELS[0].x0 + PANELS[0].x1) / 2;
    placeSubLabel(carLabel, 'v', 'mobil', car > 0 ? ` = ${signedInt(car)} m/s` : ' = 0 (diam)', gx, 128, PANELS[0].x0 + 2, PANELS[0].x1 - 2);

    // car panel: one highlighted streak through the reference line, ending at its foot
    const speed = relative.relativeSpeed;
    const ux = rel.x / speed;
    const uy = -rel.y / speed;
    const footY = 122;
    const len = 64;
    setLine(keyStreak, midX - ux * len, footY - uy * len, midX, footY);
    const tiltRad = (relative.tiltDeg * Math.PI) / 180;
    const hasTilt = Math.abs(relative.tiltDeg) >= 0.5;
    if (hasTilt) {
      // arc of radius 30 around the foot, from straight up to the direction the rain comes from
      const r = 30;
      const sx = midX;
      const sy = footY - r;
      const ex = midX + r * Math.sin(tiltRad);
      const ey = footY - r * Math.cos(tiltRad);
      arc.setAttribute('d', `M ${sx} ${sy.toFixed(1)} A ${r} ${r} 0 0 ${tiltRad > 0 ? 1 : 0} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    }
    show(arc, hasTilt);
    const caption = Math.abs(relative.tiltDeg) < 1e-9 ? 'hujan tegak (0°)' : `${tiltText(relative.tiltDeg)}° ${directionText(relative.tiltDeg)}`;
    placeLabel(tiltLabel, caption, midX, 140, true, PANELS[1].x0 + 2, PANELS[1].x1 - 2);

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
    },
    destroy() {
      root.remove();
    },
  };
}
